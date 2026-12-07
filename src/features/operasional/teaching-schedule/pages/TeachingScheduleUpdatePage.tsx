import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  useTeachingScheduleById,
  useUpdateTeachingSchedule,
} from "../hooks/useTeachingSchedules";
import { TeachingScheduleForm } from "../components/form/TeachingScheduleForm";
import type { UpdateTeachingSchedulePayload } from "../types/teaching-schedule.types";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function TeachingScheduleUpdatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("teaching-schedules.update");

  const { data: response, isLoading } = useTeachingScheduleById(id);
  const schedule = response?.data;

  usePageTitle(
    schedule ? `Ubah Jadwal ${schedule.title}` : "Ubah Jadwal Mengajar"
  );

  const { mutate: updateScheduleMutate, isPending } = useUpdateTeachingSchedule();
  const backUrl = "/operasional/schedule";

  const onSubmit = (formData: UpdateTeachingSchedulePayload) => {
    if (!id) return;

    updateScheduleMutate(
      { id, payload: formData },
      {
        onSuccess: (res) => {
          const msg = res?.message || "Jadwal mengajar berhasil diperbarui";
          showSuccessToast(msg);
          navigate(backUrl);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui jadwal mengajar.");
          showErrorToast(apiMessage || "Gagal memperbarui jadwal");
        },
      }
    );
  };

  if (!canUpdate) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk mengubah jadwal mengajar ini." />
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

  if (schedule.status === "completed") {
    return (
      <NoPermission description="Jadwal mengajar ini telah selesai (completed) dan tidak dapat diubah lagi." />
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Ubah Jadwal Mengajar
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui waktu kelas, tentor, program belajar, atau status pertemuan
          </p>
        </div>
      </div>

      {/* Form Component */}
      <TeachingScheduleForm
        initialData={schedule}
        onSubmit={onSubmit}
        isPending={isPending}
        isEditMode={true}
        backUrl={backUrl}
      />
    </div>
  );
}
