'use client';

import type { MenuItem, SearchSuggestions, Store } from '@emporly/emporly-js';
import {
    Menu,
    MessageCircleQuestion,
    Search,
    ShoppingCart,
    User,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { assistantEnabled } from '@/lib/api-extras';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { Container } from './container';
import { resolveMenuHref } from './menu-link';
import { useStore } from './store-context';
import { ThemeToggle } from './theme-toggle';

const FALLBACK_MENU: MenuItem[] = [
    {
        label: 'Shop',
        type: 'products',
        handle: null,
        url: null,
        external: false,
        children: [],
    },
    {
        label: 'Services',
        type: 'url',
        handle: null,
        url: '/services',
        external: false,
        children: [],
    },
    {
        label: 'Blog',
        type: 'blog',
        handle: null,
        url: null,
        external: false,
        children: [],
    },
];

const MENU_ROW =
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted';

export function StoreHeader({
    store,
    menu,
}: {
    store: Store | null;
    menu: MenuItem[];
}) {
    const { cart, customer, setMiniCartOpen } = useStore();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const name = store?.name ?? 'Online store';
    const items = (menu.length > 0 ? menu : FALLBACK_MENU).slice(0, 6);
    const cartCount = cart?.count ?? 0;

    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 8);
        update();
        window.addEventListener('scroll', update, { passive: true });

        return () => window.removeEventListener('scroll', update);
    }, []);

    return (
        <header
            className={cn(
                'sticky top-0 z-40 border-b bg-background/95 backdrop-blur transition-shadow supports-backdrop-filter:bg-background/85',
                scrolled && 'shadow-md shadow-black/5',
            )}
        >
            <Container className="flex items-center gap-2 py-2 sm:gap-4 md:py-4 lg:gap-8">
                <div className="flex min-w-0 items-center gap-1 md:shrink-0">
                    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="-ml-2 size-11 shrink-0 md:hidden"
                                aria-label="Open menu"
                            >
                                <Menu className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="left"
                            className="w-[85vw] max-w-sm gap-0 overflow-y-auto"
                        >
                            <SheetHeader className="border-b">
                                <SheetTitle className="truncate pr-6 font-heading">
                                    {name}
                                </SheetTitle>
                            </SheetHeader>
                            <nav aria-label="Menu" className="px-2 py-2">
                                {items.map((item) => (
                                    <Link
                                        key={`${item.label}-${item.handle ?? item.url}`}
                                        href={resolveMenuHref(item)}
                                        onClick={() => setMenuOpen(false)}
                                        className={MENU_ROW}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </nav>
                            <nav
                                aria-label="Account"
                                className="border-t px-2 py-2"
                            >
                                <Link
                                    href={
                                        customer ? '/account/orders' : '/login'
                                    }
                                    onClick={() => setMenuOpen(false)}
                                    className={MENU_ROW}
                                >
                                    {customer ? 'My account' : 'Log in'}
                                </Link>
                                <Link
                                    href="/orders/lookup"
                                    onClick={() => setMenuOpen(false)}
                                    className={MENU_ROW}
                                >
                                    Track an order
                                </Link>
                            </nav>
                        </SheetContent>
                    </Sheet>
                    <Link
                        href="/"
                        className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                        {store?.avatar ? (
                            <Image
                                src={store.avatar}
                                alt=""
                                width={36}
                                height={36}
                                sizes="36px"
                                priority
                                className="size-9 shrink-0 rounded-full object-cover ring-1 ring-border"
                            />
                        ) : (
                            <span
                                aria-hidden
                                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-lg font-bold text-primary-foreground"
                            >
                                {name.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <span className="truncate font-heading text-lg font-semibold tracking-tight md:max-w-56 lg:text-xl">
                            {name}
                        </span>
                    </Link>
                </div>

                <div className="hidden max-w-2xl flex-1 items-center gap-2 md:flex">
                    <SearchBox className="flex-1" />
                    <AssistantAskButton store={store} />
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
                    <ThemeToggle />
                    <Link
                        href={customer ? '/account/orders' : '/login'}
                        aria-label={customer ? 'My account' : 'Log in'}
                        className="flex items-center gap-2 rounded-full p-2 text-sm font-medium transition-colors outline-none hover:bg-muted hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 max-md:hidden sm:px-3"
                    >
                        <User className="size-5" aria-hidden />
                        <span className="hidden flex-col items-start leading-tight lg:flex">
                            <span className="text-[11px] font-normal text-muted-foreground">
                                {customer
                                    ? `Hi, ${customer.name.trim().split(/\s+/)[0]}`
                                    : 'Hello, guest'}
                            </span>
                            <span>{customer ? 'Account' : 'Log in'}</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMiniCartOpen(true)}
                        aria-label={
                            cartCount > 0
                                ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`
                                : 'Cart'
                        }
                        className="relative flex items-center justify-center gap-2 rounded-full p-2 text-sm font-medium transition-colors outline-none hover:bg-muted hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 max-md:size-11 sm:px-3"
                    >
                        <ShoppingCart className="size-5" aria-hidden />
                        <span className="hidden lg:inline">Cart</span>
                        {cartCount > 0 && (
                            <Badge
                                aria-hidden
                                className="absolute -top-0.5 right-0 h-5 min-w-5 rounded-full border-2 border-background bg-saffron px-1 text-graphite tabular-nums sm:right-1 lg:static lg:border-0"
                            >
                                {cartCount}
                            </Badge>
                        )}
                    </button>
                </div>
            </Container>

            <Container className="flex items-center gap-2 pb-3 md:hidden">
                <SearchBox className="min-w-0 flex-1" />
                <AssistantAskButton store={store} className="px-3.5" />
            </Container>

            <nav aria-label="Main" className="hidden border-t md:block">
                <Container className="flex items-center gap-1 py-1.5">
                    {items.map((item) => (
                        <Link
                            key={`${item.label}-${item.handle ?? item.url}`}
                            href={resolveMenuHref(item)}
                            className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            {item.label}
                        </Link>
                    ))}
                </Container>
            </nav>
        </header>
    );
}

function AssistantAskButton({
    store,
    className,
}: {
    store: Store | null;
    className?: string;
}) {
    const { setAssistantOpen } = useStore();

    if (!assistantEnabled(store)) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            aria-haspopup="dialog"
            aria-label="Ask the shopping assistant"
            className={cn(
                'flex h-11 shrink-0 items-center gap-2 rounded-full border border-input bg-muted/40 px-4 text-sm font-medium shadow-xs transition-colors outline-none hover:border-primary/40 hover:bg-background focus-visible:ring-[3px] focus-visible:ring-ring/50',
                className,
            )}
        >
            <MessageCircleQuestion className="size-4" aria-hidden />
            Ask
        </button>
    );
}

function SearchBox({ className }: { className?: string }) {
    const router = useRouter();
    const { locale } = useStore();
    const id = useId();
    const boxRef = useRef<HTMLFormElement>(null);
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<SearchSuggestions | null>(
        null,
    );
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const trimmed = query.trim();

        if (!trimmed) {
            return;
        }

        const handle = setTimeout(async () => {
            const res = await fetch(
                `/api/search/suggestions?q=${encodeURIComponent(trimmed)}`,
            ).catch(() => null);

            if (res?.ok) {
                setSuggestions((await res.json()) as SearchSuggestions);
                setOpen(true);
            }
        }, 200);

        return () => clearTimeout(handle);
    }, [query]);

    useEffect(() => {
        function handleClick(event: MouseEvent) {
            if (!boxRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClick);

        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    function submit(event: FormEvent) {
        event.preventDefault();
        setOpen(false);
        const trimmed = query.trim();
        router.push(
            trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop',
        );
    }

    const hasResults =
        suggestions !== null &&
        (suggestions.products.length > 0 || suggestions.categories.length > 0);
    const rowClass =
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted';

    return (
        <form
            ref={boxRef}
            role="search"
            onSubmit={submit}
            className={cn('relative w-full', className)}
        >
            <label htmlFor={`${id}-input`} className="sr-only">
                Search products
            </label>
            <div className="flex h-11 items-center rounded-full border border-input bg-muted/40 pl-4 shadow-xs transition-colors focus-within:border-primary focus-within:bg-background focus-within:ring-[3px] focus-within:ring-ring/40 hover:border-primary/40">
                <Search
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                />
                <input
                    id={`${id}-input`}
                    type="search"
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);

                        if (!event.target.value.trim()) {
                            setSuggestions(null);
                        }
                    }}
                    onFocus={() => hasResults && setOpen(true)}
                    placeholder="Search products"
                    autoComplete="off"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground md:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                <Button
                    type="submit"
                    size="sm"
                    className="mr-1 h-9 shrink-0 rounded-full px-4"
                    aria-label="Search"
                >
                    <Search className="size-4 sm:hidden" aria-hidden />
                    <span className="hidden sm:inline">Search</span>
                </Button>
            </div>

            {open && hasResults && (
                <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70vh,32rem)] overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
                    {suggestions.categories.length > 0 && (
                        <>
                            <p className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
                                Categories
                            </p>
                            {suggestions.categories.slice(0, 4).map((cat) => (
                                <Link
                                    key={cat.slug}
                                    href={`/categories/${cat.slug}`}
                                    onClick={() => setOpen(false)}
                                    className={rowClass}
                                >
                                    <span className="min-w-0 truncate">
                                        {cat.name}
                                    </span>
                                </Link>
                            ))}
                        </>
                    )}
                    {suggestions.products.length > 0 && (
                        <>
                            <p className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
                                Products
                            </p>
                            {suggestions.products.slice(0, 5).map((prod) => (
                                <Link
                                    key={prod.id}
                                    href={`/products/${prod.slug}`}
                                    onClick={() => setOpen(false)}
                                    className={rowClass}
                                >
                                    {prod.image ? (
                                        <Image
                                            src={prod.image}
                                            alt=""
                                            width={36}
                                            height={36}
                                            sizes="36px"
                                            className="size-9 shrink-0 rounded-md object-cover"
                                        />
                                    ) : (
                                        <span className="size-9 shrink-0 rounded-md bg-muted" />
                                    )}
                                    <span className="min-w-0 flex-1 truncate font-medium">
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
                        </>
                    )}
                </div>
            )}
        </form>
    );
}
