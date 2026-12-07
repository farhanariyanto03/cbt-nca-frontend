import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-blue-600 text-white shadow-xs hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500",
        secondary:
          "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
        destructive:
          "border-transparent bg-red-500 text-white shadow-xs hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500",
        outline: "text-slate-900 border border-slate-200 dark:border-slate-800 dark:text-slate-100",
        success:
          "border-transparent bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400",
        warning:
          "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);
