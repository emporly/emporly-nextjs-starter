import type { CategoryNode, ProductCard } from '@emporly/emporly-js';
import { ArrowRight, Store as StoreIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/store/container';
import { ProductGrid } from '@/components/store/product-grid';
import { ProductRail } from '@/components/store/product-rail';
import { SectionHeading } from '@/components/store/section-heading';
import { ServicesRow } from '@/components/store/service-card';
import { SiteJsonLd } from '@/components/store/site-json-ld';
import { StoreHero } from '@/components/store/store-hero';
import { Button } from '@/components/ui/button';
import { createServerEmporly } from '@/lib/emporly-server';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const JUST_FOR_YOU = 12;

export async function generateMetadata(): Promise<Metadata> {
    const ctx = await createServerEmporly();
    const defaults = await ctx.api.store.seo();

    return buildPageMetadata({ defaults, path: '/' });
}

export default async function HomePage() {
    const ctx = await createServerEmporly();
    const [home, seo, categories, products] = await Promise.all([
        ctx.api.home(),
        ctx.api.store.seo(),
        ctx.api.categories.list(),
        ctx.api.products.list({ sort: 'newest', per_page: JUST_FOR_YOU }),
    ]);
    const noProducts = products.meta.total === 0;
    const servicesRow = (
        <ServicesRow services={home.services} href="/services" />
    );

    return (
        <>
            <SiteJsonLd organization={seo.organization} />

            <StoreHero hero={home.hero} />

            <Container className="space-y-12 py-6 sm:space-y-16 sm:py-10">
                {noProducts ? (
                    home.services.length > 0 ? (
                        servicesRow
                    ) : (
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
                            <StoreIcon className="size-8 text-muted-foreground" />
                            <div>
                                <p className="font-medium">
                                    Nothing for sale just yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    New products are on their way. Check back
                                    soon.
                                </p>
                            </div>
                        </div>
                    )
                ) : (
                    <>
                        <CategoryChips categories={categories} />

                        {servicesRow}

                        <ProductRail
                            title="New arrivals"
                            products={home.rails.new_arrivals}
                            href="/shop?sort=newest"
                        />
                        <DealsRail products={home.rails.deals} />
                        <ProductRail
                            title="Best sellers"
                            products={home.rails.best_sellers}
                            href="/shop?sort=best_selling"
                        />

                        <section aria-labelledby="just-for-you-heading">
                            <SectionHeading
                                id="just-for-you-heading"
                                title="Just for you"
                                href="/shop"
                                linkLabel="View all products"
                            />
                            <ProductGrid
                                products={products.data}
                                eagerCount={0}
                            />
                            <div className="mt-8 flex flex-col items-center gap-3 sm:mt-10">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="rounded-full"
                                >
                                    <Link href="/shop">
                                        View all products
                                        <ArrowRight />
                                    </Link>
                                </Button>
                                <p className="text-xs text-muted-foreground">
                                    Showing {products.data.length} of{' '}
                                    {products.meta.total}
                                </p>
                            </div>
                        </section>
                    </>
                )}
            </Container>
        </>
    );
}

function DealsRail({ products }: { products: ProductCard[] }) {
    if (products.length === 0) {
        return null;
    }

    return (
        <div className="-mx-4 bg-sale/5 px-4 py-6 sm:mx-0 sm:rounded-2xl sm:p-6">
            <ProductRail
                title="Today's deals"
                description="Limited-time prices, while stock lasts."
                products={products}
                href="/shop?on_sale=1"
            />
        </div>
    );
}

function CategoryChips({ categories }: { categories: CategoryNode[] }) {
    if (categories.length === 0) {
        return null;
    }

    return (
        <nav aria-label="Shop by category">
            <ul className="-mx-4 flex scrollbar-none gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                {categories.map((category) => (
                    <li key={category.id} className="shrink-0">
                        <Link
                            href={`/categories/${category.slug}`}
                            className="inline-flex items-center rounded-full bg-brand-soft px-4 py-2 text-sm font-medium text-foreground outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors"
                        >
                            {category.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
