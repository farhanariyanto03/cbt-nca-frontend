import { useState } from "react";
import { Shield, CheckCircle2 } from "lucide-react";
import type { Role } from "../types/role.types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface RolePermissionsModalProps {
  role: Role | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RolePermissionsModal({ role, isOpen, onClose }: RolePermissionsModalProps) {
  const [activeTab, setActiveTab] = useState<string>("all");

  if (!role) return null;

  const permissionsList = role.permissions || [];
  const permissionNames =
    role.permission_names && role.permission_names.length > 0
      ? role.permission_names
      : permissionsList.map((p) => p.name);

  // Group permissions by feature
  const grouped: Record<string, string[]> = {};
  permissionNames.forEach((name) => {
    const feat = name.split(".")[0] || "general";
    if (!grouped[feat]) grouped[feat] = [];
    grouped[feat].push(name);
  });

  const featureKeys = Object.keys(grouped);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  Hak Akses Role: <span className="capitalize text-blue-600 dark:text-blue-400">{role.name}</span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  Total {permissionNames.length} permissions terdaftar untuk role ini
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Feature quick filter tabs */}
        {featureKeys.length > 1 && (
          <div className="px-6 py-2.5 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === "all"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              Semua ({permissionNames.length})
            </button>
            {featureKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  activeTab === key
                    ? "bg-blue-600 text-white shadow-2xs font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {key} ({grouped[key].length})
              </button>
            ))}
          </div>
        )}

        {/* Content list */}
        <div className="p-6 overflow-y-auto space-y-4 max-h-[50vh]">
          {permissionNames.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Role ini belum memiliki hak akses (permissions) yang ditentukan.
            </div>
          ) : (
            Object.entries(grouped)
              .filter(([feat]) => activeTab === "all" || activeTab === feat)
              .map(([feature, items]) => (
                <div
                  key={feature}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80 pb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Modul: {feature}
                    </span>
                    <span className="text-[11px] font-mono font-medium text-slate-400">
                      {items.length} aksi diizinkan
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {items.map((permName) => {
                      const action = permName.split(".").pop() || permName;
                      return (
                        <div
                          key={permName}
                          className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize truncate">
                              {action}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 truncate">
                              {permName}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
