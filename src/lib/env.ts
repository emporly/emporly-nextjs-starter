export type ServerEnv = {
    privateToken: string;
    publicToken: string;
    apiHost: string;
    apiBase: string;
    siteUrl: string;
    reverbKey: string | null;
};

export type PublicEnv = {
    token: string;
    apiHost: string;
    apiBase: string;
    reverbKey: string | null;
    siteUrl: string;
};

function stripTrailingSlash(url: string): string {
    return url.replace(/\/+$/, '');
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
        siteUrl: stripTrailingSlash(
            process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000',
        ),
        reverbKey: process.env.NEXT_PUBLIC_EMPORLY_REVERB_KEY?.trim() || null,
    };
}

export function getPublicEnvSafe(): PublicEnv | null {
    const token = process.env.NEXT_PUBLIC_EMPORLY_TOKEN?.trim() ?? '';
    const rawBase = process.env.EMPORLY_API_BASE?.trim() ?? '';

    if (!rawBase) {
        return null;
    }

    const { apiHost, apiBase } = normalizeApiBase(rawBase);

    return {
        token,
        apiHost,
        apiBase,
        reverbKey: process.env.NEXT_PUBLIC_EMPORLY_REVERB_KEY?.trim() || null,
        siteUrl: stripTrailingSlash(
            process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000',
        ),
    };
}
