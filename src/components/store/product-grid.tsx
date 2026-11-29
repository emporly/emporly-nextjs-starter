import type { ProductCard as ProductCardModel } from '@emporly/emporly-js';
import { cn } from '@/lib/utils';
import { ProductCard } from './product-card';

const COLUMNS = {
    wide: 'grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6',
    narrow: 'grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4',
};

export function ProductGrid({
    products,
    columns = 'wide',
    eagerCount = 4,
    className,
}: {
    products: ProductCardModel[];
    columns?: keyof typeof COLUMNS;
    eagerCount?: number;
    className?: string;
}) {
    return (
        <ul className={cn('grid', COLUMNS[columns], className)}>
            {products.map((product, index) => (
                <li key={product.id} className="min-w-0">
                    <ProductCard product={product} eager={index < eagerCount} />
                </li>
            ))}
        </ul>
    );
}
