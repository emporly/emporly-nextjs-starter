'use client';

import type { Cart, Customer, Store } from '@emporly/emporly-js';
import {
    createContext,
    useCallback,
    useContext,
    useState,
    type ReactNode,
} from 'react';
import type { PublicEnv } from '@/lib/env';

export type AddToCartInput = {
    productId: number;
    variantId?: number | null;
    quantity?: number;
};

type StoreContextValue = {
    publicEnv: PublicEnv | null;
    locale: string;
    store: Store | null;
    cart: Cart | null;
    setCart: (cart: Cart | null) => void;
    refreshCart: () => Promise<void>;
    addToCart: (input: AddToCartInput) => Promise<string | null>;
    customer: Customer | null;
    setCustomer: (customer: Customer | null) => void;
    miniCartOpen: boolean;
    setMiniCartOpen: (open: boolean) => void;
    assistantOpen: boolean;
    setAssistantOpen: (open: boolean) => void;
    chatOpen: boolean;
    setChatOpen: (open: boolean) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export async function readApiError(
    res: Response,
    fallback: string,
): Promise<string> {
    const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        errors?: Record<string, string[] | string>;
    };
    const firstFieldError = Object.values(data.errors ?? {})
        .flat()
        .find((message) => typeof message === 'string');

    return firstFieldError ?? data.message ?? fallback;
}

export function StoreProvider({
    children,
    publicEnv,
    locale,
    store,
    initialCart,
    initialCustomer,
}: {
    children: ReactNode;
    publicEnv: PublicEnv | null;
    locale: string;
    store: Store | null;
    initialCart: Cart | null;
    initialCustomer: Customer | null;
}) {
    const [cart, setCart] = useState<Cart | null>(initialCart);
    const [customer, setCustomer] = useState<Customer | null>(initialCustomer);
    const [miniCartOpen, setMiniCartOpen] = useState(false);
    const [assistantOpen, setAssistantOpen] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);

    const refreshCart = useCallback(async () => {
        const res = await fetch('/api/cart', { cache: 'no-store' });

        if (res.ok) {
            const data = (await res.json()) as { cart: Cart | null };
            setCart(data.cart);
        }
    }, []);

    const addToCart = useCallback(
        async ({
            productId,
            variantId = null,
            quantity = 1,
        }: AddToCartInput) => {
            const res = await fetch('/api/cart/lines', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_id: productId,
                    variant_id: variantId,
                    quantity,
                }),
            });

            if (!res.ok) {
                return readApiError(
                    res,
                    'Could not add this item to your cart.',
                );
            }

            const data = (await res.json()) as { cart: Cart };
            setCart(data.cart);
            setMiniCartOpen(true);

            return null;
        },
        [],
    );

    return (
        <StoreContext.Provider
            value={{
                publicEnv,
                locale,
                store,
                cart,
                setCart,
                refreshCart,
                addToCart,
                customer,
                setCustomer,
                miniCartOpen,
                setMiniCartOpen,
                assistantOpen,
                setAssistantOpen,
                chatOpen,
                setChatOpen,
            }}
        >
            {children}
        </StoreContext.Provider>
    );
}

export function useStore() {
    const value = useContext(StoreContext);

    if (!value) {
        throw new Error('useStore must be used inside StoreProvider');
    }

    return value;
}
