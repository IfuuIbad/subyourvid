import { setLocale, useLocale, useT, type Locale } from '../i18n';

export function LanguageToggle() {
    const locale = useLocale();
    const t = useT();
    const next: Locale = locale === 'id' ? 'en' : 'id';

    return (
        <button
            type="button"
            onClick={() => setLocale(next)}
            title={t('language.tooltip', { name: t(`language.${locale}`) })}
            className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
        >
            {t('language.label')}: {t(`language.${locale}`)}
        </button>
    );
}
