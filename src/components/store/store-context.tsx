'use client';

import type { Cart, Customer } from '@emporly/emporly-js';
import {
    createContext,
    useCallback,
    useContext,
    useState,
    type ReactNode,
} from 'react';
import type { PublicEnv } from '@/lib/env';

type StoreContextValue = {
    publicEnv: PublicEnv | null;
    locale: string;
    cart: Cart | null;
    setCart: (cart: Cart | null) => void;
    refreshCart: () => Promise<void>;
    customer: Customer | null;
    setCustomer: (customer: Customer | null) => void;
    refreshSession: () => Promise<void>;
    miniCartOpen: boolean;
    setMiniCartOpen: (open: boolean) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
    children,
    publicEnv,
    locale,
    initialCart,
    initialCustomer,
}: {
    children: ReactNode;
    publicEnv: PublicEnv | null;
    locale: string;
    initialCart: Cart | null;
    initialCustomer: Customer | null;
}) {
    const [cart, setCart] = useState<Cart | null>(initialCart);
    const [customer, setCustomer] = useState<Customer | null>(initialCustomer);
    const [miniCartOpen, setMiniCartOpen] = useState(false);

    const refreshCart = useCallback(async () => {
        const res = await fetch('/api/cart', { cache: 'no-store' });

        if (res.ok) {
            const data = (await res.json()) as { cart: Cart | null };
            setCart(data.cart);
        }
    }, []);

    const refreshSession = useCallback(async () => {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });

        if (res.ok) {
            const data = (await res.json()) as {
                customer: Customer | null;
            };
            setCustomer(data.customer);
        }
    }, []);

    return (
        <StoreContext.Provider
            value={{
                publicEnv,
                locale,
                cart,
                setCart,
                refreshCart,
                customer,
                setCustomer,
                refreshSession,
                miniCartOpen,
                setMiniCartOpen,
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
