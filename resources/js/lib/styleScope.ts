// Scope policy for style/effect applies: 'cue' = "Item ini saja" (per-cue
// CueStyle override), 'speaker' = "Pembicara ini" (speaker.theme write-through),
// 'base' = "Semua subtitle" (base style).
//
// Default rule: a selected cue defaults to the item scope, nothing selected
// defaults to the all-subtitles scope. An explicit pick survives until the
// selection presence changes (cue <-> none); switching between cues keeps it.
// 'speaker' is never a default — it targets a speaker explicitly chosen via
// the scope button or the speakers dialog, so it stays sticky regardless of
// cue selection changes.

import { isCueStyleEmpty, type CueStyle } from '../../../lib/style';

export type StyleScope = 'base' | 'cue' | 'speaker';

export function defaultScopeFor(hasCueSelection: boolean): StyleScope {
    return hasCueSelection ? 'cue' : 'base';
}

export function nextScope(current: StyleScope, hadCueSelection: boolean, hasCueSelection: boolean): StyleScope {
    if (current === 'speaker') return current;
    return hadCueSelection === hasCueSelection ? current : defaultScopeFor(hasCueSelection);
}

/** 1-based document positions of cues carrying a per-cue style override. */
export function overridePositions(cues: Array<{ style?: CueStyle }>): number[] {
    return cues.flatMap((cue, index) => (isCueStyleEmpty(cue.style) ? [] : [index + 1]));
}
