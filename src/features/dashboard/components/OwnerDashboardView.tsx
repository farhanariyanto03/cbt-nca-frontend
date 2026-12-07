import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  FolderKanban,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  ClipboardCheck,
  KeyRound,
  FileQuestion,
  GraduationCap,
  Building2,
  Calendar,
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
  BarChart,
  Bar,
} from "recharts";
import type { OwnerDashboardData } from "../types/dashboard.types";

interface OwnerDashboardViewProps {
  data: OwnerDashboardData;
}

export const OwnerDashboardView: React.FC<OwnerDashboardViewProps> = ({ data }) => {
  const { bimbel, summary, monthly_growth, program_distribution, live_exams, question_capacity } = data;

  const maxStudents = bimbel?.max_students || summary.max_students || 100;
  const studentUsagePercent = summary.student_quota_percent ?? (maxStudents > 0 ? Math.round((summary.total_students / maxStudents) * 100) : 0);

  const maxTentors = bimbel?.max_tentors || bimbel?.max_teachers || summary.max_tentors || summary.max_teachers || 10;
  const tentorUsagePercent = summary.tentor_quota_percent ?? (maxTentors > 0 ? Math.round(((summary.total_tentors ?? 0) / maxTentors) * 100) : 0);

  return (
    <div className="space-y-6">
      {/* Tenant Bimbel Profile & Quota Status Banner */}
      {bimbel && (
        <Card className="border-blue-200/80 bg-linear-to-r from-blue-50/70 via-indigo-50/40 to-white dark:border-blue-900/60 dark:from-blue-950/30 dark:via-slate-900/40 dark:to-slate-900 shadow-xs">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Bimbel Brand & Status */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-lg shadow-sm shrink-0">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {bimbel.name}
                    </h3>
                    <Badge variant="outline" className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                      Aktif
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span className="font-mono text-blue-600 dark:text-blue-400">/{bimbel.slug}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Masa Aktif:{" "}
                      <strong className="text-slate-700 dark:text-slate-200 font-medium">
                        {bimbel.subscription_expires_at || "Tanpa Batas (Permanen)"}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Quota Progress Indicators */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 bg-white/70 dark:bg-slate-800/60 p-3 rounded-xl border border-blue-100 dark:border-slate-800">
                {/* Student Quota */}
                <div className="flex flex-col gap-1 min-w-[130px]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-blue-500" />
                      Siswa
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {summary.total_students} / {maxStudents}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${Math.min(studentUsagePercent, 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 text-right">
                    {studentUsagePercent}% kuota terpakai
                  </span>
                </div>

                {/* Tentor Quota */}
                <div className="flex flex-col gap-1 min-w-[130px]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
                      Tentor
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {summary.total_tentors ?? summary.total_teachers} / {maxTentors}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${Math.min(tentorUsagePercent, 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 text-right">
                    {tentorUsagePercent}% kuota terpakai
                  </span>
                </div>

                {/* Settings Link */}
                {/* <Link to="/my-bimbel">
                  <Button variant="ghost" size="sm" className="h-8 text-xs text-blue-600 dark:text-blue-400 gap-1 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer">
                    <span>Profil Bimbel</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link> */}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top 4 KPI Cards (Pure Academic & Operational - NO REVENUE) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Siswa */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Siswa Terdaftar
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_students.toLocaleString("id-ID")}
            </div>
            <div className="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-medium mr-1.5">
                <TrendingUp className="h-3 w-3 mr-0.5" />
                Aktif
              </span>
              <span>{studentUsagePercent}% dari kuota {maxStudents} siswa</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Tentor Pengajar */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Tentor
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_tentors ?? summary.total_teachers} Tentor
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tentorUsagePercent}% dari kuota {maxTentors} tentor bimbel
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Program & Modul */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Program & Modul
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
              <span>{summary.active_programs} Aktif</span>
              <span>•</span>
              <span>{summary.total_moduls} Modul Materi</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Tingkat Selesai Ujian */}
        <Card className="border border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Tingkat Selesai Ujian
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.completion_rate}%
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.completed_participants} dari {summary.total_participants} sesi ujian selesai
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monthly Trend Chart (Student Growth Only - NO REVENUE) */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Tren Pendaftaran Siswa Bimbel
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Grafik siswa baru yang bergabung di bimbel Anda selama 6 bulan terakhir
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
                    <linearGradient id="studentGrowth" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#studentGrowth)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Right: Program Distribution Chart (Student Count Only - NO REVENUE) */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Peminatan Program Bimbel
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Top program berdasarkan jumlah peserta bimbingan
              </CardDescription>
            </div>
            <Link to="/master-data/program" className="text-xs text-blue-600 hover:underline inline-flex items-center dark:text-blue-400">
              Lihat Semua
              <ArrowUpRight className="h-3 w-3 ml-0.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={program_distribution} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} width={110} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(val: any) => [`${val} Siswa`, "Jumlah Siswa"]}
                  />
                  <Bar dataKey="students_count" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operational Capacity & Active Exams */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Ongoing & Recent Live Exams (col-span-7) */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-blue-600" />
                Ujian Aktif & Terjadwal
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Sesi ujian CBT yang sedang dan baru saja berlangsung di bimbel Anda
              </CardDescription>
            </div>
            <Link to="/operasional/exam" className="text-xs text-blue-600 hover:underline inline-flex items-center dark:text-blue-400">
              Lihat Ujian
              <ArrowUpRight className="h-3 w-3 ml-0.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {live_exams.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                Belum ada jadwal ujian yang sedang aktif saat ini.
              </div>
            ) : (
              live_exams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                        {exam.title}
                      </span>
                      {exam.token_exam && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">
                          <KeyRound className="h-2.5 w-2.5" />
                          {exam.token_exam}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{exam.program_name}</span>
                      <span>•</span>
                      <span>{exam.modul_name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <div className="text-right">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {exam.completed_students}/{exam.total_students} Selesai
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {exam.ongoing_students} sedang mengerjakan
                      </div>
                    </div>
                    <Link to="/rekap/exam">
                      <Button size="sm" variant="ghost" className="h-8 px-2 text-xs text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer">
                        Rekap
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Right: Question Inventory Capacity (col-span-5) */}
        <Card className="border border-slate-200/80 bg-white shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileQuestion className="h-4 w-4 text-purple-600" />
              Inventaris Bank Soal
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Kapasitas materi soal CBT bimbel Anda
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
                <div className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                  Bank Soal Terdaftar
                </div>
                <div className="text-2xl font-bold text-purple-900 dark:text-purple-100 mt-1">
                  {question_capacity.total_banks}
                </div>
                <div className="text-[10px] text-purple-600/80 dark:text-purple-400 mt-0.5">
                  Paket materi soal
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                <div className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                  Total Butir Soal
                </div>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                  {question_capacity.total_questions}
                </div>
                <div className="text-[10px] text-blue-600/80 dark:text-blue-400 mt-0.5">
                  Tersedia untuk ujian
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Soal Pilihan Ganda (PG)
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {question_capacity.multiple_choice_count} Butir
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  Soal Esai & Uraian
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {question_capacity.essay_count} Butir
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/operasional/question-bank">
                <Button variant="outline" className="w-full text-xs gap-1.5 h-9 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <span>Buka Bank Soal Bimbel</span>
                  <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
