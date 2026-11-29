import {
    createLiveClient,
    EmporlyError,
    type LiveClient,
    type Transport,
    type TransportRequest,
} from '@emporly/emporly-js';

const BROADCASTING_ROUTE = '/api/me/broadcasting';

/** Sends the SDK's GET me/broadcasting/config and POST me/broadcasting/auth to the starter's route handler. */
const broadcastingRouteTransport: Transport = {
    async request<T>(req: TransportRequest): Promise<T> {
        const res =
            req.method === 'GET'
                ? await fetch(BROADCASTING_ROUTE, { cache: 'no-store' })
                : await fetch(BROADCASTING_ROUTE, {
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

let client: LiveClient | null = null;

/** One live connection per tab; when the config cannot be read, the next caller starts over. */
export function browserLiveClient(): LiveClient {
    const created = (client ??= createLiveClient({
        transport: broadcastingRouteTransport,
        onError: () => {
            if (client === created) {
                client = null;
            }
        },
    }));

    return created;
}
