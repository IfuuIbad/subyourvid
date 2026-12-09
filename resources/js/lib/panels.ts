export interface PanelSizes {
    cueWidth: number;
    propertiesWidth: number;
    previewHeight: number;
}

export const defaultPanelSizes: PanelSizes = {
    cueWidth: 260,
    propertiesWidth: 300,
    previewHeight: 320,
};

const STORAGE_KEY = 'subyourvid.panels';

export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export function readPanelSizes(): PanelSizes {
    if (typeof window === 'undefined') return { ...defaultPanelSizes };
    try {
        const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<PanelSizes>;
        return {
            cueWidth: clamp(parsed.cueWidth ?? defaultPanelSizes.cueWidth, 180, 480),
            propertiesWidth: clamp(parsed.propertiesWidth ?? defaultPanelSizes.propertiesWidth, 220, 520),
            previewHeight: clamp(parsed.previewHeight ?? defaultPanelSizes.previewHeight, 160, 720),
        };
    } catch {
        return { ...defaultPanelSizes };
    }
}

export function savePanelSizes(sizes: PanelSizes): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sizes));
}
