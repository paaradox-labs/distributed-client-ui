import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function QtyChanger({ handleQtyChange, children }: {
  handleQtyChange: (qty: number) => void
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center rounded-lg border bg-background">
      <Button variant="ghost" size="icon" aria-label="Decrease quantity" disabled={children === 1} onClick={() => handleQtyChange(-1)}><Minus /></Button>
      <span className="w-8 text-center tabular-nums">{children}</span>
      <Button variant="ghost" size="icon" aria-label="Increase quantity" disabled={children === 100} onClick={() => handleQtyChange(1)}><Plus /></Button>
    </div>
  )
}
