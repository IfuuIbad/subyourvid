// Indonesian whisper accuracy eval harness (card t_68510c3f, phase 1-3).
//
// Extracts 16kHz mono audio from a fixture's clip exactly like the shipped
// transcribe job (src/services/whisper.rs::extract_args), runs whisper-cli
// with the given flags, scores the transcript against the fixture's
// hand-read reference, and appends one JSON line per run to results.jsonl.
//
// Fixtures live in fixtures/<name>-reference.md; each file's "Source:" line
// gives the clip path and its "## Scored reference" block gives the
// ground-truth text. See fixtures/PENDING.md for fixture slots awaiting a
// real source clip.
//
// Usage:
//   node scripts/eval-whisper-id/run.mjs --fixture alpi-clip --label baseline --model small --language id
//   node scripts/eval-whisper-id/run.mjs --fixture alpi-clip --label +prompt --model small --language id --prompt "..."
//   node scripts/eval-whisper-id/run.mjs --all-fixtures --label vad-large-v3-id --model large-v3 --language id
//
// Flags mirror whisper.cpp's CLI names where one exists (--model, --language,
// --prompt, --beam-size, --best-of, --vad, --vad-threshold,
// --no-speech-threshold, --entropy-thold, --logprob-thold, --vad-overlap,
// --no-flash-attn); --device cpu|gpu toggles -ng. --denoise applies the
// exact same ffmpeg afftdn prefilter as the shipped NoiseSettings.denoise
// toggle (src/services/whisper.rs::extract_args), so its numbers are
// directly comparable to turning that setting on in the app. --preprocess
// loudnorm[,highpass] is a separate, not-yet-shipped experimental pass run
// after extraction (lever (c): loudness normalize / highpass).
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { cer, wer } from './wer.mjs';
import { normalizeSlang } from './postprocess.mjs';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const SCRATCH = path.join(REPO_ROOT, 'storage', 'testing', 'eval-whisper-id');
const RESULTS_FILE = path.join(HERE, 'results.jsonl');
const FIXTURES_DIR = path.join(HERE, 'fixtures');

const WHISPER_BIN = process.env.WHISPER_CPP_BIN ?? 'C:/Users/paimon/AppData/Local/Programs/whisper.cpp/whisper-cli.exe';
const MODELS_DIR = process.env.WHISPER_MODELS_DIR ?? path.join(REPO_ROOT, 'storage', 'app', 'models');

function listFixtures() {
    return fs
        .readdirSync(FIXTURES_DIR)
        .filter((f) => f.endsWith('-reference.md'))
        .map((f) => f.slice(0, -'-reference.md'.length))
        .sort();
}

