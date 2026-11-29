'use client';

import type { StoreChatWidget } from '@emporly/emporly-js';
import { ExternalLink, Loader2, MessageSquare, Send } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MessageList, initials } from './message-list';
import { readApiError, useStore } from './store-context';

const HIDDEN_ON = ['/checkout', '/account/messages', '/login', '/register'];
const RAISED_ON = ['/cart', '/products/'];

async function fetchWidget(): Promise<StoreChatWidget | null> {
    const res = await fetch('/api/me/messages?mode=widget', {
        cache: 'no-store',
    }).catch(() => null);

    return res?.ok ? ((await res.json()) as StoreChatWidget) : null;
}

export function ChatWidget() {
    const { store, customer, chatOpen, setChatOpen } = useStore();
    const pathname = usePathname();
    const [widget, setWidget] = useState<StoreChatWidget | null>(null);
    const [failed, setFailed] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const load = useCallback(async () => {
        const data = await fetchWidget();
        setFailed(data === null);

        if (data) {
            setWidget(data);
        }
    }, []);

    useEffect(() => {
        if (!customer || widget) {
            return;
        }

        let cancelled = false;

        fetchWidget().then((data) => {
            if (!cancelled) {
                setFailed(data === null);
                setWidget(data);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [customer, widget]);

    useEffect(() => {
        const element = scrollRef.current;

        if (element) {
            element.scrollTop = element.scrollHeight;
        }
    }, [chatOpen, widget]);

    if (!store || HIDDEN_ON.some((path) => pathname.startsWith(path))) {
        return null;
    }

    const storeName = widget?.store.name ?? store.name;
    const storeAvatar = widget?.store.avatar ?? store.avatar;
    const unread = widget?.conversation?.unread_count ?? 0;
    const raised = RAISED_ON.some((path) => pathname.startsWith(path));

    return (
        <>
            <Button
                type="button"
                size="icon"
                onClick={() => setChatOpen(true)}
                aria-haspopup="dialog"
                aria-label={
                    unread > 0
                        ? `Chat with ${storeName}, ${unread} unread`
                        : `Chat with ${storeName}`
                }
                className={cn(
                    'fixed right-4 z-40 size-14 rounded-full shadow-lg md:right-6 md:bottom-6 [&_svg:not([class*=size-])]:size-6',
                    raised
                        ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-6'
                        : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]',
                )}
            >
                <MessageSquare aria-hidden="true" />
                {unread > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[0.7rem] font-semibold text-white tabular-nums ring-2 ring-background"
                    >
                        {unread > 99 ? '99+' : unread}
                    </span>
                )}
            </Button>

            <Dialog open={chatOpen} onOpenChange={setChatOpen}>
                <DialogContent className="gap-0 p-0 sm:max-w-lg">
                    <DialogHeader className="flex-row items-center gap-3 border-b p-4 pr-12 text-left">
                        <Avatar className="size-10">
                            {storeAvatar ? (
                                <AvatarImage src={storeAvatar} alt="" />
                            ) : null}
                            <AvatarFallback className="text-xs">
                                {initials(storeName)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="truncate">
                                {storeName}
                            </DialogTitle>
                            <DialogDescription className="text-xs">
                                {widget?.state === 'thread'
                                    ? 'Replies also show up under Messages in your account.'
                                    : 'Ask a question about a product, an order or delivery.'}
                            </DialogDescription>
                        </div>
                        {widget?.conversation && (
                            <Button
                                asChild
                                variant="ghost"
                                size="icon-sm"
                                title="Open in your messages"
                            >
                                <Link
                                    href={`/account/messages/${widget.conversation.id}`}
                                    onClick={() => setChatOpen(false)}
                                    aria-label="Open in your messages"
                                >
                                    <ExternalLink />
                                </Link>
                            </Button>
                        )}
                    </DialogHeader>

                    <div className="flex h-[min(34rem,calc(100dvh-12rem))] min-h-0 flex-col">
                        {!customer ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                                <p className="text-sm font-semibold">
                                    Log in to message {storeName}
                                </p>
                                <p className="max-w-xs text-sm text-muted-foreground">
                                    Your chat is saved to your account, so you
                                    can pick it up on any device.
                                </p>
                                <Button asChild>
                                    <Link
                                        href={`/login?redirect=${encodeURIComponent(pathname)}`}
                                        onClick={() => setChatOpen(false)}
                                    >
                                        Log in
                                    </Link>
                                </Button>
                            </div>
                        ) : widget ? (
                            <>
                                <div
                                    ref={scrollRef}
                                    className="min-h-0 flex-1 overflow-y-auto"
                                >
                                    {widget.messages.length === 0 ? (
                                        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                                            <p className="text-sm font-semibold">
                                                Message {storeName}
                                            </p>
                                            <p className="max-w-xs text-sm text-muted-foreground">
                                                Write your first message below.
                                                The store usually replies within
                                                a day.
                                            </p>
                                        </div>
                                    ) : (
                                        <MessageList
                                            messages={widget.messages}
                                        />
                                    )}
                                </div>
                                <WidgetComposer
                                    widget={widget}
                                    storeName={storeName}
                                    onSent={load}
                                />
                            </>
                        ) : failed ? (
                            <div
                                className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground"
                                role="alert"
                            >
                                The chat could not be loaded.
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setFailed(false);
                                        void load();
                                    }}
                                >
                                    Try again
                                </Button>
                            </div>
                        ) : (
                            <div
                                className="flex flex-1 flex-col gap-3 p-4"
                                aria-busy="true"
                            >
                                <Skeleton className="h-12 w-3/5" />
                                <Skeleton className="ml-auto h-10 w-1/2" />
                                <Skeleton className="h-16 w-2/3" />
                                <Skeleton className="mt-auto h-24 w-full" />
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

function WidgetComposer({
    widget,
    storeName,
    onSent,
}: {
    widget: StoreChatWidget;
    storeName: string;
    onSent: () => Promise<void>;
}) {
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (widget.composer.disabled_reason) {
        return (
            <p className="border-t p-4 text-sm text-muted-foreground">
                {widget.composer.disabled_reason}
            </p>
        );
    }

    async function send(event: FormEvent) {
        event.preventDefault();
        const body = text.trim();

        if (!body) {
            return;
        }

        setSending(true);
        setError(null);

        try {
            const res = await fetch('/api/me/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(
                    widget.conversation
                        ? {
                              action: 'reply',
                              conversation: widget.conversation.id,
                              body,
                          }
                        : { action: 'create', store_id: widget.store.id, body },
                ),
            });

            if (!res.ok) {
                setError(await readApiError(res, 'Your message was not sent.'));

                return;
            }

            setText('');
            await onSent();
        } catch {
            setError('Could not reach the store. Try again.');
        } finally {
            setSending(false);
        }
    }

    return (
        <form onSubmit={send} className="space-y-2 border-t p-3">
            <div className="flex items-end gap-2">
                <Textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={`Message ${storeName}`}
                    aria-label="Message"
                    rows={2}
                    className="min-h-0 flex-1 resize-none"
                />
                <Button
                    type="submit"
                    size="icon"
                    disabled={sending || !text.trim()}
                    aria-label="Send message"
                >
                    {sending ? <Loader2 className="animate-spin" /> : <Send />}
                </Button>
            </div>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </form>
    );
}
