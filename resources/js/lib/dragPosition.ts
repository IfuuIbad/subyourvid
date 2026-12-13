// Drag-to-position math for the preview canvas: safe-area clamp + snap to
// center/thirds, and hit-testing against the last-drawn cue boxes. Mirrors
// the approved mockup (docs/qa/design/drag-position-mockup.html).

export const SAFE_AREA_MARGIN = 0.05;
export const SNAP_THRESHOLD = 0.02;
export const SNAP_TARGETS: readonly number[] = [1 / 3, 0.5, 2 / 3];

export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

export function clampRatio(value: number): number {
    return Math.min(1 - SAFE_AREA_MARGIN, Math.max(SAFE_AREA_MARGIN, value));
}

export function snapRatio(value: number): number {
    for (const target of SNAP_TARGETS) {
        if (Math.abs(value - target) < SNAP_THRESHOLD) return target;
    }
    return value;
}

/** Pointer position (viewport px) -> clamped, snapped frame ratio. */
export function ratioFromPointer(
    clientX: number,
    clientY: number,
    rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
    return {
        x: snapRatio(clampRatio((clientX - rect.left) / rect.width)),
        y: snapRatio(clampRatio((clientY - rect.top) / rect.height)),
    };
}

/** Topmost (last-matching) cue box containing the point, if any. */
export function hitTestCue(px: number, py: number, boxes: ReadonlyMap<number, Box>): number | null {
    let hit: number | null = null;
    for (const [id, box] of boxes) {
        if (px >= box.left && px <= box.left + box.width && py >= box.top && py <= box.top + box.height) hit = id;
    }
    return hit;
}
