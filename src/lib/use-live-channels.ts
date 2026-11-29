'use client';

import type { LiveSubscription } from '@emporly/emporly-js';
import { useEffect, useRef } from 'react';
import { browserLiveClient } from './live-client';

export function useLiveChannels<T>(
    channels: readonly string[],
    events: readonly string[],
    onEvent: (payload: T, event: string) => void,
): void {
    const handler = useRef(onEvent);
    const channelKey = channels.join('\n');
    const eventKey = events.join('\n');

    useEffect(() => {
        handler.current = onEvent;
    });

    useEffect(() => {
        const names = channelKey ? channelKey.split('\n') : [];
        const eventNames = eventKey ? eventKey.split('\n') : [];

        if (names.length === 0 || eventNames.length === 0) {
            return;
        }

        let subscriptions: LiveSubscription[] = [];
        let cancelled = false;

        void browserLiveClient().then((client) => {
            if (!client || cancelled) {
                return;
            }

            subscriptions = names.map((name) =>
                client.subscribe<T>(
                    name,
                    Object.fromEntries(
                        eventNames.map((event) => [
                            event,
                            (payload: T) => handler.current(payload, event),
                        ]),
                    ),
                ),
            );
        });

        return () => {
            cancelled = true;

            for (const subscription of subscriptions) {
                subscription.unsubscribe();
            }
        };
    }, [channelKey, eventKey]);
}
