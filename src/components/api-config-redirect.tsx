'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isAIConfigured } from '@/utils/ai-config-storage';

const EXCLUDED_PATHS = [
    '/settings',
    '/privacy',
    '/terms',
    '/about',
    '/topics',
];

export function APIConfigRedirect() {
    const router = useRouter();
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);


    useEffect(() => {
        if (!mounted) return;

        const isExcluded = EXCLUDED_PATHS.some(path =>
            pathname === path || pathname?.startsWith(`${path}/`)
        );

        if (isExcluded) {
            return;
        }
        const hasBeenRedirected = sessionStorage.getItem('grok_api_redirected');

        if (!isAIConfigured() && !hasBeenRedirected) {
            sessionStorage.setItem('grok_api_redirected', 'true');
            router.push('/settings');
        }
    }, [pathname, router, mounted]);

    return null;
}
