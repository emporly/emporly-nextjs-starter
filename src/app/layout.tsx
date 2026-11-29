import type {
    Cart,
    CategoryNode,
    Customer,
    Menus,
    Store,
} from '@emporly/emporly-js';
import type { Metadata } from 'next';
import { DM_Sans, Outfit } from 'next/font/google';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { ChatWidget } from '@/components/store/chat-widget';
import { StoreFooter } from '@/components/store/footer';
import { StoreHeader } from '@/components/store/header';
import { MiniCartSheet } from '@/components/store/mini-cart-sheet';
import { ShoppingAssistant } from '@/components/store/shopping-assistant';
import { StoreProvider } from '@/components/store/store-context';
import { storeThemeStyleText } from '@/lib/color';
import { createServerEmporly } from '@/lib/emporly-server';
import { getPublicEnvSafe } from '@/lib/env';
import { parseShopperLocale } from '@/lib/money';
import { buildPageMetadata, formatTitle } from '@/lib/seo';
import './globals.css';

export const dynamic = 'force-dynamic';

const dmSans = DM_Sans({
    subsets: ['latin'],
    variable: '--font-dm-sans',
    display: 'swap',
});

const outfit = Outfit({
    subsets: ['latin'],
    variable: '--font-outfit',
    display: 'swap',
});

// Runs before the first paint so a dark theme never flashes light.
const THEME_SCRIPT = `try{var t=localStorage.getItem('emporly-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;

export async function generateMetadata(): Promise<Metadata> {
    try {
        const ctx = await createServerEmporly();
        const [store, seo] = await Promise.all([
            ctx.api.store.get(),
            ctx.api.store.seo(),
        ]);

        return {
            ...buildPageMetadata({ defaults: seo, fallbackTitle: store.name }),
            title: {
                default: seo.title || store.name,
                template: formatTitle('%s', seo),
            },
        };
    } catch {
        return {
            title: 'Emporly Next.js Starter',
            description: 'Custom online store built with @emporly/emporly-js',
        };
    }
}

export default async function RootLayout({
    children,
}: {
    children: ReactNode;
}) {
    const publicEnv = getPublicEnvSafe();
    const headerList = await headers();
    let locale = parseShopperLocale(headerList.get('accept-language'));
    let store: Store | null = null;
    let menus: Menus | null = null;
    let categories: CategoryNode[] = [];
    let initialCart: Cart | null = null;
    let initialCustomer: Customer | null = null;
    let configError: string | null = null;

    try {
        const ctx = await createServerEmporly();
        locale = ctx.locale;

        const [
            fetchedStore,
            fetchedMenus,
            fetchedCategories,
            fetchedCart,
            hasSession,
        ] = await Promise.all([
            ctx.api.store.get(),
            ctx.api.menus.list().catch(() => null),
            ctx.api.categories.list().catch(() => []),
            ctx.cart.get().catch(() => null),
            ctx.session.get(),
        ]);

        store = fetchedStore;
        menus = fetchedMenus;
        categories = fetchedCategories;
        initialCart = fetchedCart;

        if (hasSession) {
            initialCustomer = await ctx.api.me.get().catch(() => null);
        }
    } catch (error) {
        configError =
            error instanceof Error
                ? error.message
                : 'Emporly environment variables are not configured.';
    }

    const themeStyle = storeThemeStyleText(store?.brand_color);

    return (
        <html
            lang={locale}
            className={`${dmSans.variable} ${outfit.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
                <style dangerouslySetInnerHTML={{ __html: themeStyle }} />
            </head>
            <body className="flex min-h-screen flex-col">
                <StoreProvider
                    publicEnv={publicEnv}
                    locale={locale}
                    store={store}
                    initialCart={initialCart}
                    initialCustomer={initialCustomer}
                >
                    <StoreHeader store={store} menu={menus?.header ?? []} />

                    <main className="min-w-0 flex-1">
                        {configError ? (
                            <div className="mx-auto max-w-2xl px-4 py-16">
                                <div className="rounded-xl border border-border bg-card p-6">
                                    <h1 className="text-lg font-semibold">
                                        Configure Emporly API Credentials
                                    </h1>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {configError}
                                    </p>
                                    <p className="mt-4 text-xs text-muted-foreground">
                                        Set <code>EMPORLY_PRIVATE_TOKEN</code>,{' '}
                                        <code>NEXT_PUBLIC_EMPORLY_TOKEN</code>,
                                        and <code>EMPORLY_API_BASE</code> in{' '}
                                        <code>.env.local</code>.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            children
                        )}
                    </main>

                    <StoreFooter
                        store={store}
                        menu={menus?.footer ?? []}
                        categories={categories}
                    />
                    <MiniCartSheet />
                    <ChatWidget />
                    <ShoppingAssistant />
                </StoreProvider>
            </body>
        </html>
    );
}
