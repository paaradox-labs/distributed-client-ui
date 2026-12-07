const isProduction = process.env.NODE_ENV === "production";

export const authCookieOptions = () => ({
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/",
});

export const clearAuthCookieOptions = () => ({
    ...authCookieOptions(),
    expires: new Date(0),
});
