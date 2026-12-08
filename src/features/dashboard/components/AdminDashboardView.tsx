import React from "react";
import {
  Users,
  FolderKanban,
  ClipboardCheck,
  CheckCircle2,
  Layers,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ data }) => {
  const { summary, monthly_growth } = data;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Siswa */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Siswa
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
              <span>{summary.total_tentors ?? summary.total_teachers ?? 0} Tentor</span>
              <span>•</span>
              <span>Terdaftar</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Total Tentor */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Tentor
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {(summary.total_tentors ?? summary.total_teachers ?? 0).toLocaleString("id-ID")} Tentor
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{summary.total_moduls} Modul</span>
              <span>•</span>
              <span>Aktif Mengajar</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Modul */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Modul & Bank Soal
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_moduls} Modul
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{summary.total_question_banks} Bank Soal</span>
              <span>•</span>
              <span>{summary.total_questions.toLocaleString("id-ID")} Soal</span>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
