'use client';

import React, { useCallback, useEffect, useRef } from 'react';

const Refresher = ({ children }: { children: React.ReactNode }) => {
    const timeoutId = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const refreshAccessTokenRef = useRef<(() => Promise<void>) | null>(null);

    const getSessionExpiresAt = async (): Promise<number | null> => {
        try {
            const res = await fetch('/api/auth/session', { cache: 'no-store' });
            if (!res.ok) return null;
            const data = (await res.json()) as { expiresAt?: unknown };
            return typeof data.expiresAt === 'number' ? data.expiresAt : null;
        } catch {
            return null;
        }
    };

    const startRefresh = useCallback(async () => {
        if (timeoutId.current) {
            clearTimeout(timeoutId.current);
        }

        const expiresAt = await getSessionExpiresAt();
        if (!expiresAt) return;

        const refreshTime = Math.max(expiresAt - Date.now() - 5000, 0);
        timeoutId.current = setTimeout(() => {
            refreshAccessTokenRef.current?.();
        }, refreshTime);
    }, []);

    const refreshAccessToken = useCallback(async () => {
        try {
            const res = await fetch('/api/auth/refresh', {
                method: 'POST',
                credentials: 'same-origin',
            });

            if (!res.ok) {
                return;
            }
        } catch (err) {
            console.error('Error while refreshing the token', err);
            return;
        }

        await startRefresh();
    }, [startRefresh]);

    useEffect(() => {
        refreshAccessTokenRef.current = refreshAccessToken;
    }, [refreshAccessToken]);

    useEffect(() => {
        void startRefresh();

        return () => {
            if (timeoutId.current) clearTimeout(timeoutId.current);
        };
    }, [startRefresh]);

    return <>{children}</>;
};

export default Refresher;
