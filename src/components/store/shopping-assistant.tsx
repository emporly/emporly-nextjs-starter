'use client';

import { ArrowUp, ChevronRight, SquarePen, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { assistantEnabled } from '@/lib/api-extras';
import { cn } from '@/lib/utils';
import { useStore } from './store-context';

type ChatBubble = {
    id: string;
    role: 'user' | 'assistant';
    text: string;
};

const SUGGESTIONS = [
    "What's on sale right now?",
    'Help me find a gift',
    "What's in my cart?",
    'Where is my latest order?',
];

function useIsPhone(): boolean {
    const [phone, setPhone] = useState(false);

    useEffect(() => {
        const query = window.matchMedia('(max-width: 767px)');
        const update = () => setPhone(query.matches);
        update();
        query.addEventListener('change', update);

        return () => query.removeEventListener('change', update);
    }, []);

    return phone;
}

function textOf(payload: string): string | undefined {
    try {
        const parsed = JSON.parse(payload) as {
            type?: string;
            delta?: string;
            text?: string;
        };

        return (
            parsed.delta ??
            (parsed.type === 'text-delta' ? parsed.text : undefined)
        );
    } catch {
        return undefined;
    }
}

export function ShoppingAssistant() {
    const { store, assistantOpen, setAssistantOpen } = useStore();
    const phone = useIsPhone();

    if (!assistantEnabled(store)) {
        return null;
    }

    const close = () => setAssistantOpen(false);

    if (phone) {
        return (
            <Sheet open={assistantOpen} onOpenChange={setAssistantOpen}>
                <SheetContent
                    side="right"
                    showCloseButton={false}
                    className="w-full gap-0 p-0 sm:max-w-none"
                >
                    <SheetHeader className="sr-only">
                        <SheetTitle>Shopping assistant</SheetTitle>
                        <SheetDescription>
                            Ask about products, your cart and your orders.
                        </SheetDescription>
                    </SheetHeader>
                    <AssistantPanel onClose={close} />
                </SheetContent>
            </Sheet>
        );
    }

    return assistantOpen ? (
        <section
            role="dialog"
            aria-label="Shopping assistant"
            onKeyDown={(event) => event.key === 'Escape' && close()}
            className="fixed right-6 bottom-6 z-50 flex h-[min(44rem,calc(100dvh-3rem))] w-[26rem] flex-col overflow-hidden rounded-xl border bg-background shadow-2xl shadow-black/20 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4"
        >
            <AssistantPanel onClose={close} />
        </section>
    ) : null;
}

function AssistantAvatar({ className }: { className?: string }) {
    const { store } = useStore();

    if (store?.avatar) {
        return (
            <Image
                src={store.avatar}
                alt=""
                width={32}
                height={32}
                sizes="32px"
                className={cn(
                    'size-8 shrink-0 rounded-full object-cover ring-1 ring-border',
                    className,
                )}
            />
        );
    }

    return (
        <span
            aria-hidden
            className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-sm font-bold text-primary-foreground',
                className,
            )}
        >
            {(store?.name ?? 'S').charAt(0).toUpperCase()}
        </span>
    );
}

function Bubble({ children }: { children: ReactNode }) {
    return (
        <div className="flex gap-2.5">
            <AssistantAvatar className="size-7" />
            <div className="w-fit max-w-full rounded-2xl rounded-tl-md bg-muted px-3.5 py-2.5 text-sm whitespace-pre-line">
                {children}
            </div>
        </div>
    );
}

function HeaderButton({
    label,
    onClick,
    children,
}: {
    label: string;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className="size-9 shrink-0 hover:text-foreground"
            onClick={onClick}
            aria-label={label}
            title={label}
        >
            {children}
        </Button>
    );
}

