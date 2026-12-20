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

// Editor topbar: literal port of the artifact header's fixed 28px-height
// button ladder (docs/design/artifact — Editor board). Kept separate from
// btnPrimary/btnSecondary/btnGhost above, whose padding-driven height is a
// deliberate choice for every other surface (see their own comments).
export const topbarIconBtn =
    'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-secondary transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-40';

/** Smaller (24px) icon button for panel headers (cue list search/add, etc.). */
export const iconBtn24 =
    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-secondary transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-40';

/** Pill-shaped filter/scope chip (cue list speaker filters, Properties scope buttons). */
export const chip = (pressed: boolean): string =>
    `inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 text-xs font-medium transition-colors ${
        pressed
            ? 'border-accent-border bg-accent-subtle text-ink'
            : 'border-line bg-surface-2 text-ink hover:bg-surface-3'
    }`;

export const topbarBtnSecondary =
    'inline-flex h-7 items-center justify-center gap-1.5 rounded-sm border border-line bg-surface-3 px-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60';

export const topbarBtnPrimary =
    'inline-flex h-7 items-center justify-center gap-1.5 rounded-sm border border-transparent bg-accent px-2.5 text-[13px] font-medium text-accent-fg transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60';
