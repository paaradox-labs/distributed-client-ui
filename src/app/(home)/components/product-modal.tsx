"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetTitle, SheetContent, SheetTrigger, SheetDescription, SheetHeader, SheetFooter } from "@/components/ui/sheet"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ShoppingCart, Plus } from "lucide-react"
import ToppingList from "./topping-list"
import Image from "next/image"
import { Label } from "@/components/ui/label"
import { Product, Topping } from "@/lib/types"
import { startTransition, Suspense, useMemo, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks"
import { addToCart, CartItem } from "@/lib/store/features/cart/cartSlice"
import { getFromPrice, hashTheItem } from "@/lib/utils"
import { toast } from "sonner"

type ChosenConfig = {
     [key: string]: string
}

export type ProductModalProps = {
  product: Product
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ProductModal = ({ product, open, onOpenChange }: ProductModalProps) => {
    const cartItems = useAppSelector((state) => state.cart.cartItems)
    const dispatch = useAppDispatch()

    const defaultConfiguration = Object.entries(product.category.priceConfiguration).map(([key,value]) => {
        return {
            [key]: value.availableOptions[0]
        }
    }).reduce((acc, curr) => ({
        ...acc,
        ...curr
    }),{})
    const [chosenConfig, setChosenConfig] = useState<ChosenConfig>(defaultConfiguration as unknown as ChosenConfig)
    const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);

        const totalPrice = useMemo(() => {
        const toppingsTotal = selectedToppings.reduce((acc,curr) => acc + curr.price, 0)

        const configPricing = Object.entries(chosenConfig).reduce((acc, [key,value]:[string,string]) => {
            const price = product.priceConfiguration[key]?.availableOptions?.[value] ?? 0
            return acc + price
        },0)
        return toppingsTotal + configPricing
    },[chosenConfig, product, selectedToppings])

    const alreadyHasInCart = useMemo(() => {
        const currentConfiguration = {
            _id: product._id,
            name: product.name,
            image: product.image,
            priceConfiguration: product.priceConfiguration,
            chosenConfiguration: {
                priceConfiguration: {...chosenConfig},
                selectedToppings: selectedToppings
            },
            qty: 1,
        }
        const hash = hashTheItem(currentConfiguration) 
        return cartItems.some((item) => item.hash === hash)
    },[product, chosenConfig, selectedToppings, cartItems])

    const handleCheckBoxCheck = (topping: Topping) => {
        const isAlreadyExists = selectedToppings.some((element) => element.id === topping.id);

        startTransition(() => {
        if (isAlreadyExists) {
            setSelectedToppings((prev) => prev.filter((elm) => elm.id !== topping.id));
            return;
        }
        setSelectedToppings((prev) => [...prev, topping]);
        })
    };

    const handleAddToCart = (product: Product) => {
        const itemToAdd: CartItem = {
            _id: product._id,
            name: product.name,
            image: product.image,
            priceConfiguration: product.priceConfiguration,
            chosenConfiguration:{
                priceConfiguration: chosenConfig!,
                selectedToppings: selectedToppings
            },
            qty: 1,
        };
        dispatch(addToCart(itemToAdd));
        setSelectedToppings([]);
        onOpenChange(false);
        toast.success("Item added to cart.")
    }
    

        const handleRadioChange = (key: string, data: string) => {
        
        startTransition(() => {
            setChosenConfig((prev) => {
            return{
                ...prev,
                [key]: data
            }
        })
    })
    }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" className="bg-white text-primary after:absolute after:inset-0"
          aria-label={`Customize ${product.name} from ₹${getFromPrice(product)}`}>
          <Plus /> ₹{getFromPrice(product)}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-6">
          <SheetTitle className="pr-6 text-xl font-semibold">{product.name}</SheetTitle>
          <SheetDescription>{product.description}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <Image src={product.image} alt="" width={140} height={140} className="mx-auto aspect-square rounded-xl object-cover" />
          {Object.entries(product.category.priceConfiguration).map(([key, config]) => (
            <div key={key} className="mt-4">
              <h3 className="mb-2 font-semibold">{key}</h3>
              <RadioGroup aria-label={key} value={chosenConfig[key]} onValueChange={option => handleRadioChange(key, option)}>
                {config.availableOptions.map(option => (
                  <Label key={option} className="flex min-h-9 cursor-pointer items-center gap-3">
                    <RadioGroupItem value={option} />{option}
                    <span className="ml-auto">{config.priceType === "base" ? "" : "+"}₹{product.priceConfiguration[key]?.availableOptions[option] ?? 0}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>
          ))}
          {product.category.name === "Pizza" && (
            <Suspense fallback="Loading toppings…">
              <ToppingList selectedToppings={selectedToppings} handleCheckBoxCheck={handleCheckBoxCheck} />
            </Suspense>
          )}
        </div>
        <SheetFooter className="border-t p-6">
          <Button size="lg" disabled={alreadyHasInCart} onClick={() => handleAddToCart(product)}>
            <ShoppingCart /> {alreadyHasInCart ? "Already in cart" : "Add to cart"} · ₹{totalPrice}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default ProductModal
