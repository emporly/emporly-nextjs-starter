import type { ProductDetail } from '@emporly/emporly-js';
import { describe, expect, it } from 'vitest';
import { plainText, productJsonLd } from './structured-data';

const money = (amount: string) => ({ amount, currency: 'EUR' });

const product: ProductDetail = {
    id: 1,
    slug: 'lamp',
    name: 'Desk lamp',
    description_html: '<p>Warm &amp; bright</p>',
    price: money('20.00'),
    compare_at_price: null,
    sale_ends_at: null,
    in_stock: true,
    sku: 'LAMP',
    gtin: '0001',
    cover_image: null,
    images: [
        {
            id: 1,
            url: 'https://cdn.example/l.jpg',
            thumb_url: 'https://cdn.example/t.jpg',
            alt: 'Lamp',
        },
    ],
    category: { name: 'Lighting', slug: 'lighting' },
    category_trail: [],
    brand: { name: 'Brightco', slug: 'brightco' },
    specs: [],
    cod_available: false,
    seller: { name: 'Example Store', slug: 'example' },
    store: { id: 1, slug: 'example', name: 'Example Store' },
    has_return_policy: false,
    options: [{ name: 'Color', values: ['Red', 'Blue'] }],
    variants: [
        {
            id: 1,
            option_values: ['Red'],
            label: 'Red',
            sku: null,
            gtin: null,
            image: null,
            price: money('20.00'),
            compare_at_price: null,
            in_stock: false,
        },
        {
            id: 2,
            option_values: ['Blue'],
            label: 'Blue',
            sku: null,
            gtin: null,
            image: null,
            price: money('25.50'),
            compare_at_price: null,
            in_stock: true,
        },
    ],
    review_count: 2,
    average_rating: 4.5,
    rating_counts: [],
    seo: {
        title: null,
        description: null,
        image: null,
        noindex: false,
        robots: null,
        type: 'product',
        site_name: 'Example Store',
    },
    urls: { product: null },
};

describe('productJsonLd', () => {
    it('describes variants as an AggregateOffer with the price range', () => {
        const data = productJsonLd(
            product,
            [],
            'https://shop.example/products/lamp',
        );

        expect(data.offers).toMatchObject({
            '@type': 'AggregateOffer',
            lowPrice: '20.00',
            highPrice: '25.50',
            offerCount: 2,
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            seller: { '@type': 'Organization', name: 'Example Store' },
        });
        expect(data.brand).toEqual({ '@type': 'Brand', name: 'Brightco' });
        expect(data.description).toBe('Warm & bright');
        expect(data.aggregateRating).toMatchObject({
            ratingValue: 4.5,
            reviewCount: 2,
        });
        expect(data.gtin).toBeUndefined();
    });

    it('uses a single Offer and the product GTIN without variants', () => {
        const data = productJsonLd(
            { ...product, options: null, variants: [] },
            [],
            'https://shop.example/products/lamp',
        );

        expect(data.offers).toMatchObject({ '@type': 'Offer', price: '20.00' });
        expect(data.gtin).toBe('0001');
    });
});

describe('plainText', () => {
    it('strips tags and decodes common entities', () => {
        expect(plainText('<h2>Hi</h2><p>a &lt;b&gt;</p>')).toBe('Hi a <b>');
    });
});
