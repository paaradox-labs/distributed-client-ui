export function sanitizeReturnTo(value: string | null | undefined): string {
    if (!value) return "/";
    if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
        return "/";
    }
    if (/[\u0000-\u001f\u007f]/.test(value)) {
        return "/";
    }
    try {
        const parsed = new URL(value, "http://localhost");
        if (parsed.origin !== "http://localhost") {
            return "/";
        }
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
        return "/";
    }
}
