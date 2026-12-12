import { Calendar, PlayCircle, CheckCircle2, XCircle, Clock, AlertTriangle, AlertCircle } from "lucide-react";

export type ScheduleStatus =
  | "scheduled"
  | "ongoing"
  | "completed"
  | "cancelled"
  | string;

export type JournalStatus =
  | "submitted"
  | "approved"
  | "cancelled"
  | "rejected"
  | string;

export interface ScheduleStatusBadgeProps {
  status: ScheduleStatus;
  size?: "sm" | "md";
  className?: string;
}

export function ScheduleStatusBadge({
  status,
  size = "sm",
  className = "",
}: ScheduleStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "scheduled":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-400 ${basePadding} ${className}`}
        >
          <Calendar className={`${iconSize} shrink-0`} />
          Terjadwal
        </span>
      );
    case "ongoing":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <PlayCircle className={`${iconSize} shrink-0 animate-pulse`} />
          {isSm ? "Berlangsung" : "Sedang Berlangsung"}
        </span>
      );
    case "completed":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Selesai
        </span>
      );
    case "cancelled":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 ${basePadding} ${className}`}
        >
          <XCircle className={`${iconSize} shrink-0`} />
          Dibatalkan
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 ${basePadding} ${className}`}
        >
          {status}
        </span>
      );
  }
}

export const TeachingScheduleStatusBadge = ScheduleStatusBadge;

export interface JournalStatusBadgeProps {
  status: JournalStatus;
  size?: "sm" | "md";
  className?: string;
}

export function JournalStatusBadge({
  status,
  size = "sm",
  className = "",
}: JournalStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "submitted":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0 animate-pulse`} />
          Menunggu Verifikasi
        </span>
      );
    case "approved":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Disetujui
        </span>
      );
    case "rejected":
    case "cancelled":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 ${basePadding} ${className}`}
        >
          <AlertTriangle className={`${iconSize} shrink-0`} />
          {status?.toLowerCase() === "cancelled" ? "Dibatalkan" : "Ditolak"}
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 ${basePadding} ${className}`}
        >
          {status}
        </span>
      );
  }
}

export const TeachingJournalStatusBadge = JournalStatusBadge;

export type PayrollStatus = "draft" | "confirmed" | "paid" | "cancelled" | string;

export interface PayrollStatusBadgeProps {
  status: PayrollStatus;
  size?: "sm" | "md";
  className?: string;
}

export function PayrollStatusBadge({
  status,
  size = "sm",
  className = "",
}: PayrollStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "draft":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0`} />
          Draft
        </span>
      );
    case "confirmed":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0 animate-pulse`} />
          Menunggu Pembayaran
        </span>
      );
    case "paid":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Lunas
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 ${basePadding} ${className}`}
        >
          {status}
        </span>
      );
  }
}

export type InvoiceStatusType =
  | "unpaid"
  | "pending"
  | "paid"
  | "overdue"
  | "cancelled"
  | string;

export interface InvoiceStatusBadgeProps {
  status: InvoiceStatusType;
  size?: "sm" | "md";
  className?: string;
}

export function InvoiceStatusBadge({
  status,
  size = "sm",
  className = "",
}: InvoiceStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "paid":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Lunas
        </span>
      );
    case "pending":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0 animate-pulse`} />
          Menunggu Verifikasi
        </span>
      );
    case "partial":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0`} />
          Dicicil
        </span>
      );
    case "overdue":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 ${basePadding} ${className}`}
        >
          <AlertCircle className={`${iconSize} shrink-0`} />
          Jatuh Tempo
        </span>
      );
    case "cancelled":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400 ${basePadding} ${className}`}
        >
          <XCircle className={`${iconSize} shrink-0`} />
          Dibatalkan
        </span>
      );
    case "unpaid":
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 ${basePadding} ${className}`}
        >
          <AlertCircle className={`${iconSize} shrink-0`} />
          Belum Lunas
        </span>
      );
  }
}

