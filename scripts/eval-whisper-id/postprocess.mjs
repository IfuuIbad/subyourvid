// Lever (d): offline slang/profanity normalization dictionary. Maps a known
// whisper.cpp near-miss spelling to the reference spelling. Rules are
// word-boundary, case-insensitive, and intentionally conservative: a rule is
// only added here if the near-miss token has no legitimate standalone
// meaning in Indonesian, so it can't corrupt an unrelated correct
// transcription. ("Adik" -> "anjing", seen in small-model hallucinations, is
// rejected for exactly this reason: "adik" is a common real word meaning
// "younger sibling".)
const RULES = [
    [/\bco\b/gi, 'cok'],
    [/\bnasis\b/gi, 'najis'],
    [/\bmajis\b/gi, 'najis'],
];

export function normalizeSlang(text) {
    return RULES.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), text);
}
