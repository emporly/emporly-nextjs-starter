const LOCAL_BASE = 'http://local.invalid';

/** A post sign-in target limited to this site; anything that could leave it falls back. */
export function localRedirectPath(
    value: string | string[] | undefined,
    fallback = '/account',
): string {
    if (typeof value !== 'string' || !value.startsWith('/')) {
        return fallback;
    }

    if (value.startsWith('//') || value.includes('\\')) {
        return fallback;
    }

    try {
        const url = new URL(value, LOCAL_BASE);

        if (url.origin !== LOCAL_BASE || url.pathname.startsWith('//')) {
            return fallback;
        }

        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return fallback;
    }
}