export type ExamStudentStatus =
  | "not_started"
  | "ongoing"
  | "completed"
  | string;

export interface ExamStudentStatusBadgeProps {
  status: ExamStudentStatus;
  size?: "sm" | "md";
  className?: string;
}

export function ExamStudentStatusBadge({
  status,
  size = "sm",
  className = "",
}: ExamStudentStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "completed":
    case "finished":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Selesai
        </span>
      );
    case "ongoing":
    case "in_progress":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0 animate-pulse`} />
          Sedang Mengerjakan
        </span>
      );
    case "not_started":
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0`} />
          Belum Mulai
        </span>
      );
  }
}

export type PaymentStatusType = "pending" | "approved" | "rejected" | string;

export interface PaymentStatusBadgeProps {
  status: PaymentStatusType;
  size?: "sm" | "md";
  className?: string;
}

export function PaymentStatusBadge({
  status,
  size = "sm",
  className = "",
}: PaymentStatusBadgeProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? "h-3 w-3" : "h-3.5 w-3.5";
  const basePadding = isSm
    ? "rounded-md px-2.5 py-0.5 text-[11px] font-semibold"
    : "rounded-lg px-3 py-1 text-xs font-bold";

  switch (status?.toLowerCase()) {
    case "approved":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 ${basePadding} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0`} />
          Disetujui
        </span>
      );
    case "rejected":
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 ${basePadding} ${className}`}
        >
          <XCircle className={`${iconSize} shrink-0`} />
          Ditolak
        </span>
      );
    case "pending":
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 ${basePadding} ${className}`}
        >
          <Clock className={`${iconSize} shrink-0 animate-pulse`} />
          Menunggu Verifikasi
        </span>
      );
  }
}

export function StatusBadge({
  status,
  size = "sm",
  className = "",
}: {
  status:
    | "unpaid"
    | "pending"
    | "paid"
    | "overdue"
    | "not_started"
    | "draft"
    | "confirmed"
    | string;
  size?: "sm" | "md";
  className?: string;
}) {
  const normalized = status?.toLowerCase();

  // If status is a payroll status ('draft', 'confirmed'), delegate to PayrollStatusBadge
  if (normalized === "draft" || normalized === "confirmed") {
    return <PayrollStatusBadge status={normalized} size={size} className={className} />;
  }

  // If status is an exam student status ('not_started'), delegate to ExamStudentStatusBadge
  if (normalized === "not_started") {
    return <ExamStudentStatusBadge status={normalized} size={size} className={className} />;
  }

  // If status is an invoice status, delegate to InvoiceStatusBadge
  if (
    normalized === "unpaid" ||
    normalized === "pending" ||
    normalized === "overdue" ||
    normalized === "paid"
  ) {
    return <InvoiceStatusBadge status={normalized} size={size} className={className} />;
  }

  // If status is a schedule status, delegate to ScheduleStatusBadge
  if (
    normalized === "scheduled" ||
    normalized === "ongoing" ||
    normalized === "completed" ||
    normalized === "cancelled"
  ) {
    return <ScheduleStatusBadge status={normalized} size={size} className={className} />;
  }

  // If status is a journal status, delegate to JournalStatusBadge
  if (
    normalized === "submitted" ||
    normalized === "approved" ||
    normalized === "rejected"
  ) {
    return <JournalStatusBadge status={normalized} size={size} className={className} />;
  }

  // Active / Inactive dot badge
  const map: Record<string, { className: string; dotClass: string }> = {
    active: {
      className: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
      dotClass: "bg-emerald-500 dark:bg-emerald-400",
    },
    inactive: {
      className: "bg-rose-500/10 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
      dotClass: "bg-rose-500 dark:bg-rose-400",
    },
  };
  const normalizedStatus = normalized === "active" ? "active" : "inactive";
  const s = map[normalizedStatus] ?? map["inactive"];
  const label = normalizedStatus === "active" ? "Aktif" : "Nonaktif";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${s.className} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.dotClass}`} />
      {label}
    </span>
  );
}

export default StatusBadge;
