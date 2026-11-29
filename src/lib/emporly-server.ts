import 'server-only';
import {
    createCartHelper,
    createCustomerSession,
    createOnlineStoreClient,
    createTransport,
    type CartHelper,
    type CustomerSessionManager,
    type OnlineStoreClient,
    type SdkStorage,
} from '@emporly/emporly-js';
import { cookies, headers } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';
import { cache } from 'react';
import {
    CART_COOKIE_NAME,
    SESSION_COOKIE_NAME,
    applyCookieChanges,
    createCookieStorage,
    type RequestCookieStore,
} from './cookies';
import { getServerEnv, type ServerEnv } from './env';
import { parseShopperLocale } from './money';
import { clientIp, isSecureRequest } from './request-info';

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

/**
 * A session that sends the stored access token as it is and never refreshes:
 * the proxy rotates tokens once per request, and a second refresh with the same
 * refresh token makes the API revoke the whole sign-in.
 */
function readOnlySession(base: CustomerSessionManager): CustomerSessionManager {
    return {
        ...base,
        accessToken: async () => (await base.get())?.access_token ?? null,
        refresh: async () => null,
        refreshOnUnauthorized: async () => null,
    };
}

export function createEmporlyClients(
    env: ServerEnv,
    storage: SdkStorage,
    shopperIp: string | undefined,
): Pick<ServerEmporly, 'session' | 'api' | 'cart'> {
    const session = readOnlySession(
        createCustomerSession({ storage, key: SESSION_COOKIE_NAME }),
    );
    const transport = createTransport({
        token: env.privateToken,
        apiBase: env.apiBase,
        shopperIp,
        customerSession: session,
    });

    return {
        session,
        api: createOnlineStoreClient(transport),
        cart: createCartHelper({ transport, storage, key: CART_COOKIE_NAME }),
    };
}

function buildServerEmporly(
    readCookie: (name: string) => string | undefined,
    headerList: Headers,
): ServerEmporly {
    const env = getServerEnv();
    const cookieStore = createCookieStorage({
        [SESSION_COOKIE_NAME]: readCookie(SESSION_COOKIE_NAME),
        [CART_COOKIE_NAME]: readCookie(CART_COOKIE_NAME),
    });
    const shopperIp = clientIp(headerList);

    return {
        env,
        shopperIp,
        locale: parseShopperLocale(headerList.get('accept-language')),
        secureCookies: isSecureRequest(headerList),
        cookieStore,
        ...createEmporlyClients(env, cookieStore.storage, shopperIp),
    };
}

/** One shared, read only Emporly context for every server component of a request. */
export const createServerEmporly = cache(async (): Promise<ServerEmporly> => {
    const [cookieJar, headerList] = await Promise.all([cookies(), headers()]);

    return buildServerEmporly((name) => cookieJar.get(name)?.value, headerList);
});

export function createRouteEmporly(request: NextRequest): ServerEmporly {
    return buildServerEmporly(
        (name) => request.cookies.get(name)?.value,
        request.headers,
    );
}

export function applyEmporlyCookies(
    response: NextResponse,
    ctx: Pick<ServerEmporly, 'cookieStore' | 'secureCookies'>,
): NextResponse {
    return applyCookieChanges(
        response,
        ctx.cookieStore.changes(),
        ctx.secureCookies,
    );
}
