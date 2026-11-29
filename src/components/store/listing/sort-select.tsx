'use client';

import { useRouter } from 'next/navigation';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export type SortOption = { value: string; label: string; href: string };

export function SortSelect({
    value,
    options,
    className,
}: {
    value: string;
    options: SortOption[];
    className?: string;
}) {
    const router = useRouter();

    return (
        <Select
            value={value}
            onValueChange={(next) => {
                const option = options.find((item) => item.value === next);

                if (option) {
                    router.push(option.href, { scroll: false });
                }
            }}
        >
            <SelectTrigger aria-label="Sort by" className={className}>
                <span className="text-muted-foreground max-sm:hidden">
                    Sort:
                </span>
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
