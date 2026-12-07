import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { type MenuItem as MenuItemType } from "./menu.config";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Custom Tooltip premium
export function SidebarTooltip({
  children,
  label,
  side = "right",
  sideOffset = 10,
}: {
  children: React.ReactElement;
  label: string;
  side?: "right" | "left" | "top" | "bottom";
  sideOffset?: number;
}) {
  return (
    <TooltipProvider delay={0}>
      <Tooltip>
        <TooltipTrigger render={children} />
        <TooltipContent
          side={side}
          sideOffset={sideOffset}
          className="z-[70] rounded-xl border-0 bg-slate-900 px-3 py-2 text-[11px] font-semibold tracking-wide text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
        >
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Fly-out panel yang muncul di sisi kanan saat collapsed
export function FlyoutPanel({
  item,
  isActive,
  currentPath,
  onClose,
  topOffset,
}: {
  item: MenuItemType;
  isActive: boolean;
  currentPath: string;
  onClose: () => void;
  topOffset: number;
}) {
  return (
    <div
      style={{ top: topOffset }}
      className="fixed left-[76px] z-[60] w-56 animate-in fade-in-0 slide-in-from-left-2 duration-150"
      onMouseLeave={onClose}
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.15)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
        {/* Header */}
        <div
          className={`flex items-center gap-2.5 px-4 py-3 ${
            isActive
              ? "bg-slate-50 border-b border-blue-100 dark:bg-slate-800/80 dark:border-slate-800"
              : "bg-slate-50/80 border-b border-slate-100 dark:bg-slate-800/50 dark:border-slate-800"
          }`}
        >
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              isActive
                ? "bg-blue-500/20 text-blue-600 dark:bg-blue-500/30 dark:text-blue-300"
                : "bg-white text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-400"
            }`}
          >
            <item.icon className="h-3.5 w-3.5" />
          </div>
          <span
            className={`text-[11px] font-bold tracking-wider uppercase ${
              isActive ? "text-blue-700 dark:text-blue-300" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {item.title}
          </span>
        </div>

        {/* Sub items */}
        <div className="p-2 space-y-1">
          {item.subItems?.map((sub) => {
            const isSubActive = currentPath === sub.href;
            return (
              <Link
                key={sub.href}
                to={sub.href}
                onClick={onClose}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium transition-all ${
                  isSubActive
                    ? "bg-blue-500/15 text-blue-700 font-bold text-[14.5px] dark:bg-blue-500/20 dark:text-blue-300 dark:ring-1 dark:ring-blue-500/30"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 text-[13.5px] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                    isSubActive ? "bg-blue-600 dark:bg-blue-400 shadow-sm" : "bg-slate-300 dark:bg-slate-600"
                  }`}
                />
                {sub.title}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Sidebar item collapsed (icon + flyout)
export function CollapsedItem({
  item,
  isGroupActive,
  currentPath,
  onLinkClick,
}: {
  item: MenuItemType;
  isGroupActive: boolean;
  currentPath: string;
  onLinkClick: () => void;
}) {
  const [showFlyout, setShowFlyout] = useState(false);
  const [flyoutTop, setFlyoutTop] = useState(0);
  const triggerRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setFlyoutTop(rect.top);
    }
    setShowFlyout(true);
  };

  const handleMouseLeave = () => {
    hideTimer.current = setTimeout(() => setShowFlyout(false), 80);
  };

  const handleFlyoutMouseEnter = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  };

  const activeClass = isGroupActive
    ? "bg-blue-500/15 text-blue-700 font-bold dark:bg-blue-500/20 dark:text-blue-300 dark:ring-1 dark:ring-blue-500/30"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100";

  const iconEl = (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
        isGroupActive ? "text-blue-600 dark:text-blue-300" : "text-slate-500 dark:text-slate-400"
      }`}
    >
      <item.icon className="h-5 w-5" />
    </div>
  );

  if (item.subItems?.length) {
    return (
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          className={`flex w-full items-center justify-center rounded-xl py-2.5 transition-all ${activeClass}`}
        >
          {iconEl}
        </button>

        {showFlyout && (
          <div onMouseEnter={handleFlyoutMouseEnter} onMouseLeave={handleMouseLeave}>
            <FlyoutPanel
              item={item}
              isActive={isGroupActive}
              currentPath={currentPath}
              onClose={() => setShowFlyout(false)}
              topOffset={flyoutTop}
            />
          </div>
        )}
      </div>
    );
  }

  if (item.href !== undefined) {
    return (
      <SidebarTooltip label={item.title}>
        <Link
          to={item.href || "#"}
          onClick={onLinkClick}
          className={`flex w-full items-center justify-center rounded-xl py-2.5 transition-all ${activeClass}`}
        >
          {iconEl}
        </Link>
      </SidebarTooltip>
    );
  }

  return null;
}
