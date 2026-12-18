import ProductList from "./components/product-list"
import ProductsSkeleton from "./components/products-skeleton"
import { Suspense } from "react"

export default function Home({searchParams}: {searchParams: Promise<{restaurantId: string}>}) {
  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-5">
      <h1 className="page-title menu-title">Pick your <em>pie.</em></h1>
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductListSection searchParams={searchParams}/>
      </Suspense>
    </div>
  )
}

async function ProductListSection({searchParams}: {searchParams: Promise<{restaurantId: string}>}) {
  const { restaurantId } = await searchParams
  return <ProductList restaurantId={restaurantId}/>
}
