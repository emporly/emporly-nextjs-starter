import type {
    Brand,
    CategoryNode,
    FacetAttribute,
    PriceRange,
} from '@emporly/emporly-js';
import { Check } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { RatingStars } from '../rating-stars';
import {
    listingHref,
    listingQuery,
    toggled,
    type ListingParams,
} from './query';

export type ListingFacets = {
    categories: CategoryNode[];
    brands?: Brand[];
    attributes?: FacetAttribute[];
    price_range: PriceRange | null;
};

const RATINGS = [4, 3, 2, 1];

function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="border-b py-4 first:pt-0 last:border-b-0">
            <h3 className="mb-3 text-sm font-semibold">{title}</h3>
            {children}
        </section>
    );
}

function CheckLink({
    href,
    checked,
    label,
    count,
}: {
    href: string;
    checked: boolean;
    label: ReactNode;
    count?: number;
}) {
    return (
        <Link
            href={href}
            scroll={false}
            role="checkbox"
            aria-checked={checked}
            className="flex items-center gap-2 rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <span
                aria-hidden
                className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded-[4px] border shadow-xs',
                    checked
                        ? 'border-highlight bg-highlight text-highlight-foreground'
                        : 'border-input bg-background',
                )}
            >
                {checked && <Check className="size-3" />}
            </span>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {count !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">
                    {count}
                </span>
            )}
        </Link>
    );
}

function CategoryTree({
    categories,
    currentSlug,
    hrefFor,
}: {
    categories: CategoryNode[];
    currentSlug: string | null;
    hrefFor: (slug: string) => string;
}) {
    const item = (category: CategoryNode, child = false) => {
        const current = category.slug === currentSlug;

        return (
            <Link
                href={hrefFor(category.slug)}
                aria-current={current ? 'page' : undefined}
                className={cn(
                    'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted',
                    child && 'pl-5',
                    current
                        ? 'bg-brand-soft font-medium text-primary'
                        : 'text-foreground/80',
                )}
            >
                <span className="truncate">{category.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {category.count}
                </span>
            </Link>
        );
    };

    return (
        <ul className="space-y-0.5">
            {categories.map((root) => (
                <li key={root.id}>
                    {item(root)}
                    {root.children.length > 0 && (
                        <ul className="mt-0.5 space-y-0.5">
                            {root.children.map((child) => (
                                <li key={child.id}>{item(child, true)}</li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ul>
    );
}

function PriceFilter({
    basePath,
    params,
    range,
    locale,
    idPrefix,
}: {
    basePath: string;
    params: ListingParams;
    range: PriceRange;
    locale: string;
    idPrefix: string;
}) {
    const floor = Math.floor(Number(range.min.amount));
    const ceil = Math.max(Math.ceil(Number(range.max.amount)), floor + 1);
    const kept = [
        ...listingQuery({
            ...params,
            min_price: undefined,
            max_price: undefined,
            page: 1,
        }).entries(),
    ];

    return (
        <form action={basePath} method="get" className="space-y-3">
            {kept.map(([name, value], index) => (
                <input
                    key={`${name}-${index}`}
                    type="hidden"
                    name={name}
                    value={value}
                />
            ))}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatMoney(floor, range.min.currency, locale)}</span>
                <span>{formatMoney(ceil, range.max.currency, locale)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                    <Label
                        htmlFor={`${idPrefix}-min-price`}
                        className="text-xs"
                    >
                        Min
                    </Label>
                    <Input
                        id={`${idPrefix}-min-price`}
                        name="min_price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder={String(floor)}
                        defaultValue={params.min_price ?? ''}
                    />
                </div>
                <div className="space-y-1">
                    <Label
                        htmlFor={`${idPrefix}-max-price`}
                        className="text-xs"
                    >
                        Max
                    </Label>
                    <Input
                        id={`${idPrefix}-max-price`}
                        name="max_price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder={String(ceil)}
                        defaultValue={params.max_price ?? ''}
                    />
                </div>
            </div>
            <Button
                type="submit"
                variant="outline"
                size="sm"
                className="w-full"
            >
                Apply price
            </Button>
        </form>
    );
}

export function FilterGroups({
    basePath,
    params,
    facets,
    locale,
    idPrefix,
    categoryHref,
    currentCategory = null,
    deals = true,
    ratings = true,
}: {
    basePath: string;
    params: ListingParams;
    facets: ListingFacets | undefined;
    locale: string;
    idPrefix: string;
    categoryHref: (slug: string) => string;
    currentCategory?: string | null;
    deals?: boolean;
    ratings?: boolean;
}) {
    const categories = facets?.categories ?? [];
    const brands = facets?.brands ?? [];
    const attributes = facets?.attributes ?? [];
    const priceRange = facets?.price_range ?? null;

    return (
        <div>
            {categories.length > 0 && (
                <Group title="Category">
                    <CategoryTree
                        categories={categories}
                        currentSlug={currentCategory}
                        hrefFor={categoryHref}
                    />
                </Group>
            )}

            {brands.length > 0 && (
                <Group title="Brand">
                    <ul className="space-y-2">
                        {brands.map((brand) => (
                            <li key={brand.id}>
                                <CheckLink
                                    href={listingHref(basePath, params, {
                                        brand: toggled(params.brand, brand.id),
                                    })}
                                    checked={params.brand.includes(brand.id)}
                                    label={brand.name}
                                    count={brand.count}
                                />
                            </li>
                        ))}
                    </ul>
                </Group>
            )}

            {attributes.map((attribute) => (
                <Group key={attribute.id} title={attribute.name}>
                    <ul className="space-y-2">
                        {attribute.values.map((value) => (
                            <li key={value.id}>
                                <CheckLink
                                    href={listingHref(basePath, params, {
                                        attr: toggled(params.attr, value.id),
                                    })}
                                    checked={params.attr.includes(value.id)}
                                    label={value.name}
                                    count={value.count}
                                />
                            </li>
                        ))}
                    </ul>
                </Group>
            ))}

            {priceRange && (
                <Group title="Price">
                    <PriceFilter
                        basePath={basePath}
                        params={params}
                        range={priceRange}
                        locale={locale}
                        idPrefix={idPrefix}
                    />
                </Group>
            )}

            {deals && (
                <Group title="Deals">
                    <CheckLink
                        href={listingHref(basePath, params, {
                            on_sale: !params.on_sale,
                        })}
                        checked={params.on_sale}
                        label="On sale"
                    />
                </Group>
            )}

            {ratings && (
                <Group title="Customer rating">
                    <ul className="space-y-2">
                        {RATINGS.map((rating) => (
                            <li key={rating}>
                                <CheckLink
                                    href={listingHref(basePath, params, {
                                        rating:
                                            params.rating === rating
                                                ? undefined
                                                : rating,
                                    })}
                                    checked={params.rating === rating}
                                    label={
                                        <span className="flex items-center gap-1.5">
                                            <RatingStars rating={rating} />
                                            <span>&amp; up</span>
                                        </span>
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </Group>
            )}
        </div>
    );
}
