"use client"

import { getSingleOrder } from "@/lib/http/api"
import { useQuery } from "@tanstack/react-query"
import { Check, Bike, Pizza, PackageCheck, ClipboardCheck, House } from "lucide-react"

const stages = [
  { value: "received", label: "Received", icon: ClipboardCheck },
  { value: "confirmed", label: "Confirmed", icon: Pizza },
  { value: "prepared", label: "Prepared", icon: PackageCheck },
  { value: "out_for_delivery", label: "Out for delivery", icon: Bike },
  { value: "delivered", label: "Delivered", icon: House },
]

export default function OrderStatus({ orderId, initialStatus }: { orderId: string, initialStatus?: string }) {
  const { data, isError } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => (await getSingleOrder(orderId)).data,
    refetchInterval: 30000,
  })
  const status = data?.orderStatus ?? initialStatus
  const current = stages.findIndex(stage => stage.value === status)
  return (
    <div aria-live="polite">
      {current < 0 ? (
        <p className="capitalize">{status?.replaceAll("_", " ") || "Checking order status…"}</p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-5">
          {stages.map((stage, index) => {
            const Icon = index < current ? Check : stage.icon
            return (
              <li key={stage.value} aria-current={current === index ? "step" : undefined}
                className="flex items-center gap-3 rounded-xl p-3 text-sm sm:flex-col sm:text-center aria-[current=step]:bg-accent aria-[current=step]:font-semibold">
                <span className={index <= current ? "rounded-full bg-primary p-2 text-white" : "rounded-full bg-muted p-2 text-muted-foreground"}>
                  <Icon className="size-5" />
                </span>
                {stage.label}
              </li>
            )
          })}
        </ol>
      )}
      {isError && <p className="mt-3 text-sm text-destructive">Unable to refresh. Retrying in 30 seconds.</p>}
    </div>
  )
}
