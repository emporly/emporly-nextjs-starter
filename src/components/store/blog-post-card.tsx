import type { BlogPost } from '@emporly/emporly-js';
import { Clock, Newspaper } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export function BlogPostMeta({
    publishedAt,
    readingMinutes,
    locale,
    className,
}: {
    publishedAt: string | null;
    readingMinutes: number;
    locale: string;
    className?: string;
}) {
    return (
        <p
            className={cn(
                'flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground',
                className,
            )}
        >
            {publishedAt && (
                <time dateTime={publishedAt}>
                    {formatDate(publishedAt, locale)}
                </time>
            )}
            {publishedAt && (
                <span aria-hidden className="size-1 rounded-full bg-border" />
            )}
            <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {readingMinutes} min read
            </span>
        </p>
    );
}

export function BlogPostCard({
    post,
    locale,
    featured = false,
    className,
}: {
    post: BlogPost;
    locale: string;
    featured?: boolean;
    className?: string;
}) {
    return (
        <article
            className={cn(
                'group/post relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow focus-within:ring-[3px] focus-within:ring-ring/50 hover:shadow-md',
                featured && 'md:grid md:grid-cols-2',
                className,
            )}
        >
            <div
                className={cn(
                    'relative aspect-[16/9] overflow-hidden bg-brand-soft',
                    featured && 'md:aspect-auto md:min-h-80',
                )}
            >
                {post.cover_url ? (
                    <Image
                        src={post.cover_url}
                        alt=""
                        fill
                        sizes={
                            featured
                                ? '(min-width: 768px) 50vw, 100vw'
                                : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
                        }
                        loading={featured ? 'eager' : 'lazy'}
                        className="object-cover transition-transform duration-500 group-hover/post:scale-[1.03]"
                    />
                ) : (
                    <span className="flex size-full items-center justify-center text-primary/40">
                        <Newspaper className="size-10" aria-hidden />
                    </span>
                )}
            </div>

            <div
                className={cn(
                    'flex flex-1 flex-col gap-3 p-5',
                    featured && 'md:justify-center md:gap-4 md:p-8 lg:p-10',
                )}
            >
                {post.category && (
                    <Link
                        href={`/blog?category=${encodeURIComponent(post.category.slug)}`}
                        className="relative z-10 w-fit text-xs font-semibold tracking-wide text-primary uppercase hover:underline"
                    >
                        {post.category.name}
                    </Link>
                )}

                <h3
                    className={cn(
                        'font-heading leading-snug font-semibold tracking-tight text-balance break-words',
                        featured ? 'text-2xl sm:text-3xl' : 'text-lg',
                    )}
                >
                    <Link
                        href={`/blog/${post.slug}`}
                        className="outline-none group-hover/post:text-primary after:absolute after:inset-0"
                    >
                        {post.title}
                    </Link>
                </h3>

                {post.summary && (
                    <p
                        className={cn(
                            'text-sm text-muted-foreground',
                            featured
                                ? 'line-clamp-4 sm:text-base'
                                : 'line-clamp-3',
                        )}
                    >
                        {post.summary}
                    </p>
                )}

                <BlogPostMeta
                    publishedAt={post.published_at}
                    readingMinutes={post.reading_minutes}
                    locale={locale}
                    className="mt-auto pt-1"
                />
            </div>
        </article>
    );
}
