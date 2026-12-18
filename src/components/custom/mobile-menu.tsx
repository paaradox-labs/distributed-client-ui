"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Phone, Menu as MenuIcon, X } from "lucide-react"
import { usePathname, useSearchParams } from "next/navigation"
import { Button } from "../ui/button"

import { logout } from "@/lib/actions/logout"

const MobileMenu = ({ isLoggedIn }: { isLoggedIn: boolean }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const restaurantId = searchParams.get('restaurantId') || undefined
  const returnTo = searchParams.toString() ? `${pathname}?${searchParams.toString()}` : pathname

  const loginHref = (() => {
    const params = new URLSearchParams()
    if (restaurantId) params.set('restaurantId', restaurantId)
    return params.toString() ? `/login?${params.toString()}` : '/login'
  })()

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  return (
    <>
      <div className="flex md:hidden items-center gap-4">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-1 text-gray-600 hover:text-primary focus:outline-none transition-colors"
          aria-label="Open Menu"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Drawer */}
      <div inert={!isMobileMenuOpen}
        className={`fixed top-0 right-0 z-50 h-full w-72 bg-background shadow-xl transform transition-transform duration-300 ease-in-out md:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100">
          <span className="font-bold text-lg">Navigation</span>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1 text-gray-600 hover:text-primary focus:outline-none transition-colors"
            aria-label="Close Menu"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="px-4 py-6 space-y-6 flex flex-col h-[calc(100%-64px)]">
          <ul className="space-y-2 font-semibold text-lg text-gray-800">
            <li>
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Menu
              </Link>
            </li>
            <li>
              <Link
                href="/orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Orders
              </Link>
            </li>
          </ul>

          <div className="flex items-center gap-3 px-4 py-3 border-t border-b border-gray-100 font-medium text-gray-700">
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <span>+91 9800 098 998</span>
          </div>

          <div className="mt-auto">
            {isLoggedIn ? (
              <Button
                onClick={async () => {
                  setIsMobileMenuOpen(false)
                  await logout(returnTo, restaurantId)
                }}
                className="w-full h-10"
              >
                Logout
              </Button>
            ) : (
              <Button asChild className="w-full h-10">
                <Link href={loginHref} onClick={() => setIsMobileMenuOpen(false)}>
                  Login
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default MobileMenu
