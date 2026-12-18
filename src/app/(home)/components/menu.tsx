"use client"

import { useState } from "react"
import { Search, Shuffle } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { Category, Product } from "@/lib/types"
import ProductCard from "./product-card"

export default function Menu({ products, categories }: { products: Product[], categories: Category[] }) {
  const [category, setCategory] = useState("all")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState("")
  const available = categories.filter(c => products.some(p => p.category._id === c._id))
  const visible = products.filter(p => (category === "all" || p.category._id === category)
    && [p.name, p.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b pb-4">
        <Tabs value={category} onValueChange={setCategory} className="max-w-full overflow-x-auto max-sm:w-full">
          <TabsList className="h-9" aria-label="Categories">
            <TabsTrigger value="all">All</TabsTrigger>
            {available.map(c => <TabsTrigger value={c._id} key={c._id}>{c.name}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="relative ml-auto w-64 max-sm:w-auto max-sm:flex-1 max-sm:min-w-0">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input aria-label="Search menu" type="search" className="h-9 pl-9" placeholder="Search menu"
            value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <Button variant="outline" size="lg" className="max-sm:ml-auto" disabled={!visible.length}
          onClick={() => setSelected(visible[Math.floor(Math.random() * visible.length)]._id)}>
          <Shuffle /> Surprise me
        </Button>
      </div>
      <section aria-label="Menu" className="grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-12 sm:gap-y-10 sm:pt-8">
        {visible.map(product => <ProductCard key={product._id} product={product}
          open={selected === product._id} onOpenChange={open => setSelected(open ? product._id : "")} />)}
      </section>
      {!visible.length && <p className="py-12 text-center text-muted-foreground">No matches. Try another ingredient.</p>}
    </>
  )
}
