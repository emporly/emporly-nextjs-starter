'use client';

import {
    subscribeChannel,
    type ConversationMessage,
    type Transport,
    type TransportRequest,
} from '@emporly/emporly-js';
import { Loader2, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { MessageList } from './message-list';
import { readApiError, useStore } from './store-context';

export function MessageThreadClient({
    conversationId,
    threadChannel,
    initialMessages,
    disabledReason,
}: {
    conversationId: number;
    threadChannel: string;
    initialMessages: ConversationMessage[];
    disabledReason: string | null;
}) {
    const { publicEnv } = useStore();
    const [messages, setMessages] = useState(initialMessages);
    const [body, setBody] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!publicEnv?.reverbKey || !publicEnv.apiHost || !threadChannel) {
            return;
        }

        const broadcastTransport: Transport = {
            async request<T>(req: TransportRequest): Promise<T> {
                const payload = (req.body ?? {}) as {
                    socket_id?: string;
                    channel_name?: string;
                };
                const res = await fetch('/api/me/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'broadcast_auth',
                        socket_id: payload.socket_id,
                        channel_name: payload.channel_name,
                    }),
                });

                return (await res.json()) as T;
            },
        };

        const sub = subscribeChannel<{ message?: ConversationMessage }>({
            transport: broadcastTransport,
            key: publicEnv.reverbKey,
            apiBase: publicEnv.apiBase,
            channel: threadChannel,
            events: {
                'conversation.message': (event) => {
                    if (event.message) {
                        const incoming = event.message;
                        setMessages((prev) =>
                            prev.some((m) => m.id === incoming.id)
                                ? prev
                                : [...prev, incoming],
                        );
                    }
                },
            },
        });

        return () => sub.unsubscribe();
    }, [publicEnv, threadChannel]);

    async function send(event: FormEvent) {
        event.preventDefault();

        if (!body.trim()) {
            return;
        }

        setSending(true);
        setError(null);

        try {
            const res = await fetch('/api/me/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'reply',
                    conversation: conversationId,
                    body: body.trim(),
                }),
            });

            if (!res.ok) {
                setError(await readApiError(res, 'Your message was not sent.'));
                return;
            }

            const msg = (await res.json()) as ConversationMessage;
            setMessages((prev) => [...prev, msg]);
            setBody('');
        } finally {
            setSending(false);
        }
    }

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <MessageList messages={messages} />

            {disabledReason ? (
                <p className="border-t p-4 text-sm text-muted-foreground">
                    {disabledReason}
                </p>
            ) : (
                <form onSubmit={send} className="space-y-2 border-t p-3">
                    <div className="flex items-end gap-2">
                        <Textarea
                            value={body}
                            onChange={(event) => setBody(event.target.value)}
                            placeholder="Write a message"
                            aria-label="Message"
                            rows={2}
                            className="min-h-0 flex-1 resize-none"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={sending || !body.trim()}
                            aria-label="Send message"
                        >
                            {sending ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Send />
                            )}
                        </Button>
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </form>
            )}
        </Card>
    );
}
