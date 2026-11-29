'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
    useEffect(() => {
        const stored = localStorage.getItem('emporly-theme');
        const prefersDark =
            stored === 'dark' ||
            (!stored &&
                window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.classList.toggle('dark', prefersDark);
    }, []);

    function toggle() {
        const next = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('emporly-theme', next ? 'dark' : 'light');
    }

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggle}
            aria-label="Toggle theme"
        >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="block size-4 dark:hidden" />
        </Button>
    );
}
