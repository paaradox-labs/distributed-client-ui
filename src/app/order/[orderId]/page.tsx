import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import OrderStatus from './components/orderStatus';
import { Separator } from '@/components/ui/separator';
import { Banknote, Coins, LayoutDashboard } from 'lucide-react';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Order } from '@/lib/types';
import { Suspense } from 'react';

/**
 * Shell is synchronous (Cache Components/PPR): params and cookies() are
 * read inside the streamed <Suspense> section.
 */
const SingleOrder = ({params}: {params: Promise<{orderId: string}>}) => {
    return (
        <div className="mx-auto max-w-[1100px] px-4 sm:px-5">
            <h1 className="page-title">Track your <em>order.</em></h1>
            <Suspense
                fallback={
                    <Card>
                        <CardHeader>
                            <CardTitle>Order</CardTitle>
                            <CardDescription>Updates every 30 seconds.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-40 bg-muted rounded animate-pulse" />
                        </CardContent>
                    </Card>
                }
            >
                <SingleOrderContent params={params} />
            </Suspense>
        </div>
    );
};

const SingleOrderContent = async({params}: {params: Promise<{orderId: string}>}) => {
    const accessToken = (await cookies()).get("accessToken")?.value
    const response = await fetch(`${process.env.BACKEND_URL}/api/order/orders/${(await params).orderId}?fields=address,paymentStatus,paymentMode,orderStatus`,{
        headers: accessToken ? { "Authorization": `Bearer ${accessToken}` } : {},
        cache: "no-store",
    })

    if (response.status === 404) {
        notFound()
    }

    if(!response.ok){
        throw new Error("Failed to fetch single order")
    }

    const order: Order = await response.json()

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Order</CardTitle>
                    <CardDescription>Updates every 30 seconds.</CardDescription>
                </CardHeader>
                <CardContent>
                    <OrderStatus orderId={order._id} initialStatus={order.orderStatus} />
                </CardContent>
            </Card>

            <div className="mt-6 flex flex-col lg:flex-row gap-6">
                <Card className="w-full lg:w-1/3">
                    <CardHeader className="p-4">
                        <CardTitle className="flex items-start text-lg justify-between gap-12">
                            Delivery address
                        </CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-6">
                        {order.customerId?.firstName && (
                            <h2 className="font-bold">{order.customerId.firstName} {order.customerId.lastName}</h2>
                        )}
                        <p className="mt-2">{order.address}</p>
                    </CardContent>
                </Card>

                <Card className="w-full lg:w-2/3">
                    <CardHeader className="p-4">
                        <CardTitle className="flex items-start text-lg justify-between gap-12">
                            Payment details
                        </CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap items-center gap-2">
                            <LayoutDashboard size={20} />
                            <h2 className="text-base font-medium">Order reference: </h2>
                            {order._id}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                            <Banknote />
                            <h2 className="text-base font-medium">Payment status: </h2>
                            <span className="capitalize">{order.paymentStatus}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                            <Coins size={20} />
                            <h2 className="text-base font-medium">Payment method: </h2>
                            <span className="capitalize">{order.paymentMode}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

export default SingleOrder;
