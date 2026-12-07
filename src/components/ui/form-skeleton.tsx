import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function FormSkeleton() {
  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Header Skeleton */}
      <div className="flex items-center gap-4">
        <Skeleton className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <Skeleton className="h-4 w-72 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </div>

      {/* Form Fields Card Skeleton */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-10 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}

          <div className="sm:col-span-2 flex justify-end items-center gap-3 mt-4">
            <Skeleton className="h-10 w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-10 w-28 rounded-xl bg-slate-300 dark:bg-slate-700" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
