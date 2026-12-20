// Timeline audio-lane waveform client (src/http/handlers/project_waveform.rs):
// whole-track min/max peaks, generated server-side on first request and cached.
// Columns are resampled client-side for only the visible pixel range so a long
// video's full-duration peak array is never walked on every scroll/zoom.

export interface Waveform {
    sampleRate: number;
    durationSeconds: number;
    min: number[];
    max: number[];
}

export async function loadWaveform(projectId: number): Promise<Waveform> {
    const response = await fetch(`/api/projects/${projectId}/waveform`);
    if (!response.ok) throw new Error(`waveform load failed: ${response.status}`);
    return response.json();
}

/** One [min, max] pair per pixel column, for the pixel range [fromPx, toPx) at pxPerSecond. */
export function resamplePeaks(
    waveform: Waveform,
    pxPerSecond: number,
    fromPx: number,
    toPx: number,
): Array<[number, number]> {
    const bucketCount = waveform.min.length;
    const totalPx = Math.max(1, waveform.durationSeconds * pxPerSecond);
    const columns: Array<[number, number]> = [];
    for (let px = Math.max(0, Math.floor(fromPx)); px < Math.ceil(toPx); px++) {
        const start = Math.floor((px / totalPx) * bucketCount);
        const end = Math.max(start + 1, Math.floor(((px + 1) / totalPx) * bucketCount));
        let lo = 1;
        let hi = -1;
        for (let i = start; i < end && i < bucketCount; i++) {
            lo = Math.min(lo, waveform.min[i]);
            hi = Math.max(hi, waveform.max[i]);
        }
        columns.push(lo <= hi ? [lo, hi] : [0, 0]);
    }
    return columns;
}
