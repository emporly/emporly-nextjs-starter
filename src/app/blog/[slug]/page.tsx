import { Hash } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlogComments } from '@/components/store/blog-comments';
import { BlogPostCard, BlogPostMeta } from '@/components/store/blog-post-card';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { Container } from '@/components/store/container';
import { JsonLd } from '@/components/store/json-ld';
import { SectionHeading } from '@/components/store/section-heading';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site-url';
import { blogPostingJsonLd } from '@/lib/structured-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const [post, defaults] = await Promise.all([
        ctx.api.blog.posts.get({ post: slug }).catch(() => null),
        ctx.api.store.seo(),
    ]);

    if (!post) {
        return {};
    }

    return buildPageMetadata({
        seo: post.seo,
        defaults,
        fallbackTitle: post.title,
        path: `/blog/${slug}`,
    });
}

export default async function BlogPostPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const ctx = await createServerEmporly();
    const post = await ctx.api.blog.posts.get({ post: slug }).catch(() => null);

    if (!post) {
        notFound();
    }

    const comments = post.comments_open
        ? (await ctx.api.blog.comments.list({ post: slug, per_page: 25 })).data
        : [];
    const path = `/blog/${slug}`;

    return (
        <Container className="py-8 sm:py-12">
            <JsonLd
                data={blogPostingJsonLd(
                    post,
                    absoluteUrl(path),
                    post.seo.site_name,
                )}
            />

            <Breadcrumbs
                className="mb-6"
                items={[
                    { label: 'Home', href: '/' },
                    { label: 'Blog', href: '/blog' },
                    { label: post.title, href: path },
                ]}
            />

            <article className="mx-auto max-w-3xl">
                <header className="space-y-4">
                    {post.category && (
                        <Link
                            href={`/blog?category=${encodeURIComponent(post.category.slug)}`}
                            className="text-xs font-semibold tracking-wide text-primary uppercase hover:underline"
                        >
                            {post.category.name}
                        </Link>
                    )}

                    <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance break-words sm:text-4xl lg:text-5xl">
                        {post.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-2 text-sm font-medium">
                            <span
                                aria-hidden
                                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-semibold text-primary"
                            >
                                {post.author_name.charAt(0).toUpperCase()}
                            </span>
                            {post.author_name}
                        </span>
                        <span
                            aria-hidden
                            className="h-4 w-px bg-border max-sm:hidden"
                        />
                        <BlogPostMeta
                            publishedAt={post.published_at}
                            readingMinutes={post.reading_minutes}
                            locale={ctx.locale}
                            className="text-sm"
                        />
                    </div>
                </header>

                {post.cover_url && (
                    <figure className="mt-8 overflow-hidden rounded-2xl border bg-brand-soft">
                        <Image
                            src={post.cover_url}
                            alt=""
                            width={1200}
                            height={675}
                            sizes="(min-width: 768px) 48rem, 100vw"
                            priority
                            className="aspect-[16/9] w-full object-cover"
                        />
                    </figure>
                )}

                <div
                    className="prose mt-8 max-w-none break-words sm:prose-lg dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: post.html }}
                />

                {post.tags.length > 0 && (
                    <ul
                        aria-label="Tags"
                        className="mt-10 flex flex-wrap gap-2"
                    >
                        {post.tags.map((tag) => (
                            <li key={tag.slug}>
                                <Link
                                    href={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                                    className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1 text-sm text-foreground/80 transition-colors hover:border-primary/40 hover:bg-brand-soft hover:text-primary"
                                >
                                    <Hash className="size-3.5" aria-hidden />
                                    {tag.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {post.comments_open && (
                    <BlogComments slug={slug} initialComments={comments} />
                )}
            </article>

            {post.related.length > 0 && (
                <section
                    aria-labelledby="blog-related-heading"
                    className="mt-16 border-t pt-10"
                >
                    <SectionHeading
                        id="blog-related-heading"
                        title="Keep reading"
                        href="/blog"
                        linkLabel="All posts"
                    />
                    <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
                        {post.related.map((item) => (
                            <BlogPostCard
                                key={item.id}
                                post={item}
                                locale={ctx.locale}
                            />
                        ))}
                    </div>
                </section>
            )}
        </Container>
    );
}
