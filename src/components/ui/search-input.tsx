import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, value, onChange, placeholder = "Cari...", ...props }, ref) => {
    return (
      <div className={cn(
        "flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:ring-2 focus-within:ring-blue-500/50 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900",
        className
      )}>
        <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
        <input
          autoFocus
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-slate-900 dark:text-slate-100 text-[13px] outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          {...props}
        />
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
