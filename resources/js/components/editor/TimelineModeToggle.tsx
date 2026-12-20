import { useT } from '../../i18n';
import { btnToggle } from '../../lib/buttons';

export type TimelineMode = 'rows' | 'lanes';

interface Props {
    mode: TimelineMode;
    onChange: (mode: TimelineMode) => void;
}

/**
 * Rows/Lanes segmented switch for the timeline toolbar. The artifact has no
 * mode toggle of its own (there is no Editor mockup section in the design
 * artifact at all — see docs/qa/fidelity-proof/parity-table.md), so this is a
 * new control built from the same --sy- tokens and the existing btnToggle
 * style already used by the Snap/Frame grid buttons.
 */
export function TimelineModeToggle({ mode, onChange }: Props) {
    const t = useT();
    return (
        <div role="group" aria-label={t('timeline.mode.label')} className="flex items-center gap-1">
            <button
                type="button"
                data-timeline-mode="rows"
                aria-pressed={mode === 'rows'}
                onClick={() => onChange('rows')}
                className={btnToggle(mode === 'rows')}
            >
                {t('timeline.mode.rows')}
            </button>
            <button
                type="button"
                data-timeline-mode="lanes"
                aria-pressed={mode === 'lanes'}
                onClick={() => onChange('lanes')}
                className={btnToggle(mode === 'lanes')}
            >
                {t('timeline.mode.lanes')}
            </button>
        </div>
    );
}
