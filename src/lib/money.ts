export function parseShopperLocale(
    acceptLanguage: string | null | undefined,
): string {
    if (!acceptLanguage) {
        return 'en';
    }

    const first = acceptLanguage.split(',')[0]?.split(';')[0]?.trim();

    if (!first) {
        return 'en';
    }

    try {
        const [canonical] = Intl.getCanonicalLocales(first);

        return canonical ?? 'en';
    } catch {
        return 'en';
    }
}

export function formatMoney(
    amount: string | number,
    currency: string,
    locale = 'en',
): string {
    const value = typeof amount === 'number' ? amount : Number(amount);

    if (!Number.isFinite(value)) {
        return String(amount);
    }

    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency,
        }).format(value);
    } catch {
        return `${currency} ${value.toFixed(2)}`;
    }
}

export function discountPercent(
    price: string | number,
    compareAt: string | number | null | undefined,
): number | null {
    if (compareAt === null || compareAt === undefined || compareAt === '') {
        return null;
    }

    const now = Number(price);
    const was = Number(compareAt);

    if (
        !Number.isFinite(now) ||
        !Number.isFinite(was) ||
        was <= now ||
        was <= 0
    ) {
        return null;
    }

    const percent = Math.round(((was - now) / was) * 100);

    return percent > 0 ? percent : null;
}
