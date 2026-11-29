import type {
    CategoryNode,
    MenuItem,
    PaginationMeta,
} from '@emporly/emporly-js';
import type { MetadataRoute } from 'next';
import { createServerEmporly } from '@/lib/emporly-server';
import { absoluteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

const PER_PAGE = 100;

type Entry = MetadataRoute.Sitemap[number];

async function everyPage<T>(
    load: (page: number) => Promise<{ data: T[]; meta: PaginationMeta }>,
): Promise<T[]> {
    const items: T[] = [];
    let page = 1;
    let lastPage = 1;

    do {
        const result = await load(page);
        items.push(...result.data);
        lastPage = result.meta.last_page;
        page += 1;
    } while (page <= lastPage);

    return items;
}

function categorySlugs(nodes: CategoryNode[]): string[] {
    return nodes.flatMap((node) => [
        node.slug,
        ...categorySlugs(node.children),
    ]);
}

function pageHandles(items: MenuItem[]): string[] {
    return items.flatMap((item) => [
        ...(item.type === 'page' && item.handle ? [item.handle] : []),
        ...pageHandles(item.children),
    ]);
}

function entry(
    path: string,
    changeFrequency: Entry['changeFrequency'],
    priority: number,
): Entry {
    return { url: absoluteUrl(path), changeFrequency, priority };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const { api } = await createServerEmporly();
    const [products, collections, posts, services, categories, menus, store] =
        await Promise.all([
            everyPage((page) =>
                api.products.list({ page, per_page: PER_PAGE }),
            ),
            everyPage((page) =>
                api.collections.list({ page, per_page: PER_PAGE }),
            ),
            everyPage((page) =>
                api.blog.posts.list({ page, per_page: PER_PAGE }),
            ),
            everyPage((page) =>
                api.services.list({ page, per_page: PER_PAGE }),
            ),
            api.categories.list(),
            api.menus.list(),
            api.store.get(),
        ]);
    const pages = new Set([
        ...pageHandles(menus.header),
        ...pageHandles(menus.footer),
    ]);

    return [
        entry('/', 'daily', 1),
        entry('/shop', 'daily', 0.9),
        ...(store.has_services ? [entry('/services', 'weekly', 0.8)] : []),
        ...(posts.length > 0 ? [entry('/blog', 'weekly', 0.7)] : []),
        ...products.map((product) =>
            entry(`/products/${product.slug}`, 'weekly', 0.8),
        ),
        ...services.map((service) =>
            entry(`/services/${service.slug}`, 'weekly', 0.8),
        ),
        ...categorySlugs(categories).map((slug) =>
            entry(`/categories/${slug}`, 'weekly', 0.7),
        ),
        ...collections.map((collection) =>
            entry(`/collections/${collection.slug}`, 'weekly', 0.7),
        ),
        ...posts.map((post) => entry(`/blog/${post.slug}`, 'monthly', 0.6)),
        ...[...pages].map((handle) =>
            entry(`/pages/${handle}`, 'monthly', 0.5),
        ),
        ...store.policies.map((policy) =>
            entry(`/policies/${policy.type}`, 'yearly', 0.3),
        ),
    ];
}
