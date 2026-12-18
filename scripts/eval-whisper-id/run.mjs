// Indonesian whisper accuracy eval harness (card t_68510c3f, phase 1/2).
//
// Extracts 16kHz mono audio from the ground-truth clip exactly like the
// shipped transcribe job (src/services/whisper.rs::extract_args), runs
// whisper-cli with the given flags, scores the transcript against the
// hand-read reference fixture, and appends one JSON line per run to
// results.jsonl.
//
// Usage:
//   node scripts/eval-whisper-id/run.mjs --label baseline --model small --language id
//   node scripts/eval-whisper-id/run.mjs --label +prompt --model small --language id --prompt "..."
//
// Flags mirror whisper.cpp's CLI names where one exists (--model, --language,
// --prompt, --beam-size, --best-of, --vad, --vad-threshold,
// --no-speech-threshold, --denoise); --device cpu|gpu toggles -ng.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { cer, wer } from './wer.mjs';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const SCRATCH = path.join(REPO_ROOT, 'storage', 'testing', 'eval-whisper-id');
const RESULTS_FILE = path.join(HERE, 'results.jsonl');
const FIXTURE_FILE = path.join(HERE, 'fixtures', 'alpi-clip-reference.md');

const WHISPER_BIN = process.env.WHISPER_CPP_BIN ?? 'C:/Users/paimon/AppData/Local/Programs/whisper.cpp/whisper-cli.exe';
const CLIP = process.env.EVAL_CLIP ?? 'C:\\Users\\paimon\\Videos\\alpi clip landscape.mp4';
const MODELS_DIR = process.env.WHISPER_MODELS_DIR ?? path.join(REPO_ROOT, 'storage', 'app', 'models');

function parseArgs(argv) {
    const flags = { vad: true, vadThreshold: 0.5, noSpeechThreshold: 0.6, device: 'gpu', denoise: false };
    for (let i = 0; i < argv.length; i++) {
        const key = argv[i];
        const next = () => argv[++i];
        switch (key) {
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
            case '--no-speech-threshold':
                flags.noSpeechThreshold = Number(next());
                break;
            case '--denoise':
                flags.denoise = true;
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
    return flags;
}

function modelFile(model) {
    return path.join(MODELS_DIR, `ggml-${model}.bin`);
}

async function extractWav() {
    fs.mkdirSync(SCRATCH, { recursive: true });
    const wav = path.join(SCRATCH, 'clip.wav');
    if (fs.existsSync(wav)) return wav;
    await run('ffmpeg', [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        CLIP,
        '-vn',
        '-ar',
        '16000',
        '-ac',
        '1',
        '-c:a',
        'pcm_s16le',
        wav,
    ]);
    return wav;
}

function buildArgs(flags, wav, outBase) {
    const args = ['-m', modelFile(flags.model), '-f', wav, '-pp', '-oj', '-ojf', '-sow', '-of', outBase];
    if (flags.language) args.push('--language', flags.language);
    if (flags.device === 'cpu') args.push('-ng');
    args.push('-nth', String(flags.noSpeechThreshold));
    if (flags.vad) {
        args.push('--vad', '--vad-model', path.join(MODELS_DIR, 'ggml-silero-v5.1.2.bin'));
        args.push('-vt', String(flags.vadThreshold));
        args.push('-vsd', '100');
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

function scoredReference() {
    const fixture = fs.readFileSync(FIXTURE_FILE, 'utf8');
    const match = fixture.match(/## Scored reference[\s\S]*?```\n([\s\S]*?)```/);
    if (!match) throw new Error(`could not find scored reference block in ${FIXTURE_FILE}`);
    return match[1].trim();
}

async function main() {
    const flags = parseArgs(process.argv.slice(2));
    const wav = await extractWav();
    const outBase = path.join(SCRATCH, `out-${flags.label.replace(/[^\w-]+/g, '_')}`);
    const args = buildArgs(flags, wav, outBase);

    const started = Date.now();
    await run(WHISPER_BIN, args, { maxBuffer: 1024 * 1024 * 32 });
    const elapsedMs = Date.now() - started;

    const transcript = parseTranscript(fs.readFileSync(`${outBase}.json`, 'utf8'));
    const reference = scoredReference();
    const result = {
        label: flags.label,
        model: flags.model,
        language: flags.language ?? 'auto',
        flags,
        elapsedMs,
        transcript,
        wer: wer(reference, transcript),
        cer: cer(reference, transcript),
    };

    fs.appendFileSync(RESULTS_FILE, `${JSON.stringify(result)}\n`);
    console.log(
        `[${flags.label}] WER=${(result.wer * 100).toFixed(1)}% CER=${(result.cer * 100).toFixed(1)}% (${elapsedMs}ms)`,
    );
    console.log('--- transcript ---');
    console.log(transcript);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
