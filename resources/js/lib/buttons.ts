// Shared editor button styles (impeccable pass): three tiers with consistent
// sizing, radius, hover/active/disabled states and visible focus rings.
// Primary = filled accent (one main action per surface), secondary = bordered
// for supporting actions, ghost = light toolbar/inline actions.

// Colors + type ported literal from the artifact's Button component
// (docs/design/artifact — Components board): radius-sm (6px) · text-sm/medium
// (13px, the spec's button size) · press = scale(0.98). Height stays
// padding-driven (not the artifact's fixed 28/32/36 ladder) so editor
// toolbar density is untouched — see docs/qa/fidelity-proof/parity-table.md.
export const btnBase =
    'inline-flex select-none items-center justify-center gap-1.5 rounded-sm text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40';

/** Filled primary action. */
export const btnPrimary = `${btnBase} bg-accent px-3 py-1.5 text-accent-fg shadow-sm hover:bg-accent-hover`;

/** Bordered supporting action. */
export const btnSecondary = `${btnBase} border border-line bg-surface-3 px-3 py-1.5 text-ink hover:border-strong hover:bg-surface-4`;

/** Light toolbar/inline action. */
export const btnGhost = `${btnBase} px-2 py-1.5 text-secondary hover:bg-surface-3 hover:text-ink`;

/** Solid destructive action (dialog confirms, e.g. "Hapus proyek"). */
export const btnDangerSolid = `${btnBase} bg-danger-solid px-3 py-1.5 text-white hover:bg-danger-hover`;

/** Ghost action with destructive intent (inline delete icon). */
export const btnDanger = `${btnBase} px-2 py-1.5 text-muted hover:bg-danger/10 hover:text-danger`;

/** Compact toggle button (pressed state uses aria-pressed styling). */
export const btnToggle = (pressed: boolean): string =>
    `${btnBase} border px-2 py-1 tracking-wide uppercase ${
        pressed ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'
    }`;
