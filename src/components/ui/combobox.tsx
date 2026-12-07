"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ChevronDownIcon, XIcon, CheckIcon, SearchIcon } from "lucide-react"

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("flex items-center justify-center transition-transform duration-200 data-open:rotate-180", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-slate-400 dark:text-slate-500 transition-transform duration-200" />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(
        "rounded-lg text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors duration-150",
        className
      )}
      {...props}
    >
      <XIcon className="pointer-events-none size-3.5" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  placeholder,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup
      className={cn(
        "w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
        "has-[[data-slot=input-group-control]:focus-visible]:border-blue-400 has-[[data-slot=input-group-control]:focus-visible]:ring-1 has-[[data-slot=input-group-control]:focus-visible]:ring-blue-100 dark:has-[[data-slot=input-group-control]:focus-visible]:ring-blue-900/30",
        "transition-all duration-200",
        className
      )}
    >
      <div className="flex items-center pl-3 text-slate-400 dark:text-slate-500 shrink-0">
        <SearchIcon className="size-3.5 pointer-events-none" />
      </div>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        placeholder={placeholder}
        className="text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
        {...props}
      />
      <InputGroupAddon align="inline-end" className="gap-0.5">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative",
            // sizing
            "max-h-(--available-height) w-(--anchor-width) max-w-(--available-width)",
            "min-w-[calc(var(--anchor-width)+var(--spacing,0px))]",
            "data-[chips=true]:min-w-(--anchor-width)",
            // appearance
            "overflow-hidden rounded-xl",
            "bg-white dark:bg-slate-900",
            "border border-slate-200 dark:border-slate-700/80",
            "shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)]",
            // inner search box overrides
            "*:data-[slot=input-group]:m-2 *:data-[slot=input-group]:mb-0",
            "*:data-[slot=input-group]:h-9",
            "*:data-[slot=input-group]:rounded-lg",
            "*:data-[slot=input-group]:border-slate-200 dark:*:data-[slot=input-group]:border-slate-700",
            "*:data-[slot=input-group]:bg-slate-50 dark:*:data-[slot=input-group]:bg-slate-800/60",
            "*:data-[slot=input-group]:shadow-none",
            // animation – open
            "origin-(--transform-origin)",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
            "data-[side=bottom]:data-open:slide-in-from-top-1",
            "data-[side=top]:data-open:slide-in-from-bottom-1",
            // animation – close
            "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            "data-[side=bottom]:data-closed:slide-out-to-top-1",
            "data-[side=top]:data-closed:slide-out-to-bottom-1",
            "duration-150",
            className
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({
  className,
  onScroll,
  ...props
}: ComboboxPrimitive.List.Props & {
  onScroll?: React.UIEventHandler<HTMLDivElement>;
}) {
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el || !onScroll) return;

    const handler = (e: Event) => {
      onScroll(e as unknown as React.UIEvent<HTMLDivElement>);
    };

    el.addEventListener("scroll", handler);
    return () => el.removeEventListener("scroll", handler);
  }, [onScroll]);

  return (
    <ComboboxPrimitive.List
      ref={listRef}
      data-slot="combobox-list"
      className={cn(
        "max-h-[min(17rem,calc(var(--available-height)-2.5rem))] scroll-py-1 overflow-y-auto overscroll-contain py-1",
        "divide-y divide-slate-100 dark:divide-slate-800",
        "data-empty:p-0",
        className
      )}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default select-none items-center gap-2",
        "py-2.5 pl-3 pr-8 text-[13px] font-medium outline-none",
        "text-slate-700 dark:text-slate-200",
        // highlighted state – use mx-0.5 rounded so bg stays inside the divider
        "data-highlighted:bg-slate-50 dark:data-highlighted:bg-slate-800/60",
        "data-highlighted:text-blue-700 dark:data-highlighted:text-blue-300",
        // disabled state
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        // selected state
        "data-[selected=true]:text-blue-600 dark:data-[selected=true]:text-blue-400 data-[selected=true]:font-semibold",
        // icon handling
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "transition-colors duration-100",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2.5 flex size-4 items-center justify-center text-blue-500 dark:text-blue-400" />
        }
      >
        <CheckIcon className="pointer-events-none size-3.5" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn("py-0.5", className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500",
        className
      )}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full flex-col items-center justify-center gap-1.5 py-6 text-center",
        "group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <SearchIcon className="size-4 text-slate-400 dark:text-slate-500" />
      </div>
      <p className="text-[12.5px] font-medium text-slate-400 dark:text-slate-500">
        {(props as { children?: React.ReactNode }).children ?? "Data tidak ditemukan"}
      </p>
    </ComboboxPrimitive.Empty>
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-slate-100 dark:bg-slate-800", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700",
        "bg-white dark:bg-slate-900 bg-clip-padding px-2.5 py-1.5 text-sm",
        "transition-colors duration-200",
        "focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30",
        "has-aria-invalid:border-destructive has-aria-invalid:ring-1 has-aria-invalid:ring-destructive/20",
        "has-data-[slot=combobox-chip]:px-1.5",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-6 w-fit items-center justify-center gap-1 rounded-lg",
        "bg-blue-50 dark:bg-blue-900/30 px-2 text-[11.5px] font-semibold",
        "text-blue-700 dark:text-blue-300 whitespace-nowrap",
        "border border-blue-200 dark:border-blue-800/60",
        "has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
        "has-data-[slot=combobox-chip-remove]:pr-0.5",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-0.5 size-5 rounded-md opacity-60 hover:opacity-100 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/40"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none size-3" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400", className)}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
}
