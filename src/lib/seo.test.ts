import { describe, expect, it } from 'vitest';
import { buildPageMetadata, formatTitle } from './seo';

describe('seo helpers', () => {
    it('formats page titles using store title pattern', () => {
        const defaults = {
            title: 'Fallback Store',
            description: 'Default desc',
            image: null,
            noindex: false,
            robots: null,
            type: 'website' as const,
            site_name: 'Example Market',
            title_pattern: '{title} - {site}',
            organization: {
                name: 'Example Market',
                logo: null,
                description: null,
                email: null,
                telephone: null,
            },
        };

        expect(formatTitle('Catalog', defaults)).toBe(
            'Catalog - Example Market',
        );
        expect(formatTitle(null, defaults)).toBe('Fallback Store');
    });

    it('builds Next.js metadata with canonical and robots', () => {
        const meta = buildPageMetadata({
            seo: {
                title: 'Sneakers',
                description: 'All sneakers',
                image: 'https://cdn.example/img.jpg',
                noindex: true,
                robots: 'noindex, nofollow',
                type: 'product',
                site_name: 'Demo',
            },
            path: '/products/sneakers',
            siteUrl: 'https://shop.example',
        });

        expect(meta.alternates).toEqual({
            canonical: 'https://shop.example/products/sneakers',
        });
        expect(meta.robots).toEqual({ index: false, follow: true });
    });
});
