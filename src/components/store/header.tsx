'use client';

import type { MenuItem, SearchSuggestions, Store } from '@emporly/emporly-js';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/money';
import { resolveMenuHref } from './menu-link';
import { useStore } from './store-context';
import { ThemeToggle } from './theme-toggle';

export function StoreHeader({
    store,
    menu,
}: {
    store: Store | null;
    menu: MenuItem[];
}) {
    const router = useRouter();
    const { cart, customer, locale, setMiniCartOpen } = useStore();
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<SearchSuggestions | null>(
        null,
    );
    const [openSuggestions, setOpenSuggestions] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const trimmed = query.trim();

        if (!trimmed) {
            return;
        }

        const handle = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/api/search/suggestions?q=${encodeURIComponent(trimmed)}`,
                );

                if (res.ok) {
                    const data = (await res.json()) as SearchSuggestions;
                    setSuggestions(data);
                    setOpenSuggestions(true);
                }
            } catch {
                // Ignore transient search errors.
            }
        }, 200);

        return () => clearTimeout(handle);
    }, [query]);

    useEffect(() => {
        function handleClick(event: MouseEvent) {
            if (
                boxRef.current &&
                !boxRef.current.contains(event.target as Node)
            ) {
                setOpenSuggestions(false);
            }
        }

        document.addEventListener('mousedown', handleClick);

        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    function submitSearch(e: React.FormEvent) {
        e.preventDefault();
        setOpenSuggestions(false);
        const trimmed = query.trim();
        router.push(
            trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop',
        );
    }

    const cartCount = cart?.count ?? 0;

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    aria-label="Toggle navigation"
                >
                    {mobileMenuOpen ? (
                        <X className="size-5" />
                    ) : (
                        <Menu className="size-5" />
                    )}
                </Button>

                <Link
                    href="/"
                    className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-foreground"
                >
                    {store?.avatar ? (
                        <img
                            src={store.avatar}
                            alt={store.name}
                            className="size-8 rounded-lg object-cover"
                        />
                    ) : (
                        <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-xs font-bold text-brand-foreground">
                            {(store?.name || 'E').slice(0, 1).toUpperCase()}
                        </span>
                    )}
                    <span className="text-base sm:text-lg">
                        {store?.name ?? 'Emporly Store'}
                    </span>
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                    {(menu.length > 0
                        ? menu
                        : [
                              {
                                  label: 'Shop',
                                  type: 'products' as const,
                                  handle: null,
                                  url: null,
                                  external: false,
                                  children: [],
                              },
                              {
                                  label: 'Services',
                                  type: 'url' as const,
                                  handle: null,
                                  url: '/services',
                                  external: false,
                                  children: [],
                              },
                              {
                                  label: 'Blog',
                                  type: 'blog' as const,
                                  handle: null,
                                  url: null,
                                  external: false,
                                  children: [],
                              },
                          ]
                    )
                        .slice(0, 6)
                        .map((item) => (
                            <Link
                                key={`${item.label}-${item.handle ?? item.url}`}
                                href={resolveMenuHref(item)}
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                                {item.label}
                            </Link>
                        ))}
                </nav>

                <div
                    ref={boxRef}
                    className="relative ml-auto hidden max-w-sm flex-1 sm:block"
                >
                    <form onSubmit={submitSearch} className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(e) => {
                                const val = e.target.value;
                                setQuery(val);

                                if (!val.trim()) {
                                    setSuggestions(null);
                                }
                            }}
                            onFocus={() =>
                                suggestions && setOpenSuggestions(true)
                            }
                            placeholder="Search products..."
                            aria-label="Search products"
                            className="pl-9"
                        />
                    </form>

                    {openSuggestions &&
                        suggestions &&
                        (suggestions.products.length > 0 ||
                            suggestions.categories.length > 0) && (
                            <div className="absolute right-0 left-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
                                {suggestions.categories.length > 0 && (
                                    <div className="border-b border-border p-2">
                                        <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                                            Categories
                                        </p>
                                        {suggestions.categories
                                            .slice(0, 4)
                                            .map((cat) => (
                                                <Link
                                                    key={cat.slug}
                                                    href={`/categories/${cat.slug}`}
                                                    onClick={() =>
                                                        setOpenSuggestions(
                                                            false,
                                                        )
                                                    }
                                                    className="block rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
                                                >
                                                    {cat.name}
                                                </Link>
                                            ))}
                                    </div>
                                )}
                                {suggestions.products.length > 0 && (
                                    <div className="p-2">
                                        <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                                            Products
                                        </p>
                                        {suggestions.products
                                            .slice(0, 5)
                                            .map((prod) => (
                                                <Link
                                                    key={prod.id}
                                                    href={`/products/${prod.slug}`}
                                                    onClick={() =>
                                                        setOpenSuggestions(
                                                            false,
                                                        )
                                                    }
                                                    className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
                                                >
                                                    <span className="truncate font-medium">
                                                        {prod.name}
                                                    </span>
                                                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                                        {formatMoney(
                                                            prod.price.amount,
                                                            prod.price.currency,
                                                            locale,
                                                        )}
                                                    </span>
                                                </Link>
                                            ))}
                                    </div>
                                )}
                            </div>
                        )}
                </div>

                <div className="ml-auto flex items-center gap-1 sm:ml-2">
                    <ThemeToggle />

                    <Link
                        href={customer ? '/account' : '/login'}
                        className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                    >
                        <User className="size-4" />
                        <span className="hidden lg:inline">
                            {customer ? customer.name.split(' ')[0] : 'Sign in'}
                        </span>
                    </Link>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setMiniCartOpen(true)}
                        aria-label="Open cart"
                        className="relative"
                    >
                        <ShoppingCart className="size-4" />
                        <span className="tabular-nums">{cartCount}</span>
                    </Button>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="border-t border-border bg-card px-4 py-3 md:hidden">
                    <form onSubmit={submitSearch} className="mb-3">
                        <Input
                            value={query}
                            onChange={(e) => {
                                const val = e.target.value;
                                setQuery(val);

                                if (!val.trim()) {
                                    setSuggestions(null);
                                }
                            }}
                            placeholder="Search products..."
                            aria-label="Search products mobile"
                        />
                    </form>
                    <nav className="flex flex-col gap-1">
                        <Link
                            href="/shop"
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                        >
                            Shop
                        </Link>
                        <Link
                            href="/services"
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                        >
                            Services
                        </Link>
                        <Link
                            href="/blog"
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                        >
                            Blog
                        </Link>
                        <Link
                            href="/orders/lookup"
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                        >
                            Track Order
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}
