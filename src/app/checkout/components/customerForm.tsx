/* eslint-disable react-hooks/refs */
"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Coins, CreditCard, LoaderCircle } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { createOrder, getCustomer } from '@/lib/http/api';
import { Customer, OrderData } from '@/lib/types';
import { v7 as uuidv7 } from "uuid"
import AddAddress from './addAddress';
import { z } from 'zod/v4';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import OrderSummary from './orderSummary';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { clearCart } from '@/lib/store/features/cart/cartSlice';

const formSchema = z.object({
    address: z.string({
        error: "Please select an address."
    }),
    paymentMode: z.enum(["card", "cash"],{
        error: "You need to select a payment mode type"
    }),
    comment: z.any(),
})

export default function CustomerForm() {
        const dispatch = useAppDispatch()
        const router = useRouter()
        const customerForm = useForm<z.infer<typeof formSchema>>({ 
            resolver: standardSchemaResolver(formSchema)
        })

        const searchParams = useSearchParams()

        const chosenCouponCode = useRef("");
        const idempotencyKeyRef = useRef('');
        const cart = useAppSelector((state) => state.cart)

    const {data:customer, isLoading} = useQuery<Customer>({
        queryKey: ["customer"],
        queryFn: async() => {
            return await getCustomer().then(res => res.data)
        },
    })

    const {mutate, isPending: isPlaceOrderPending} = useMutation({
        mutationKey: ["order"],
        mutationFn: async(data: OrderData) => {
            const idempotencyKey = idempotencyKeyRef.current
                ? idempotencyKeyRef.current
                : (idempotencyKeyRef.current = uuidv7())
            return await createOrder(data, idempotencyKey).then(res => res.data)
        },
        retry: 3,
        onSuccess: (data: {paymentUrl: string | null}) => {
            dispatch(clearCart())

            if (data.paymentUrl) {
                window.location.href = data.paymentUrl
                return
            }

            // Cash on delivery: go straight to the orders page
            router.push("/orders")
        }
    }) 

    if(isLoading){
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    const handlePlaceOrder = (data: z.infer<typeof formSchema>) => {
        const tenantId = searchParams.get("restaurantId")
        if(!tenantId) {
            alert("Restaurant ID is required")
            return
        }
        const orderData: OrderData = {
            cart: cart.cartItems,
            couponCode: chosenCouponCode.current ? chosenCouponCode.current : "",
            tenantId: tenantId,
            comment:  data.comment,
            address: data.address,
            paymentMode: data.paymentMode
        }
        mutate(orderData)
    }


    return (
        
        <Form {...customerForm} >
            <h1 className="page-title"><em>Checkout.</em></h1>
            <form onSubmit={customerForm.handleSubmit(handlePlaceOrder)}>
                <div className="flex flex-col lg:flex-row max-w-[1100px] mx-auto gap-6 px-4 md:px-6">
            <Card className="w-full lg:w-3/5 border-none">
                <CardHeader>
                    <CardTitle>Delivery details</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6">
                        <div className="grid gap-3">
                            <Label htmlFor="fname">First Name</Label>
                            <Input id="fname" type="text" className="w-full" defaultValue={customer?.firstName} disabled />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="lname">Last Name</Label>
                            <Input id="lname" type="text" className="w-full" defaultValue={customer?.lastName} disabled/>
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="text" className="w-full" defaultValue={customer?.email} disabled />
                        </div>
                        <div className="grid gap-3">
                            <div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="name">Address</Label>
                                   {customer?._id ? <AddAddress customerId={customer?._id} /> : null}
                                </div>
                                <FormField name='address' control={customerForm.control} render={({field}) => {
                                return <FormItem>
                                    <FormControl>
                                        <RadioGroup
                                        onValueChange={field.onChange}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                        {
                                            customer?.addresses.map((address) => {
                                                return(
                                                     <Card className="p-4 has-[[data-state=checked]]:bg-accent" key={address.text}>
                                        <div className="flex items-start space-x-2">
                                            <FormControl>
                                                <RadioGroupItem value={address.text} id={address.text} className="mt-0.5" />
                                            </FormControl>
                                            <Label htmlFor={address.text} className="leading-normal text-sm">
                                               {
                                                address.text
                                               }
                                            </Label>
                                        </div>
                                    </Card>
                                                )
                                            }) 
                                        }
                                </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                }} />
                            </div>
                        </div>
                        <div className="grid gap-3">
                            <Label>Payment method</Label>
                            <FormField name='paymentMode' control={customerForm.control} render={({field}) => {
                                return <FormItem>
                                    <FormControl>
 <RadioGroup 
onValueChange={field.onChange}
 className="flex flex-col sm:flex-row gap-4">
                                <div className="w-full sm:w-36">
                                    <FormControl>
                                         <RadioGroupItem
                                        value={'card'}
                                        id={'card'}
                                        className="peer sr-only"
                                        aria-label={'card'}
                                    />
                                    </FormControl>
                                    <Label
                                        htmlFor={'card'}
                                        className="flex items-center justify-center rounded-md border bg-background p-2 h-12 cursor-pointer peer-focus-visible:ring-2 peer-data-[state=checked]:bg-accent hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        <CreditCard size={'20'} />
                                        <span className="ml-2">Card</span>
                                    </Label>
                                </div>
                                <div className="w-full sm:w-36">
                                    <FormControl>
                                        <RadioGroupItem
                                        value={'cash'}
                                        id={'cash'}
                                        className="peer sr-only"
                                        aria-label={'cash'}
                                    />
                                    </FormControl>
                                    <Label
                                        htmlFor={'cash'}
                                        className="flex items-center justify-center rounded-md border bg-background p-2 h-12 cursor-pointer peer-focus-visible:ring-2 peer-data-[state=checked]:bg-accent hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        <Coins size={'20'} />
                                        <span className="ml-2 text-md">Cash</span>
                                    </Label>
                                </div>
                            </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            }}>
                            </FormField>
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="comment">Delivery notes (optional)</Label>
                            <FormField name='comment' control={customerForm.control} render={({field}) => {
                                return <FormItem>
                                    <FormControl>
                                        <Textarea id="comment" {...field} />
                                    </FormControl>
                                </FormItem>
                            }}>                                
                            </FormField>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <OrderSummary 
            handleCouponCodeChange={(code) => {chosenCouponCode.current = code }} 
            isPlaceOrderPending={isPlaceOrderPending}
            />
        </div>
            </form>
        </Form>
    );
}
