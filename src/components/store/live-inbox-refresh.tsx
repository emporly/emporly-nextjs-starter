'use client';

import { useRouter } from 'next/navigation';
import { useLiveChannels } from '@/lib/use-live-channels';

const INBOX_EVENTS = [
    'conversation.message',
    'conversation.updated',
    'conversation.read',
];

export function LiveInboxRefresh({ channels }: { channels: string[] }) {
    const router = useRouter();

    useLiveChannels(channels, INBOX_EVENTS, () => router.refresh());

    return null;
}
