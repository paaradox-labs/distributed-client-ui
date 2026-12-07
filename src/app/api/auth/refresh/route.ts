import { parseSetCookie } from "cookie";
import { cookies } from "next/headers";
import { authCookieOptions } from "@/lib/authCookies";

export async function POST() {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;
    if (!refreshToken) {
        return Response.json({ success: false }, { status: 401 });
    }

    const backendUrl = process.env.BACKEND_URL;
    if (!backendUrl) {
        return Response.json({ success: false }, { status: 500 });
    }

    const response = await fetch(`${backendUrl}/api/auth/auth/refresh`, {
        method: "POST",
        headers: {
            Cookie: `refreshToken=${refreshToken}`,
        },
        cache: "no-store",
    });

    if (!response.ok) {
        if (response.status === 400 || response.status === 401) {
            cookieStore.set({ name: "accessToken", value: "", ...authCookieOptions(), expires: new Date(0) });
            cookieStore.set({ name: "refreshToken", value: "", ...authCookieOptions(), expires: new Date(0) });
        }
        return Response.json({ success: false }, { status: 401 });
    }

    const setCookies = response.headers.getSetCookie();
    const accessCookie = setCookies.find((cookie) =>
        cookie.startsWith("accessToken="),
    );
    const refreshCookie = setCookies.find((cookie) =>
        cookie.startsWith("refreshToken="),
    );

    if (!accessCookie || !refreshCookie) {
        return Response.json({ success: false }, { status: 502 });
    }

    const parsedAccessToken = parseSetCookie(accessCookie);
    const parsedRefreshToken = parseSetCookie(refreshCookie);

    if (!parsedAccessToken.value || !parsedRefreshToken.value) {
        return Response.json({ success: false }, { status: 502 });
    }

    const options = authCookieOptions();
    cookieStore.set({
        name: "accessToken",
        value: parsedAccessToken.value,
        expires: parsedAccessToken.expires,
        ...options,
    });
    cookieStore.set({
        name: "refreshToken",
        value: parsedRefreshToken.value,
        expires: parsedRefreshToken.expires,
        ...options,
    });

    return Response.json({ success: true });
}
