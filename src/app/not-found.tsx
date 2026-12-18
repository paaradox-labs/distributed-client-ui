import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <section className="mx-auto max-w-lg px-5 pt-20 text-center">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="page-title">Page <em>missing.</em></h1>
      <Button asChild size="lg"><Link href="/">Back to the menu</Link></Button>
    </section>
  )
}
