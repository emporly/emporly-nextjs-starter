import { expect, test, type Page } from '@playwright/test';

const configured =
    Boolean(process.env.EMPORLY_PRIVATE_TOKEN) &&
    Boolean(process.env.EMPORLY_API_BASE);
const sessionCookie = process.env.PLAYWRIGHT_SESSION_COOKIE;
const MOBILE = { width: 390, height: 844 };

async function firstLink(page: Page, path: string, prefix: string) {
    await page.goto(path, { waitUntil: 'load' });
    const link = page.locator(`a[href^="${prefix}"]`).first();

    return (await link.count()) > 0 ? link.getAttribute('href') : null;
}

async function expectNoHorizontalScroll(page: Page, path: string) {
    const response = await page.goto(path, { waitUntil: 'load' });
    expect(response?.status(), path).toBeLessThan(400);
    const width = await page.evaluate(
        () => document.documentElement.scrollWidth,
    );
    expect(width, `${path} is wider than the viewport`).toBe(MOBILE.width);
}

test.describe('Emporly Next.js starter', () => {
    test.skip(
        !configured,
        'Set EMPORLY_PRIVATE_TOKEN and EMPORLY_API_BASE to run against a store.',
    );

    test('renders the main pages', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('header')).toBeVisible();
        await expect(page.locator('h1').first()).toBeVisible();

        await page.goto('/shop');
        await expect(page.locator('h1').first()).toBeVisible();

        await page.goto('/cart');
        await expect(
            page.getByRole('heading', { level: 1, name: /Your cart/ }),
        ).toBeVisible();

        await page.goto('/orders/lookup');
        await expect(
            page.getByRole('button', { name: 'Find my order' }),
        ).toBeVisible();
    });

    test('no page scrolls sideways at a 390 pixel viewport', async ({
        page,
    }) => {
        test.setTimeout(240000);
        await page.setViewportSize(MOBILE);

        const paths = [
            '/',
            '/shop',
            '/services',
            '/blog',
            '/cart',
            '/checkout',
            '/login',
            '/register',
            '/orders/lookup',
        ];

        for (const [listing, prefix] of [
            ['/shop', '/products/'],
            ['/', '/categories/'],
            ['/services', '/services/'],
            ['/blog', '/blog/'],
            ['/', '/collections/'],
            ['/', '/policies/'],
        ]) {
            const href = await firstLink(page, listing, prefix);

            if (href) {
                paths.push(href);
            }
        }

        for (const path of paths) {
            await expectNoHorizontalScroll(page, path);
        }
    });

    test('no account page scrolls sideways at a 390 pixel viewport', async ({
        page,
        context,
        baseURL,
    }) => {
        test.skip(
            !sessionCookie,
            'Set PLAYWRIGHT_SESSION_COOKIE to a signed-in emporly_session cookie value.',
        );

        test.setTimeout(240000);
        await context.addCookies([
            {
                name: 'emporly_session',
                value: sessionCookie ?? '',
                url: baseURL,
            },
        ]);
        await page.setViewportSize(MOBILE);

        for (const path of [
            '/account/orders',
            '/account/subscriptions',
            '/account/messages',
            '/account/notifications',
            '/account/addresses',
            '/account/settings',
        ]) {
            await expectNoHorizontalScroll(page, path);
        }
    });
});
