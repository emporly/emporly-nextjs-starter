import type { Metadata } from 'next';
import { OrderLookupForm } from '@/components/store/order-lookup-form';
import { Container } from '@/components/store/container';

export const metadata: Metadata = {
    title: { absolute: 'Track your order' },
    robots: { index: false, follow: true },
};

export default function OrderLookupPage() {
    return (
        <Container className="py-10 sm:py-16">
            <OrderLookupForm />
        </Container>
    );
}
