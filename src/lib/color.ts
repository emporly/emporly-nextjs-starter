const DEFAULT_BRAND = '#2b2d31';
const DARK_MODE_INK = '#f2f1ee';

export function normalizeHex(hex: string | null | undefined): string {
    if (!hex) {
        return DEFAULT_BRAND;
    }

    const clean = hex.trim().replace(/^#/, '');

    if (/^[0-9a-f]{3}$/i.test(clean)) {
        return (
            '#' +
            clean
                .split('')
                .map((c) => c + c)
                .join('')
                .toLowerCase()
        );
    }

    if (/^[0-9a-f]{6}$/i.test(clean)) {
        return `#${clean.toLowerCase()}`;
    }

    return DEFAULT_BRAND;
}

export function relativeLuminance(hex: string): number {
    const clean = normalizeHex(hex).slice(1);
    const channels = [0, 2, 4].map((offset) => {
        const value =
            Number.parseInt(clean.slice(offset, offset + 2), 16) / 255;

        return value <= 0.03928
            ? value / 12.92
            : Math.pow((value + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function readableForeground(hex: string): string {
    return relativeLuminance(hex) > 0.36 ? '#2b2d31' : '#ffffff';
}

export function storeThemeStyleText(
    brandColor: string | null | undefined,
): string {
    const brand = normalizeHex(brandColor);
    const brandForeground = readableForeground(brand);
    const darkBrand = relativeLuminance(brand) < 0.04 ? DARK_MODE_INK : brand;
    const darkBrandForeground = readableForeground(darkBrand);

    return `:root { --brand: ${brand}; --brand-foreground: ${brandForeground}; --brand-soft: color-mix(in oklab, ${brand} 10%, white); }
.dark { --brand: ${darkBrand}; --brand-foreground: ${darkBrandForeground}; --brand-soft: color-mix(in oklab, ${darkBrand} 16%, transparent); }`;
}
