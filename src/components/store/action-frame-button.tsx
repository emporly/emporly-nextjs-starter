'use client';

import type {
    ActionConfirmOptions,
    ActionConfirmed,
} from '@emporly/emporly-js';
import { useRouter } from 'next/navigation';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { createBrowserAccountFrame } from '@/lib/frame-bridge';
import { cn } from '@/lib/utils';
import { useStore } from './store-context';

export function ActionFrameButton({
    label,
    children,
    variant = 'outline',
    size = 'sm',
    className,
    disabled = false,
    action,
    onConfirmed,
}: {
    label: string;
    children?: ReactNode;
    variant?: 'default' | 'secondary' | 'outline' | 'destructive' | 'ghost';
    size?: 'default' | 'sm' | 'lg';
    className?: string;
    disabled?: boolean;
    action: Omit<ActionConfirmOptions, 'appearance' | 'onReady'>;
    onConfirmed?: (result: ActionConfirmed) => void;
}) {
    const router = useRouter();
    const { publicEnv } = useStore();
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    async function trigger() {
        if (!publicEnv || !publicEnv.token) {
            setError('NEXT_PUBLIC_EMPORLY_TOKEN is not configured.');
            setOpen(true);
            return;
        }

        setOpen(true);
        setError(null);

        requestAnimationFrame(async () => {
            if (!containerRef.current) {
                return;
            }

            const isDark = document.documentElement.classList.contains('dark');
            const frame = createBrowserAccountFrame(publicEnv);

            try {
                const confirmed = await frame.confirm(containerRef.current, {
                    ...action,
                    appearance: { theme: isDark ? 'dark' : 'light' },
                });
                setOpen(false);
                onConfirmed?.(confirmed);
                router.refresh();
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : 'Action cancelled.',
                );
            }
        });
    }

    return (
        <>
            <Button
                type="button"
                variant={variant}
                size={size}
                className={className}
                disabled={disabled}
                onClick={trigger}
            >
                {children ?? label}
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirm: {label}</DialogTitle>
                        <DialogDescription>
                            Check the details and confirm below.
                        </DialogDescription>
                    </DialogHeader>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                    <div
                        ref={containerRef}
                        className={cn(
                            'min-h-[260px] overflow-hidden rounded-lg border',
                            (!publicEnv?.token || error) && 'hidden',
                        )}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}
