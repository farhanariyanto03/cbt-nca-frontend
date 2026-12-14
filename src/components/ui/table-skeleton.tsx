import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

export function TableSkeleton({ rowCount = 5 }: { rowCount?: number }) {
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      {/* Header Skeleton */}
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2 min-w-0 flex-1">
                <Skeleton className="h-6 w-36 sm:w-40 max-w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
                <Skeleton className="h-4 w-48 sm:w-72 max-w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
            <Skeleton className="h-10 w-full sm:w-28 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
          <Skeleton className="h-10 sm:h-11 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </CardHeader>

      {/* Rows Skeleton */}
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Table Header Row Skeleton */}
          <div className="flex items-center justify-between sm:justify-start gap-4 bg-slate-50/70 dark:bg-slate-800/50 px-4 sm:px-6 py-3">
            <Skeleton className="h-4 w-2/5 sm:w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/4 sm:w-1/6 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="hidden sm:block h-4 w-1/5 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="hidden md:block h-4 w-1/6 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/5 sm:w-1/6 rounded bg-slate-200 dark:bg-slate-800 ml-auto sm:ml-0" />
          </div>

          {/* Data Rows Skeleton */}
          {Array.from({ length: rowCount }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-1 sm:flex-none sm:w-1/4 min-w-0">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <Skeleton className="h-4 w-28 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-3 w-20 max-w-full rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
              <Skeleton className="hidden sm:block h-6 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="hidden md:block h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="hidden lg:block h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-6 w-16 shrink-0 rounded-full bg-slate-200 dark:bg-slate-800 ml-auto" />
            </div>
          ))}
        </div>

        {/* Footer Pagination Skeleton */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-5 w-40 sm:w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
