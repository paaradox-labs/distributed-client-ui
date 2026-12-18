import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, CheckCircle2, CircleX, LayoutDashboard, Store } from 'lucide-react';
import Link from 'next/link';
import CartCleaner from '../checkout/components/cartCleaner';
import { Suspense } from 'react';

/**
 * Shell is synchronous (Cache Components/PPR): searchParams is read inside
 * the streamed <Suspense> section.
 */
const Payment = ({searchParams}: {searchParams:  Promise<{success: string; orderId: string}>}) => {
    return (
        <Suspense fallback={<div className="h-40 w-full max-w-lg mx-auto mt-16 bg-muted rounded animate-pulse" />}>
            <PaymentContent searchParams={searchParams} />
        </Suspense>
    );
};

const PaymentContent = async({searchParams}: {searchParams:  Promise<{success: string; orderId: string}>}) => {

    const params = await searchParams
    const isOrderSuccess = params.success === "true"
    return (
       <>
       {
        isOrderSuccess && <CartCleaner />
       }
        <div className="flex flex-col items-center gap-4 w-full mt-12 md:mt-20 px-4 md:px-0">
            {isOrderSuccess ? (
                <>
                    <CheckCircle2 size={52} className="text-green-500" />
                    <h1 className="text-3xl sm:text-4xl tracking-tight font-semibold text-center">
                        Order placed!
                    </h1>
                    <p className="text-base font-semibold -mt-2">Thank you for your order.</p>
                </>
            ) : (
                <>
                    <CircleX size={52} className="text-red-500" />
                    <h1 className="text-3xl sm:text-4xl tracking-tight font-semibold text-center">
                        Payment failed
                    </h1>
                    <p className="text-base font-semibold -mt-2">Please try again.</p>
                </>
            )}

            {isOrderSuccess && (
                <Card className="mt-6 w-full max-w-lg">
                    <CardHeader className="p-4">
                        <CardTitle className="flex items-start text-lg justify-between gap-3 flex-wrap">
                            <div className="flex item-center gap-3">
                                <Store size={35} className="text-primary" />
                                <span>Your order information</span>
                            </div>
                            <Badge className="text-base px-4" variant={'secondary'}>
                                Confirmed
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap items-center gap-2">
                            <LayoutDashboard size={20} />
                            <h2 className="text-base font-medium">Order reference: </h2>
                            <Link
                                href={`/order/${params.orderId}`}
                                className="underline">
                                {params.orderId}
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                            <LayoutDashboard size={20} />
                            <h2 className="text-base font-medium">Payment status: </h2>
                            <span>Paid</span>
                        </div>
                    </CardContent>
                </Card>
            )}

            {isOrderSuccess ? (
                <Button asChild className="mt-6">
                    <Link
                        href={`/order/${params.orderId}`}
                        className="flex flex-wrap items-center gap-2">
                        <ArrowLeft size={20} className="text-white" />
                        <span>Track order</span>
                    </Link>
                </Button>
            ) : (
                <Button asChild className="mt-6">
                    <Link href="/checkout" className="flex flex-wrap items-center gap-2">
                        <ArrowLeft size={20} className="text-white" />
                        <span>Return to checkout</span>
                    </Link>
                </Button>
            )}
        </div>
       </>
    );
};

export default Payment;