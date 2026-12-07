import type React from "react";
import {
  Shield,
  Eye,
  Plus,
  Edit2,
  Trash2,
  Menu as MenuIcon,
  List as ListIcon,
  Banknote,
  Send,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
} from "lucide-react";

export const ACTION_STYLES: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  menu: {
    label: "Menu",
    icon: MenuIcon,
    color:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  },
  list: {
    label: "Daftar",
    icon: ListIcon,
    color:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  },
  create: {
    label: "Tambah",
    icon: Plus,
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  show: {
    label: "Detail",
    icon: Eye,
    color:
      "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",
  },
  update: {
    label: "Ubah",
    icon: Edit2,
    color:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  delete: {
    label: "Hapus",
    icon: Trash2,
    color:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  },
  pay: {
    label: "Bayar",
    icon: Banknote,
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  submit: {
    label: "Submit",
    icon: Send,
    color:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
  },
  approved: {
    label: "Setujui",
    icon: CheckCircle2,
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  cancelled: {
    label: "Batalkan",
    icon: XCircle,
    color:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  },
  generate: {
    label: "Generate",
    icon: FileSpreadsheet,
    color:
      "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800",
  },
  verify: {
    label: "Verifikasi",
    icon: CheckCircle2,
    color:
      "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800",
  },
};

export const FALLBACK_ACTION_STYLE = {
  label: "Aksi",
  icon: Shield,
  color: "bg-slate-100 text-slate-700 border-slate-200",
};

export function formatLabel(str: string): string {
  if (!str) return "";
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
