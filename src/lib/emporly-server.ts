import {
    createCartHelper,
    createCustomerSession,
    createOnlineStoreClient,
    createTransport,
    type CartHelper,
    type CustomerSessionManager,
    type OnlineStoreClient,
} from '@emporly/emporly-js';
import { cookies, headers } from 'next/headers';
import type { NextResponse } from 'next/server';
import {
    CART_COOKIE_NAME,
    SESSION_COOKIE_NAME,
    cookieAttributes,
    createCookieStorage,
    type RequestCookieStore,
} from './cookies';
import { getServerEnv, type ServerEnv } from './env';
import { parseShopperLocale } from './money';

export type ServerEmporly = {
    env: ServerEnv;
    shopperIp: string | undefined;
    locale: string;
    secureCookies: boolean;
    cookieStore: RequestCookieStore;
    session: CustomerSessionManager;
    api: OnlineStoreClient;
    cart: CartHelper;
};

function extractClientIp(headerList: Headers): string | undefined {
    const forwarded = headerList.get('x-forwarded-for');

    if (forwarded) {
        const first = forwarded.split(',')[0]?.trim();

        if (first) {
            return first;
        }
    }

    return headerList.get('x-real-ip')?.trim() || undefined;
}

function isSecureOrigin(headerList: Headers): boolean {
    if (process.env.COOKIE_SECURE === 'true') {
        return true;
    }

    const proto = headerList.get('x-forwarded-proto');

    if (proto) {
        return proto.split(',')[0]?.trim() === 'https';
    }

    const host = headerList.get('host') ?? '';

    if (
        host.startsWith('localhost') ||
        host.startsWith('127.0.0.1') ||
        host.startsWith('[::1]')
    ) {
        return false;
    }

    return process.env.NODE_ENV === 'production';
}

export async function createServerEmporly(): Promise<ServerEmporly> {
    const env = getServerEnv();
    const [cookieJar, headerList] = await Promise.all([cookies(), headers()]);

    const cookieStore = createCookieStorage({
        [SESSION_COOKIE_NAME]: cookieJar.get(SESSION_COOKIE_NAME)?.value,
        [CART_COOKIE_NAME]: cookieJar.get(CART_COOKIE_NAME)?.value,
    });

    const session = createCustomerSession({
        storage: cookieStore.storage,
        key: SESSION_COOKIE_NAME,
    });

    const shopperIp = extractClientIp(headerList);
    const transport = createTransport({
        token: env.privateToken,
        apiBase: env.apiBase,
        shopperIp,
        customerSession: session,
    });

    const api = createOnlineStoreClient(transport);
    const cart = createCartHelper({
        transport,
        storage: cookieStore.storage,
        key: CART_COOKIE_NAME,
    });

    return {
        env,
        shopperIp,
        locale: parseShopperLocale(headerList.get('accept-language')),
        secureCookies: isSecureOrigin(headerList),
        cookieStore,
        session,
        api,
        cart,
    };
}

export function applyEmporlyCookies(
    response: NextResponse,
    ctx: Pick<ServerEmporly, 'cookieStore' | 'secureCookies'>,
): NextResponse {
    const attrs = cookieAttributes(ctx.secureCookies);

    for (const change of ctx.cookieStore.changes()) {
        if (change.value === null) {
            response.cookies.set(change.name, '', {
                ...attrs,
                maxAge: 0,
            });
        } else {
            response.cookies.set(change.name, change.value, attrs);
        }
    }

    return response;
}
