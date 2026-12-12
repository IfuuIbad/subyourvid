import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';

export interface ContextMenuItem {
    label: string;
    onSelect: () => void;
    /** Destructive action: red label. */
    danger?: boolean;
    /** Renders a divider above this item. */
    separatorBefore?: boolean;
}

/** Estimated menu footprint, used to keep it on screen near viewport edges. */
const MENU_WIDTH = 200;
const ITEM_HEIGHT = 32;

/**
 * Right-click menu anchored at the cursor. Roving focus via arrow keys, Enter
 * activates, Esc or any outside click closes. Menus are transient UI: the menu
 * closes before the action runs so the mutation repaints the panel cleanly.
 */
export function ContextMenu({
    x,
    y,
    label,
    items,
    onClose,
}: {
    x: number;
    y: number;
    label: string;
    items: ContextMenuItem[];
    onClose: () => void;
}) {
    const menuRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

    useEffect(() => {
        const onPointerDown = (event: PointerEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) onClose();
        };
        window.addEventListener('pointerdown', onPointerDown);
        return () => window.removeEventListener('pointerdown', onPointerDown);
    }, [onClose]);

    const onKeyDown = (event: ReactKeyboardEvent) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose();
            return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        event.stopPropagation();
        const buttons = itemRefs.current.filter((button): button is HTMLButtonElement => button !== null);
        if (buttons.length === 0) return;
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next =
            event.key === 'ArrowDown'
                ? (current + 1) % buttons.length
                : (current - 1 + buttons.length) % buttons.length;
        buttons[next]?.focus();
    };

    const height = ITEM_HEIGHT * items.length + 8;
    const left = Math.max(4, Math.min(x, window.innerWidth - MENU_WIDTH));
    const top = Math.max(4, Math.min(y, window.innerHeight - height));

    return (
        <div
            ref={menuRef}
            role="menu"
            aria-label={label}
            data-context-menu
            onKeyDown={onKeyDown}
            className="fixed z-50 min-w-48 rounded-md border border-line bg-panel py-1 shadow-xl"
            style={{ left, top }}
        >
            {items.map((item, index) => (
                <div key={item.label}>
                    {item.separatorBefore && <div role="separator" className="my-1 h-px bg-line" />}
                    <button
                        ref={(button) => {
                            itemRefs.current[index] = button;
                        }}
                        type="button"
                        role="menuitem"
                        autoFocus={index === 0}
                        onClick={() => {
                            onClose();
                            item.onSelect();
                        }}
                        className={`flex w-full items-center px-3 py-1.5 text-left text-sm hover:bg-accent/15 focus:bg-accent/15 focus:outline-none ${
                            item.danger ? 'text-red-500 hover:bg-red-500/15 focus:bg-red-500/15' : 'text-ink'
                        }`}
                    >
                        {item.label}
                    </button>
                </div>
            ))}
        </div>
    );
}
