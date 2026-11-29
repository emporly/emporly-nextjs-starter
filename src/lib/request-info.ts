function trustedProxyCount(): number {
    const raw = process.env.TRUSTED_PROXY_COUNT?.trim();

    if (!raw) {
        return 1;
    }

    const count = Number(raw);

    return Number.isInteger(count) && count >= 0 ? count : 1;
}

/**
 * The shopper's IP for X-Shopper-IP. Every proxy appends the address it saw,
 * so only the hop added by the last of our own trusted proxies can be believed;
 * anything to its left was sent by the client and may be forged.
 */
export function clientIp(headerList: Headers): string | undefined {
    const trusted = trustedProxyCount();

    if (trusted === 0) {
        return undefined;
    }

    const hops = (headerList.get('x-forwarded-for') ?? '')
        .split(',')
        .map((hop) => hop.trim())
        .filter((hop) => hop !== '');

    if (hops.length > 0) {
        return hops[Math.max(hops.length - trusted, 0)];
    }

    return headerList.get('x-real-ip')?.trim() || undefined;
}

export function isSecureRequest(headerList: Headers): boolean {
    if (process.env.COOKIE_SECURE === 'true') {
        return true;
    }

    const proto = headerList.get('x-forwarded-proto');

    if (proto) {
        return proto.split(',')[0]?.trim() === 'https';
    }

    const host = headerList.get('host') ?? '';

    if (
        host.startsWith('localhost') ||
        host.startsWith('127.0.0.1') ||
        host.startsWith('[::1]')
    ) {
        return false;
    }

    return process.env.NODE_ENV === 'production';
}
