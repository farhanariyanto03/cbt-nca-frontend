import { useMemo, useState } from "react";
import {
  Search,
  CheckSquare,
  Square,
  Eye,
  Lock,
  X,
} from "lucide-react";
import type { Permission } from "../types/role.types";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PermissionModuleCard } from "./PermissionModuleCard";
import { formatLabel } from "./permission-selector.constants";

interface PermissionSelectorProps {
  permissions?: Permission[];
  groupedPermissions?: Record<string, Permission[]>;
  selectedPermissions: string[];
  onChange: (permissions: string[]) => void;
  isLoading?: boolean;
  error?: string;
}

/** Number of module cards before the list becomes scrollable */
const SCROLL_THRESHOLD = 6;

export function PermissionSelector({
  permissions = [],
  groupedPermissions,
  selectedPermissions = [],
  onChange,
  isLoading = false,
  error,
}: PermissionSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Build grouped data from the API `grouped` field, or fall back to
  // grouping the flat `permissions` array by feature.
  const groupedData = useMemo(() => {
    if (groupedPermissions && Object.keys(groupedPermissions).length > 0) {
      return groupedPermissions;
    }
    const grouped: Record<string, Permission[]> = {};
    permissions.forEach((perm) => {
      const feat = perm.feature || perm.name.split(".")[0] || "general";
      if (!grouped[feat]) grouped[feat] = [];
      grouped[feat].push(perm);
    });
    return grouped;
  }, [groupedPermissions, permissions]);

  const allPermissionNames = useMemo(() => {
    if (permissions.length > 0) return permissions.map((p) => p.name);
    return Object.values(groupedData).flatMap((list) => list.map((p) => p.name));
  }, [permissions, groupedData]);

  const totalPermissionsCount = allPermissionNames.length;
  const selectedCount = selectedPermissions.length;
  const isAllSelected = totalPermissionsCount > 0 && selectedCount === totalPermissionsCount;
  const isNoneSelected = selectedCount === 0;

  // Live-filter groups by search query
  const filteredGroupedData = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return groupedData;

    const filtered: Record<string, Permission[]> = {};
    Object.entries(groupedData).forEach(([feature, items]) => {
      const formattedFeature = formatLabel(feature).toLowerCase();
      const featureMatch =
        feature.toLowerCase().includes(query) || formattedFeature.includes(query);

      if (featureMatch) {
        filtered[feature] = items;
      } else {
        const matchingItems = items.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.action.toLowerCase().includes(query) ||
            p.feature.toLowerCase().includes(query)
        );
        if (matchingItems.length > 0) filtered[feature] = matchingItems;
      }
    });
    return filtered;
  }, [groupedData, searchQuery]);

  //  handlers

  const handleTogglePermission = (name: string) => {
    if (selectedPermissions.includes(name)) {
      onChange(selectedPermissions.filter((p) => p !== name));
    } else {
      onChange([...selectedPermissions, name]);
    }
  };

  const handleToggleModule = (featureItems: Permission[]) => {
    const itemNames = featureItems.map((p) => p.name);
    const areAllSelected = itemNames.every((name) => selectedPermissions.includes(name));
    if (areAllSelected) {
      onChange(selectedPermissions.filter((name) => !itemNames.includes(name)));
    } else {
      onChange(Array.from(new Set([...selectedPermissions, ...itemNames])));
    }
  };

  const handleSelectAll = () => onChange(allPermissionNames);
  const handleClearAll = () => onChange([]);

  const handleSelectReadOnly = () => {
    const readOnlyNames = allPermissionNames.filter((name) => {
      const action = name.split(".").pop();
      return action === "menu" || action === "list" || action === "show";
    });
    onChange(readOnlyNames);
  };

  //  loading skeleton

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[72px] w-full rounded-2xl" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-7 w-24 rounded-lg" />
              </div>
              <Skeleton className="h-px w-full" />
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <Skeleton key={j} className="h-12 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // render

  const featureEntries = Object.entries(filteredGroupedData);
  const useScroll = featureEntries.length > SCROLL_THRESHOLD;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs px-4 pt-3 pb-3 space-y-3">
        {/* Row 1: label + quick actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: label */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                Pilih Hak Akses
              </span>
              <p className="text-[11px] text-slate-400">
                {selectedCount > 0 ? `${selectedCount} dari ${totalPermissionsCount} dipilih` : "Belum ada yang dipilih"}
              </p>
            </div>
          </div>

          {/* Right: quick action buttons */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={handleSelectAll}
              disabled={isAllSelected}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
              title="Pilih semua hak akses"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Pilih Semua
            </button>
            <button
              type="button"
              onClick={handleSelectReadOnly}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
              title="Pilih hanya menu, daftar, dan detail"
            >
              <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Hanya Lihat
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isNoneSelected}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 transition cursor-pointer"
              title="Batalkan semua pilihan"
            >
              <Square className="h-3.5 w-3.5 text-red-500" />
              Hapus Semua
            </button>
          </div>
        </div>

        {/* Row 2: full-width search */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari modul atau permission... (contoh: profiles, create, update)"
            className="h-10 pl-10 text-[13px] rounded-xl bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/*  Validation error  */}
      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-3 text-xs font-medium text-red-600 dark:text-red-400 flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/*  Module cards  */}
      {featureEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-white dark:bg-slate-900">
          <Search className="h-8 w-8 mx-auto text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Tidak ada permission yang cocok
          </p>
          <p className="text-xs text-slate-400 mt-1">Coba gunakan kata kunci pencarian yang lain</p>
        </div>
      ) : (
        <div
          className={`space-y-3 ${useScroll
            ? "max-h-[680px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent"
            : ""
            }`}
        >
          {featureEntries.map(([feature, items], index) => (
            <PermissionModuleCard
              key={feature}
              feature={feature}
              items={items}
              selectedPermissions={selectedPermissions}
              onTogglePermission={handleTogglePermission}
              onToggleModule={handleToggleModule}
              defaultExpanded={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  );
}
