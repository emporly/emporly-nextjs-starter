'use client';

import type { ConversationMessage } from '@emporly/emporly-js';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useStore } from './store-context';

const SYSTEM_EVENT_LABEL: Record<string, string> = {
    mediator_joined: 'Support joined the conversation',
    reopened: 'Conversation reopened',
    status_changed: 'Status changed',
};

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

export function MessageList({ messages }: { messages: ConversationMessage[] }) {
    const { locale } = useStore();

    return (
        <ol className="space-y-1 p-4">
            {messages.map((message) => {
                const own = message.is_mine;

                if (message.sender_role === 'system') {
                    const text =
                        message.body ||
                        (message.system_event
                            ? (SYSTEM_EVENT_LABEL[message.system_event] ??
                              message.system_event)
                            : '');

                    return (
                        <li
                            key={message.id}
                            className="py-2 text-center text-xs text-muted-foreground"
                        >
                            {text}
                            {message.created_at &&
                                ` · ${formatDateTime(message.created_at, locale)}`}
                        </li>
                    );
                }

                return (
                    <li
                        key={message.id}
                        className={cn(
                            'flex gap-2 pt-3',
                            own ? 'flex-row-reverse' : 'flex-row',
                        )}
                    >
                        {own ? null : (
                            <Avatar className="size-8">
                                {message.sender_avatar ? (
                                    <AvatarImage
                                        src={message.sender_avatar}
                                        alt=""
                                        width={32}
                                        height={32}
                                    />
                                ) : null}
                                <AvatarFallback className="text-xs">
                                    {initials(message.sender_name)}
                                </AvatarFallback>
                            </Avatar>
                        )}
                        <div
                            className={cn(
                                'flex max-w-[85%] min-w-0 flex-col gap-1 sm:max-w-[75%]',
                                own ? 'items-end' : 'items-start',
                            )}
                        >
                            <p className="flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {own ? 'You' : message.sender_name}
                                </span>
                                {message.created_at && (
                                    <time dateTime={message.created_at}>
                                        {formatDateTime(
                                            message.created_at,
                                            locale,
                                        )}
                                    </time>
                                )}
                            </p>
                            {message.body && (
                                <div
                                    className={cn(
                                        'rounded-2xl px-3.5 py-2.5 text-sm wrap-break-word whitespace-pre-wrap',
                                        own
                                            ? 'rounded-br-sm bg-primary text-primary-foreground'
                                            : 'rounded-bl-sm bg-muted',
                                        message.is_hidden &&
                                            'line-through opacity-60',
                                    )}
                                >
                                    {message.body}
                                </div>
                            )}
                            {message.attachments.map((attachment) => (
                                <a
                                    key={attachment.id}
                                    href={attachment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="max-w-full truncate rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted"
                                >
                                    {attachment.name}
                                </a>
                            ))}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
