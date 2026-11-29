import type { SdkStorage } from '@emporly/emporly-js';
import type { NextResponse } from 'next/server';

export const SESSION_COOKIE_NAME = 'emporly_session';
export const CART_COOKIE_NAME = 'emporly_cart';

export type CookieChange = {
    name: string;
    value: string | null;
};

export type RequestCookieStore = {
    storage: SdkStorage;
    changes: () => CookieChange[];
};

export function createCookieStorage(
    initial: Record<string, string | undefined>,
): RequestCookieStore {
    const values = new Map<string, string>();
    const dirty = new Map<string, string | null>();

    for (const [key, value] of Object.entries(initial)) {
        if (typeof value === 'string' && value.length > 0) {
            values.set(key, value);
        }
    }

    return {
        storage: {
            get(key: string) {
                return values.get(key) ?? null;
            },
            set(key: string, value: string) {
                values.set(key, value);
                dirty.set(key, value);
            },
            remove(key: string) {
                values.delete(key);
                dirty.set(key, null);
            },
        },
        changes() {
            return Array.from(dirty.entries()).map(([name, value]) => ({
                name,
                value,
            }));
        },
    };
}

export function cookieAttributes(secure: boolean) {
    return {
        httpOnly: true,
        secure,
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
    };
}

export function applyCookieChanges(
    response: NextResponse,
    changes: CookieChange[],
    secure: boolean,
): NextResponse {
    const attrs = cookieAttributes(secure);

    for (const change of changes) {
        if (change.value === null) {
            response.cookies.set(change.name, '', { ...attrs, maxAge: 0 });
        } else {
            response.cookies.set(change.name, change.value, attrs);
        }
    }

    return response;
}
