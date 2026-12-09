import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateTeachingSchedule } from "../hooks/useTeachingSchedules";
import { TeachingScheduleForm } from "../components/form/TeachingScheduleForm";
import type { CreateTeachingSchedulePayload } from "../types/teaching-schedule.types";
import {
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function TeachingScheduleCreatePage() {
  usePageTitle("Tambah Jadwal Mengajar");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("teaching-schedules.create");

  const { mutate: createScheduleMutate, isPending } = useCreateTeachingSchedule();
  const backUrl = "/operasional/schedule";

  const onSubmit = (formData: CreateTeachingSchedulePayload) => {
    createScheduleMutate(formData, {
      onSuccess: (response) => {
        const msg = response?.message || "Jadwal mengajar berhasil ditambahkan";
        showSuccessToast(msg);
        navigate(backUrl);
      },
      onError: (error: unknown) => {
        const apiMessage =
          error && typeof error === "object" && "response" in error
            ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan jadwal mengajar.");
        showErrorToast(apiMessage || "Gagal menambahkan jadwal");
      },
    });
  };

  if (!canCreate) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk membuat jadwal mengajar baru." />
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
            Tambah Jadwal Mengajar
          </h1>
          <p className="text-[13px] text-slate-400">
            Atur agenda kelas tatap muka atau daring dengan jadwal berulang maupun beberapa tanggal sekaligus
          </p>
        </div>
      </div>

      {/* Form Component */}
      <TeachingScheduleForm
        onSubmit={onSubmit}
        isPending={isPending}
        isEditMode={false}
        backUrl={backUrl}
      />
    </div>
  );
}
