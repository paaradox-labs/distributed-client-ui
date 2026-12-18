"use client"

import { useAppSelector } from "@/lib/store/hooks"
import { ShoppingBag } from "lucide-react"
import { Button } from "../ui/button"
import Link from "next/link"
import { useSearchParams } from "next/navigation"


const CartCounter = () => {

  const cartItems = useAppSelector((state) => state.cart.cartItems)
  const searchParams = useSearchParams()

  const cartHref = searchParams.get('restaurantId')
    ? `/cart?restaurantId=${searchParams.get('restaurantId')}`
    : '/cart'

  const count = cartItems.reduce((total, item) => total + item.qty, 0)
  return (
    <Button asChild size="lg">
      <Link href={cartHref} aria-label={`Cart, ${count} items`}>
        <ShoppingBag /><span className="hidden sm:inline">Cart</span>
        <span className="rounded-md bg-white/20 px-1.5 text-xs">{count}</span>
      </Link>
    </Button>
  )
}
export default CartCounter
