import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: {
            '@': resolve(process.cwd(), 'src'),
            'server-only': resolve(
                process.cwd(),
                'node_modules/server-only/empty.js',
            ),
        },
    },
    test: {
        include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
        environment: 'node',
        setupFiles: ['src/test/setup.ts'],
    },
});
