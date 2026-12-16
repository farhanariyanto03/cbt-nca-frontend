// Tipe data dan fungsi helper untuk form tagihan: kalkulasi jatuh tempo, rentang paket bulan, label siklus tagihan, dan subtotal program siswa.
import type { BillingCycle, Profile } from "@/features/master-data/profile/types/profile.types";

export type ComboboxOption = {
  value: string;
  label: string;
};

export type EnrolledProgramItem = {
  id: string;
  name: string;
  billing_cycle: BillingCycle;
  unit_price: number;
};

export function computeSyncedDueDate(
  billingPeriod: string,
  periodMonths: number,
  fallbackDueDate: string
): string {
  if (periodMonths <= 1) return fallbackDueDate;
  const parts = billingPeriod.split("-");
  if (parts.length !== 2) return fallbackDueDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return fallbackDueDate;
  const endDate = new Date(year, month - 1 + periodMonths, 0);
  const y = endDate.getFullYear();
  const m = String(endDate.getMonth() + 1).padStart(2, "0");
  const d = String(endDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatCoverageRange(billingPeriod: string, periodMonths: number): string | null {
  const parts = billingPeriod.split("-");
  if (parts.length !== 2) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return null;
  const fmt = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" });
  const start = new Date(year, month - 1, 1);
  if (periodMonths <= 1) return fmt.format(start);
  const end = new Date(year, month - 1 + periodMonths - 1, 1);
  return `${fmt.format(start)} – ${fmt.format(end)} (${periodMonths} bulan)`;
}

export function resolveEnrolledPrograms(student: Profile | null): EnrolledProgramItem[] {
  if (!student) return [];
  const enrollments = student.program_enrollments ?? [];
  const progs = student.programs ?? [];

  if (progs.length > 0) {
    return progs.map((p) => {
      const enr = enrollments.find((pe) => pe.program_id === p.id);
      const cycle = (enr?.billing_cycle as BillingCycle) || "monthly";
      const unitPrice =
        enr?.effective_price != null
          ? Number(enr.effective_price)
          : enr?.custom_price != null
            ? Number(enr.custom_price)
            : cycle === "daily" && p.daily_price != null
              ? Number(p.daily_price)
              : cycle === "weekly" && p.weekly_price != null
                ? Number(p.weekly_price)
                : Number(p.price) || 0;
      return {
        id: p.id,
        name: p.name,
        billing_cycle: cycle,
        unit_price: unitPrice,
      };
    });
  }

  return enrollments.map((pe) => ({
    id: pe.program_id,
    name: pe.program_name || "Program",
    billing_cycle: (pe.billing_cycle as BillingCycle) || "monthly",
    unit_price: Number(pe.effective_price ?? pe.custom_price ?? 0),
  }));
}

export function getCycleMeta(cycle: BillingCycle) {
  switch (cycle) {
    case "daily":
      return { label: "Harian", unit: "/hari", qtyUnit: "hari" };
    case "weekly":
      return { label: "Mingguan", unit: "/minggu", qtyUnit: "minggu" };
    case "custom":
      return { label: "Custom", unit: "/paket", qtyUnit: "paket" };
    default:
      return { label: "Bulanan", unit: "/bln", qtyUnit: "bulan" };
  }
}

export function computeProgramSubtotal(
  item: EnrolledProgramItem,
  months: number,
  qtyState: Record<string, number>
): number {
  if (item.billing_cycle === "daily" || item.billing_cycle === "weekly") {
    const qty = Math.max(1, qtyState[item.id] ?? 1);
    return item.unit_price * qty;
  }
  return item.unit_price * months;
}

export type ResolvedProgramBreakdownItem = EnrolledProgramItem & {
  inferredQty: number | null;
  subtotal: number | null;
};

/**
 * Menghitung rincian qty & subtotal tiap program dari total nominal tagihan yang sudah tersimpan:
 * Program bulanan/custom dihitung dari unit_price × periodMonths, lalu sisa nominal dibagi tarif program harian/mingguan.
 */
export function resolveProgramBreakdown(
  programs: EnrolledProgramItem[],
  invoiceAmount: number,
  periodMonths: number
): ResolvedProgramBreakdownItem[] {
  const fixedTotal = programs.reduce((sum, p) => {
    if (p.billing_cycle === "daily" || p.billing_cycle === "weekly") return sum;
    return sum + p.unit_price * Math.max(1, periodMonths);
  }, 0);

  const qtyPrograms = programs.filter(
    (p) => p.billing_cycle === "daily" || p.billing_cycle === "weekly"
  );
  const remainingForQty = Math.max(0, Number(invoiceAmount || 0) - fixedTotal);

  return programs.map((p) => {
    const isQty = p.billing_cycle === "daily" || p.billing_cycle === "weekly";
    if (!isQty) {
      const months = Math.max(1, periodMonths);
      return {
        ...p,
        inferredQty: months,
        subtotal: p.unit_price * months,
      };
    }

    if (qtyPrograms.length === 1 && p.unit_price > 0) {
      const rawQty = remainingForQty / p.unit_price;
      const inferredQty = Math.round(rawQty * 100) / 100;
      return {
        ...p,
        inferredQty,
        subtotal: remainingForQty,
      };
    }

    return {
      ...p,
      inferredQty: null,
      subtotal: null,
    };
  });
}
