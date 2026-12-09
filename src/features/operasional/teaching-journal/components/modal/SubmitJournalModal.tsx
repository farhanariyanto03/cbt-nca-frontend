import { useState, useEffect, useRef, useMemo } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
} from "@/components/ui/combobox";
import {
  BookOpen,
  Upload,
  X,
  Loader2,
  Calendar,
  Clock,
  User,
  AlertCircle,
  FileCheck2,
} from "lucide-react";
import type { TeachingSchedule } from "@/features/operasional/teaching-schedule/types/teaching-schedule.types";
import type { TeachingJournal } from "../../types/teaching-journal.types";
import { useSubmitTeachingJournal } from "../../hooks/useTeachingJournals";
import { useTeachingSchedules } from "@/features/operasional/teaching-schedule/hooks/useTeachingSchedules";
import { showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";

export interface SubmitJournalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule?: TeachingSchedule | null;
  journal?: TeachingJournal | null;
  onSuccess?: () => void;
}

export function SubmitJournalModal({
  open,
  onOpenChange,
  schedule,
  journal,
  onSuccess,
}: SubmitJournalModalProps) {
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialDescription, setMaterialDescription] = useState("");
  const [studentNotes, setStudentNotes] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const submitMutation = useSubmitTeachingJournal();

  // Load schedules if schedule prop is not provided (e.g. from general journal page)
  const { data: schedulesResponse, isLoading: isLoadingSchedules } = useTeachingSchedules(
    open && !schedule ? { all: true } : undefined
  );

  const availableSchedules = useMemo(() => {
    if (schedulesResponse?.data && Array.isArray(schedulesResponse.data)) {
      return schedulesResponse.data;
    }
    return [];
  }, [schedulesResponse]);

  const effectiveSchedule = useMemo(() => {
    if (schedule) return schedule;
    return availableSchedules.find((s) => s.id === selectedScheduleId) || null;
  }, [schedule, availableSchedules, selectedScheduleId]);

  const isEditing = Boolean(journal);

  // Initialize or reset form when modal opens
  useEffect(() => {
    if (open) {
      if (journal) {
        setMaterialTitle(journal.material_title || "");
        setMaterialDescription(journal.material_description || "");
        setStudentNotes(journal.student_notes || "");
        setProofPreview(journal.proof_image_url || null);
        setSelectedScheduleId(journal.teaching_schedule_id || "");
      } else {
        setMaterialTitle(schedule?.title || "");
        setMaterialDescription("");
        setStudentNotes("");
        setProofPreview(null);
        setSelectedScheduleId(schedule?.id || "");
      }
      setProofFile(null);
      setFileError(null);
    }
  }, [open, journal, schedule]);

  const handleSelectSchedule = (id: string) => {
    setSelectedScheduleId(id);
    const target = availableSchedules.find((s) => s.id === id);
    if (target && !materialTitle) {
      setMaterialTitle(target.title);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB = 5 * 1024 * 1024 bytes)
    if (file.size > 5 * 1024 * 1024) {
      setFileError("Ukuran file foto bukti maksimal 5MB.");
      return;
    }

    // Validate type
    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFileError("Format file harus berupa JPG, PNG, atau WEBP.");
      return;
    }

    setFileError(null);
    setProofFile(file);
    const objectUrl = URL.createObjectURL(file);
    setProofPreview(objectUrl);
  };

  const handleRemoveProof = () => {
    setProofFile(null);
    setProofPreview(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!effectiveSchedule) {
      showErrorAlert("Perhatian", "Silakan pilih sesi jadwal mengajar terlebih dahulu.");
      return;
    }

    if (!materialTitle.trim()) {
      showErrorAlert("Perhatian", "Judul materi yang diajarkan wajib diisi.");
      return;
    }

    if (!materialDescription.trim()) {
      showErrorAlert("Perhatian", "Rincian materi yang diajarkan wajib diisi.");
      return;
    }

    if (!isEditing && !proofFile) {
      showErrorAlert("Perhatian", "Foto bukti mengajar wajib diunggah.");
      return;
    }

    submitMutation.mutate(
      {
        scheduleId: effectiveSchedule.id,
        payload: {
          material_title: materialTitle.trim(),
          material_description: materialDescription.trim(),
          student_notes: studentNotes.trim() || null,
          proof_image: proofFile,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast(
            isEditing
              ? "Jurnal mengajar berhasil diperbarui."
              : "Jurnal mengajar berhasil dikirim untuk verifikasi."
          );
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMessage =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal Menyimpan Jurnal", apiMessage || "Terjadi kesalahan saat menyimpan jurnal mengajar.");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Header */}
          <DialogHeader className="pr-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isEditing ? "Edit / Revisi Jurnal Mengajar" : "Isi Jurnal Mengajar"}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Unggah bukti foto dan dokumentasikan materi yang telah diajarkan pada sesi ini
                </DialogDescription>
              </div>
            </div>

            {/* Schedule Context Card */}
            {effectiveSchedule && (
              <div className="mt-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-1.5 text-left">
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  {effectiveSchedule.title}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
                  {effectiveSchedule.program?.name && (
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      {effectiveSchedule.program.name}
                    </span>
                  )}
                  {effectiveSchedule.tentor?.name && (
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-blue-500" />
                      {effectiveSchedule.tentor.name}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-amber-500" />
                    {effectiveSchedule.teaching_date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-500" />
                    {effectiveSchedule.start_time} - {effectiveSchedule.end_time}
                  </span>
                </div>
              </div>
            )}
          </DialogHeader>

          {/* Sticky Scrollable Body */}
          <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4 space-y-4 text-xs">
            {/* Schedule Selector if not passed as prop */}
            {!schedule && (
              <div className="space-y-1.5">
                <Label htmlFor="schedule_select" className="text-xs font-semibold">
                  Pilih Sesi Jadwal Mengajar <span className="text-rose-500">*</span>
                </Label>
                {isLoadingSchedules ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                    <span>Memuat daftar sesi jadwal mengajar Anda...</span>
                  </div>
                ) : availableSchedules.length === 0 ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
                    Tidak ditemukan sesi jadwal mengajar aktif yang dapat diisi jurnalnya.
                  </p>
                ) : (
                  <Combobox<{ value: string; label: string }>
                    items={availableSchedules.map((s) => ({
                      value: s.id,
                      label: `${s.teaching_date} (${s.start_time} - ${s.end_time}) - ${s.title}${s.has_journal || s.journal ? " [Sudah ada jurnal]" : ""}`,
                    }))}
                    value={
                      availableSchedules
                        .map((s) => ({
                          value: s.id,
                          label: `${s.teaching_date} (${s.start_time} - ${s.end_time}) - ${s.title}${s.has_journal || s.journal ? " [Sudah ada jurnal]" : ""}`,
                        }))
                        .find((o) => o.value === selectedScheduleId) ?? null
                    }
                    onValueChange={(item) => handleSelectSchedule(item?.value ?? "")}
                    itemToStringLabel={(item) => item?.label ?? ""}
                    itemToStringValue={(item) => item?.value ?? ""}
                  >
                    <ComboboxInput
                      placeholder="Cari dan pilih sesi jadwal mengajar..."
                      showClear={Boolean(selectedScheduleId)}
                    />
                    <ComboboxContent>
                      <ComboboxList>
                        <ComboboxEmpty>Sesi jadwal tidak ditemukan.</ComboboxEmpty>
                        {availableSchedules.map((s) => {
                          const opt = {
                            value: s.id,
                            label: `${s.teaching_date} (${s.start_time} - ${s.end_time}) - ${s.title}${s.has_journal || s.journal ? " [Sudah ada jurnal]" : ""}`,
                          };
                          return (
                            <ComboboxItem key={opt.value} value={opt}>
                              {opt.label}
                            </ComboboxItem>
                          );
                        })}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                )}
              </div>
            )}

            {/* Material Title */}
            <div className="space-y-1.5">
              <Label htmlFor="material_title" className="text-xs font-semibold">
                Judul Materi Pelajaran <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="material_title"
                value={materialTitle}
                onChange={(e) => setMaterialTitle(e.target.value)}
                placeholder="Contoh: Pembahasan Soal Silogisme & Logika Analitis Modul TIU"
                className="h-10 text-xs rounded-xl"
                required
              />
            </div>

            {/* Material Description */}
            <div className="space-y-1.5">
              <Label htmlFor="material_description" className="text-xs font-semibold">
                Rincian Pembahasan & Evaluasi <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="material_description"
                rows={4}
                value={materialDescription}
                onChange={(e) => setMaterialDescription(e.target.value)}
                placeholder="Tuliskan subtopik yang telah diajarkan, nomor soal yang dibahas, kendala belajar siswa, dan ringkasan sesi..."
                className="text-xs rounded-xl resize-none"
                required
              />
            </div>

            {/* Student Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="student_notes" className="text-xs font-semibold">
                Catatan Khusus untuk Siswa / Orang Tua (Opsional)
              </Label>
              <Textarea
                id="student_notes"
                rows={2}
                value={studentNotes}
                onChange={(e) => setStudentNotes(e.target.value)}
                placeholder="Catatan kemajuan siswa, PR/tugas mandiri berikutnya, atau saran pengulangan materi..."
                className="text-xs rounded-xl resize-none"
              />
            </div>

            {/* Proof Image Upload */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold flex items-center justify-between">
                <span>
                  Foto Bukti Mengajar {!isEditing && <span className="text-rose-500">*</span>}
                </span>
                <span className="text-[11px] font-normal text-slate-400">
                  Maks. 5MB (JPG, PNG, WEBP)
                </span>
              </Label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={handleFileChange}
                className="hidden"
                id="journal-proof-input"
              />

              {proofPreview ? (
                <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2">
                  <div className="relative aspect-video max-h-52 w-full overflow-hidden rounded-lg bg-black/5 dark:bg-black/40 flex items-center justify-center">
                    <img
                      src={proofPreview}
                      alt="Bukti Mengajar"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="text-[11px] text-slate-500 truncate max-w-[280px]">
                      {proofFile ? proofFile.name : "Foto bukti tersimpan"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-7 text-[11px] rounded-lg"
                      >
                        Ganti Foto
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveProof}
                        className="h-7 w-7 p-0 text-rose-500 hover:text-rose-600 rounded-lg"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-6 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 transition-all cursor-pointer group"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors mb-2">
                    <Upload className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Klik untuk memilih foto dokumentasi kelas
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tangkapan layar zoom/meet atau foto papan tulis & kehadiran tatap muka
                  </p>
                </div>
              )}

              {fileError && (
                <p className="text-[11px] text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {fileError}
                </p>
              )}
            </div>
          </div>

          {/* Sticky Footer */}
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitMutation.isPending}
                  className="rounded-xl text-xs"
                >
                  Batal
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={submitMutation.isPending}
              className="rounded-xl text-xs bg-blue-600 hover:bg-blue-500 text-white shadow-xs"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Menyimpan...
                </>
              ) : isEditing ? (
                "Simpan Perubahan"
              ) : (
                "Kirim Jurnal Mengajar"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default SubmitJournalModal;
