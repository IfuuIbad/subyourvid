// Word/char error rate scoring for the Indonesian whisper accuracy eval.
// Standard edit-distance WER/CER: punctuation stripped, case folded.

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[.,!?;:"'`~_()[\]{}]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function editDistance(ref, hyp) {
    const rows = ref.length + 1;
    const cols = hyp.length + 1;
    const d = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
    for (let i = 0; i < rows; i++) d[i][0] = i;
    for (let j = 0; j < cols; j++) d[0][j] = j;
    for (let i = 1; i < rows; i++) {
        for (let j = 1; j < cols; j++) {
            if (ref[i - 1] === hyp[j - 1]) {
                d[i][j] = d[i - 1][j - 1];
            } else {
                d[i][j] = 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
            }
        }
    }
    return d[rows - 1][cols - 1];
}

export function wer(referenceText, hypothesisText) {
    const ref = normalize(referenceText).split(' ').filter(Boolean);
    const hyp = normalize(hypothesisText).split(' ').filter(Boolean);
    if (ref.length === 0) return hyp.length === 0 ? 0 : 1;
    return editDistance(ref, hyp) / ref.length;
}

export function cer(referenceText, hypothesisText) {
    const ref = Array.from(normalize(referenceText).replace(/ /g, ''));
    const hyp = Array.from(normalize(hypothesisText).replace(/ /g, ''));
    if (ref.length === 0) return hyp.length === 0 ? 0 : 1;
    return editDistance(ref, hyp) / ref.length;
}
