import type { MetadataRoute } from 'next';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = (
        process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000'
    ).replace(/\/+$/, '');

    const urls: MetadataRoute.Sitemap = [
        { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1 },
        { url: `${siteUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
        {
            url: `${siteUrl}/services`,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    ];

    try {
        const ctx = await createServerEmporly();
        const [products, categories, collections, posts] = await Promise.all([
            ctx.api.products.list({ per_page: 50 }).catch(() => ({ data: [] })),
            ctx.api.categories.list().catch(() => []),
            ctx.api.collections
                .list({ per_page: 50 })
                .catch(() => ({ data: [] })),
            ctx.api.blog.posts
                .list({ per_page: 50 })
                .catch(() => ({ data: [] })),
        ]);

        for (const p of products.data) {
            urls.push({
                url: `${siteUrl}/products/${p.slug}`,
                changeFrequency: 'weekly',
                priority: 0.8,
            });
        }

        for (const c of categories) {
            urls.push({
                url: `${siteUrl}/categories/${c.slug}`,
                changeFrequency: 'weekly',
                priority: 0.7,
            });
        }

        for (const col of collections.data) {
            urls.push({
                url: `${siteUrl}/collections/${col.slug}`,
                changeFrequency: 'weekly',
                priority: 0.7,
            });
        }

        for (const post of posts.data) {
            urls.push({
                url: `${siteUrl}/blog/${post.slug}`,
                changeFrequency: 'monthly',
                priority: 0.6,
            });
        }
    } catch {
        // Fallback to core static entries if API credentials are unset.
    }

    return urls;
}
