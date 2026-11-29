'use client';

import type {
    ActionConfirmOptions,
    ActionConfirmed,
} from '@emporly/emporly-js';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { createBrowserAccountFrame } from '@/lib/frame-bridge';
import { useStore } from './store-context';

export function ActionFrameButton({
    label,
    variant = 'outline',
    size = 'sm',
    action,
    onConfirmed,
}: {
    label: string;
    variant?: 'default' | 'secondary' | 'outline' | 'destructive';
    size?: 'default' | 'sm' | 'lg';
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
                onClick={trigger}
            >
                {label}
            </Button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold">
                                Confirm action
                            </h3>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="text-xs text-muted-foreground hover:underline"
                            >
                                Close
                            </button>
                        </div>
                        {error && (
                            <p className="text-xs text-destructive">{error}</p>
                        )}
                        <div
                            ref={containerRef}
                            className="min-h-[260px] overflow-hidden rounded-lg border border-border"
                        />
                    </div>
                </div>
            )}
        </>
    );
}
