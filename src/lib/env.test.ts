import { describe, expect, it, vi } from 'vitest';
import { getPublicEnvSafe } from './env';

describe('public env handed to the browser', () => {
    it('passes a publishable key through', () => {
        expect(getPublicEnvSafe()?.token).toBe('emp_pk_test');
    });

    it('passes a test store publishable key through', () => {
        vi.stubEnv('NEXT_PUBLIC_EMPORLY_TOKEN', 'emp_test_pk_sandbox');

        expect(getPublicEnvSafe()?.token).toBe('emp_test_pk_sandbox');
    });

    it.each(['emp_test_sk_os_secret', 'emp_test_secret', 'emp_live_secret'])(
        'refuses %s in NEXT_PUBLIC_EMPORLY_TOKEN',
        (token) => {
            vi.stubEnv('NEXT_PUBLIC_EMPORLY_TOKEN', token);

            expect(() => getPublicEnvSafe()).toThrow(/publishable key/);
        },
    );

    it('refuses a private key in NEXT_PUBLIC_EMPORLY_TOKEN', () => {
        vi.stubEnv('NEXT_PUBLIC_EMPORLY_TOKEN', 'emp_sk_os_live_secret');

        expect(() => getPublicEnvSafe()).toThrow(/publishable key/);
    });
});
