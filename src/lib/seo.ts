import type { Seo, StoreSeoDefaults } from '@emporly/emporly-js';
import type { Metadata } from 'next';
import { absoluteUrl } from './site-url';

const DEFAULT_PATTERN = '{title} | {store}';

export function formatTitle(
    title: string | null | undefined,
    defaults: StoreSeoDefaults | null | undefined,
): string {
    const siteName = defaults?.site_name || 'Online store';

    if (!title || title === siteName) {
        return defaults?.title || siteName;
    }

    const pattern = defaults?.title_pattern?.includes('{title}')
        ? defaults.title_pattern
        : DEFAULT_PATTERN;

    return pattern
        .replace('{title}', title)
        .replace('{store}', siteName)
        .replace('{site}', siteName);
}

export function robotsFor(
    robots: Seo['robots'] | undefined,
    noindex: boolean,
): Metadata['robots'] {
    if (robots === 'noindex, nofollow') {
        return { index: false, follow: false };
    }

    if (robots === 'noindex, follow' || noindex) {
        return { index: false, follow: true };
    }

    return undefined;
}

// The API's seo.title already follows the store's title pattern, so it is used as is; only a bare page name gets the pattern.
export function buildPageMetadata(options: {
    seo?: Seo | null;
    defaults?: StoreSeoDefaults | null;
    fallbackTitle?: string;
    path?: string;
}): Metadata {
    const { seo, defaults, fallbackTitle, path } = options;
    const title = seo?.title || formatTitle(fallbackTitle, defaults);
    const description = seo?.description ?? defaults?.description ?? undefined;
    const image = seo?.image ?? defaults?.image ?? undefined;
    const canonical = path ? absoluteUrl(path) : undefined;

    return {
        title: { absolute: title },
        description,
        alternates: canonical ? { canonical } : undefined,
        robots: robotsFor(
            seo?.robots ?? defaults?.robots,
            seo?.noindex ?? defaults?.noindex ?? false,
        ),
        openGraph: {
            title,
            description,
            siteName: seo?.site_name ?? defaults?.site_name,
            type: seo?.type === 'article' ? 'article' : 'website',
            ...(image ? { images: [{ url: image }] } : {}),
            ...(canonical ? { url: canonical } : {}),
        },
        twitter: {
            card: image ? 'summary_large_image' : 'summary',
        },
    };
}
