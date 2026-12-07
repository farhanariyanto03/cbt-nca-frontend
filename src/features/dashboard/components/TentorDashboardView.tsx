import React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  HelpCircle,
  Award,
  Clock,
  KeyRound,
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Cell,
} from "recharts";
import type { TentorDashboardData } from "../types/dashboard.types";
import { showSuccessToast } from "@/components/ui/sweet-alert";

interface TentorDashboardViewProps {
  data: TentorDashboardData;
}

export const TentorDashboardView: React.FC<TentorDashboardViewProps> = ({ data }) => {
  const { summary, pending_gradings, upcoming_exams, score_distribution, remedial_students } = data;

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    showSuccessToast(`Token ujian "${token}" disalin ke clipboard!`);
  };

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Antrean Koreksi Esai */}
        <Card
          className={`border transition-all hover:shadow-md ${
            summary.pending_essay_grading_count > 0
              ? "border-amber-300 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/20"
              : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Perlu Dikoreksi (Esai)
            </CardTitle>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                summary.pending_essay_grading_count > 0
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400 animate-pulse"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              <AlertCircle className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.pending_essay_grading_count} Esai
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.pending_essay_grading_count > 0
                ? "Menunggu penilaian manual tentor"
                : "Semua esai telah selesai dinilai"}
            </p>
          </CardContent>
        </Card>

        {/* Card 2: Modul & Bank Soal */}
        <Card className="border border-slate-200/80 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Modul Diajar
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.assigned_moduls_count} Modul
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.total_question_banks} Bank Soal terkelola
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Total Butir Soal */}
        <Card className="border border-slate-200/80 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Butir Soal Anda
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <HelpCircle className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.total_questions} Soal
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pilihan Ganda & Esai terdaftar
            </p>
          </CardContent>
        </Card>

        {/* Card 4: Rata-rata Skor Siswa */}
        <Card className="border border-slate-200/80 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Rata-rata Skor Siswa
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.average_score > 0 ? summary.average_score : "-"}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Dari seluruh ujian modul asuhan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Pending Essay Grading & Score Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Pending Essay Grading Queue (7 cols) */}
        <Card className="border border-slate-200/80 bg-white shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Antrean Koreksi Esai</span>
                {summary.pending_essay_grading_count > 0 && (
                  <Badge variant="destructive" className="text-xs px-2 py-0.5">
                    {summary.pending_essay_grading_count} Menunggu
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Daftar ujian dengan jawaban esai yang belum dinilai
              </CardDescription>
            </div>
            <Link to="/rekap/exam">
              <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400">
                Halaman Rekap
                <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pending_gradings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Tidak ada esai yang menunggu penilaian!
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mt-1">
                  Semua jawaban esai siswa pada modul Anda telah selesai dikoreksi.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending_gradings.map((exam) => (
                  <div
                    key={exam.exam_id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-50/70 transition-all dark:border-amber-900/40 dark:bg-amber-950/20 dark:hover:bg-amber-950/30 gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {exam.title}
                        </span>
                        <Badge className="bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-medium px-2 py-0.5 whitespace-nowrap shrink-0 shadow-2xs">
                          {exam.pending_count} Esai Pending
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {exam.modul_name}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span>{exam.program_name}</span>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0 self-start sm:self-center">
                      <Link
                        to={
                          exam.program_id && exam.modul_id
                            ? `/rekap/exam/program/${exam.program_id}/modul/${exam.modul_id}/results/${exam.exam_id}`
                            : `/rekap/exam`
                        }
                      >
                        <Button
                          size="sm"
                          className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-8 px-3.5 gap-1.5 whitespace-nowrap cursor-pointer shadow-xs"
                        >
                          <span>Koreksi Sekarang</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Score Distribution (5 cols) */}
        <Card className="border border-slate-200/80 bg-white shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Sebaran Capaian Nilai Siswa
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Distribusi nilai ujian selesai di modul asuhan Anda
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={score_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(val: any) => [`${val} Siswa`, "Total"]}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {score_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Upcoming Exams & Remedial Students */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Upcoming Exams (7 cols) */}
        <Card className="border border-slate-200/80 bg-white shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Jadwal Ujian Terdekat
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Ujian aktif dan yang akan datang dalam modul asuhan Anda
              </CardDescription>
            </div>
            <Link to="/operasional/exam">
              <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400">
                Kelola Ujian
                <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcoming_exams.length === 0 ? (
              <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                Belum ada jadwal ujian mendatang untuk modul ini.
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming_exams.map((exam) => (
                  <div
                    key={exam.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800/50 gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate" title={exam.title}>
                        {exam.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="text-blue-600 font-medium dark:text-blue-400">{exam.modul_name}</span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <Clock className="h-3 w-3" />
                          {exam.duration} mnt
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="whitespace-nowrap">{exam.student_count} Peserta</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      {exam.token_exam && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyToken(exam.token_exam!)}
                          className="text-xs font-mono gap-1 h-8 cursor-pointer"
                          title="Klik untuk salin token"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                          {exam.token_exam}
                        </Button>
                      )}
                      <Link to={`/operasional/exam/${exam.id}`}>
                        <Button size="sm" variant="ghost" className="text-xs h-8 cursor-pointer">
                          Lihat
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Remedial / At-Risk Students (5 cols) */}
        <Card className="border border-slate-200/80 bg-white shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>Perlu Perhatian (Remedial)</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Siswa dengan capaian skor terendah (&lt; 70)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {remedial_students.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="h-9 w-9 text-emerald-500 mb-2" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Semua siswa lulus passing grade!
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Tidak ada peserta ujian dengan nilai di bawah 70.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {remedial_students.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-red-100 bg-red-50/40 dark:border-red-900/30 dark:bg-red-950/20 text-xs gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {student.student_name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {student.exam_title} ({student.modul_name})
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <Badge variant="destructive" className="font-bold whitespace-nowrap">
                        Skor: {student.score}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
