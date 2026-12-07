import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Loader2, Save, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  useCreateQuestionBank,
  useUpdateQuestionBank,
} from "../../hooks/useQuestionBanks";
import { useModuls } from "@/features/master-data/modul/hooks/useModuls";
import {
  createQuestionBankSchema,
  type QuestionBankFormValues,
} from "../../schemas/question-bank.schema";
import type { QuestionBank } from "../../types/question-bank.types";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";

type ComboboxOption = {
  value: string;
  label: string;
};

interface QuestionBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionBankToEdit?: QuestionBank | null;
  bimbelId?: string;
}

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </Label>
      {children}
      {error && (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
          <X className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function QuestionBankModal({
  isOpen,
  onClose,
  questionBankToEdit,
  bimbelId,
}: QuestionBankModalProps) {
  const isEditMode = Boolean(questionBankToEdit);

  // Fetch modul options filtered by bimbel if applicable
  const { data: modulsResponse, isLoading: isLoadingModuls } = useModuls({
    all: true,
    bimbel_id: bimbelId,
  });
  const modulsList = modulsResponse?.data || [];

  const { mutate: createMutate, isPending: isCreating } = useCreateQuestionBank();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdateQuestionBank();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QuestionBankFormValues>({
    resolver: zodResolver(createQuestionBankSchema),
    defaultValues: {
      modul_id: "",
      name: "",
      status: "draft",
    },
  });

  const modulItems: ComboboxOption[] = useMemo(() => {
    return (modulsList || []).map((m) => ({
      value: m.id,
      label: m.name,
    }));
  }, [modulsList]);

  const selectedModulId = watch("modul_id");
  const selectedStatus = watch("status");

  const selectedModulItem = useMemo(() => {
    if (!selectedModulId) return null;
    return modulItems.find((i) => String(i.value) === String(selectedModulId)) || null;
  }, [selectedModulId, modulItems]);

  useEffect(() => {
    if (isOpen) {
      if (questionBankToEdit) {
        reset({
          modul_id: questionBankToEdit.modul_id || "",
          name: questionBankToEdit.name || "",
          status: (questionBankToEdit.status as "draft" | "public") || "draft",
        });
      } else {
        reset({
          modul_id: "",
          name: "",
          status: "draft",
        });
      }
    }
  }, [isOpen, questionBankToEdit, reset]);

  const onSubmit = (formData: QuestionBankFormValues) => {
    if (isEditMode && questionBankToEdit) {
      updateMutate(
        { id: questionBankToEdit.id, payload: formData },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Bank Soal berhasil diperbarui.");
            showSuccessToast("Bank Soal berhasil diperbarui");
            onClose();
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui Bank Soal.");
            showErrorToast(apiMessage || "Gagal memperbarui Bank Soal");
          },
        }
      );
    } else {
      createMutate(
        {
          ...formData,
          ...(bimbelId ? { bimbel_id: bimbelId } : {}),
        },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Bank Soal berhasil ditambahkan.");
            showSuccessToast("Bank Soal berhasil ditambahkan");
            onClose();
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan Bank Soal.");
            showErrorToast(apiMessage || "Gagal menambahkan Bank Soal");
          },
        }
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isEditMode ? "Ubah Bank Soal" : "Tambah Bank Soal"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400">
                {isEditMode
                  ? "Perbarui informasi bank soal dan modul terkait"
                  : "Buat bank soal baru untuk menampung butir-butir pertanyaan"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="p-6 flex flex-col gap-4">
          {/* Nama Bank Soal */}
          <FormField label="Nama Bank Soal" required error={errors.name?.message}>
            <Input
              id="name"
              {...register("name")}
              placeholder="Contoh: Bank Soal Kalkulus & Limit..."
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.name ? "border-red-500 focus-visible:border-red-500" : ""
              }`}
            />
          </FormField>

          {/* Modul */}
          <FormField label="Modul Pembelajaran" required error={errors.modul_id?.message}>
            <Combobox<ComboboxOption>
              items={modulItems}
              value={selectedModulItem}
              onValueChange={(item) => {
                setValue("modul_id", item ? String(item.value) : "", {
                  shouldValidate: true,
                });
              }}
              itemToStringLabel={(item) => item?.label ?? ""}
              itemToStringValue={(item) => String(item?.value ?? "")}
              disabled={isLoadingModuls}
            >
              <ComboboxInput
                placeholder={isLoadingModuls ? "Memuat data modul..." : "Cari & pilih modul..."}
                showClear
              />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxEmpty>Modul tidak ditemukan</ComboboxEmpty>
                  {modulItems.map((item) => (
                    <ComboboxItem key={item.value} value={item}>
                      <div className="flex items-center gap-2">
                        <span>{item.label}</span>
                      </div>
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </FormField>

          {/* Status */}
          <FormField label="Status" error={errors.status?.message}>
            <Select
              value={selectedStatus || "draft"}
              onValueChange={(val) => setValue("status", val as "draft" | "public", { shouldValidate: true })}
            >
              <SelectTrigger className="w-full h-10 px-3.5 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100">
                <SelectValue placeholder="Pilih status..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span>Draft</span>
                  </div>
                </SelectItem>
                <SelectItem value="public">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Public</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          {/* Dialog Action Buttons */}
          <div className="flex justify-end items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={onClose}
              className="h-9 px-4 text-xs font-medium rounded-xl border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="h-9 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-4 text-xs font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Simpan
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
