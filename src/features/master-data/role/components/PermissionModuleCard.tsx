import { useState } from "react";
import { Shield, Check, Minus, ChevronDown } from "lucide-react";
import type { Permission } from "../types/role.types";
import {
  ACTION_STYLES,
  FALLBACK_ACTION_STYLE,
  formatLabel,
} from "./permission-selector.constants";

interface PermissionModuleCardProps {
  feature: string;
  items: Permission[];
  selectedPermissions: string[];
  onTogglePermission: (name: string) => void;
  onToggleModule: (items: Permission[]) => void;
  defaultExpanded?: boolean;
}

export function PermissionModuleCard({
  feature,
  items,
  selectedPermissions,
  onTogglePermission,
  onToggleModule,
  defaultExpanded = true,
}: PermissionModuleCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const featureTitle = formatLabel(feature);
  const itemNames = items.map((p) => p.name);
  const selectedCount = itemNames.filter((name) =>
    selectedPermissions.includes(name)
  ).length;
  const total = items.length;
  const isAllSelected = total > 0 && selectedCount === total;
  const isSomeSelected = selectedCount > 0 && selectedCount < total;

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 bg-white dark:bg-slate-900 shadow-xs overflow-hidden ${isAllSelected
          ? "border-blue-400 dark:border-blue-700"
          : isSomeSelected
            ? "border-slate-300 dark:border-slate-700"
            : "border-slate-200 dark:border-slate-800"
        }`}
    >
      {/*  Header (always visible)  */}
      <div
        role="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((p) => !p)}
        className="flex items-center gap-3 px-4 pt-4 pb-3 cursor-pointer select-none"
      >
        {/* Module icon */}
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${isAllSelected
              ? "bg-blue-600 text-white"
              : isSomeSelected
                ? "bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            }`}
        >
          <Shield className="h-4 w-4" />
        </div>

        {/* Title + progress */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[13px] font-bold text-slate-800 dark:text-slate-100 leading-tight">
              {featureTitle}
            </h3>
            <span className="text-[10px] font-mono text-slate-400">({feature})</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {selectedCount === total && total > 0
              ? `Semua ${total} aksi aktif`
              : `${selectedCount} dari ${total} aksi dipilih`}
          </p>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Toggle-all button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleModule(items);
            }}
            title={isAllSelected ? "Batalkan semua" : "Pilih semua"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${isAllSelected
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                : isSomeSelected
                  ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                  : "bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded border text-white transition-colors ${isAllSelected
                  ? "border-blue-600 bg-blue-600"
                  : isSomeSelected
                    ? "border-blue-500 bg-blue-500"
                    : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                }`}
            >
              {isAllSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              {isSomeSelected && <Minus className="h-2.5 w-2.5 stroke-[3]" />}
            </span>
            Pilih Semua
          </button>

          {/* Chevron */}
          <div className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? "rotate-0" : "-rotate-90"
                }`}
            />
          </div>
        </div>
      </div>

      {/*  Collapsible permission grid  */}
      {isExpanded && (
        <div className="border-t border-slate-100 dark:border-slate-800 p-4 pt-3">
          <div className="grid grid-cols-3 gap-2">
            {items.map((permission) => {
              const isChecked = selectedPermissions.includes(permission.name);
              const actionInfo =
                ACTION_STYLES[permission.action] ?? FALLBACK_ACTION_STYLE;
              const ActionIcon = actionInfo.icon;

              return (
                <button
                  type="button"
                  key={permission.id}
                  onClick={() => onTogglePermission(permission.name)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${isChecked
                      ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 shadow-xs ring-1 ring-blue-400/20"
                      : "border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors ${isChecked
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                        }`}
                    >
                      {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`text-[12px] font-semibold truncate ${isChecked
                            ? "text-blue-900 dark:text-blue-100"
                            : "text-slate-700 dark:text-slate-300"
                          }`}
                      >
                        {actionInfo.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 truncate">
                        {permission.name}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center justify-center h-5 w-5 rounded-md border ${actionInfo.color}`}
                    title={`Action: ${permission.action}`}
                  >
                    <ActionIcon className="h-3 w-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
