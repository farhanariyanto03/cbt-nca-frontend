import * as React from "react";
import { cn } from "@/lib/utils";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "text-[12px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400 select-none",
        className
      )}
      {...props}
    />
  );
}

export { Label };
