import { useRef } from 'react';

interface Props {
    orientation: 'vertical' | 'horizontal';
    label: string;
    /** Receives incremental pointer deltas (px) since the previous move. */
    onDelta: (delta: number) => void;
}

export function ResizeHandle({ orientation, label, onDelta }: Props) {
    const last = useRef(0);

    return (
        <div
            role="separator"
            aria-label={label}
            aria-orientation={orientation}
            title={label}
            className={
                orientation === 'vertical'
                    ? 'w-1 shrink-0 cursor-col-resize bg-line hover:bg-accent focus-visible:bg-accent'
                    : 'h-1 shrink-0 cursor-row-resize bg-line hover:bg-accent focus-visible:bg-accent'
            }
            onPointerDown={(event) => {
                last.current = orientation === 'vertical' ? event.clientX : event.clientY;
                event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const position = orientation === 'vertical' ? event.clientX : event.clientY;
                onDelta(position - last.current);
                last.current = position;
            }}
            onPointerUp={(event) => {
                event.currentTarget.releasePointerCapture(event.pointerId);
            }}
        />
    );
}
