import { describe, expect, it } from 'vitest';

import { DEFAULT_AVATAR_SIZE, defaultAvatarPosition, effectiveDisplayMode, speakingWindow } from './avatar';

describe('effectiveDisplayMode', () => {
    it('falls back avatar mode to a name tag without an uploaded image', () => {
        expect(effectiveDisplayMode('avatar', false)).toBe('name');
    });

    it('keeps avatar mode once an image is uploaded', () => {
        expect(effectiveDisplayMode('avatar', true)).toBe('avatar');
    });

    it('leaves name and subtitle modes untouched either way', () => {
        expect(effectiveDisplayMode('name', false)).toBe('name');
        expect(effectiveDisplayMode('subtitle', true)).toBe('subtitle');
    });
});

describe('defaultAvatarPosition', () => {
    it('sits in the bottom-right corner, inset by the safe margin plus half its own size', () => {
        expect(defaultAvatarPosition(DEFAULT_AVATAR_SIZE)).toEqual({ x: 0.815, y: 0.815 });
    });

    it('insets more for a larger avatar so its edge still respects the safe area', () => {
        expect(defaultAvatarPosition(0.3)).toEqual({ x: 0.8, y: 0.8 });
    });
});

describe('speakingWindow', () => {
    const cues = [
        { startFrame: 0, endFrame: 30, speakerId: 1 },
        { startFrame: 30, endFrame: 60, speakerId: 1 },
        { startFrame: 90, endFrame: 120, speakerId: 1 },
        { startFrame: 0, endFrame: 120, speakerId: 2 },
    ];

    it('reports inactive outside every one of the speaker’s cues', () => {
        expect(speakingWindow(cues, 1, 75)).toEqual({ active: false, elapsedFrames: 0, remainingFrames: 0 });
    });

    it('merges adjacent cues into one contiguous run', () => {
        expect(speakingWindow(cues, 1, 45)).toEqual({ active: true, elapsedFrames: 45, remainingFrames: 15 });
    });

    it('starts a fresh run after a gap', () => {
        expect(speakingWindow(cues, 1, 100)).toEqual({ active: true, elapsedFrames: 10, remainingFrames: 20 });
    });

    it('ignores cues belonging to another speaker', () => {
        expect(speakingWindow(cues, 3, 10)).toEqual({ active: false, elapsedFrames: 0, remainingFrames: 0 });
    });
});
