import { MessageSquare } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ListPagination } from '@/components/store/list-pagination';
import { LiveInboxRefresh } from '@/components/store/live-inbox-refresh';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { formatDate } from '@/lib/format';
import { inboxChannels } from '@/lib/live-channels';
import { cn, initials } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Messages' };

export default async function AccountMessagesPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const sp = await searchParams;
    const page = typeof sp.page === 'string' ? Number(sp.page) || 1 : 1;
    const ctx = await createServerEmporly();
    const list = await ctx.api.me.messages
        .list({ page, per_page: 25 })
        .catch(() => null);

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Messages</h1>
            {list && (
                <LiveInboxRefresh channels={inboxChannels(list.meta.live)} />
            )}

            {!list || list.data.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <MessageSquare className="size-6" />
                        </span>
                        <p className="font-medium">No messages yet</p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Questions you send the store about a product, an
                            order or delivery show up here with its replies.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="gap-0 overflow-hidden py-0">
                    <ul className="divide-y">
                        {list.data.map((chat) => {
                            const unread = chat.unread_count > 0;
                            const at = chat.last_message_at ?? chat.created_at;

                            return (
                                <li key={chat.id}>
                                    <Link
                                        href={`/account/messages/${chat.id}`}
                                        className="flex gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                                    >
                                        <Avatar className="size-9">
                                            {chat.counterpart_avatar ? (
                                                <AvatarImage
                                                    src={
                                                        chat.counterpart_avatar
                                                    }
                                                    alt=""
                                                    width={36}
                                                    height={36}
                                                />
                                            ) : null}
                                            <AvatarFallback className="text-xs">
                                                {initials(
                                                    chat.counterpart_name,
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <span
                                                    className={cn(
                                                        'line-clamp-1',
                                                        unread
                                                            ? 'font-semibold'
                                                            : 'font-medium',
                                                    )}
                                                >
                                                    {chat.counterpart_name}
                                                </span>
                                                <span className="flex shrink-0 items-center gap-1.5">
                                                    {at && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {formatDate(
                                                                at,
                                                                ctx.locale,
                                                            )}
                                                        </span>
                                                    )}
                                                    {unread && (
                                                        <Badge className="h-5 min-w-5 rounded-full px-1.5 tabular-nums">
                                                            <span className="sr-only">
                                                                Unread:{' '}
                                                            </span>
                                                            {chat.unread_count >
                                                            99
                                                                ? '99+'
                                                                : chat.unread_count}
                                                        </Badge>
                                                    )}
                                                </span>
                                            </div>
                                            {chat.subject && (
                                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                                    {chat.number} {chat.subject}
                                                </p>
                                            )}
                                            {chat.last_message_preview && (
                                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                                    {chat.last_message_preview}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            )}

            {list && (
                <div className="mt-6">
                    <ListPagination
                        currentPage={list.meta.current_page}
                        lastPage={list.meta.last_page}
                        total={list.meta.total}
                        itemLabel={
                            list.meta.total === 1
                                ? 'conversation'
                                : 'conversations'
                        }
                        hrefFor={(target) =>
                            target > 1
                                ? `/account/messages?page=${target}`
                                : '/account/messages'
                        }
                    />
                </div>
            )}
        </>
    );
}
