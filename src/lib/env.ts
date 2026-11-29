import 'server-only';

export type ServerEnv = {
    privateToken: string;
    publicToken: string;
    apiHost: string;
    apiBase: string;
    siteUrl: string;
};

export type PublicEnv = {
    token: string;
    apiHost: string;
    apiBase: string;
    siteUrl: string;
};

const PUBLISHABLE_TOKEN_PREFIX = 'emp_pk_';

function stripTrailingSlash(url: string): string {
    return url.replace(/\/+$/, '');
}

function siteUrl(): string {
    return stripTrailingSlash(
        process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000',
    );
}

export function normalizeApiBase(raw: string): {
    apiHost: string;
    apiBase: string;
} {
    const clean = stripTrailingSlash(raw.trim());

    if (clean.endsWith('/api')) {
        return {
            apiHost: clean.slice(0, -4),
            apiBase: clean,
        };
    }

    return {
        apiHost: clean,
        apiBase: `${clean}/api`,
    };
}

export function getServerEnv(): ServerEnv {
    const privateToken = process.env.EMPORLY_PRIVATE_TOKEN?.trim() ?? '';
    const publicToken = process.env.NEXT_PUBLIC_EMPORLY_TOKEN?.trim() ?? '';
    const rawBase = process.env.EMPORLY_API_BASE?.trim() ?? '';

    if (!privateToken) {
        throw new Error('EMPORLY_PRIVATE_TOKEN is not configured.');
    }

    if (!rawBase) {
        throw new Error('EMPORLY_API_BASE is not configured.');
    }

    const { apiHost, apiBase } = normalizeApiBase(rawBase);

    return {
        privateToken,
        publicToken,
        apiHost,
        apiBase,
        siteUrl: siteUrl(),
    };
}

/**
 * The values handed to browser components. The token ends up in the page HTML,
 * so anything but a publishable key is refused.
 */
export function getPublicEnvSafe(): PublicEnv | null {
    const token = process.env.NEXT_PUBLIC_EMPORLY_TOKEN?.trim() ?? '';
    const rawBase = process.env.EMPORLY_API_BASE?.trim() ?? '';

    if (token !== '' && !token.startsWith(PUBLISHABLE_TOKEN_PREFIX)) {
        throw new Error(
            `NEXT_PUBLIC_EMPORLY_TOKEN must be a publishable key (${PUBLISHABLE_TOKEN_PREFIX}...). It is sent to every browser, so never put the private key there.`,
        );
    }

    if (!rawBase) {
        return null;
    }

    const { apiHost, apiBase } = normalizeApiBase(rawBase);

    return {
        token,
        apiHost,
        apiBase,
        siteUrl: siteUrl(),
    };
}
