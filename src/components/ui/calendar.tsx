import * as React from "react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Locale,
} from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon } from "lucide-react"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar p-3 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs border border-slate-200 dark:border-slate-800",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      defaultMonth={props.month ? undefined : (props.defaultMonth ?? new Date())}
      startMonth={
        props.startMonth ??
        (captionLayout?.includes("dropdown") ? new Date(1920, 0) : undefined)
      }
      endMonth={
        props.endMonth ??
        (captionLayout?.includes("dropdown")
          ? new Date(new Date().getFullYear() + 10, 11)
          : undefined)
      }
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1 z-10",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "pointer-events-auto h-8 w-8 p-0 select-none cursor-pointer rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "pointer-events-auto h-8 w-8 p-0 select-none cursor-pointer rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "relative flex h-8 w-full items-center justify-center px-9 font-bold text-sm text-slate-900 dark:text-slate-100",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-8 w-full items-center justify-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative inline-flex items-center rounded-lg border border-slate-200/80 dark:border-slate-700/80 px-2 h-8 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 h-full w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 opacity-0 cursor-pointer z-20",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "flex items-center gap-1 font-semibold select-none text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:text-slate-500",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex my-1", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider py-1 select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-1 flex w-full gap-1", defaultClassNames.week),
        day: cn(
          "group/day relative aspect-square h-8 w-8 rounded-lg p-0 text-center select-none text-sm font-medium transition-colors",
          defaultClassNames.day
        ),
        today: cn(
          "font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 rounded-lg",
          defaultClassNames.today
        ),
        outside: cn(
          "text-slate-300 dark:text-slate-600 opacity-50",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-slate-300 dark:text-slate-700 opacity-50 cursor-not-allowed",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("h-4 w-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon className={cn("h-4 w-4", className)} {...props} />
            )
          }

          return (
            <ChevronDownIcon className={cn("h-4 w-4", className)} {...props} />
          )
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const isSelected = Boolean(modifiers.selected)

  return (
    <Button
      variant="ghost"
      size="icon"
      ref={ref}
      data-day={day.date.toLocaleDateString(locale?.code)}
      className={cn(
        "h-8 w-8 rounded-lg text-xs font-medium cursor-pointer transition-all",
        isSelected
          ? "bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
          : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100",
        modifiers.outside && "text-slate-400 dark:text-slate-600 opacity-60",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
