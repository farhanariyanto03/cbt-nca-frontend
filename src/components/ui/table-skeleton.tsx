import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

export function TableSkeleton({ rowCount = 5 }: { rowCount?: number }) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      {/* Header Skeleton */}
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />
                <Skeleton className="h-4 w-72 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
            <Skeleton className="h-10 w-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
          <Skeleton className="h-11 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </CardHeader>

      {/* Rows Skeleton */}
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Table Header Row Skeleton */}
          <div className="flex items-center gap-4 bg-slate-50/70 dark:bg-slate-800/50 px-6 py-3">
            <Skeleton className="h-4 w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/6 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/5 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/6 rounded bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-4 w-1/6 rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          {/* Data Rows Skeleton */}
          {Array.from({ length: rowCount }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-6 py-4">
              <div className="flex items-center gap-3 w-1/4">
                <Skeleton className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <Skeleton className="h-6 w-16 rounded-full bg-slate-200 dark:bg-slate-800 ml-auto" />
            </div>
          ))}
        </div>

        {/* Footer Pagination Skeleton */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-5 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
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
