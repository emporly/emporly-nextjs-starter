import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonLdText } from '@/components/store/json-ld';
import { buildPageMetadata, formatTitle, robotsFor } from './seo';
import { siteUrl } from './site-url';

afterEach(() => {
    vi.unstubAllEnvs();
});

const defaults = {
    title: null,
    description: 'Default desc',
    image: null,
    noindex: false,
    robots: null,
    type: 'website' as const,
    site_name: 'Example Market',
    title_pattern: '{title} | {store}',
    organization: {
        name: 'Example Market',
        logo: null,
        description: null,
        email: null,
        telephone: null,
    },
};

const productSeo = {
    title: 'Sneakers | Example Market',
    description: 'All sneakers',
    image: 'https://cdn.example/img.jpg',
    noindex: false,
    robots: null,
    type: 'product' as const,
    site_name: 'Example Market',
};

describe('formatTitle', () => {
    it('applies the store pattern with its {store} placeholder', () => {
        expect(formatTitle('Catalog', defaults)).toBe(
            'Catalog | Example Market',
        );
        expect(
            formatTitle('Catalog', {
                ...defaults,
                title_pattern: '{title} - {store}',
            }),
        ).toBe('Catalog - Example Market');
    });

    it('gives the home page the store name alone', () => {
        expect(formatTitle(null, defaults)).toBe('Example Market');
        expect(formatTitle('Example Market', defaults)).toBe('Example Market');
    });
});

describe('buildPageMetadata', () => {
    it('uses the API title as is, so the store name never shows twice', () => {
        const meta = buildPageMetadata({
            seo: productSeo,
            defaults,
            fallbackTitle: 'Sneakers',
            path: '/products/sneakers',
        });

        expect(meta.title).toEqual({ absolute: 'Sneakers | Example Market' });
        expect(JSON.stringify(meta.title)).not.toContain(
            'Example Market | Example Market',
        );
    });

    it('patterns a bare page name exactly once', () => {
        const meta = buildPageMetadata({
            defaults,
            fallbackTitle: 'Services',
            path: '/services',
        });

        expect(meta.title).toEqual({ absolute: 'Services | Example Market' });
    });

    it('builds the canonical URL from NEXT_PUBLIC_SITE_URL', () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example/');

        const meta = buildPageMetadata({
            seo: productSeo,
            defaults,
            path: '/products/sneakers',
        });

        expect(meta.alternates).toEqual({
            canonical: 'https://shop.example/products/sneakers',
        });
    });

    it('maps the API robots value', () => {
        expect(
            buildPageMetadata({
                seo: {
                    ...productSeo,
                    noindex: true,
                    robots: 'noindex, nofollow',
                },
                defaults,
            }).robots,
        ).toEqual({ index: false, follow: false });
    });
});

describe('robotsFor', () => {
    it('keeps following links for noindex, follow and plain noindex', () => {
        expect(robotsFor('noindex, follow', true)).toEqual({
            index: false,
            follow: true,
        });
        expect(robotsFor(null, true)).toEqual({ index: false, follow: true });
    });

    it('stops following links for noindex, nofollow', () => {
        expect(robotsFor('noindex, nofollow', true)).toEqual({
            index: false,
            follow: false,
        });
    });

    it('says nothing for an indexable page', () => {
        expect(robotsFor(null, false)).toBeUndefined();
    });
});

describe('siteUrl', () => {
    it('trims the trailing slash', () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example///');

        expect(siteUrl()).toBe('https://shop.example');
    });

    it('refuses to fall back to localhost in production', () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
        vi.stubEnv('NODE_ENV', 'production');

        expect(() => siteUrl()).toThrow(/NEXT_PUBLIC_SITE_URL/);
    });

    it('falls back to localhost outside production', () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
        vi.stubEnv('NODE_ENV', 'development');

        expect(siteUrl()).toBe('http://localhost:3000');
    });
});

describe('jsonLdText', () => {
    it('escapes "<" so a value can never close the script tag', () => {
        const text = jsonLdText({ name: '</script><script>alert(1)</script>' });

        expect(text).not.toContain('<');
        expect(JSON.parse(text)).toEqual({
            name: '</script><script>alert(1)</script>',
        });
    });
});
