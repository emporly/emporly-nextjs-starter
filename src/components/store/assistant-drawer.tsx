'use client';

import { Bot, Send, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type ChatBubble = {
    id: string;
    role: 'user' | 'assistant';
    text: string;
};

export function AssistantDrawer() {
    const [open, setOpen] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatBubble[]>([]);
    const [input, setInput] = useState('');
    const [streaming, setStreaming] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        const prompt = input.trim();

        if (!prompt || streaming) {
            return;
        }

        setInput('');
        setStreaming(true);

        const userMsg: ChatBubble = {
            id: crypto.randomUUID(),
            role: 'user',
            text: prompt,
        };
        const assistantId = crypto.randomUUID();
        const history = [...messages, userMsg];

        setMessages([
            ...history,
            { id: assistantId, role: 'assistant', text: '' },
        ]);

        try {
            let activeId = conversationId;

            if (!activeId) {
                const createRes = await fetch('/api/assistant', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                });

                if (!createRes.ok) {
                    throw new Error('Could not start assistant session.');
                }

                const created = (await createRes.json()) as { id: string };
                activeId = created.id;
                setConversationId(activeId);
            }

            const res = await fetch('/api/assistant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversation: activeId,
                    messages: history.map((m) => ({
                        id: m.id,
                        role: m.role,
                        parts: [{ type: 'text', text: m.text }],
                    })),
                }),
            });

            if (!res.ok || !res.body) {
                throw new Error('Assistant response failed.');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const rawLine of lines) {
                    const line = rawLine.trim();

                    if (!line.startsWith('data:')) {
                        continue;
                    }

                    const payload = line.slice(5).trim();

                    if (!payload || payload === '[DONE]') {
                        continue;
                    }

                    try {
                        const parsed = JSON.parse(payload) as {
                            type?: string;
                            delta?: string;
                            text?: string;
                            message?: string;
                        };
                        const chunk =
                            parsed.delta ??
                            (parsed.type === 'text-delta'
                                ? parsed.text
                                : undefined) ??
                            parsed.message;

                        if (chunk) {
                            setMessages((prev) =>
                                prev.map((m) =>
                                    m.id === assistantId
                                        ? { ...m, text: m.text + chunk }
                                        : m,
                                ),
                            );
                        }
                    } catch {
                        // Ignore malformed SSE chunks.
                    }
                }
            }
        } catch (error) {
            const msg =
                error instanceof Error
                    ? error.message
                    : 'Assistant unavailable.';
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === assistantId && !m.text ? { ...m, text: msg } : m,
                ),
            );
        } finally {
            setStreaming(false);
        }
    }

    return (
        <div className="fixed bottom-5 left-5 z-40">
            {!open ? (
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(true)}
                    className="rounded-full bg-card shadow-lg"
                >
                    <Bot className="size-4" />
                    <span>Shopping Assistant</span>
                </Button>
            ) : (
                <div className="flex h-96 w-80 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <Bot className="size-4" />
                            <span>Shopping Assistant</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close assistant"
                        >
                            <X className="size-4" />
                        </button>
                    </div>

                    <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                        {messages.length === 0 && (
                            <p className="text-xs text-muted-foreground">
                                Ask for product recommendations, sizing help, or
                                store policies.
                            </p>
                        )}
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`max-w-[85%] rounded-lg px-3 py-2 text-xs ${
                                    msg.role === 'user'
                                        ? 'ml-auto bg-brand text-brand-foreground'
                                        : 'bg-secondary text-secondary-foreground'
                                }`}
                            >
                                <p className="whitespace-pre-wrap">
                                    {msg.text || '...'}
                                </p>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={submit}
                        className="flex gap-2 border-t border-border p-2.5"
                    >
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask the assistant..."
                            aria-label="Assistant prompt"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={streaming}
                            aria-label="Send assistant prompt"
                        >
                            <Send className="size-4" />
                        </Button>
                    </form>
                </div>
            )}
        </div>
    );
}
