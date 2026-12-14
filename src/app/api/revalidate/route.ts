import { revalidateTag } from "next/cache"
import { timingSafeEqual } from "node:crypto"
import type { NextRequest } from "next/server"

const ALLOWED_TAGS = ["catalog", "tenants"] as const
const MAX_TAGS = ALLOWED_TAGS.length

function secretsMatch(provided: string | null, expected: string | undefined): boolean {
    if (!provided || !expected) return false
    const providedBuffer = Buffer.from(provided, "utf8")
    const expectedBuffer = Buffer.from(expected, "utf8")
    if (providedBuffer.length !== expectedBuffer.length) return false
    try {
        return timingSafeEqual(providedBuffer, expectedBuffer)
    } catch {
        return false
    }
}

export async function POST(request: NextRequest) {
    const secret = request.headers.get("x-revalidate-secret")

    if (!secretsMatch(secret, process.env.REVALIDATE_SECRET)) {
        return Response.json(
            { revalidated: false, message: "Invalid or missing secret" },
            { status: 401 }
        )
    }

    const body = await request.json().catch(() => ({}))
    const rawTags = Array.isArray(body?.tags) ? body.tags : []
    const requestedTags: string[] = rawTags
        .filter((tag: unknown): tag is string => typeof tag === "string")
        .slice(0, MAX_TAGS)
    const tags = requestedTags.length
        ? requestedTags.filter((tag) => (ALLOWED_TAGS as readonly string[]).includes(tag))
        : [...ALLOWED_TAGS]

    if (requestedTags.length && !tags.length) {
        return Response.json(
            { revalidated: false, message: `No valid tags. Allowed: ${ALLOWED_TAGS.join(", ")}` },
            { status: 400 }
        )
    }

    for (const tag of tags) {
        revalidateTag(tag, { expire: 0 })
    }

    return Response.json({ revalidated: true, tags, now: Date.now() })
}
