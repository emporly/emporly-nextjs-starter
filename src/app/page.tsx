import { ArrowRight, Sparkles, Star } from 'lucide-react';
import Link from 'next/link';
import { Price } from '@/components/store/price';
import { ProductCard } from '@/components/store/product-card';
import { Badge } from '@/components/ui/badge';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
    const ctx = await createServerEmporly();
    const [home, store, paginated] = await Promise.all([
        ctx.api.home(),
        ctx.api.store.get(),
        ctx.api.products.list({ per_page: 12 }),
    ]);

    const rails = [
        {
            title: 'Deals',
            href: '/shop?on_sale=1',
            items: home.rails.deals,
        },
        {
            title: 'Best sellers',
            href: '/shop?sort=best_selling',
            items: home.rails.best_sellers,
        },
        {
            title: 'New arrivals',
            href: '/shop?sort=newest',
            items: home.rails.new_arrivals,
        },
        {
            title: 'Top rated',
            href: '/shop?sort=top_rated',
            items: home.rails.top_rated,
        },
    ];

    return (
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
            {/* Store Hero */}
            <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                {home.hero.cover_image && (
                    <div className="h-48 w-full overflow-hidden bg-muted sm:h-64">
                        <img
                            src={home.hero.cover_image}
                            alt={home.hero.name}
                            className="size-full object-cover"
                        />
                    </div>
                )}
                <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                    <div className="flex items-start gap-4">
                        {home.hero.avatar && (
                            <img
                                src={home.hero.avatar}
                                alt={home.hero.name}
                                className="size-16 shrink-0 rounded-xl border border-border object-cover shadow-xs sm:size-20"
                            />
                        )}
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                    {home.hero.name}
                                </h1>
                                {store.cod_available && (
                                    <Badge variant="highlight">
                                        Cash on delivery
                                    </Badge>
                                )}
                            </div>
                            {home.hero.tagline && (
                                <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                                    {home.hero.tagline}
                                </p>
                            )}
                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                {home.hero.rating !== null && (
                                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                        <Star className="size-3.5 fill-highlight text-highlight" />
                                        {home.hero.rating.toFixed(1)} (
                                        {home.hero.review_count})
                                    </span>
                                )}
                                <span>{home.hero.product_count} products</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/shop"
                            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90"
                        >
                            <span>Shop all</span>
                            <ArrowRight className="size-4" />
                        </Link>
                        {store.has_services && (
                            <Link
                                href="/services"
                                className="inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-card px-5 text-sm font-medium hover:bg-accent"
                            >
                                Services
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Categories */}
            {home.category_tiles.length > 0 && (
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold tracking-tight">
                            Shop by category
                        </h2>
                        <Link
                            href="/shop"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                            View all
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {home.category_tiles.map((cat) => (
                            <Link
                                key={cat.id}
                                href={`/categories/${cat.slug}`}
                                className="group overflow-hidden rounded-xl border border-border bg-card p-3 transition-colors hover:border-foreground/30"
                            >
                                <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                                    {cat.image && (
                                        <img
                                            src={cat.image}
                                            alt={cat.name}
                                            className="size-full object-cover transition-transform group-hover:scale-105"
                                        />
                                    )}
                                </div>
                                <p className="mt-2.5 truncate text-sm font-medium">
                                    {cat.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {cat.count} items
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Product Rails */}
            {rails.map(
                (rail) =>
                    rail.items.length > 0 && (
                        <section key={rail.title} className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-semibold tracking-tight">
                                    {rail.title}
                                </h2>
                                <Link
                                    href={rail.href}
                                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                                >
                                    <span>See more</span>
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                {rail.items.slice(0, 4).map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        locale={ctx.locale}
                                    />
                                ))}
                            </div>
                        </section>
                    ),
            )}

            {/* Brands */}
            {home.brands.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-xl font-semibold tracking-tight">
                        Brands
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {home.brands.map((brand) => (
                            <Link
                                key={brand.id}
                                href={`/shop?brand=${brand.id}`}
                                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-foreground/40"
                            >
                                <span>{brand.name}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Services Row */}
            {home.services.length > 0 && (
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                            <Sparkles className="size-5 text-highlight" />
                            <span>Services</span>
                        </h2>
                        <Link
                            href="/services"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                            All services
                        </Link>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {home.services.map((service) => (
                            <Link
                                key={service.id}
                                href={`/services/${service.slug}`}
                                className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                            >
                                <h3 className="font-semibold">
                                    {service.name}
                                </h3>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {service.plan_count} plan
                                    {service.plan_count === 1 ? '' : 's'}
                                    {service.free_trial ? ' · Free trial' : ''}
                                </p>
                                {service.price && (
                                    <div className="mt-4">
                                        <Price
                                            money={service.price}
                                            from={service.price_from}
                                            per={service.per_label}
                                            locale={ctx.locale}
                                            size="sm"
                                        />
                                    </div>
                                )}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Just for you */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">
                        Latest catalog
                    </h2>
                    <Link
                        href="/shop"
                        className="text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                        Browse catalog
                    </Link>
                </div>
                {paginated.data.length === 0 ? (
                    <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                        No products listed yet.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {paginated.data.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                locale={ctx.locale}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
