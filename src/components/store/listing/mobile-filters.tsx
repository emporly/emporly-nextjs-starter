'use client';

import { SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';

export function MobileFilters({
    activeCount,
    total,
    clearHref,
    children,
}: {
    activeCount: number;
    total: number;
    clearHref: string;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <SlidersHorizontal className="size-4" />
                    Filters
                    {activeCount > 0 ? (
                        <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground tabular-nums">
                            {activeCount}
                        </span>
                    ) : null}
                </Button>
            </SheetTrigger>
            <SheetContent
                side="bottom"
                className="max-h-[85svh] gap-0 rounded-t-2xl"
                aria-describedby={undefined}
                onClickCapture={(event) => {
                    if ((event.target as HTMLElement).closest('a')) {
                        setOpen(false);
                    }
                }}
                onSubmitCapture={() => setOpen(false)}
            >
                <SheetHeader className="flex-row items-center justify-between pr-12 text-left">
                    <SheetTitle>Filters</SheetTitle>
                    {activeCount > 0 ? (
                        <Button
                            asChild
                            variant="link"
                            size="sm"
                            className="h-auto px-0"
                        >
                            <Link href={clearHref}>Clear all</Link>
                        </Button>
                    ) : null}
                </SheetHeader>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                    {children}
                </div>
                <SheetFooter className="border-t pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <Button className="w-full" onClick={() => setOpen(false)}>
                        {total === 1
                            ? 'Show 1 result'
                            : `Show ${total} results`}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
