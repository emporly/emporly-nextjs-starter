import type { CategoryNode, MenuItem, Store } from '@emporly/emporly-js';
import {
    Banknote,
    Mail,
    Phone,
    RotateCcw,
    ShieldCheck,
    type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Container } from './container';
import { resolveMenuHref } from './menu-link';
import { NewsletterSignup } from './newsletter-signup';

const LINK_CLASS = 'text-sm text-muted-foreground hover:text-foreground';

type Column = { title: string; links: ReactNode[] };

function flatten(items: MenuItem[]): MenuItem[] {
    return items.flatMap((item) => [item, ...flatten(item.children)]);
}

export function StoreFooter({
    store,
    menu,
    categories,
}: {
    store: Store | null;
    menu: MenuItem[];
    categories: CategoryNode[];
}) {
    const name = store?.name ?? 'Online store';
    const menuItems = flatten(menu);
    const policies = (store?.policies ?? []).filter(
        (policy) =>
            !menuItems.some(
                (item) => item.type === 'policy' && item.handle === policy.type,
            ),
    );
    const hasReturnPolicy = (store?.policies ?? []).some(
        (policy) => policy.type === 'return',
    );
    const trust: {
        icon: LucideIcon;
        title: string;
        text: string;
        href?: string;
    }[] = [
        ...(store?.cod_available
            ? [
                  {
                      icon: Banknote,
                      title: 'Cash on delivery',
                      text: 'Pay when your order arrives.',
                  },
              ]
            : []),
        {
            icon: ShieldCheck,
            title: 'Secure card payments',
            text: 'Encrypted checkout.',
        },
        ...(hasReturnPolicy
            ? [
                  {
                      icon: RotateCcw,
                      title: 'Easy returns',
                      text: 'Read our return policy.',
                      href: '/policies/return',
                  },
              ]
            : []),
    ];

    const columns: Column[] = [
        {
            title: 'Shop',
            links: [
                <Link key="shop" href="/shop" className={LINK_CLASS}>
                    All products
                </Link>,
                ...(store?.has_services
                    ? [
                          <Link
                              key="services"
                              href="/services"
                              className={LINK_CLASS}
                          >
                              Services
                          </Link>,
                      ]
                    : []),
                ...categories.slice(0, 6).map((category) => (
                    <Link
                        key={category.id}
                        href={`/categories/${category.slug}`}
                        className={LINK_CLASS}
                    >
                        {category.name}
                    </Link>
                )),
            ],
        },
        {
            title: 'Help',
            links: [
                <Link key="track" href="/orders/lookup" className={LINK_CLASS}>
                    Track an order
                </Link>,
                <Link
                    key="orders"
                    href="/account/orders"
                    className={LINK_CLASS}
                >
                    My orders
                </Link>,
                <Link key="blog" href="/blog" className={LINK_CLASS}>
                    Blog
                </Link>,
                ...menuItems.map((item, index) => (
                    <Link
                        key={`menu-${index}`}
                        href={resolveMenuHref(item)}
                        className={LINK_CLASS}
                    >
                        {item.label}
                    </Link>
                )),
                ...policies.map((policy) => (
                    <Link
                        key={`policy-${policy.type}`}
                        href={`/policies/${policy.type}`}
                        className={LINK_CLASS}
                    >
                        {policy.label}
                    </Link>
                )),
            ],
        },
    ];

    return (
        <footer className="mt-16 border-t bg-muted/40">
            <div className="border-b">
                <Container className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
                    {trust.map((item) => {
                        const body = (
                            <>
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-primary">
                                    <item.icon className="size-5" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold">
                                        {item.title}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {item.text}
                                    </span>
                                </span>
                            </>
                        );

                        return item.href ? (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="flex items-center gap-3 hover:underline"
                            >
                                {body}
                            </Link>
                        ) : (
                            <div
                                key={item.title}
                                className="flex items-center gap-3"
                            >
                                {body}
                            </div>
                        );
                    })}
                </Container>
            </div>

            <Container className="grid gap-8 py-10 md:grid-cols-2 md:py-12 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-4">
                    <Link href="/" className="flex min-w-0 items-center gap-3">
                        {store?.avatar ? (
                            <Image
                                src={store.avatar}
                                alt=""
                                width={40}
                                height={40}
                                sizes="40px"
                                loading="lazy"
                                className="size-10 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground">
                                {name.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <span className="truncate font-heading text-lg font-semibold">
                            {name}
                        </span>
                    </Link>
                    {store?.tagline && (
                        <p className="max-w-sm text-sm text-muted-foreground">
                            {store.tagline}
                        </p>
                    )}
                    {(store?.contact.email || store?.contact.phone) && (
                        <ul className="space-y-2">
                            {store.contact.email && (
                                <li>
                                    <a
                                        href={`mailto:${store.contact.email}`}
                                        className={`${LINK_CLASS} inline-flex items-center gap-2 break-all`}
                                    >
                                        <Mail className="size-4 shrink-0" />
                                        {store.contact.email}
                                    </a>
                                </li>
                            )}
                            {store.contact.phone && (
                                <li>
                                    <a
                                        href={`tel:${store.contact.phone}`}
                                        className={`${LINK_CLASS} inline-flex items-center gap-2`}
                                    >
                                        <Phone className="size-4 shrink-0" />
                                        {store.contact.phone}
                                    </a>
                                </li>
                            )}
                        </ul>
                    )}
                </div>

                <Accordion type="multiple" className="md:hidden">
                    {columns.map((column) => (
                        <AccordionItem key={column.title} value={column.title}>
                            <AccordionTrigger className="font-semibold">
                                {column.title}
                            </AccordionTrigger>
                            <AccordionContent>
                                <ul className="space-y-3">
                                    {column.links.map((link, index) => (
                                        <li key={index}>{link}</li>
                                    ))}
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>

                {columns.map((column) => (
                    <nav
                        key={column.title}
                        aria-label={column.title}
                        className="hidden md:block lg:col-span-2"
                    >
                        <h2 className="mb-4 text-sm font-semibold">
                            {column.title}
                        </h2>
                        <ul className="space-y-3">
                            {column.links.map((link, index) => (
                                <li key={index}>{link}</li>
                            ))}
                        </ul>
                    </nav>
                ))}

                {store?.newsletter && (
                    <div className="min-w-0 lg:col-span-4">
                        <NewsletterSignup newsletter={store.newsletter} />
                    </div>
                )}
            </Container>

            <div className="border-t">
                <Container className="flex flex-col items-center gap-3 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
                    <p>
                        © {new Date().getFullYear()} {name}
                    </p>
                    {store?.cod_available && (
                        <p className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium text-foreground/80">
                            <Banknote className="size-3.5" />
                            Cash on delivery
                        </p>
                    )}
                </Container>
            </div>
        </footer>
    );
}
