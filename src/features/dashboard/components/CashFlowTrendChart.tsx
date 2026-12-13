import React from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import { useHasPermission } from "@/hooks/useHasPermission";
import { formatRupiah } from "@/lib/format-price";
import type {
  CashFlowTrendItem,
  CashFlowDashboardSummary,
} from "../types/dashboard.types";

interface CashFlowTrendChartProps {
  trend?: CashFlowTrendItem[];
  summary?: CashFlowDashboardSummary;
  selectedYear?: number;
}

const formatAxisRupiah = (val: number) => {
  if (val === 0) return "Rp 0";
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `Rp ${(val / 1_000).toFixed(0)}rb`;
  return `Rp ${val}`;
};

export const CashFlowTrendChart: React.FC<CashFlowTrendChartProps> = ({
  trend = [],
  summary,
  selectedYear = new Date().getFullYear(),
}) => {
  const { hasPermission } = useHasPermission();

  if (!hasPermission("cash-flows.menu")) {
    return null;
  }

  const totalIn = summary?.total_in ?? 0;
  const totalOut = summary?.total_out ?? 0;
  const netCashFlow = summary?.net_cash_flow ?? totalIn - totalOut;

  return (
    <Card className="border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <CardHeader className="space-y-4 pb-4">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Laporan Arus Kas
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Perbandingan pemasukan dan pengeluaran keuangan bimbel tahun {selectedYear} (Jan – Des)
            </CardDescription>
          </div>

          <Link
            to="/administrasi/cash-flows"
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5 dark:text-blue-400 shrink-0 self-start sm:self-center"
          >
            <span>Lihat Arus Kas</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Summary Strip (Equal 3-column on sm+, stacked cleanly on mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-2.5 text-xs dark:border-emerald-900/50 dark:bg-emerald-950/35">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Uang Masuk
            </span>
            <strong className="font-bold text-emerald-700 dark:text-emerald-300">
              {formatRupiah(totalIn)}
            </strong>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-orange-200/70 bg-orange-50/70 px-3.5 py-2.5 text-xs dark:border-orange-900/50 dark:bg-orange-950/35">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
              <ArrowUpRight className="h-3.5 w-3.5 text-[#ff4810] shrink-0" />
              Uang Keluar
            </span>
            <strong className="font-bold text-[#ea3806] dark:text-orange-300">
              {formatRupiah(totalOut)}
            </strong>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-blue-200/70 bg-blue-50/70 px-3.5 py-2.5 text-xs dark:border-blue-900/50 dark:bg-blue-950/35">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
              <Wallet className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              Saldo Bersih
            </span>
            <strong className="font-bold text-blue-700 dark:text-blue-300">
              {formatRupiah(netCashFlow)}
            </strong>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-3 sm:px-6">
        <div className="h-56 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={trend}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              barGap={6}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#94a3b8"
                strokeOpacity={0.2}
              />
              <XAxis
                dataKey="month"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={64}
                tickFormatter={formatAxisRupiah}
              />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  borderRadius: "10px",
                  border: "none",
                  color: "#fff",
                  fontSize: "12px",
                }}
                formatter={(val: any, name: any) => [
                  formatRupiah(Number(val) || 0),
                  name === "total_in" ? "Uang Masuk" : "Uang Keluar",
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                formatter={(value) =>
                  value === "total_in" ? "Uang Masuk" : "Uang Keluar"
                }
              />
              <Bar
                dataKey="total_in"
                name="total_in"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="total_out"
                name="total_out"
                fill="#ff4810"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
