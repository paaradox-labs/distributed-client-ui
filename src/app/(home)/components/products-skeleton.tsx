export default function ProductsSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading menu…</span>
      <div className="mb-6 h-9 rounded-lg bg-muted" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({length: 6}, (_, i) => (
          <div key={i} className="flex items-center gap-3 sm:block">
            <div className="aspect-square w-20 rounded-full bg-muted sm:mx-auto sm:mb-4 sm:w-3/4" />
            <div className="h-6 w-2/3 rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}
