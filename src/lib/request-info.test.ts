import { describe, expect, it, vi } from 'vitest';
import { clientIp } from './request-info';

const forwarded = (value: string) => new Headers({ 'x-forwarded-for': value });

describe('shopper IP from X-Forwarded-For', () => {
    it('takes the hop added by the one trusted proxy by default, not the forgeable left-most entry', () => {
        expect(clientIp(forwarded('203.0.113.9, 198.51.100.7'))).toBe(
            '198.51.100.7',
        );
    });

    it('counts TRUSTED_PROXY_COUNT hops from the right', () => {
        vi.stubEnv('TRUSTED_PROXY_COUNT', '2');

        expect(clientIp(forwarded('203.0.113.9, 198.51.100.7, 10.0.0.2'))).toBe(
            '198.51.100.7',
        );
    });

    it('uses the left-most hop when the header is shorter than the trusted chain', () => {
        vi.stubEnv('TRUSTED_PROXY_COUNT', '3');

        expect(clientIp(forwarded('198.51.100.7, 10.0.0.2'))).toBe(
            '198.51.100.7',
        );
    });

    it('ignores forwarding headers when no proxy is trusted', () => {
        vi.stubEnv('TRUSTED_PROXY_COUNT', '0');

        expect(
            clientIp(
                new Headers({
                    'x-forwarded-for': '203.0.113.9',
                    'x-real-ip': '203.0.113.9',
                }),
            ),
        ).toBeUndefined();
    });

    it('falls back to X-Real-IP without X-Forwarded-For', () => {
        expect(clientIp(new Headers({ 'x-real-ip': '198.51.100.7' }))).toBe(
            '198.51.100.7',
        );
    });
});
