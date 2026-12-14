import { Skeleton } from "@/components/ui/skeleton";

export function DetailSkeleton() {
  return (
    <div className="mx-auto flex max-w-full flex-col gap-4 sm:gap-6">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
        <div className="space-y-2 min-w-0 flex-1">
          <Skeleton className="h-6 w-44 sm:w-64 max-w-full" />
          <Skeleton className="h-4 w-32 sm:w-40 max-w-full" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  );
}
