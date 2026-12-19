// Shared editor button styles (impeccable pass): three tiers with consistent
// sizing, radius, hover/active/disabled states and visible focus rings.
// Primary = filled accent (one main action per surface), secondary = bordered
// for supporting actions, ghost = light toolbar/inline actions.

// radius-sm (6px) per docs/DESIGN.md: buttons/inputs/swatches/tooltip use
// radius-sm; radius-md (10px) is reserved for cards/menus/dialogs.
export const btnBase =
    'inline-flex select-none items-center justify-center gap-1.5 rounded-sm text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40';

/** Filled primary action. */
export const btnPrimary = `${btnBase} bg-accent px-3 py-1.5 text-accent-fg shadow-sm hover:bg-accent-hover`;

/** Bordered supporting action. */
export const btnSecondary = `${btnBase} border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent-border hover:bg-accent-subtle`;

/** Light toolbar/inline action. */
export const btnGhost = `${btnBase} px-2 py-1.5 text-muted hover:bg-surface hover:text-ink`;

/** Ghost action with destructive intent (delete). */
export const btnDanger = `${btnBase} px-2 py-1.5 text-muted hover:bg-danger/10 hover:text-danger`;

/** Compact toggle button (pressed state uses aria-pressed styling). */
export const btnToggle = (pressed: boolean): string =>
    `${btnBase} border px-2 py-1 tracking-wide uppercase ${
        pressed ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'
    }`;
