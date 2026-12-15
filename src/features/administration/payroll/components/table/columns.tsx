import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "react-router-dom";
import { Eye, Edit2, CheckCircle2, Trash2 } from "lucide-react";
import { PayrollStatusBadge } from "@/components/ui/status-badge";
import type { Payroll } from "../../types/payroll.types";

export interface GetPayrollColumnsProps {
  onPay?: (payroll: Payroll) => void;
  onEditAdjustment?: (payroll: Payroll) => void;
  onDelete?: (payroll: Payroll) => void;
  canPay?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
};

export const getPayrollColumns = ({
  onPay,
  onEditAdjustment,
  onDelete,
  canPay = false,
  canUpdate = false,
  canDelete = false,
}: GetPayrollColumnsProps): ColumnDef<Payroll>[] => [
  {
    accessorKey: "payroll_number",
    header: "No. Slip Gaji",
    cell: ({ row }) => {
      const p = row.original;
      return (
        <Link
          to={`/administrasi/payrolls/${p.id}`}
          className="font-bold text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          {p.payroll_number}
        </Link>
      );
    },
  },
  {
    id: "tentor_name",
    header: "Tentor",
    cell: ({ row }) => {
      const p = row.original;
      return (
        <div className="text-xs">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            {p.tentor?.name || "Tentor"}
          </p>
          {p.tentor?.phone && (
            <span className="text-[11px] text-slate-400 block">{p.tentor.phone}</span>
          )}
        </div>
      );
    },
  },
  {
    id: "period",
    header: "Periode Mengajar",
    cell: ({ row }) => {
      const p = row.original;
      return (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {formatDate(p.period_start)} - {formatDate(p.period_end)}
        </span>
      );
    },
  },
  {
    id: "workload",
    header: "Beban Mengajar",
    cell: ({ row }) => {
      const p = row.original;
      return (
        <div className="text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {p.total_sessions} Sesi
          </span>
          <span className="text-[11px] text-slate-400 block">
            {p.rate_type === "per_session"
              ? `(${p.total_hours} Jam • @ ${formatCurrency(p.session_rate)}/sesi)`
              : `(${p.total_hours} Jam • @ ${formatCurrency(p.session_rate)}/sesi)`}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "net_amount",
    header: "Total Gaji (Net)",
    cell: ({ row }) => {
      const p = row.original;
      return (
        <div className="text-xs">
          <span className="font-black text-slate-900 dark:text-slate-100">
            {formatCurrency(p.net_amount)}
          </span>
          {(p.bonus_amount > 0 || p.deduction_amount > 0) && (
            <span className="text-[10px] text-slate-400 block">
              {p.bonus_amount > 0 && `+${formatCurrency(p.bonus_amount)} `}
              {p.deduction_amount > 0 && `-${formatCurrency(p.deduction_amount)}`}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return <PayrollStatusBadge status={row.original.status} size="sm" />;
    },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Aksi</span>,
    cell: ({ row }) => {
      const p = row.original;
      const isDraft = p.status === "draft";
      const isPaid = p.status === "paid";

      return (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/administrasi/payrolls/${p.id}`}
            title="Lihat Slip Gaji"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 dark:hover:text-blue-400 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </Link>

          {isDraft && canUpdate && onEditAdjustment && (
            <button
              type="button"
              onClick={() => onEditAdjustment(p)}
              title="Sesuaikan Bonus / Potongan"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/60 dark:hover:text-amber-400 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}

          {!isPaid && canPay && onPay && (
            <button
              type="button"
              onClick={() => onPay(p)}
              title="Bayar Gaji (Lunas)"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-400 transition cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(p)}
              title="Hapus Slip Gaji"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
];

