'use client';

import type { ConversationMessage, StoreChatWidget } from '@emporly/emporly-js';
import { MessageSquare, Send, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from './store-context';

export function ChatWidget() {
    const { customer } = useStore();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [widget, setWidget] = useState<StoreChatWidget | null>(null);
    const [messages, setMessages] = useState<ConversationMessage[]>([]);
    const [text, setText] = useState('');

    if (!customer) {
        return null;
    }

    async function openWidget() {
        setOpen(true);

        if (widget) {
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/me/messages?mode=widget');

            if (res.ok) {
                const data = (await res.json()) as StoreChatWidget;
                setWidget(data);
                setMessages(data.messages);
            }
        } finally {
            setLoading(false);
        }
    }

    async function send(e: React.FormEvent) {
        e.preventDefault();

        if (!text.trim() || !widget) {
            return;
        }

        const bodyText = text.trim();
        setText('');

        const res = await fetch('/api/me/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                widget.conversation
                    ? {
                          action: 'reply',
                          conversation: widget.conversation.id,
                          body: bodyText,
                      }
                    : {
                          action: 'create',
                          store_id: widget.store.id,
                          body: bodyText,
                      },
            ),
        });

        if (res.ok) {
            const refreshed = await fetch('/api/me/messages?mode=widget');

            if (refreshed.ok) {
                const data = (await refreshed.json()) as StoreChatWidget;
                setWidget(data);
                setMessages(data.messages);
            }
        }
    }

    return (
        <div className="fixed right-5 bottom-5 z-40">
            {!open ? (
                <Button
                    type="button"
                    onClick={openWidget}
                    className="rounded-full shadow-lg"
                >
                    <MessageSquare className="size-4" />
                    <span>Message store</span>
                </Button>
            ) : (
                <div className="flex h-96 w-80 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-border bg-brand px-4 py-3 text-brand-foreground">
                        <span className="text-sm font-semibold">
                            {widget?.store.name ?? 'Store Chat'}
                        </span>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close store chat"
                        >
                            <X className="size-4" />
                        </button>
                    </div>

                    <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                        {loading && (
                            <p className="text-xs text-muted-foreground">
                                Loading conversation...
                            </p>
                        )}
                        {!loading && messages.length === 0 && (
                            <p className="text-xs text-muted-foreground">
                                Ask the store a question about products, sizing,
                                or your order.
                            </p>
                        )}
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`max-w-[85%] rounded-lg px-3 py-2 text-xs ${
                                    msg.is_mine
                                        ? 'ml-auto bg-brand text-brand-foreground'
                                        : 'bg-secondary text-secondary-foreground'
                                }`}
                            >
                                <p className="whitespace-pre-wrap">
                                    {msg.body}
                                </p>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={send}
                        className="flex gap-2 border-t border-border p-2.5"
                    >
                        <Input
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Write a message..."
                            aria-label="Chat message"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            aria-label="Send message"
                        >
                            <Send className="size-4" />
                        </Button>
                    </form>
                </div>
            )}
        </div>
    );
}
