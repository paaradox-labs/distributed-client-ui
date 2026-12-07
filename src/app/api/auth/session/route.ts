import { cookies } from "next/headers";

/**
 * Returns only non-sensitive session metadata (token expiry) for the client
 * refresh scheduler. Access/refresh token values stay in HttpOnly cookies and
 * are never exposed through an API response.
 */
export async function GET() {
    const token = (await cookies()).get("accessToken")?.value;
    const headers = { "Cache-Control": "no-store" };

    if (!token) {
        return Response.json({ authenticated: false, expiresAt: null }, { headers });
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        return Response.json({ authenticated: false, expiresAt: null }, { headers });
    }

    try {
        const payload = JSON.parse(
            Buffer.from(parts[1]!, "base64url").toString("utf8"),
        ) as { exp?: unknown };
        const expiresAt =
            typeof payload.exp === "number" && Number.isFinite(payload.exp)
                ? payload.exp * 1000
                : null;
        return Response.json({ authenticated: true, expiresAt }, { headers });
    } catch {
        return Response.json({ authenticated: false, expiresAt: null }, { headers });
    }
}
