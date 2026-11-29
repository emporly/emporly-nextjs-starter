import 'server-only';
import { createHash } from 'node:crypto';
import {
    createTransport,
    customersTokenRefresh,
    EmporlyError,
    type CustomerSessionData,
} from '@emporly/emporly-js';
import { getServerEnv } from './env';

export type RefreshOutcome =
    | { kind: 'unchanged' }
    | { kind: 'refreshed'; value: string }
    | { kind: 'signed_out' };

type Flight = {
    promise: Promise<RefreshOutcome>;
    settledAt: number | null;
};

const REFRESH_LEEWAY_MS = 60_000;
const REUSE_WINDOW_MS = 60_000;

// Proxy and route handlers are bundled separately, so the registry lives on globalThis to be shared.
const registryKey = Symbol.for('emporly.starter.sessionRefresh');
const globalRegistry = globalThis as typeof globalThis & {
    [registryKey]?: Map<string, Flight>;
};
const flights = (globalRegistry[registryKey] ??= new Map<string, Flight>());

export function parseSessionCookie(
    raw: string | undefined | null,
): CustomerSessionData | null {
    if (!raw) {
        return null;
    }

    try {
        const parsed = JSON.parse(raw) as Partial<CustomerSessionData>;

        if (
            typeof parsed.access_token === 'string' &&
            typeof parsed.refresh_token === 'string' &&
            typeof parsed.expires_at === 'string'
        ) {
            return {
                access_token: parsed.access_token,
                refresh_token: parsed.refresh_token,
                expires_at: parsed.expires_at,
            };
        }
    } catch {
        return null;
    }

    return null;
}

function needsRefresh(session: CustomerSessionData, now: number): boolean {
    const expiresAt = Date.parse(session.expires_at);

    return Number.isFinite(expiresAt) && expiresAt - now <= REFRESH_LEEWAY_MS;
}

function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

function forgetSettledFlights(now: number): void {
    for (const [key, flight] of flights) {
        if (
            flight.settledAt !== null &&
            now - flight.settledAt > REUSE_WINDOW_MS
        ) {
            flights.delete(key);
        }
    }
}

async function exchange(
    refreshToken: string,
    shopperIp: string | undefined,
): Promise<RefreshOutcome> {
    const env = getServerEnv();
    const transport = createTransport({
        token: env.privateToken,
        apiBase: env.apiBase,
        shopperIp,
    });

    try {
        const next = await customersTokenRefresh(transport, {
            refresh_token: refreshToken,
        });

        return {
            kind: 'refreshed',
            value: JSON.stringify({
                access_token: next.access_token,
                refresh_token: next.refresh_token,
                expires_at: next.expires_at,
            }),
        };
    } catch (error) {
        if (error instanceof EmporlyError && error.status === 401) {
            return { kind: 'signed_out' };
        }

        return { kind: 'unchanged' };
    }
}

/**
 * Rotates an expiring session at most once per refresh token: the API revokes the
 * whole sign-in on reuse, so parallel and slightly late requests with the old cookie share one result.
 */
export async function refreshSessionCookie(
    raw: string | undefined | null,
    options: { shopperIp?: string; now?: number } = {},
): Promise<RefreshOutcome> {
    const now = options.now ?? Date.now();
    const session = parseSessionCookie(raw);

    if (!session) {
        return raw ? { kind: 'signed_out' } : { kind: 'unchanged' };
    }

    forgetSettledFlights(now);

    const key = hashToken(session.refresh_token);
    const existing = flights.get(key);

    if (existing) {
        return existing.promise;
    }

    if (!needsRefresh(session, now)) {
        return { kind: 'unchanged' };
    }

    const flight: Flight = {
        promise: exchange(session.refresh_token, options.shopperIp),
        settledAt: null,
    };

    flights.set(key, flight);

    const outcome = await flight.promise;

    if (outcome.kind === 'unchanged') {
        flights.delete(key);
    } else {
        flight.settledAt = now;
    }

    return outcome;
}
