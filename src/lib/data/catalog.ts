import { cacheLife, cacheTag } from "next/cache"
import type { Category, Product, Tenant } from "@/lib/types"

/**
 * Catalog data layer (Cache Components / PPR model).
 *
 * All catalog fetches are cached with the `use cache` directive and tagged so
 * the admin dashboard can invalidate them instantly via POST /api/revalidate
 * (revalidateTag with the same tags). Their prerendered output becomes part of
 * the static shell. `revalidate` is the worst-case staleness if no webhook is
 * fired; `stale` lets clients/CDN serve the entry without a recheck.
 *
 * Build-time resilience: cached functions execute during `next build` to
 * produce the static shell. If the backend is unreachable at build time (or
 * during a deploy blip), we return an empty result instead of crashing the
 * build/render. The empty state self-heals on the next revalidation once the
 * backend is reachable again.
 */
// `minutes` keeps revalidate at 60s while giving the remaining `stale` window
// needed for Cache Components to keep the tenant selector in the static shell.
const CACHE_LIFE = "minutes" as const

// Same fallback convention as next.config.ts (API_GATEWAY): CI and Docker
// builds run without .env.local, so unset BACKEND_URL falls back to the
// production gateway instead of making the build fail.
const BACKEND_URL = process.env.BACKEND_URL ?? "https://api-pizza.adityavyas.com"

export async function getCategories(): Promise<Category[]> {
    "use cache"
    cacheTag("catalog")
    cacheLife(CACHE_LIFE)

    try {
        const response = await fetch(`${BACKEND_URL}/api/catalog/categories`)
        if (!response.ok) {
            throw new Error("Failed to fetch categories")
        }
        return (await response.json()) as Category[]
    } catch (error) {
        console.error("getCategories failed, serving empty result briefly:", error)
        return []
    }
}

export async function getProducts(tenantId: string): Promise<Product[]> {
    "use cache"
    cacheTag("catalog")
    cacheLife(CACHE_LIFE)

    try {
        const response = await fetch(
            `${BACKEND_URL}/api/catalog/products?limit=100&tenantId=${tenantId}&isPublish=true`
        )
        if (!response.ok) {
            throw new Error("Failed to fetch products")
        }
        const data: { data: Product[] } = await response.json()
        return data.data ?? []
    } catch (error) {
        console.error("getProducts failed, serving empty result briefly:", error)
        return []
    }
}

export async function getTenants(): Promise<Tenant[]> {
    "use cache"
    cacheTag("tenants")
    cacheLife(CACHE_LIFE)

    try {
        const response = await fetch(`${BACKEND_URL}/api/auth/tenants?perPage=100`)
        if (!response.ok) {
            throw new Error("Failed to fetch tenants")
        }
        const data: { data: Tenant[] } = await response.json()
        return data.data ?? []
    } catch (error) {
        console.error("getTenants failed, serving empty result briefly:", error)
        return []
    }
}
