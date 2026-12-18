import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function OrdersLoading() {
  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-5 mb-12">
            <h1 className="page-title">Your <em>orders.</em></h1>
      <Card>
        <CardHeader className="px-6 md:px-8">
          <CardTitle className="text-lg">Order history</CardTitle>
          <CardDescription className="text-base">Track deliveries and review past purchases.</CardDescription>
        </CardHeader>
        <CardContent className="px-6 md:px-8 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 w-full rounded-lg bg-muted animate-pulse" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
