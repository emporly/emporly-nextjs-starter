import type { ConversationInbox } from '@emporly/emporly-js';

/** The store scoped inbox channels meta.live hands this website; never the shopper's platform wide inbox. */
export function inboxChannels(
    live: ConversationInbox | null | undefined,
): string[] {
    return live?.inbox ? [live.inbox] : [];
}
