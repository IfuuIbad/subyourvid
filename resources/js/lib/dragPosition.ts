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

// Corner-handle resize (Skala field's on-canvas counterpart): grabbing the
// selected cue's bottom-right corner scales it, same clamp as the Skala input.
export const HANDLE_HIT_RADIUS = 10;
export const MIN_SCALE = 0.1;
export const MAX_SCALE = 4;

/** Bottom-right corner of a box, in the same px space as the box itself. */
export function handlePoint(box: Box): { x: number; y: number } {
    return { x: box.left + box.width, y: box.top + box.height };
}

/** Whether a pointer point is within the resize-handle's hit radius of a box's corner. */
export function hitTestHandle(px: number, py: number, box: Box | undefined): boolean {
    if (!box) return false;
    const { x, y } = handlePoint(box);
    return Math.abs(px - x) <= HANDLE_HIT_RADIUS && Math.abs(py - y) <= HANDLE_HIT_RADIUS;
}

export function distanceFromBoxCenter(px: number, py: number, box: Box): number {
    return Math.hypot(px - (box.left + box.width / 2), py - (box.top + box.height / 2));
}

/** New scale for a corner-handle drag: ratio of current to initial distance from the box center, times the starting scale, clamped like the Skala field. */
export function scaleFromHandleDrag(
    px: number,
    py: number,
    box: Box,
    startScale: number,
    startDistance: number,
): number {
    const distance = distanceFromBoxCenter(px, py, box);
    const scale = startScale * (distance / Math.max(startDistance, 1));
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}