function AssistantPanel({ onClose }: { onClose: () => void }) {
    const { store, customer } = useStore();
    const storeName = store?.name ?? 'this store';
    const welcome = `Hi! I'm the shopping assistant for ${storeName}. I can help you find products, compare options, manage your cart and check on your orders.`;
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatBubble[]>([]);
    const [streaming, setStreaming] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function newChat() {
        setConversationId(null);
        setMessages([]);
        setError(null);
    }

    async function send(prompt: string) {
        if (!prompt || streaming) {
            return;
        }

        setStreaming(true);
        setError(null);

        const userMessage: ChatBubble = {
            id: crypto.randomUUID(),
            role: 'user',
            text: prompt,
        };
        const assistantId = crypto.randomUUID();
        const history = [...messages, userMessage];

        setMessages([
            ...history,
            { id: assistantId, role: 'assistant', text: '' },
        ]);

        try {
            let activeId = conversationId;

            if (!activeId) {
                const created = await fetch('/api/assistant', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                });

                if (!created.ok) {
                    throw new Error('The assistant could not start a chat.');
                }

                activeId = ((await created.json()) as { id: string }).id;
                setConversationId(activeId);
            }

            const res = await fetch('/api/assistant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversation: activeId,
                    messages: history.map((message) => ({
                        id: message.id,
                        role: message.role,
                        parts: [{ type: 'text', text: message.text }],
                    })),
                }),
            });

            if (!res.ok || !res.body) {
                throw new Error('The assistant did not answer. Try again.');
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

                for (const line of lines) {
                    const trimmed = line.trim();

                    if (!trimmed.startsWith('data:')) {
                        continue;
                    }

                    const chunk = textOf(trimmed.slice(5).trim());

                    if (chunk) {
                        setMessages((previous) =>
                            previous.map((message) =>
                                message.id === assistantId
                                    ? { ...message, text: message.text + chunk }
                                    : message,
                            ),
                        );
                    }
                }
            }
        } catch (caught) {
            setError(
                caught instanceof Error
                    ? caught.message
                    : 'The assistant is not available right now.',
            );
            setMessages((previous) =>
                previous.filter(
                    (message) => message.id !== assistantId || message.text,
                ),
            );
        } finally {
            setStreaming(false);
        }
    }

    return (
        <div className="flex h-full min-h-0 w-full flex-col">
            <header className="flex h-16 shrink-0 items-center gap-2.5 border-b px-3">
                <AssistantAvatar className="ml-1" />
                <div className="min-w-0 flex-1">
                    <h2 className="truncate font-heading text-base leading-tight font-semibold">
                        Shopping assistant
                    </h2>
                    <p className="truncate text-xs text-muted-foreground">
                        {storeName}
                    </p>
                </div>
                <div className="flex shrink-0 items-center text-muted-foreground">
                    {customer && (
                        <HeaderButton label="New chat" onClick={newChat}>
                            <SquarePen />
                        </HeaderButton>
                    )}
                    <HeaderButton label="Close" onClick={onClose}>
                        <X />
                    </HeaderButton>
                </div>
            </header>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                <div className="space-y-5 px-4 py-5">
                    <Bubble>{welcome}</Bubble>
                    {!customer ? (
                        <div className="space-y-3 rounded-xl border bg-card p-4">
                            <div>
                                <p className="text-sm font-semibold">
                                    Sign in to start chatting
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    The assistant is for signed-in shoppers, so
                                    it can look after your cart and your orders.
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <Button asChild onClick={onClose}>
                                    <Link href="/login">Sign in</Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    onClick={onClose}
                                >
                                    <Link href="/register">
                                        Create an account
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="space-y-2 pl-[2.375rem]">
                            <p className="text-xs font-medium text-muted-foreground">
                                Suggested questions
                            </p>
                            <ul className="space-y-1.5">
                                {SUGGESTIONS.map((question) => (
                                    <li key={question}>
                                        <button
                                            type="button"
                                            className="flex w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2 text-left text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            onClick={() => void send(question)}
                                        >
                                            {question}
                                            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <ul className="space-y-5">
                            {messages.map((message) =>
                                message.role === 'user' ? (
                                    <li
                                        key={message.id}
                                        className="flex min-w-0 justify-end pl-10"
                                    >
                                        <div className="max-w-full rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground">
                                            {message.text}
                                        </div>
                                    </li>
                                ) : (
                                    <li key={message.id}>
                                        <Bubble>
                                            {message.text || (
                                                <span className="text-muted-foreground">
                                                    Thinking...
                                                </span>
                                            )}
                                        </Bubble>
                                    </li>
                                ),
                            )}
                        </ul>
                    )}
                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                        >
                            {error}
                        </p>
                    )}
                </div>
            </div>

            {customer && <Composer streaming={streaming} onSend={send} />}
        </div>
    );
}

function Composer({
    streaming,
    onSend,
}: {
    streaming: boolean;
    onSend: (text: string) => Promise<void>;
}) {
    const [text, setText] = useState('');
    const canSend = text.trim().length > 0 && !streaming;

    function submit(event?: FormEvent) {
        event?.preventDefault();

        if (!canSend) {
            return;
        }

        const prompt = text.trim();
        setText('');
        void onSend(prompt);
    }

    return (
        <form onSubmit={submit} className="shrink-0 border-t bg-background p-3">
            <Label htmlFor="assistant-composer-input" className="sr-only">
                Message the shopping assistant
            </Label>
            <div className="flex items-end gap-2 rounded-xl border border-input bg-background p-1.5 pl-3 shadow-xs transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-[3px] focus-within:ring-ring/40">
                <Textarea
                    id="assistant-composer-input"
                    rows={1}
                    value={text}
                    placeholder="Ask about products, your cart or orders"
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === 'Enter' &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                        ) {
                            event.preventDefault();
                            submit();
                        }
                    }}
                    className="max-h-32 min-h-9 flex-1 resize-none border-0 bg-transparent px-0 py-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
                />
                <Button
                    type="submit"
                    size="icon"
                    className="size-9 shrink-0 rounded-lg"
                    disabled={!canSend}
                    aria-label="Send"
                >
                    <ArrowUp />
                </Button>
            </div>
        </form>
    );
}
