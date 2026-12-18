import Link from "next/link"
import { Suspense } from "react"
import { Phone } from "lucide-react"
import { Button } from "../ui/button"
import MobileMenu from "./mobile-menu"
import CartCounter from "./cart-counter-wrapper"
import TenantSelector from "./tenant-select"
import { getSession } from "@/lib/session"
import { getTenants } from "@/lib/data/catalog"
import Logout from "./logout"

/**
 * Session-dependent section (Login/Logout). `getSession()` reads cookies(),
 * a runtime API, so it must stream behind <Suspense> for the shell to
 * prerender. `getSession()` is wrapped in React cache, so this and
 * MobileSessionSection share a single request per page render.
 */
const SessionSection = async () => {
    const session = await getSession()
    return session ? (
        <Logout />
    ) : (
        <Button asChild variant="outline" size="lg">
            <Link href={`/login`}>Login</Link>
        </Button>
    )
}

const MobileSessionSection = async () => {
    const session = await getSession()
    return <MobileMenu isLoggedIn={!!session} />
}

/** Tenant selector — depends on the (cached) tenants fetch and useSearchParams. */
const TenantSection = async () => {
    const restaurants = await getTenants()
    return <TenantSelector restaurants={{ data: restaurants }} />
}

/** Runtime-free fallback for MobileMenu (which uses useSearchParams). */
const MobileMenuSkeleton = () => (
    <div className="md:hidden">
        <div className="h-10 w-10 rounded-md bg-gray-100 animate-pulse" />
    </div>
)

const Header = () => {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <nav className="mx-auto flex min-h-16 max-w-[1100px] items-center gap-2 px-3 sm:px-5">
        <Link href="/" className="brand mr-auto">Papa Pizza</Link>
        <div className="hidden items-center gap-5 text-sm font-medium md:flex md:mr-3">
          <Link href="/">Menu</Link>
          <Link href="/orders">Orders</Link>
          <a href="tel:+919800098998" aria-label="Call Papa Pizza"><Phone className="size-4" /></a>
        </div>
        <Suspense fallback={null}><TenantSection /></Suspense>
        <div className="hidden items-center gap-2 md:flex">
          <Suspense fallback={null}><SessionSection /></Suspense>
        </div>
        <CartCounter />
        <Suspense fallback={<MobileMenuSkeleton />}><MobileSessionSection /></Suspense>
      </nav>
    </header>
  )
}
export default Header
