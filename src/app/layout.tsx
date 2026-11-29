import type { Cart, Customer, Menus, Store } from '@emporly/emporly-js';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { AssistantDrawer } from '@/components/store/assistant-drawer';
import { ChatWidget } from '@/components/store/chat-widget';
import { StoreFooter } from '@/components/store/footer';
import { StoreHeader } from '@/components/store/header';
import { MiniCartSheet } from '@/components/store/mini-cart-sheet';
import { StoreProvider } from '@/components/store/store-context';
import { storeThemeStyleText } from '@/lib/color';
import { createServerEmporly } from '@/lib/emporly-server';
import { getPublicEnvSafe } from '@/lib/env';
import { parseShopperLocale } from '@/lib/money';
import { buildPageMetadata } from '@/lib/seo';
import './globals.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    try {
        const ctx = await createServerEmporly();
        const [store, seo] = await Promise.all([
            ctx.api.store.get(),
            ctx.api.store.seo(),
        ]);

        return buildPageMetadata({
            defaults: seo,
            fallbackTitle: store.name,
            siteUrl: ctx.env.siteUrl,
        });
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
    let initialCart: Cart | null = null;
    let initialCustomer: Customer | null = null;
    let configError: string | null = null;

    try {
        const ctx = await createServerEmporly();
        locale = ctx.locale;

        const [fetchedStore, fetchedMenus, fetchedCart, hasSession] =
            await Promise.all([
                ctx.api.store.get(),
                ctx.api.menus.list().catch(() => null),
                ctx.cart.get().catch(() => null),
                ctx.session.get(),
            ]);

        store = fetchedStore;
        menus = fetchedMenus;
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
        <html lang={locale} suppressHydrationWarning>
            <head>
                <style dangerouslySetInnerHTML={{ __html: themeStyle }} />
            </head>
            <body className="flex min-h-screen flex-col font-sans">
                <StoreProvider
                    publicEnv={publicEnv}
                    locale={locale}
                    initialCart={initialCart}
                    initialCustomer={initialCustomer}
                >
                    <StoreHeader store={store} menu={menus?.header ?? []} />

                    <main className="flex-1">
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

                    <StoreFooter store={store} menu={menus?.footer ?? []} />
                    <MiniCartSheet />
                    <ChatWidget />
                    <AssistantDrawer />
                </StoreProvider>
            </body>
        </html>
    );
}
