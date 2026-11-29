'use client';

import type { GalleryImage } from '@emporly/emporly-js';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './image-placeholder';

const MAIN_SIZES = '(min-width: 768px) 55vw, 100vw';

export function ProductGallery({
    images,
    productName,
}: {
    images: GalleryImage[];
    productName: string;
}) {
    const [active, setActive] = useState(0);
    const current = images[active];

    if (!current) {
        return (
            <div className="aspect-square overflow-hidden rounded-xl md:self-start">
                <ImagePlaceholder />
            </div>
        );
    }

    return (
        <div className="flex min-w-0 flex-col-reverse gap-3 md:flex-row md:items-start md:self-start">
            {images.length > 1 && (
                <div
                    role="tablist"
                    aria-label="Product images"
                    className="flex scrollbar-none gap-2 overflow-x-auto md:max-h-[min(36rem,70vh)] md:w-16 md:shrink-0 md:flex-col md:overflow-y-auto lg:w-20"
                >
                    {images.map((image, index) => (
                        <button
                            key={image.id}
                            type="button"
                            role="tab"
                            aria-selected={index === active}
                            aria-label={`Image ${index + 1} of ${images.length}`}
                            onClick={() => setActive(index)}
                            className={cn(
                                'aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition-colors lg:w-20',
                                index === active
                                    ? 'border-primary'
                                    : 'border-transparent hover:border-border',
                            )}
                        >
                            <Image
                                src={image.thumb_url}
                                alt=""
                                width={80}
                                height={80}
                                sizes="80px"
                                loading="lazy"
                                className="size-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
            <div className="relative aspect-square w-full min-w-0 flex-1 overflow-hidden rounded-xl bg-muted">
                <Image
                    key={current.id}
                    src={current.url}
                    alt={current.alt || productName}
                    width={1000}
                    height={1000}
                    sizes={MAIN_SIZES}
                    priority={active === 0}
                    className="size-full object-contain"
                />
                {images.length > 1 && (
                    <span className="absolute right-3 bottom-3 rounded-md bg-background/90 px-2 py-1 text-xs font-medium text-muted-foreground tabular-nums shadow-sm">
                        {active + 1} / {images.length}
                    </span>
                )}
            </div>
        </div>
    );
}
