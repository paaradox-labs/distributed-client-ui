import { getCategories, getProducts, getTenants } from "@/lib/data/catalog"
import Link from "next/link"
import { ChevronRight, MapPin } from "lucide-react"
import Menu from "./menu"

export default async function ProductList({restaurantId}: {restaurantId: string}) {
  if (!restaurantId) {
    const restaurants = await getTenants()
    return (
      <section className="mx-auto max-w-lg">
        <h2 className="mb-4 text-center text-muted-foreground">Choose a restaurant to see its menu.</h2>
        <div className="divide-y overflow-hidden rounded-2xl border bg-card">
          {restaurants.map(restaurant => (
            <Link href={`/?restaurantId=${restaurant.id}`} key={restaurant.id}
              className="flex items-center gap-4 p-5 hover:bg-accent">
              <MapPin className="size-5 shrink-0 text-primary" />
              <div className="flex-1">
                <h3 className="font-semibold">{restaurant.name}</h3>
                <p className="text-sm text-muted-foreground">{restaurant.address}</p>
              </div>
              <ChevronRight className="size-4" />
            </Link>
          ))}
          {!restaurants.length && <p className="p-5">No restaurants available right now.</p>}
        </div>
      </section>
    )
  }
  const [categories, products] = await Promise.all([getCategories(), getProducts(restaurantId)])
  if (!products.length) {
    return <p className="text-center text-muted-foreground">No products available at this restaurant.</p>
  }
  return <Menu key={restaurantId} products={products} categories={categories} />
}
