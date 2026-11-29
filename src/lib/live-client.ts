import {
    createLiveClient,
    EmporlyError,
    type BroadcastingConfig,
    type LiveClient,
    type Transport,
    type TransportRequest,
} from '@emporly/emporly-js';

const BROADCASTING_ROUTE = '/api/me/broadcasting';

const broadcastAuthTransport: Transport = {
    async request<T>(req: TransportRequest): Promise<T> {
        const res = await fetch(BROADCASTING_ROUTE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body ?? {}),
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

let connecting: Promise<LiveClient | null> | null = null;

async function connect(): Promise<LiveClient | null> {
    const res = await fetch(BROADCASTING_ROUTE, { cache: 'no-store' });

    if (!res.ok) {
        return null;
    }

    const config = (await res.json()) as BroadcastingConfig;

    return createLiveClient({
        transport: broadcastAuthTransport,
        key: config.key,
        wsHost: config.host,
        wsPort: config.port,
        wssPort: config.port,
        forceTLS: config.scheme === 'https',
    });
}

/** One live connection per tab, configured from GET me/broadcasting/config through the starter's route handler. */
export function browserLiveClient(): Promise<LiveClient | null> {
    connecting ??= connect()
        .catch(() => null)
        .then((client) => {
            if (!client) {
                connecting = null;
            }

            return client;
        });

    return connecting;
}
