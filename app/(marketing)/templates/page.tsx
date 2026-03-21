import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TemplatesPage() {
  return (
    <div className="min-h-screen bg-background pt-24 md:pt-32 pb-16 md:pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/60 bg-card/40 p-8 md:p-10 text-center">
          <Badge className="bg-primary/10 text-primary border-none mb-4">Templates</Badge>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            Templates page has been removed
          </h1>
          <p className="mt-4 text-muted-foreground md:text-lg">
            The old templates catalog UI was removed. Continue in Studio or use Design Tools instead.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/tools">
              <Button className="rounded-xl">Open Tools</Button>
            </Link>
            <Link href="/studio">
              <Button variant="outline" className="rounded-xl">Go to Studio</Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost" className="rounded-xl">Contact Support</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
