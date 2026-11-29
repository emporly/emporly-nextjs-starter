const DEVELOPMENT_SITE_URL = 'http://localhost:3000';

export function siteUrl(): string {
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

    if (configured) {
        return configured.replace(/\/+$/, '');
    }

    if (process.env.NODE_ENV === 'production') {
        throw new Error(
            'NEXT_PUBLIC_SITE_URL is not set. Set it to the public origin of this website (for example https://shop.example.com) so canonical links, the sitemap and robots.txt point at it.',
        );
    }

    return DEVELOPMENT_SITE_URL;
}

export function absoluteUrl(path: string): string {
    return `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

/** The exact origin Emporly checks against the website's allowed origins when a frame is opened for this site. */
export function siteOrigin(): string {
    return new URL(siteUrl()).origin;
}
