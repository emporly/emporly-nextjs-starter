import { MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { LiveInboxRefresh } from '@/components/store/live-inbox-refresh';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { createServerEmporly } from '@/lib/emporly-server';
import { inboxChannels } from '@/lib/live-channels';

export const dynamic = 'force-dynamic';

export default async function AccountMessagesPage() {
    const ctx = await createServerEmporly();
    const list = await ctx.api.me.messages
        .list({ per_page: 25 })
        .catch(() => ({ data: [], meta: null }));

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
            <LiveInboxRefresh channels={inboxChannels(list.meta?.live)} />

            {list.data.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center py-12 text-center text-sm text-muted-foreground">
                        <MessageSquare className="mb-3 size-8 opacity-40" />
                        No store conversations yet.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {list.data.map((chat) => (
                        <Link
                            key={chat.id}
                            href={`/account/messages/${chat.id}`}
                            className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="font-semibold">
                                        {chat.counterpart_name}
                                    </p>
                                    {chat.last_message_preview && (
                                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                                            {chat.last_message_preview}
                                        </p>
                                    )}
                                </div>
                                {chat.unread_count > 0 && (
                                    <Badge variant="highlight">
                                        {chat.unread_count} unread
                                    </Badge>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
