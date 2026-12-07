"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { clearAuthCookieOptions } from "@/lib/authCookies"
import { sanitizeReturnTo } from "@/lib/safeRedirect"

export const logout = async (returnTo?: string, restaurantId?: string) => {
    const cookieStore = await cookies()
    const backendUrl = process.env.BACKEND_URL
    const accessToken = cookieStore.get("accessToken")?.value
    const refreshToken = cookieStore.get("refreshToken")?.value

    if (backendUrl && refreshToken) {
        try {
            await fetch(`${backendUrl}/api/auth/auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken ?? ""}`,
                    cookie: `refreshToken=${refreshToken}`,
                },
                cache: "no-store",
            })
        } catch {
            // Local cookies are still cleared below.
        }
    }

    cookieStore.set({ name: "accessToken", value: "", ...clearAuthCookieOptions() })
    cookieStore.set({ name: "refreshToken", value: "", ...clearAuthCookieOptions() })

    const loginParams = new URLSearchParams()
    const safeRestaurantId = typeof restaurantId === "string" && /^\d+$/.test(restaurantId) ? restaurantId : ""
    if (safeRestaurantId) loginParams.set("restaurantId", safeRestaurantId)
    const safeReturnTo = sanitizeReturnTo(returnTo)
    if (safeReturnTo !== "/") loginParams.set("returnTo", safeReturnTo)

    redirect(loginParams.toString() ? `/login?${loginParams.toString()}` : "/login")
}
