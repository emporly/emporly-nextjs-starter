import {
    createAccountFrame,
    createCheckoutFrame,
    EmporlyError,
    type Transport,
    type TransportRequest,
} from '@emporly/emporly-js';
import type { PublicEnv } from './env';

// The cart id and secret stay in the httpOnly cookie; /api/checkout reads them there and ignores this placeholder.
const COOKIE_CART = { id: 'cookie' };

export function createNextFrameTransport(): Transport {
    return {
        async request<T>(req: TransportRequest): Promise<T> {
            let url = '';

            if (req.path === '/checkout-sessions') {
                url = '/api/checkout';
            } else if (req.path === '/me/actions') {
                url = '/api/me/actions';
            } else {
                throw new Error(`Unsupported browser bridge path: ${req.path}`);
            }

            const res = await fetch(url, {
                method: req.method,
                headers: { 'Content-Type': 'application/json' },
                body: req.body ? JSON.stringify(req.body) : undefined,
            });

            const json = (await res.json().catch(() => ({}))) as Record<
                string,
                unknown
            >;

            if (!res.ok) {
                throw new EmporlyError(res.status, json);
            }

            return json as T;
        },
    };
}

export function createBrowserAccountFrame(publicEnv: PublicEnv) {
    return createAccountFrame({
        token: publicEnv.token,
        apiBase: publicEnv.apiBase,
        transport: createNextFrameTransport(),
    });
}

export function createBrowserCheckoutFrame(
    publicEnv: PublicEnv,
    onCleared: () => Promise<void> | void,
) {
    return createCheckoutFrame({
        apiBase: publicEnv.apiBase,
        transport: createNextFrameTransport(),
        cart: {
            current: async () => COOKIE_CART,
            clear: async () => {
                await fetch('/api/cart', { method: 'DELETE' });
                await onCleared();
            },
        },
    });
}
