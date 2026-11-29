import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ImagePlaceholder({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                'flex size-full items-center justify-center bg-muted text-muted-foreground/50',
                className,
            )}
        >
            <ImageIcon
                className="size-1/4 max-h-12 max-w-12"
                strokeWidth={1.25}
                aria-hidden
            />
        </span>
    );
}
