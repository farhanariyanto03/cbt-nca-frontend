import { useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  useTeachingScheduleById,
  useDeleteTeachingSchedule,
} from "../hooks/useTeachingSchedules";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showConfirmation,
  showSuccessToast,
  showErrorAlert,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

import { TeachingScheduleDetailHeader } from "../components/detail/TeachingScheduleDetailHeader";
import { TeachingScheduleDetailBanner } from "../components/detail/TeachingScheduleDetailBanner";
import { TeachingScheduleDetailCards } from "../components/detail/TeachingScheduleDetailCards";
import { TeachingScheduleJournalCard } from "../components/detail/TeachingScheduleJournalCard";

const DAY_NAME_MAP: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
};

const formatDate = (dateStr?: string | null, dayOfWeek?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const formatted = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(d);

    const dayName = dayOfWeek
      ? DAY_NAME_MAP[dayOfWeek.toLowerCase()] || dayOfWeek
      : new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(d);

    return `${dayName}, ${formatted}`;
  } catch {
    return dateStr;
  }
};

const formatDateTime = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return (
      new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d) + " WIB"
    );
  } catch {
    return dateStr;
  }
};

export default function TeachingScheduleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();

  const canShow =
    hasPermission("teaching-schedules.show") ||
    hasPermission("teaching-schedules.list") ||
    hasPermission("teaching-schedules.menu");
  const canUpdate = hasPermission("teaching-schedules.update");
  const canDelete = hasPermission("teaching-schedules.delete");

  const { data: response, isLoading, refetch } = useTeachingScheduleById(id);
  const schedule = response?.data;

  usePageTitle(
    schedule ? `Detail Jadwal - ${schedule.title}` : "Detail Jadwal Mengajar"
  );

  const deleteMutation = useDeleteTeachingSchedule();
  const backUrl = "/operasional/schedule";

  const isUrl = useMemo(() => {
    if (!schedule?.room_or_link) return false;
    return (
      schedule.room_or_link.startsWith("http://") ||
      schedule.room_or_link.startsWith("https://")
    );
  }, [schedule?.room_or_link]);

  // Duration text
  const durationText = useMemo(() => {
    if (!schedule?.start_time || !schedule?.end_time) return null;
    const [startH, startM] = schedule.start_time.split(":").map(Number);
    const [endH, endM] = schedule.end_time.split(":").map(Number);
    if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return null;
    const diff = endH * 60 + endM - (startH * 60 + startM);
    if (diff <= 0) return null;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    if (hours > 0 && mins > 0) return `${hours} jam ${mins} menit (${diff} menit)`;
    if (hours > 0) return `${hours} jam (${diff} menit)`;
    return `${mins} menit`;
  }, [schedule?.start_time, schedule?.end_time]);

  const handleDelete = async () => {
    if (!schedule) return;

    if (schedule.group_id) {
      const isDark = document.documentElement.classList.contains("dark");
      const result = await Swal.fire({
        icon: "warning",
        title: "Hapus Jadwal Mengajar",
        html: `
          <div class="text-left space-y-2 text-xs">
            <p>Jadwal <strong>"${schedule.title}"</strong> merupakan bagian dari kelompok jadwal berulang.</p>
            <p class="text-slate-400">Pilih opsi penghapusan yang diinginkan:</p>
          </div>
        `,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Hapus Seluruh Kelompok",
        denyButtonText: "Hapus Sesi Ini Saja",
        cancelButtonText: "Batal",
        confirmButtonColor: "#ef4444",
        denyButtonColor: "#f59e0b",
        cancelButtonColor: "#6b7280",
        background: isDark ? "#0f172a" : undefined,
        color: isDark ? "#f8fafc" : undefined,
      });

      if (result.isConfirmed) {
        deleteMutation.mutate(
          { id: schedule.id, deleteGroup: true },
          {
            onSuccess: () => {
              showSuccessToast("Seluruh rangkaian jadwal berhasil dihapus");
              navigate(backUrl);
            },
            onError: (error: unknown) => {
              const apiMessage =
                error && typeof error === "object" && "response" in error
                  ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                  : undefined;
              showErrorAlert("Gagal!", apiMessage || "Gagal menghapus rangkaian jadwal.");
            },
          }
        );
      } else if (result.isDenied) {
        deleteMutation.mutate(
          { id: schedule.id, deleteGroup: false },
          {
            onSuccess: () => {
              showSuccessToast(`Jadwal "${schedule.title}" berhasil dihapus`);
              navigate(backUrl);
            },
            onError: (error: unknown) => {
              const apiMessage =
                error && typeof error === "object" && "response" in error
                  ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                  : undefined;
              showErrorAlert("Gagal!", apiMessage || "Gagal menghapus jadwal.");
            },
          }
        );
      }
      return;
    }

    const result = await showConfirmation(
      "Hapus Jadwal Mengajar",
      `Apakah Anda yakin ingin menghapus jadwal "${schedule.title}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(schedule.id, {
        onSuccess: () => {
          showSuccessToast(`Jadwal "${schedule.title}" berhasil dihapus`);
          navigate(backUrl);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus jadwal mengajar.");
          showErrorToast(apiMessage || "Gagal menghapus jadwal");
        },
      });
    }
  };

  if (!canShow) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk melihat rincian jadwal mengajar ini." />
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-full flex-col gap-6">
        <FormSkeleton />
      </div>
    );
  }

  if (!schedule) {
    return (
      <div className="mx-auto flex max-w-full flex-col items-center justify-center p-12 text-center">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Data jadwal mengajar tidak ditemukan.
        </p>
        <Link
          to={backUrl}
          className="mt-4 text-xs font-bold text-blue-600 hover:underline"
        >
          Kembali ke Daftar Jadwal
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Header Bar */}
      <TeachingScheduleDetailHeader
        schedule={schedule}
        canUpdate={canUpdate}
        canDelete={canDelete}
        backUrl={backUrl}
        onDelete={handleDelete}
      />

      {/* Main Headline Banner */}
      <TeachingScheduleDetailBanner
        schedule={schedule}
        formattedDate={formatDate(schedule.teaching_date, schedule.day_of_week)}
        durationText={durationText}
      />

      {/* Teaching Journal & Documentation Card */}
      <TeachingScheduleJournalCard
        schedule={schedule}
        onRefresh={() => refetch()}
      />

      {/* Detail Cards */}
      <TeachingScheduleDetailCards
        schedule={schedule}
        isUrl={isUrl}
        formattedCreatedAt={formatDateTime(schedule.created_at)}
        formattedUpdatedAt={formatDateTime(schedule.updated_at)}
      />
    </div>
  );
}
