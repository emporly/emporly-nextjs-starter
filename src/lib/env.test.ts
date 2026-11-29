import { describe, expect, it, vi } from 'vitest';
import { getPublicEnvSafe } from './env';

describe('public env handed to the browser', () => {
    it('passes a publishable key through', () => {
        expect(getPublicEnvSafe()?.token).toBe('emp_pk_test');
    });

    it('refuses a private key in NEXT_PUBLIC_EMPORLY_TOKEN', () => {
        vi.stubEnv('NEXT_PUBLIC_EMPORLY_TOKEN', 'emp_sk_os_live_secret');

        expect(() => getPublicEnvSafe()).toThrow(/publishable key/);
    });
});