function loadFixture(name) {
    const file = path.join(FIXTURES_DIR, `${name}-reference.md`);
    const text = fs.readFileSync(file, 'utf8');
    const sourceMatch = text.match(/Source:\s*`([^`]+)`/);
    if (!sourceMatch) throw new Error(`fixture ${name}: no "Source: \`<path>\`" line in ${file}`);
    const scoredMatch = text.match(/## Scored reference[\s\S]*?```\n([\s\S]*?)```/);
    if (!scoredMatch) throw new Error(`fixture ${name}: no "## Scored reference" block in ${file}`);
    return { name, clip: sourceMatch[1], reference: scoredMatch[1].trim() };
}

function parseArgs(argv) {
    const flags = { vad: true, vadThreshold: 0.5, noSpeechThreshold: 0.6, device: 'gpu', flashAttn: true };
    for (let i = 0; i < argv.length; i++) {
        const key = argv[i];
        const next = () => argv[++i];
        switch (key) {
            case '--fixture':
                flags.fixture = next();
                break;
            case '--all-fixtures':
                flags.allFixtures = true;
                break;
            case '--label':
                flags.label = next();
                break;
            case '--model':
                flags.model = next();
                break;
            case '--language':
                flags.language = next();
                break;
            case '--prompt':
                flags.prompt = next();
                break;
            case '--beam-size':
                flags.beamSize = next();
                break;
            case '--best-of':
                flags.bestOf = next();
                break;
            case '--no-vad':
                flags.vad = false;
                break;
            case '--vad-threshold':
                flags.vadThreshold = Number(next());
                break;
            case '--vad-overlap':
                flags.vadOverlap = Number(next());
                break;
            case '--no-speech-threshold':
                flags.noSpeechThreshold = Number(next());
                break;
            case '--entropy-thold':
                flags.entropyThold = Number(next());
                break;
            case '--logprob-thold':
                flags.logprobThold = Number(next());
                break;
            case '--no-flash-attn':
                flags.flashAttn = false;
                break;
            case '--denoise':
                flags.denoise = true;
                break;
            case '--preprocess':
                flags.preprocess = next().split(',');
                break;
            case '--postprocess':
                flags.postprocess = true;
                break;
            case '--device':
                flags.device = next();
                break;
            default:
                throw new Error(`unknown flag ${key}`);
        }
    }
    if (!flags.label) throw new Error('--label is required');
    if (!flags.model) throw new Error('--model is required');
    if (!flags.fixture && !flags.allFixtures) throw new Error('--fixture <name> or --all-fixtures is required');
    return flags;
}

function modelFile(model) {
    return path.join(MODELS_DIR, `ggml-${model}.bin`);
}

function sanitize(label) {
    return label.replace(/[^\w-]+/g, '_');
}

async function extractWav(fixture, denoise) {
    fs.mkdirSync(SCRATCH, { recursive: true });
    const wav = path.join(SCRATCH, `${sanitize(fixture.name)}${denoise ? '.denoise' : ''}.wav`);
    if (fs.existsSync(wav)) return wav;
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-i', fixture.clip, '-vn'];
    if (denoise) args.push('-af', 'afftdn=nr=12:tn=1');
    args.push('-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav);
    await run('ffmpeg', args);
    return wav;
}

// Lever (c): loudness normalize / highpass before whisper-cli sees the wav.
async function preprocessWav(wav, steps, fixtureName) {
    const filters = [];
    if (steps.includes('loudnorm')) filters.push('loudnorm=I=-16:TP=-1.5:LRA=11');
    if (steps.includes('highpass')) filters.push('highpass=f=200');
    if (filters.length === 0) return wav;
    const out = path.join(SCRATCH, `${sanitize(fixtureName)}.${sanitize(steps.join('-'))}.wav`);
    await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', wav, '-af', filters.join(','), out]);
    return out;
}

function buildArgs(flags, wav, outBase) {
    const args = ['-m', modelFile(flags.model), '-f', wav, '-pp', '-oj', '-ojf', '-sow', '-of', outBase];
    if (flags.language) args.push('--language', flags.language);
    if (flags.device === 'cpu') args.push('-ng');
    args.push('-nth', String(flags.noSpeechThreshold));
    if (flags.entropyThold !== undefined) args.push('-et', String(flags.entropyThold));
    if (flags.logprobThold !== undefined) args.push('-lpt', String(flags.logprobThold));
    if (!flags.flashAttn) args.push('-nfa');
    if (flags.vad) {
        args.push('--vad', '--vad-model', path.join(MODELS_DIR, 'ggml-silero-v5.1.2.bin'));
        args.push('-vt', String(flags.vadThreshold));
        args.push('-vsd', '100');
        if (flags.vadOverlap !== undefined) args.push('-vo', String(flags.vadOverlap));
    }
    if (flags.prompt) args.push('--prompt', flags.prompt);
    if (flags.beamSize) args.push('-bs', flags.beamSize);
    if (flags.bestOf) args.push('-bo', flags.bestOf);
    return args;
}

function parseTranscript(json) {
    const parsed = JSON.parse(json);
    return parsed.transcription
        .map((line) => line.text.trim())
        .filter(Boolean)
        .join('\n');
}

async function runOne(flags, fixture) {
    let wav = await extractWav(fixture, flags.denoise);
    if (flags.preprocess) wav = await preprocessWav(wav, flags.preprocess, fixture.name);
    const outBase = path.join(SCRATCH, `out-${sanitize(fixture.name)}-${sanitize(flags.label)}`);
    const args = buildArgs(flags, wav, outBase);

    const started = Date.now();
    await run(WHISPER_BIN, args, { maxBuffer: 1024 * 1024 * 32 });
    const elapsedMs = Date.now() - started;

    const transcriptRaw = parseTranscript(fs.readFileSync(`${outBase}.json`, 'utf8'));
    const transcript = flags.postprocess ? normalizeSlang(transcriptRaw) : transcriptRaw;
    const result = {
        fixture: fixture.name,
        label: flags.label,
        model: flags.model,
        language: flags.language ?? 'auto',
        flags,
        elapsedMs,
        transcript,
        wer: wer(fixture.reference, transcript),
        cer: cer(fixture.reference, transcript),
    };
    if (flags.postprocess) {
        result.transcriptRaw = transcriptRaw;
        result.werRaw = wer(fixture.reference, transcriptRaw);
        result.cerRaw = cer(fixture.reference, transcriptRaw);
    }

    fs.appendFileSync(RESULTS_FILE, `${JSON.stringify(result)}\n`);
    console.log(
        `[${fixture.name}/${flags.label}] WER=${(result.wer * 100).toFixed(1)}% CER=${(result.cer * 100).toFixed(1)}% (${elapsedMs}ms)`,
    );
    console.log('--- transcript ---');
    console.log(transcript);
    return result;
}

async function main() {
    const flags = parseArgs(process.argv.slice(2));
    const names = flags.allFixtures ? listFixtures() : [flags.fixture];
    for (const name of names) {
        await runOne(flags, loadFixture(name));
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
