'use client';

import type { ConversationMessage } from '@emporly/emporly-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

export function SupportThreadClient({
    conversationId,
    initialMessages,
}: {
    conversationId: number;
    initialMessages: ConversationMessage[];
}) {
    const [messages, setMessages] = useState(initialMessages);
    const [body, setBody] = useState('');
    const [files, setFiles] = useState<FileList | null>(null);
    const [sending, setSending] = useState(false);

    async function reply(e: React.FormEvent) {
        e.preventDefault();

        if (!body.trim() && (!files || files.length === 0)) {
            return;
        }

        setSending(true);

        try {
            const form = new FormData();
            form.append('action', 'reply');
            form.append('conversation', String(conversationId));
            form.append('body', body.trim());

            if (files) {
                for (const f of Array.from(files)) {
                    form.append('attachments', f);
                }
            }

            const res = await fetch('/api/me/support', {
                method: 'POST',
                body: form,
            });

            if (res.ok) {
                const msg = (await res.json()) as ConversationMessage;
                setMessages([...messages, msg]);
                setBody('');
                setFiles(null);
            }
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`rounded-xl border border-border p-4 text-sm ${
                            msg.is_mine
                                ? 'bg-brand text-brand-foreground'
                                : 'bg-card'
                        }`}
                    >
                        <div className="mb-1 flex justify-between text-xs opacity-75">
                            <span>{msg.sender_name}</span>
                            <span>{msg.created_at?.slice(0, 10) ?? ''}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{msg.body}</p>
                    </div>
                ))}
            </div>

            <form
                onSubmit={reply}
                className="space-y-3 rounded-xl border border-border bg-card p-5"
            >
                <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write a reply..."
                />
                <Input
                    type="file"
                    multiple
                    onChange={(e) => setFiles(e.target.files)}
                />
                <Button type="submit" disabled={sending}>
                    {sending ? 'Sending...' : 'Send reply'}
                </Button>
            </form>
        </div>
    );
}
