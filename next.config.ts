import type { NextConfig } from 'next';
import type { RemotePattern } from 'next/dist/shared/lib/image-config';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function imageHosts(): URL[] {
    const sources = [
        process.env.EMPORLY_API_BASE,
        ...(process.env.EMPORLY_IMAGE_HOSTS ?? '').split(','),
    ];

    return sources
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value))
        .flatMap((value) => {
            try {
                return [
                    new URL(value.includes('://') ? value : `https://${value}`),
                ];
            } catch {
                return [];
            }
        });
}

const hosts = imageHosts();

const nextConfig: NextConfig = {
    images: {
        remotePatterns: hosts.map((url): RemotePattern => ({
            protocol: url.protocol === 'http:' ? 'http' : 'https',
            hostname: url.hostname,
            port: url.port,
        })),
        // The optimizer refuses private addresses, and a local Emporly serves its media from one.
        dangerouslyAllowLocalIP: hosts.some((url) =>
            LOCAL_HOSTS.has(url.hostname),
        ),
    },
    turbopack: {
        root: process.cwd(),
    },
};

export default nextConfig;
