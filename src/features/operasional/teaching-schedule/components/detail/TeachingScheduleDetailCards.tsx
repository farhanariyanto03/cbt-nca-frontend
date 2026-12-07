import {
  User,
  Phone,
  Mail,
  MapPin,
  Video,
  ExternalLink,
  FileText,
  UserCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TeachingSchedule } from "../../types/teaching-schedule.types";

export interface TeachingScheduleDetailCardsProps {
  schedule: TeachingSchedule;
  isUrl: boolean;
  formattedCreatedAt: string;
  formattedUpdatedAt: string;
}

export function TeachingScheduleDetailCards({
  schedule,
  isUrl,
  formattedCreatedAt,
  formattedUpdatedAt,
}: TeachingScheduleDetailCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Card 1: Informasi Tentor Pengajar */}
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <User className="h-4 w-4 text-emerald-500" />
            <span>Informasi Tentor Pengajar</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Nama Lengkap Tentor</span>
            <p className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-0.5">
              {schedule.tentor?.name || "Belum ditentukan"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-slate-400 block text-[11px]">No. Telepon / WhatsApp</span>
              <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {schedule.tentor?.phone || "-"}
              </p>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Email</span>
              <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5 flex items-center gap-1.5 truncate">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {schedule.tentor?.user?.email || "-"}
              </p>
            </div>
          </div>

          {schedule.tentor?.address && (
            <div>
              <span className="text-slate-400 block text-[11px]">Alamat Tentor</span>
              <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                {schedule.tentor.address}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card 2: Lokasi & Akses Kelas */}
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span>Lokasi & Akses Ruangan</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Tipe Kelas</span>
            <p className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-0.5">
              {schedule.class_type === "online" ? "Daring (Online Meeting)" : "Tatap Muka (Offline)"}
            </p>
          </div>

          <div>
            <span className="text-slate-400 block text-[11px]">
              {schedule.class_type === "online" ? "Tautan Pertemuan Online" : "Ruang Kelas / Tempat"}
            </span>
            {schedule.room_or_link ? (
              isUrl ? (
                <div className="mt-1 flex items-center gap-2">
                  <a
                    href={schedule.room_or_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-xs font-bold shadow-xs transition"
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>Buka Tautan Pertemuan</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
                  {schedule.room_or_link}
                </p>
              )
            ) : (
              <p className="text-slate-400 italic mt-0.5">
                {schedule.class_type === "online"
                  ? "Belum ada tautan pertemuan daring yang dimasukkan."
                  : "Belum ada nomor ruang kelas yang ditentukan."}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Deskripsi & Instruksi */}
      <Card className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-500" />
            <span>Deskripsi / Catatan Tambahan</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 text-xs">
          {schedule.notes ? (
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {schedule.notes}
            </p>
          ) : (
            <p className="text-slate-400 italic">
              Tidak ada catatan atau instruksi tambahan untuk jadwal ini.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Card 4: Metadata Log */}
      <Card className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-slate-400" />
            <span>
              Dibuat oleh:{" "}
              <strong className="text-slate-700 dark:text-slate-300">
                {schedule.creator?.name || schedule.creator?.email || "Admin"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {schedule.created_at && (
              <span>
                Dibuat pada:{" "}
                <strong className="text-slate-700 dark:text-slate-300">
                  {formattedCreatedAt}
                </strong>
              </span>
            )}
            {schedule.updated_at && (
              <span>
                Terakhir diubah:{" "}
                <strong className="text-slate-700 dark:text-slate-300">
                  {formattedUpdatedAt}
                </strong>
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default TeachingScheduleDetailCards;

