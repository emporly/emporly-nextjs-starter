'use client';

import type { BlogComment } from '@emporly/emporly-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { useStore } from './store-context';

export function BlogComments({
    slug,
    initialComments,
}: {
    slug: string;
    initialComments: BlogComment[];
}) {
    const { customer } = useStore();
    const [comments, setComments] = useState(initialComments);
    const [body, setBody] = useState('');
    const [notice, setNotice] = useState<string | null>(null);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setNotice(null);

        const res = await fetch('/api/blog/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ post: slug, body: body.trim() }),
        });

        const data = (await res.json()) as {
            id?: number;
            body?: string;
            author_name?: string;
            awaiting_approval?: boolean;
            created_at?: string | null;
            message?: string;
        };

        if (!res.ok) {
            setNotice(data.message ?? 'Could not post comment.');
            return;
        }

        if (!data.awaiting_approval && data.id) {
            setComments([
                {
                    id: data.id,
                    body: data.body ?? body.trim(),
                    author_name:
                        data.author_name ?? customer?.name ?? 'Shopper',
                    created_at: data.created_at ?? new Date().toISOString(),
                },
                ...comments,
            ]);
        }

        setBody('');
        setNotice(
            data.awaiting_approval
                ? 'Your comment is awaiting moderation.'
                : 'Comment posted.',
        );
    }

    return (
        <section className="space-y-6 border-t border-border pt-8">
            <h2 className="text-xl font-semibold">
                Comments ({comments.length})
            </h2>

            <form
                onSubmit={submit}
                className="space-y-3 rounded-xl border border-border bg-card p-5"
            >
                <Textarea
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Join the conversation..."
                />
                <Button type="submit" disabled={!customer}>
                    {customer ? 'Post comment' : 'Sign in to comment'}
                </Button>
                {notice && (
                    <p className="text-xs text-muted-foreground">{notice}</p>
                )}
            </form>

            <div className="space-y-3">
                {comments.map((comment) => (
                    <div
                        key={comment.id}
                        className="rounded-xl border border-border bg-card p-4"
                    >
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                                {comment.author_name}
                            </span>
                            <span>
                                {comment.created_at?.slice(0, 10) ?? ''}
                            </span>
                        </div>
                        <p className="mt-2 text-sm">{comment.body}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
