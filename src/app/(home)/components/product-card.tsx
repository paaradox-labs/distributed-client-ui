import Image from "next/image"
import ProductModal, { type ProductModalProps } from "./product-modal"

export default function ProductCard(props: ProductModalProps) {
  const { product } = props
  return (
    <article className="menu-item relative grid grid-cols-[24%_1fr] items-center gap-x-3 border-b py-4 sm:block sm:border-0 sm:py-0">
      <div className="relative row-span-2 mx-auto aspect-square overflow-hidden rounded-xl sm:mb-5 sm:w-full sm:aspect-[5/4] max-sm:w-full">
        <Image src={product.image} alt="" fill sizes="(max-width:640px) 24vw, 330px" className="object-cover" />
      </div>
      <div className="flex items-center justify-between gap-2 self-end">
        <h2 className="font-semibold leading-tight tracking-tight sm:text-xl">{product.name}</h2>
        <ProductModal {...props} />
      </div>
      <p className="mt-1 self-start text-sm text-muted-foreground">{product.description}</p>
    </article>
  )
}
