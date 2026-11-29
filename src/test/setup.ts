import { afterEach, beforeEach, vi } from 'vitest';

beforeEach(() => {
    vi.stubEnv('EMPORLY_PRIVATE_TOKEN', 'emp_sk_os_test');
    vi.stubEnv('NEXT_PUBLIC_EMPORLY_TOKEN', 'emp_pk_test');
    vi.stubEnv('EMPORLY_API_BASE', 'https://api.example.test');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example.test');
    vi.stubEnv('TRUSTED_PROXY_COUNT', '');
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});
