import type {
    BlogPostDetail,
    ProductDetail,
    Review,
    ServiceDetail,
    ServicePlan,
} from '@emporly/emporly-js';

const MAX_REVIEWS = 5;

const BILLING_DURATION: Record<ServicePlan['interval'], string> = {
    day: 'D',
    week: 'W',
    month: 'M',
    year: 'Y',
};

// UN/CEFACT unit codes for one billing period.
const UNIT_CODE: Record<ServicePlan['interval'], string> = {
    day: 'DAY',
    week: 'WEE',
    month: 'MON',
    year: 'ANN',
};

export function plainText(html: string): string {
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

function description(
    seoDescription: string | null,
    html: string,
): string | undefined {
    const text = seoDescription ?? plainText(html);

    return text ? text.slice(0, 5000) : undefined;
}

function aggregateRating(average: number | null, count: number) {
    return count > 0 && average !== null
        ? {
              '@type': 'AggregateRating',
              ratingValue: average,
              reviewCount: count,
              bestRating: 5,
              worstRating: 1,
          }
        : undefined;
}

function reviewList(
    reviews: Review[],
    count: number,
    average: number | null,
    fallbackAuthor: string,
) {
    return count > 0 && average !== null && reviews.length > 0
        ? reviews.slice(0, MAX_REVIEWS).map((review) => ({
              '@type': 'Review',
              author: {
                  '@type': 'Person',
                  name: review.author_name ?? fallbackAuthor,
              },
              datePublished: review.created_at,
              reviewBody: review.comment ?? undefined,
              reviewRating: {
                  '@type': 'Rating',
                  ratingValue: review.rating,
                  bestRating: 5,
                  worstRating: 1,
              },
          }))
        : undefined;
}

export function productJsonLd(
    product: ProductDetail,
    reviews: Review[],
    url: string,
) {
    const images = product.images.map((image) => ({
        '@type': 'ImageObject',
        url: image.url,
        caption: image.alt,
    }));
    const availability = (
        product.variants.length > 0
            ? product.variants.some((variant) => variant.in_stock)
            : product.in_stock
    )
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock';
    const seller = { '@type': 'Organization', name: product.seller.name };
    const priceValidUntil = product.sale_ends_at?.slice(0, 10);
    const prices = product.variants.map((variant) =>
        Number(variant.price.amount),
    );
    const offers =
        prices.length > 1
            ? {
                  '@type': 'AggregateOffer',
                  url,
                  lowPrice: Math.min(...prices).toFixed(2),
                  highPrice: Math.max(...prices).toFixed(2),
                  offerCount: prices.length,
                  priceCurrency: product.price.currency,
                  priceValidUntil,
                  availability,
                  seller,
              }
            : {
                  '@type': 'Offer',
                  url,
                  price: (product.variants[0]?.price ?? product.price).amount,
                  priceCurrency: product.price.currency,
                  priceValidUntil,
                  availability,
                  seller,
              };
    const gtin =
        product.variants.length === 0
            ? product.gtin
            : product.variants.length === 1
              ? product.variants[0].gtin
              : null;

    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        url,
        image: images.length
            ? images
            : product.cover_image
              ? [product.cover_image]
              : undefined,
        description: description(
            product.seo.description,
            product.description_html,
        ),
        sku: product.sku ?? undefined,
        gtin: gtin ?? undefined,
        category: product.category?.name,
        brand: product.brand
            ? { '@type': 'Brand', name: product.brand.name }
            : undefined,
        offers,
        aggregateRating: aggregateRating(
            product.average_rating,
            product.review_count,
        ),
        review: reviewList(
            reviews,
            product.review_count,
            product.average_rating,
            'Customer',
        ),
    };
}

export function serviceJsonLd(
    service: ServiceDetail,
    reviews: Review[],
    url: string,
) {
    const images = service.images.map((image) => ({
        '@type': 'ImageObject',
        url: image.url,
        caption: image.alt,
    }));
    const seller = { '@type': 'Organization', name: service.seller.name };

    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: service.name,
        url,
        image: images.length
            ? images
            : service.cover_image
              ? [service.cover_image]
              : undefined,
        description: description(
            service.seo.description,
            service.description_html,
        ),
        category: service.category?.name,
        offers: service.plans.map((plan) => ({
            '@type': 'Offer',
            name: plan.name,
            url,
            price: plan.price.amount,
            priceCurrency: plan.price.currency,
            availability: 'https://schema.org/InStock',
            seller,
            priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: plan.price.amount,
                priceCurrency: plan.price.currency,
                billingDuration: `P${plan.interval_count}${BILLING_DURATION[plan.interval]}`,
                billingIncrement: plan.interval_count,
                unitCode: UNIT_CODE[plan.interval],
            },
        })),
        aggregateRating: aggregateRating(
            service.average_rating,
            service.review_count,
        ),
        review: reviewList(
            reviews,
            service.review_count,
            service.average_rating,
            'Subscriber',
        ),
    };
}

export function blogPostingJsonLd(
    post: BlogPostDetail,
    url: string,
    publisherName: string,
) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.seo.description ?? (post.summary || undefined),
        image: post.cover_url ? [post.cover_url] : undefined,
        datePublished: post.published_at ?? undefined,
        dateModified: post.updated_at ?? post.published_at ?? undefined,
        author: { '@type': 'Person', name: post.author_name },
        publisher: { '@type': 'Organization', name: publisherName },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
    };
}
