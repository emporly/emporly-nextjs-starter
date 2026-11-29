import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function ListPagination({
    currentPage,
    lastPage,
    total,
    itemLabel,
    hrefFor,
}: {
    currentPage: number;
    lastPage: number;
    total: number;
    itemLabel: string;
    hrefFor: (page: number) => string;
}) {
    if (lastPage <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Pages"
            className="flex flex-wrap items-center justify-between gap-3 text-sm"
        >
            <p className="text-muted-foreground">
                Page {currentPage} of {lastPage} · {total} {itemLabel}
            </p>
            <div className="flex gap-2">
                {currentPage > 1 && (
                    <Button asChild variant="outline" size="sm">
                        <Link href={hrefFor(currentPage - 1)}>
                            <ChevronLeft />
                            Previous
                        </Link>
                    </Button>
                )}
                {currentPage < lastPage && (
                    <Button asChild variant="outline" size="sm">
                        <Link href={hrefFor(currentPage + 1)}>
                            Next
                            <ChevronRight />
                        </Link>
                    </Button>
                )}
            </div>
        </nav>
    );
}
