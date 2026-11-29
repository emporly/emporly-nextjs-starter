'use client';

import type { BlogComment } from '@emporly/emporly-js';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';
import { useStore } from './store-context';

export function BlogComments({
    slug,
    initialComments,
}: {
    slug: string;
    initialComments: BlogComment[];
}) {
    const { customer, locale } = useStore();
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
        <section className="mt-10 space-y-6 border-t pt-10">
            <h2 className="text-xl font-semibold">
                Comments ({comments.length})
            </h2>

            <form
                onSubmit={submit}
                className="space-y-3 rounded-xl border bg-card p-5"
            >
                <Textarea
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    aria-label="Your comment"
                    placeholder="Share your thoughts"
                />
                {customer ? (
                    <Button type="submit">Post comment</Button>
                ) : (
                    <Button asChild variant="outline">
                        <Link href={`/login?redirect=/blog/${slug}`}>
                            Log in to comment
                        </Link>
                    </Button>
                )}
                {notice && (
                    <p className="text-xs text-muted-foreground">{notice}</p>
                )}
            </form>

            <div className="space-y-3">
                {comments.map((comment) => (
                    <div
                        key={comment.id}
                        className="rounded-xl border bg-card p-4"
                    >
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                                {comment.author_name}
                            </span>
                            <span>
                                {formatDate(comment.created_at, locale)}
                            </span>
                        </div>
                        <p className="mt-2 text-sm break-words whitespace-pre-line">
                            {comment.body}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
