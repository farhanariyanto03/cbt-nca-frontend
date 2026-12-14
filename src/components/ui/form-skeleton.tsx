import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function FormSkeleton() {
  return (
    <div className="mx-auto flex max-w-full flex-col gap-4 sm:gap-6">
      {/* Header Skeleton */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <Skeleton className="h-9 w-9 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2 min-w-0 flex-1">
          <Skeleton className="h-7 w-36 max-w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
          <Skeleton className="h-4 w-48 sm:w-72 max-w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </div>

      {/* Form Fields Card Skeleton */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 gap-4 sm:gap-5 px-4 sm:px-6 py-4 sm:py-5 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-10 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}

          <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row justify-end items-stretch sm:items-center gap-2.5 sm:gap-3 mt-2 sm:mt-4">
            <Skeleton className="h-10 w-full sm:w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-10 w-full sm:w-28 rounded-xl bg-slate-300 dark:bg-slate-700" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
