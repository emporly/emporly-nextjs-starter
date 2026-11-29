import type { Seo, StoreSeoDefaults } from '@emporly/emporly-js';
import type { Metadata } from 'next';

export function formatTitle(
    title: string | null | undefined,
    defaults: StoreSeoDefaults | null | undefined,
): string {
    const pattern = defaults?.title_pattern || '{title} | {site}';
    const siteName = defaults?.site_name || 'Online Store';

    if (!title) {
        return defaults?.title || siteName;
    }

    if (!pattern.includes('{title}')) {
        return `${title} | ${siteName}`;
    }

    return pattern.replace('{title}', title).replace('{site}', siteName);
}

export function buildPageMetadata(options: {
    seo?: Seo | null;
    defaults?: StoreSeoDefaults | null;
    fallbackTitle?: string;
    path?: string;
    siteUrl?: string;
}): Metadata {
    const { seo, defaults, fallbackTitle, path, siteUrl } = options;
    const title = formatTitle(seo?.title ?? fallbackTitle, defaults);
    const description = seo?.description ?? defaults?.description ?? undefined;
    const image = seo?.image ?? defaults?.image ?? undefined;
    const noindex = seo?.noindex ?? defaults?.noindex ?? false;
    const canonical =
        siteUrl && path
            ? `${siteUrl.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`
            : undefined;

    return {
        title,
        description,
        alternates: canonical ? { canonical } : undefined,
        robots: noindex ? { index: false, follow: true } : undefined,
        openGraph: {
            title,
            description,
            siteName: seo?.site_name ?? defaults?.site_name,
            type: seo?.type === 'article' ? 'article' : 'website',
            ...(image ? { images: [{ url: image }] } : {}),
            ...(canonical ? { url: canonical } : {}),
        },
    };
}
