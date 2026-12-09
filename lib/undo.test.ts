import { describe, expect, it } from 'vitest';

import { emptyStack, push, pushCoalesced, redo, undo, type UndoStack } from './undo';

describe('undo stack', () => {
    it('runs a 10-op sequence, undoes all the way back, then redoes all', () => {
        let state = 0;
        let stack: UndoStack<number> = emptyStack();
        for (let i = 1; i <= 10; i++) {
            const before = state;
            state += i;
            stack = push(stack, { label: `op${i}`, before, after: state });
        }
        expect(state).toBe(55);

        for (let i = 0; i < 10; i++) {
            const result = undo(stack, state);
            expect(result).not.toBeNull();
            stack = result!.stack;
            state = result!.state;
        }
        expect(state).toBe(0);
        expect(undo(stack, state)).toBeNull();

        for (let i = 1; i <= 10; i++) {
            const result = redo(stack, state);
            expect(result).not.toBeNull();
            stack = result!.stack;
            state = result!.state;
        }
        expect(state).toBe(55);
        expect(redo(stack, state)).toBeNull();
    });

    it('discards the redo branch when a new op is pushed', () => {
        let stack: UndoStack<number> = emptyStack();
        stack = push(stack, { label: 'a', before: 0, after: 1 });
        stack = push(stack, { label: 'b', before: 1, after: 2 });
        const undone = undo(stack, 2)!;
        stack = undone.stack;
        expect(stack.future).toHaveLength(1);

        stack = push(stack, { label: 'c', before: undone.state, after: 9 });
        expect(stack.future).toHaveLength(0);
        expect(undo(stack, 9)!.state).toBe(1);
    });
});

describe('pushCoalesced', () => {
    it('merges rapid text edits into one undo step and keeps the first before', () => {
        let stack: UndoStack<string> = emptyStack();
        stack = pushCoalesced(stack, { label: 'text:3', before: 'a', after: 'ab' }, 700, 1000);
        stack = pushCoalesced(stack, { label: 'text:3', before: 'ab', after: 'abc' }, 700, 1100);
        stack = pushCoalesced(stack, { label: 'text:3', before: 'abc', after: 'abcd' }, 700, 1200);
        expect(stack.past).toHaveLength(1);
        expect(stack.past[0].before).toBe('a');
        expect(stack.past[0].after).toBe('abcd');

        const undone = undo(stack, 'abcd')!;
        expect(undone.state).toBe('a');
        expect(redo(undone.stack, 'a')!.state).toBe('abcd');
    });

    it('starts a new entry after the window or when another edit intervenes', () => {
        let stack: UndoStack<string> = emptyStack();
        stack = pushCoalesced(stack, { label: 'text:3', before: 'a', after: 'ab' }, 700, 1000);
        stack = pushCoalesced(stack, { label: 'text:3', before: 'ab', after: 'abc' }, 700, 2000);
        expect(stack.past).toHaveLength(2);

        stack = pushCoalesced(stack, { label: 'text:3', before: 'abc', after: 'abcd' }, 700, 2100);
        stack = pushCoalesced(stack, { label: 'move cue', before: 'abcd', after: 'abcd' }, 700, 2150);
        stack = pushCoalesced(stack, { label: 'text:3', before: 'abcd', after: 'abcde' }, 700, 2200);
        expect(stack.past).toHaveLength(4);
    });
});
