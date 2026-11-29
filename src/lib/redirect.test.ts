import { describe, expect, it } from 'vitest';
import { localRedirectPath } from './redirect';

describe('login redirect target', () => {
    it('keeps a local path with its query and hash', () => {
        expect(localRedirectPath('/account/orders?page=2#top')).toBe(
            '/account/orders?page=2#top',
        );
    });

    it.each([
        'https://evil.example',
        '//evil.example',
        '/\\evil.example',
        '/\t/evil.example',
        '/.//evil.example',
        'javascript:alert(1)',
        'account',
        '',
    ])('refuses %s', (value) => {
        expect(localRedirectPath(value)).toBe('/account');
    });

    it('refuses a repeated query parameter', () => {
        expect(localRedirectPath(['/a', '/b'])).toBe('/account');
    });
});
