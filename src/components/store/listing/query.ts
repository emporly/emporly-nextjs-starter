export type SearchParams = Record<string, string | string[] | undefined>;

export type ListingParams = {
    search?: string;
    sort?: string;
    category?: string;
    brand: number[];
    attr: number[];
    min_price?: string;
    max_price?: string;
    on_sale: boolean;
    rating?: number;
    page: number;
};

function single(value: string | string[] | undefined): string | undefined {
    const first = Array.isArray(value) ? value[0] : value;
    const trimmed = first?.trim();

    return trimmed ? trimmed : undefined;
}

function ids(value: string | string[] | undefined): number[] {
    const list = (Array.isArray(value) ? value : value ? [value] : []).flatMap(
        (item) => item.split(','),
    );

    return [...new Set(list.map(Number))].filter(
        (id) => Number.isInteger(id) && id > 0,
    );
}

function price(value: string | string[] | undefined): string | undefined {
    const raw = single(value);

    return raw && /^\d+(\.\d+)?$/.test(raw) ? raw : undefined;
}

export function parseListingParams(
    sp: SearchParams,
    sorts: readonly string[],
): ListingParams {
    const sort = single(sp.sort);
    const rating = Number(single(sp.rating));
    const page = Number(single(sp.page));

    return {
        search: single(sp.search),
        sort: sort && sorts.includes(sort) ? sort : undefined,
        category: single(sp.category),
        brand: ids(sp.brand),
        attr: ids(sp.attr),
        min_price: price(sp.min_price),
        max_price: price(sp.max_price),
        on_sale: single(sp.on_sale) === '1',
        rating:
            Number.isInteger(rating) && rating >= 1 && rating <= 4
                ? rating
                : undefined,
        page: Number.isInteger(page) && page > 1 ? page : 1,
    };
}

export function listingQuery(params: ListingParams): URLSearchParams {
    const query = new URLSearchParams();

    if (params.search) {
        query.set('search', params.search);
    }

    if (params.category) {
        query.set('category', params.category);
    }

    params.brand.forEach((id) => query.append('brand', String(id)));
    params.attr.forEach((id) => query.append('attr', String(id)));

    if (params.min_price) {
        query.set('min_price', params.min_price);
    }

    if (params.max_price) {
        query.set('max_price', params.max_price);
    }

    if (params.on_sale) {
        query.set('on_sale', '1');
    }

    if (params.rating) {
        query.set('rating', String(params.rating));
    }

    if (params.sort) {
        query.set('sort', params.sort);
    }

    if (params.page > 1) {
        query.set('page', String(params.page));
    }

    return query;
}

export function listingHref(
    basePath: string,
    params: ListingParams,
    changes: Partial<ListingParams> = {},
): string {
    const query = listingQuery({ ...params, page: 1, ...changes }).toString();

    return query ? `${basePath}?${query}` : basePath;
}

export function toggled(list: number[], id: number): number[] {
    return list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id];
}

export function activeFilterCount(params: ListingParams): number {
    return (
        params.brand.length +
        params.attr.length +
        (params.min_price || params.max_price ? 1 : 0) +
        (params.on_sale ? 1 : 0) +
        (params.rating ? 1 : 0)
    );
}
