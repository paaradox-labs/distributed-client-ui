import { Product, Topping } from '@/lib/types'
import { hashTheItem } from '@/lib/utils'
import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface CartItem extends Pick<Product, "_id" | "name" | "image" | "priceConfiguration">{
    chosenConfiguration: {
      priceConfiguration: {
        [key: string]: string 
      },
      selectedToppings: Topping[]
    },
    qty: number,
    hash?: string
}   

export interface CartState {
  cartItems: CartItem[]
}

const initialState: CartState = {
  cartItems: [],
}

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
      addToCart: (state, action: PayloadAction<CartItem>) => {
        const hash = hashTheItem(action.payload)
        const newItems = {
              ...action.payload,
              hash: hash
              // product: action.payload.product,
              // chosenConfiguration: action.payload.chosenConfiguration,
            }
          if (typeof window !== 'undefined') window.localStorage.setItem("cartItems", JSON.stringify([...state.cartItems, newItems]))
          return {
            cartItems: [...state.cartItems, newItems ],
            newItems
          }
      },
      setInitialCartItems: (state, action: PayloadAction<CartItem[]>) => {
        state.cartItems = action.payload
      },
      changeQty:(state, action: PayloadAction<{hash: string; qty: number}>) => {
          const index = state.cartItems.findIndex((item) => item.hash === action.payload.hash)
          if (index === -1) return
          if(action.payload.qty === 0){
            state.cartItems.splice(index,1)
            if (typeof window !== 'undefined') window.localStorage.setItem("cartItems", JSON.stringify(state.cartItems))
            return
          }
          const currentQty = state.cartItems[index]?.qty ?? 1
          const nextQty = Number.isFinite(action.payload.qty) ? action.payload.qty : 0
          state.cartItems[index].qty = Math.min(100, Math.max(1, currentQty + nextQty))
          if (typeof window !== 'undefined') window.localStorage.setItem("cartItems", JSON.stringify(state.cartItems))
      },
      clearCart:() => {
        if (typeof window !== 'undefined') window.localStorage.setItem("cartItems", JSON.stringify([]))
        return {
          cartItems: []
        }
      }
  },
})

// Action creators are generated for each case reducer function
export const { addToCart, setInitialCartItems, changeQty, clearCart } = cartSlice.actions

export default cartSlice.reducer