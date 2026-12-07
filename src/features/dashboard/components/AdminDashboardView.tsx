import React from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CreditCard,
  Users,
  FolderKanban,
  ArrowUpRight,
  TrendingUp,
  ClipboardCheck,
  CheckCircle2,
  Calendar,
  Layers,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import type { AdminDashboardData } from "../types/dashboard.types";

interface AdminDashboardViewProps {
  data: AdminDashboardData;
}

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ data }) => {
  const { summary, bimbels_overview, monthly_growth } = data;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Bimbel */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Bimbel Terdaftar
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <Building2 className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_bimbels} Bimbel
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                {summary.active_bimbels} Aktif
              </span>
              <span>•</span>
              <span className="text-slate-400">
                {summary.inactive_bimbels} Nonaktif
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Biaya Berlangganan */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Biaya Berlangganan
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CreditCard className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(summary.total_subscription_revenue)}
            </div>
            <div className="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-medium mr-1.5">
                <TrendingUp className="h-3 w-3 mr-0.5" />
                Akumulasi
              </span>
              <span>Dari seluruh bimbel aktif</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Siswa Se-Platform */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Siswa Platform
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_students.toLocaleString("id-ID")}
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{summary.total_tentors ?? summary.total_teachers} Tentor</span>
              <span>•</span>
              <span>Seluruh Tenant</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Program & Ujian Platform */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Program & Ujian CBT
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <FolderKanban className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_programs} Program
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{summary.total_exams} Ujian</span>
              <span>•</span>
              <span>{summary.total_question_banks} Bank Soal</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics & Platform Capacity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monthly Student Enrolment Trend */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Tren Pendaftaran Siswa Se-Platform
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Pertumbuhan jumlah siswa baru di seluruh bimbingan belajar (6 bulan terakhir)
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-normal border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
              6 Bulan Terakhir
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly_growth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminStudentGrowth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(val: any) => [`${val} Siswa`, "Siswa Baru"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="students"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#adminStudentGrowth)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Right: Platform System Capacity & Metrics */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              Kapasitas & Kesehatan Sistem
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Distribusi metrik operasional terpadu seluruh tenant
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Rata-rata Biaya Langganan
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Per tenant aktif
                  </div>
                </div>
              </div>
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {formatCurrency(summary.active_bimbels > 0 ? summary.total_subscription_revenue / summary.active_bimbels : 0)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Total Butir Soal Ujian
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Dari {summary.total_question_banks} bank soal
                  </div>
                </div>
              </div>
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {summary.total_questions.toLocaleString("id-ID")} Soal
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Tingkat Selesai Sesi Ujian
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {summary.completed_participants} dari {summary.total_participants} peserta
                  </div>
                </div>
              </div>
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {summary.completion_rate}%
              </span>
            </div>

            <div className="pt-1">
              <Link to="/master-data/bimbel">
                <Button variant="outline" className="w-full text-xs gap-1.5 h-9 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Buka Kelola Master Data Bimbel</span>
                  <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Registered Bimbels Overview Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Ikhtisar Tenant Bimbel & Status Berlangganan
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Daftar bimbel terdaftar, tarif biaya langganan, dan rasio penggunaan kuota
            </CardDescription>
          </div>
          <Link to="/master-data/bimbel">
            <Button size="sm" variant="ghost" className="text-xs text-blue-600 dark:text-blue-400 gap-1 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer">
              <span>Lihat Semua Bimbel ({summary.total_bimbels})</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 rounded-l-lg">Bimbel</th>
                  <th className="px-4 py-3">Biaya Langganan</th>
                  <th className="px-4 py-3">Kuota Siswa</th>
                  <th className="px-4 py-3">Kuota Tentor</th>
                  <th className="px-4 py-3">Masa Aktif</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right rounded-r-lg">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-normal">
                {bimbels_overview.length > 0 ? (
                  bimbels_overview.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {b.name}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              /{b.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(b.subscription_price)}
                        <span className="block text-[10.5px] font-normal text-slate-400">
                          / periode
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 w-28">
                          <div className="flex items-center justify-between text-[11px]">
                            <span>{b.students_count} / {b.max_students}</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{b.student_quota_usage}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${Math.min(b.student_quota_usage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 w-28">
                          <div className="flex items-center justify-between text-[11px]">
                            <span>{b.tentors_count ?? b.teachers_count} / {b.max_tentors ?? b.max_teachers}</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{b.tentor_quota_usage ?? b.tentor_quota_usage ?? b.teacher_quota_usage}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${Math.min(b.tentor_quota_usage ?? b.teacher_quota_usage ?? 0, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {b.subscription_expires_at ? (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            <span>{b.subscription_expires_at}</span>
                          </div>
                        ) : (
                          <span className="text-blue-600 dark:text-blue-400 font-sans text-[11px] font-medium">
                            Permanen
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {b.status === "active" ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            {b.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link to="/master-data/bimbel">
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer">
                            Kelola
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-6 text-slate-400">
                      Belum ada data bimbingan belajar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
