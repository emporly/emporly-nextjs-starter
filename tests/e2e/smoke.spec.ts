import { expect, test } from '@playwright/test';

const configured =
    Boolean(process.env.EMPORLY_PRIVATE_TOKEN) &&
    Boolean(process.env.EMPORLY_API_BASE);

test.describe('Emporly Next.js starter smoke tests', () => {
    test.skip(
        !configured,
        'Set EMPORLY_PRIVATE_TOKEN and EMPORLY_API_BASE to run sandbox e2e checks.',
    );

    test('renders home, catalog, cart, and order lookup pages cleanly', async ({
        page,
    }) => {
        await page.goto('/');
        await expect(page.locator('header')).toBeVisible();
        await expect(page.locator('h1')).toBeVisible();

        await page.goto('/shop');
        await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible();

        await page.goto('/cart');
        await expect(page.locator('h1')).toBeVisible();

        await page.goto('/orders/lookup');
        await expect(
            page.getByRole('button', { name: 'Find order' }),
        ).toBeVisible();
    });
});
