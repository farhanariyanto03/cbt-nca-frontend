import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Globe, FileText, Loader2, Save, X } from "lucide-react";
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
  useCreateQuestionBank,
  useUpdateQuestionBank,
} from "../../hooks/useQuestionBanks";
import { useInfiniteModuls } from "@/features/master-data/modul/hooks/useModuls";
import { useDebounce } from "@/hooks/useDebounce";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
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
  programName?: string;
};

const toModulOption = (m: Modul): ComboboxOption => ({
  value: m.id,
  label: m.program?.name ? `${m.name} — ${m.program.name}` : m.name,
  programName: m.program?.name || undefined,
});

interface QuestionBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionBankToEdit?: QuestionBank | null;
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
}: QuestionBankModalProps) {
  const isEditMode = Boolean(questionBankToEdit);

  const [modulSearch, setModulSearch] = useState("");
  const debouncedModulSearch = useDebounce(modulSearch, 400);
  const [selectedCache, setSelectedCache] = useState<ComboboxOption | null>(null);

  // Fetch modul options with infinite scroll (per_page: 10)
  const {
    data: modulsPages,
    isLoading: isLoadingModuls,
    isFetching: isFetchingModuls,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteModuls({
    per_page: 10,
    search: debouncedModulSearch.trim() || undefined,
  });

  const { sentinelRef } = useInfiniteScroll({
    hasMore: Boolean(hasNextPage),
    isLoading: isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  const modulsList = useMemo(() => {
    const list = modulsPages?.pages.flatMap((page) => page.data ?? []) ?? [];
    const seen = new Set<string>();
    return list.filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  }, [modulsPages]);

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
    const options = modulsList.map(toModulOption);
    if (
      !debouncedModulSearch.trim() &&
      selectedCache &&
      !options.some((o) => String(o.value) === String(selectedCache.value))
    ) {
      options.unshift(selectedCache);
    }
    return options;
  }, [modulsList, debouncedModulSearch, selectedCache]);

  const selectedModulId = watch("modul_id");
  const selectedStatus = watch("status");

  const selectedModulItem = useMemo(() => {
    if (!selectedModulId) return null;
    return (
      modulItems.find((i) => String(i.value) === String(selectedModulId)) ||
      (selectedCache && String(selectedCache.value) === String(selectedModulId)
        ? selectedCache
        : null)
    );
  }, [selectedModulId, modulItems, selectedCache]);

  useEffect(() => {
    if (isOpen) {
      setModulSearch("");
      if (questionBankToEdit) {
        if (questionBankToEdit.modul) {
          setSelectedCache(toModulOption(questionBankToEdit.modul as Modul));
        } else {
          setSelectedCache(null);
        }
        reset({
          modul_id: questionBankToEdit.modul_id || "",
          name: questionBankToEdit.name || "",
          status: (questionBankToEdit.status as "draft" | "public") || "draft",
        });
      } else {
        setSelectedCache(null);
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
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.name ? "border-red-500 focus-visible:border-red-500" : ""
                }`}
            />
          </FormField>

          {/* Modul */}
          <FormField label="Modul Pembelajaran" required error={errors.modul_id?.message}>
            <Combobox<ComboboxOption>
              items={modulItems}
              value={selectedModulItem}
              filter={null}
              onValueChange={(item) => {
                setSelectedCache(item || null);
                setValue("modul_id", item ? String(item.value) : "", {
                  shouldValidate: true,
                });
              }}
              onInputValueChange={(val, details) => {
                if (details.reason === "input-change" || details.reason === "input-clear") {
                  setModulSearch(val);
                }
              }}
              itemToStringLabel={(item) => item?.label ?? ""}
              itemToStringValue={(item) => String(item?.value ?? "")}
            >
              <ComboboxInput
                placeholder={isLoadingModuls ? "Memuat data modul..." : "Cari & pilih modul..."}
                showClear
              />
              <ComboboxContent side="bottom" align="start" className="z-[60]">
                <ComboboxList className="max-h-60 overflow-y-auto">
                  {isLoadingModuls || (isFetchingModuls && !isFetchingNextPage && modulItems.length === 0) ? (
                    <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Memuat modul...</span>
                    </div>
                  ) : (
                    <>
                      <ComboboxEmpty>Modul tidak ditemukan</ComboboxEmpty>
                      {modulItems.map((item) => (
                        <ComboboxItem key={item.value} value={item}>
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {item.label}
                            </span>
                          </div>
                        </ComboboxItem>
                      ))}
                      {hasNextPage && (
                        <div
                          ref={sentinelRef}
                          className="flex items-center justify-center gap-2 py-2.5 text-xs text-slate-400"
                        >
                          {isFetchingNextPage && (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Memuat modul lainnya...</span>
                            </>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </FormField>

          {/* Status */}
          <FormField label="Status" error={errors.status?.message}>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  {
                    value: "draft",
                    label: "Draft",
                    desc: "Belum dipublikasikan",
                    icon: FileText,
                    activeClass:
                      "border-amber-400 bg-amber-50/80 text-amber-800 dark:border-amber-500/70 dark:bg-amber-950/40 dark:text-amber-300",
                    dotClass: "bg-amber-400",
                  },
                  {
                    value: "public",
                    label: "Public",
                    desc: "Dapat digunakan ujian",
                    icon: Globe,
                    activeClass:
                      "border-emerald-500 bg-emerald-50/80 text-emerald-800 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-300",
                    dotClass: "bg-emerald-500",
                  },
                ] as const
              ).map((opt) => {
                const isActive = (selectedStatus || "draft") === opt.value;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setValue("status", opt.value, { shouldValidate: true })
                    }
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      isActive
                        ? opt.activeClass
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isActive
                          ? "bg-white/80 dark:bg-slate-900/60"
                          : "bg-slate-100 dark:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${opt.dotClass}`} />
                        <span className="text-xs font-semibold">{opt.label}</span>
                      </div>
                      <p className="text-[11px] opacity-75 truncate">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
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
              className="h-9 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-blue-600 px-4 text-xs font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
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
