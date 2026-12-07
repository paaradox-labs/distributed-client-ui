/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';
import { parseSetCookie } from 'cookie';
import { cookies } from 'next/headers';
import { authCookieOptions } from '@/lib/authCookies';

export default async function register(prevState: any, formdata: FormData) {
    const firstName = formdata.get('firstName');
    const lastName = formdata.get('lastName');
    const email = formdata.get('email');
    const password = formdata.get('password');

    const backendUrl = process.env.BACKEND_URL;
    if (!backendUrl) {
        return { type: 'error', message: 'Authentication service is unavailable' };
    }

    try {
        const response = await fetch(`${backendUrl}/api/auth/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                firstName,
                lastName,
                email,
                password,
            }),
            cache: 'no-store',
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            return {
                type: 'error',
                message: error?.errors?.[0]?.msg || 'Registration failed',
            };
        }

        const c = response.headers.getSetCookie();
        const accessToken = c.find((cookie) => cookie.startsWith('accessToken='));
        const refreshToken = c.find((cookie) => cookie.startsWith('refreshToken='));

        if (!accessToken || !refreshToken) {
            return {
                type: 'error',
                message: 'No cookies were found!',
            };
        }

        const parsedAccessToken = parseSetCookie(accessToken);
        const parsedRefreshToken = parseSetCookie(refreshToken);

        if (!parsedAccessToken.value || !parsedRefreshToken.value) {
            return {
                type: 'error',
                message: 'Malformed auth cookies received!',
            };
        }

        const cookieStore = await cookies();
        const options = authCookieOptions();

        cookieStore.set({
            name: 'accessToken',
            value: parsedAccessToken.value,
            expires: parsedAccessToken.expires,
            ...options,
        });

        cookieStore.set({
            name: 'refreshToken',
            value: parsedRefreshToken.value,
            expires: parsedRefreshToken.expires,
            ...options,
        });

        return {
            type: 'success',
            message: 'Registration successful!',
        };
    } catch (err: any) {
        return {
            type: 'error',
            message: err instanceof Error ? err.message : 'Registration failed',
        };
    }
}
