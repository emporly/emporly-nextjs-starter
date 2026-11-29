import { Hash, Newspaper } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogPostCard } from '@/components/store/blog-post-card';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { Container } from '@/components/store/container';
import { ListPagination } from '@/components/store/list-pagination';
import type { SearchParams } from '@/components/store/listing/query';
import { Button } from '@/components/ui/button';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const chipClass = (active: boolean) =>
    cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
        active
            ? 'border-primary bg-primary text-primary-foreground'
            : 'bg-background text-foreground/80 hover:border-primary/40 hover:bg-brand-soft hover:text-primary',
    );

function filterOf(sp: SearchParams) {
    const category = typeof sp.category === 'string' ? sp.category : undefined;
    const tag = typeof sp.tag === 'string' ? sp.tag : undefined;
    const page = Number(sp.page);

    return {
        category,
        tag,
        page: Number.isInteger(page) && page > 1 ? page : 1,
    };
}

export async function generateMetadata({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
    const ctx = await createServerEmporly();
    const [defaults, sp] = await Promise.all([
        ctx.api.store.seo(),
        searchParams,
    ]);
    const { category, tag, page } = filterOf(sp);
    const meta = buildPageMetadata({
        defaults,
        fallbackTitle: 'Blog',
        path: '/blog',
    });

    return category || tag || page > 1
        ? { ...meta, robots: { index: false, follow: true } }
        : meta;
}

export default async function BlogIndexPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    const ctx = await createServerEmporly();
    const { category, tag, page } = filterOf(await searchParams);
    const [posts, categories, tags] = await Promise.all([
        ctx.api.blog.posts.list({ category, tag, page, per_page: 12 }),
        ctx.api.blog.categories.list(),
        ctx.api.blog.tags.list(),
    ]);
    const activeCategory = categories.find((item) => item.slug === category);
    const activeTag = tags.find((item) => item.slug === tag);
    const heading = activeCategory?.name ?? activeTag?.name ?? 'Blog';
    const filtered = Boolean(category || tag);
    const featured =
        !filtered && posts.meta.current_page === 1 ? posts.data[0] : undefined;
    const rest = featured ? posts.data.slice(1) : posts.data;
    const hrefFor = (target: number) => {
        const query = new URLSearchParams();

        if (category) {
            query.set('category', category);
        }

        if (tag) {
            query.set('tag', tag);
        }

        if (target > 1) {
            query.set('page', String(target));
        }

        const qs = query.toString();

        return qs ? `/blog?${qs}` : '/blog';
    };

    return (
        <>
            <section className="border-b bg-brand-soft">
                <Container className="py-10 sm:py-14">
                    <Breadcrumbs
                        className="mb-5"
                        items={[
                            { label: 'Home', href: '/' },
                            { label: 'Blog', href: '/blog' },
                        ]}
                    />
                    <div className="max-w-3xl">
                        {filtered && (
                            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
                                {activeTag ? (
                                    <>
                                        <Hash
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        Tag
                                    </>
                                ) : (
                                    'Category'
                                )}
                            </p>
                        )}
                        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
                            {heading}
                        </h1>
                        {(activeCategory?.description ?? !filtered) && (
                            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
                                {activeCategory?.description ??
                                    'Stories, guides and news from the store.'}
                            </p>
                        )}
                    </div>
                </Container>
            </section>

            <Container className="py-8 sm:py-12">
                {categories.length > 0 && (
                    <nav
                        aria-label="Blog categories"
                        className="-mx-4 mb-8 flex scrollbar-none gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
                    >
                        <Link
                            href="/blog"
                            className={chipClass(!filtered)}
                            aria-current={!filtered ? 'page' : undefined}
                        >
                            All posts
                        </Link>
                        {categories.map((item) => {
                            const active = item.slug === category;

                            return (
                                <Link
                                    key={item.slug}
                                    href={`/blog?category=${encodeURIComponent(item.slug)}`}
                                    className={chipClass(active)}
                                    aria-current={active ? 'page' : undefined}
                                >
                                    {item.name}
                                    <span
                                        className={cn(
                                            'text-xs tabular-nums',
                                            active
                                                ? 'text-primary-foreground/80'
                                                : 'text-muted-foreground',
                                        )}
                                    >
                                        {item.count}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                )}

                {posts.data.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
                        <Newspaper className="size-8 text-muted-foreground" />
                        <div>
                            <p className="font-medium">No posts yet</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {filtered
                                    ? 'Nothing has been published here yet.'
                                    : 'Check back soon for stories and news.'}
                            </p>
                        </div>
                        {filtered && (
                            <Button asChild variant="outline">
                                <Link href="/blog">All posts</Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6 sm:space-y-8">
                        {featured && (
                            <BlogPostCard
                                post={featured}
                                locale={ctx.locale}
                                featured
                            />
                        )}
                        {rest.length > 0 && (
                            <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
                                {rest.map((post) => (
                                    <BlogPostCard
                                        key={post.id}
                                        post={post}
                                        locale={ctx.locale}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-10">
                    <ListPagination
                        currentPage={posts.meta.current_page}
                        lastPage={posts.meta.last_page}
                        total={posts.meta.total}
                        itemLabel={posts.meta.total === 1 ? 'post' : 'posts'}
                        hrefFor={hrefFor}
                    />
                </div>
            </Container>
        </>
    );
}
