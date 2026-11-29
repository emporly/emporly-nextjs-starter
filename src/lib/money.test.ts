import { describe, expect, it } from 'vitest';
import { discountPercent, formatMoney, parseShopperLocale } from './money';

describe('money formatting', () => {
    it('formats amounts in shopper locale using API currency', () => {
        const eur = formatMoney('1250.50', 'EUR', 'de-DE');
        const usd = formatMoney('49.00', 'USD', 'en-US');
        const jpy = formatMoney('1500', 'JPY', 'ja-JP');

        expect(eur).toContain('1.250,50');
        expect(usd).toContain('$49.00');
        expect(jpy).toContain('1,500');
    });

    it('returns non-numeric strings unchanged', () => {
        expect(formatMoney('N/A', 'USD', 'en-US')).toBe('N/A');
    });

    it('computes discount percentages', () => {
        expect(discountPercent('75.00', '100.00')).toBe(25);
        expect(discountPercent('100.00', '100.00')).toBeNull();
        expect(discountPercent('100.00', null)).toBeNull();
    });

    it('parses Accept-Language headers safely', () => {
        expect(parseShopperLocale('fr-CA,fr;q=0.9,en;q=0.8')).toBe('fr-CA');
        expect(parseShopperLocale(undefined)).toBe('en');
        expect(parseShopperLocale('invalid_locale!!!')).toBe('en');
    });
});
