'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
    function toggle() {
        const next = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', next);

        try {
            localStorage.setItem('emporly-theme', next ? 'dark' : 'light');
        } catch {}
    }

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggle}
            aria-label="Switch light or dark theme"
            className="rounded-full max-md:size-11"
        >
            <Sun className="hidden size-5 dark:block" />
            <Moon className="block size-5 dark:hidden" />
        </Button>
    );
}
