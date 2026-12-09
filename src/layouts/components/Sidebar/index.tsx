import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  ChevronLeft,
} from "lucide-react";
import { useSidebarStore } from "@/store/sidebar.store";
import { useHasPermission } from "@/hooks/useHasPermission";
import { menuSections, resolveExpandedSection, type MenuItem, type MenuSection } from "./menu.config";
import { CollapsedItem } from "./MenuItem";

export function Sidebar() {
  const location = useLocation();
  const pathname = location.pathname;

  const { isOpen, setIsOpen, isCollapsed } = useSidebarStore();
  const { hasPermission } = useHasPermission();

  const [expandedItem, setExpandedItem] = useState<string | null>(() =>
    resolveExpandedSection(pathname)
  );

  // Sync expanded section when route/pathname changes
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    const resolved = resolveExpandedSection(pathname);
    if (resolved) {
      setExpandedItem(resolved);
    }
  }

  // Filter sections and items based on permissions
  const filteredSections = useMemo(() => {
    return menuSections
      .map((section) => {
        if (section.permission && !hasPermission(section.permission)) {
          return null;
        }
        if (section.permissions && !hasPermission(section.permissions)) {
          return null;
        }

        const filteredItems = section.items
          .map((item) => {
            if (item.subItems && item.subItems.length > 0) {
              const allowedSubItems = item.subItems.filter((sub) =>
                sub.permission ? hasPermission(sub.permission) : true
              );
              if (allowedSubItems.length === 0) return null;
              if (item.permission && !hasPermission(item.permission)) return null;
              if (item.permissions && !hasPermission(item.permissions)) return null;
              return {
                ...item,
                subItems: allowedSubItems,
              };
            }

            if (item.permission && !hasPermission(item.permission)) {
              return null;
            }
            if (item.permissions && !hasPermission(item.permissions)) {
              return null;
            }
            return item;
          })
          .filter((item): item is MenuItem => item !== null);

        if (filteredItems.length === 0) return null;

        return {
          ...section,
          items: filteredItems,
        };
      })
      .filter((sec): sec is MenuSection => sec !== null);
  }, [hasPermission]);

  // Mobile viewport detection
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(max-width: 1023px)").matches;
    }
    return false;
  });

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 1023px)");
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  const effectivelyCollapsed = isCollapsed && !isMobile;

  const isActive = (href: string) => pathname === href;
  const isSubItemActive = (subItems?: { href: string }[]) =>
    Boolean(subItems?.some((i) => pathname === i.href));

  const closeSidebar = () => setIsOpen(false);

  // Collapse clears expanded items
  useEffect(() => {
    if (isCollapsed) {
      setExpandedItem(null);
    }
  }, [isCollapsed]);

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.12)] transition-all duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_24px_70px_rgba(0,0,0,0.4)]
          ${effectivelyCollapsed ? "w-16" : "w-72"}
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/*  Logo area  */}
        <div className="relative flex shrink-0 items-center justify-center pt-8 pb-3">
          {/* Full logo */}
          <div
            className={`w-full flex items-center justify-center transition-all duration-300 ${effectivelyCollapsed
              ? "opacity-0 scale-75 absolute pointer-events-none"
              : "opacity-100 scale-100"
              }`}
          >
            <Link to="/dashboard" className="flex items-center justify-center focus:outline-hidden">
              <img
                src="/icons/logo3.png"
                alt="NCA CBT"
                className="h-auto w-40 object-contain dark:hidden"
                onError={(e) => {
                  // Fallback text if logo is not found
                  e.currentTarget.style.display = "none";
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector(".fallback-brand")) {
                    const span = document.createElement("span");
                    span.className = "fallback-brand text-lg font-bold text-blue-600 dark:text-blue-400 tracking-wider";
                    span.innerText = "NCA CBT";
                    parent.appendChild(span);
                  }
                }}
              />
              <img
                src="/icons/logo2.png"
                alt="NCA CBT"
                className="hidden h-auto w-40 object-contain dark:block"
                onError={(e) => {
                  // Fallback text if logo is not found
                  e.currentTarget.style.display = "none";
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector(".fallback-brand")) {
                    const span = document.createElement("span");
                    span.className = "fallback-brand text-lg font-bold text-blue-600 dark:text-blue-400 tracking-wider";
                    span.innerText = "NCA CBT";
                    parent.appendChild(span);
                  }
                }}
              />
            </Link>
          </div>

          {/* Mini logo – only on desktop collapsed */}
          <div
            className={`transition-all duration-300 ${effectivelyCollapsed
              ? "opacity-100 scale-100"
              : "opacity-0 scale-75 absolute pointer-events-none"
              }`}
          >
            <Link to="/dashboard" className="flex items-center justify-center focus:outline-hidden">
              <img
                src="/icons/logo3.png"
                alt="NCA CBT"
                className="h-8 w-8 object-contain dark:hidden"
              />
              <img
                src="/icons/logo2.png"
                alt="NCA CBT"
                className="hidden h-8 w-8 object-contain dark:block"
              />
            </Link>
          </div>


          {/* Mobile close */}
          <button
            onClick={closeSidebar}
            className="absolute right-3 top-4 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-100 lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        {/*  Nav  */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          {filteredSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className={sectionIndex > 0 ? "mt-2" : ""}>
              {section.label && !effectivelyCollapsed && (
                <div className="flex items-center gap-2 px-3 pb-1 pt-4">
                  <span className="text-[12px] font-semibold tracking-[0.12em] text-slate-400 dark:text-slate-500 uppercase select-none">
                    {section.label}
                  </span>
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const hasSubItems = Boolean(item.subItems?.length);
                  const isExpanded = expandedItem === item.title;
                  const isGroupActive = item.href
                    ? isActive(item.href)
                    : isSubItemActive(item.subItems);

                  /*  COLLAPSED mode (desktop only)  */
                  if (effectivelyCollapsed) {
                    return (
                      <CollapsedItem
                        key={item.title}
                        item={item}
                        isGroupActive={isGroupActive}
                        currentPath={pathname}
                        onLinkClick={closeSidebar}
                      />
                    );
                  }

                  /*  EXPANDED mode  */
                  const baseClasses = `flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-all cursor-pointer ${isGroupActive
                    ? "bg-blue-500/15 text-blue-700 font-bold shadow-xs dark:bg-blue-500/20 dark:text-blue-300 dark:ring-1 dark:ring-blue-500/30"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100"
                    }`;

                  const iconEl = (
                    <div
                      className={`flex shrink-0 h-8 w-8 items-center justify-center rounded-xl transition-colors ${isGroupActive
                        ? "bg-blue-500/20 text-blue-600 dark:bg-blue-500/30 dark:text-blue-300"
                        : "text-slate-500 dark:text-slate-400"
                        }`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                  );

                  if (hasSubItems) {
                    return (
                      <div key={item.title}>
                        <button
                          onClick={() =>
                            setExpandedItem((cur) =>
                              cur === item.title ? null : item.title
                            )
                          }
                          className={baseClasses}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {iconEl}
                            <span
                              className={`truncate font-semibold ${isGroupActive ? "text-[15px]" : "text-sm"
                                }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-current transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                              }`}
                          />
                        </button>

                        {/* Accordion sub-items */}
                        <div
                          className={`overflow-hidden transition-all duration-200 ease-in-out ${isExpanded ? "max-h-68 opacity-100" : "max-h-0 opacity-0"
                            }`}
                        >
                          <div className="ml-6 mt-1 space-y-0.5 border-l-2 border-slate-200 dark:border-slate-800 pl-3 pb-1">
                            {item.subItems?.map((sub) => {
                              const isSubActive = isActive(sub.href);
                              return (
                                <Link
                                  key={sub.href}
                                  to={sub.href}
                                  onClick={closeSidebar}
                                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all ${isSubActive
                                    ? "bg-blue-500/15 font-bold text-blue-700 text-[15px] dark:bg-blue-500/20 dark:text-blue-300 dark:ring-1 dark:ring-blue-500/30"
                                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 text-[14px] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                    }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${isSubActive ? "bg-blue-600 dark:bg-blue-400 shadow-sm" : "bg-slate-300 dark:bg-slate-600"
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

                  if (item.href !== undefined) {
                    return (
                      <Link
                        key={item.title}
                        to={item.href || "#"}
                        onClick={() => {
                          setExpandedItem(null);
                          closeSidebar();
                        }}
                        className={baseClasses}
                      >
                        <div className="flex items-center gap-2">
                          {iconEl}
                          <span
                            className={`font-semibold ${isGroupActive ? "text-[15px]" : "text-sm"
                              }`}
                          >
                            {item.title}
                          </span>
                        </div>
                      </Link>
                    );
                  }

                  return null;
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Mobile overlay */}
      {isOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden border-none"
          onClick={closeSidebar}
          aria-label="Close sidebar overlay"
        />
      ) : null}
    </>
  );
}
