/* eslint-disable react-hooks/refs */
'use client'
import { setInitialCartItems } from '@/lib/store/features/cart/cartSlice'
import { sanitizeCartItems } from '@/lib/cartValidation'
import { AppStore, makeStore } from '@/lib/store/store'
import { useEffect, useRef } from 'react'
import { Provider } from 'react-redux'


export default function StoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const storeRef = useRef<AppStore>(undefined)
  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore()
  }

  // Hydrate persisted cart AFTER mount so the first client render
  // matches the server-rendered HTML (avoids hydration mismatch).
  useEffect(() => {
    const stored = window.localStorage.getItem("cartItems")
    if (!stored) return
    try {
      const parsedItems = JSON.parse(stored)
      const safeItems = sanitizeCartItems(parsedItems)
      if (safeItems.length > 0) {
        storeRef.current?.dispatch(setInitialCartItems(safeItems))
      }
      if (!Array.isArray(parsedItems) || safeItems.length !== parsedItems.length) {
        window.localStorage.setItem("cartItems", JSON.stringify(safeItems))
      }
    } catch {
      window.localStorage.removeItem("cartItems")
    }
  }, [])

  return <Provider store={storeRef.current}>{children}</Provider>
}
