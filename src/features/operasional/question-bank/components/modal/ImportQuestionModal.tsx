import { useState, useRef, useCallback } from "react";
import {
  FileSpreadsheet,
  Upload,
  FileCheck,
  X,
  Loader2,
  Download,
  Info,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useImportQuestions } from "../../hooks/useQuestions";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";

interface ImportQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionBankId: string;
  questionBankName?: string;
  onSuccess?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-excel", // .xls
  "text/csv", // .csv
];
const ACCEPTED_EXTENSIONS = [".xlsx", ".xls", ".csv"];

export function ImportQuestionModal({
  isOpen,
  onClose,
  questionBankId,
  questionBankName,
  onSuccess,
}: ImportQuestionModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const importMutation = useImportQuestions();

  const resetState = useCallback(() => {
    setSelectedFile(null);
    setFileError(null);
    setIsDragOver(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleClose = () => {
    if (importMutation.isPending) return;
    resetState();
    onClose();
  };

  const validateAndSetFile = (file: File) => {
    setFileError(null);

    const fileExt = `.${file.name.split(".").pop()?.toLowerCase()}`;
    const isValidExt = ACCEPTED_EXTENSIONS.includes(fileExt);
    const isValidMime = ACCEPTED_FILE_TYPES.includes(file.type);

    if (!isValidExt && !isValidMime) {
      setFileError("Format file tidak didukung. Harap unggah file .xlsx, .xls, atau .csv.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError("Ukuran file melebihi batas maksimum 10 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleDownloadTemplate = () => {
    const csvContent =
      "Soal Ujian,Pilihan Ganda 1,Pilihan Ganda 2,Pilihan Ganda 3,Pilihan Ganda 4,Pilihan Ganda 5,Jawaban Benar,Jawaban Essay,Pembahasan,Tingkat Kesulitan\n" +
      '"Berapakah 5 + 7?","10","11","12","13","14","C","","5 + 7 = 12","mudah"\n' +
      '"Jelaskan apa yang dimaksud dengan fotosintesis!","","","","","","","Fotosintesis adalah proses tumbuhan mengubah energi cahaya menjadi energi kimia.","Proses terjadi di kloroplas","sedang"';

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "template_import_soal.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setFileError("Silakan pilih atau unggah file Excel/CSV terlebih dahulu.");
      return;
    }

    if (!questionBankId) {
      showErrorAlert("Error", "ID Bank Soal tidak valid.");
      return;
    }

    importMutation.mutate(
      {
        question_bank_id: questionBankId,
        file: selectedFile,
      },
      {
        onSuccess: (res) => {
          showSuccessAlert(
            "Berhasil!",
            res.message || "Butir soal berhasil diimpor ke dalam bank soal."
          );
          showSuccessToast("Soal berhasil diimpor");
          handleClose();
          onSuccess?.();
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data
                  ?.message
              : undefined;
          showErrorAlert("Gagal Mengimpor!", apiMessage || "Terjadi kesalahan saat mengimpor soal.");
          showErrorToast(apiMessage || "Gagal mengimpor file");
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-3xl md:max-w-4xl lg:max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 gap-0 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Import Butir Soal Excel
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {questionBankName ? (
                  <>
                    Target Bank Soal:{" "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {questionBankName}
                    </span>
                  </>
                ) : (
                  "Unggah berkas Excel (.xlsx, .xls) atau CSV untuk memasukkan butir soal secara massal"
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: File Dropzone (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Unggah File Soal
              </span>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center min-h-[260px] p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center ${
                  isDragOver
                    ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 ring-2 ring-emerald-400/20"
                    : selectedFile
                    ? "border-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/20"
                    : "border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-emerald-50/20 dark:hover:bg-slate-800/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-14 w-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                      <FileCheck className="h-7 w-7" />
                    </div>
                    <div className="flex flex-col text-center">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
                        {selectedFile.name}
                      </span>
                      <span className="text-xs text-slate-400 mt-0.5 font-medium">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        resetState();
                      }}
                      className="mt-1 inline-flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 font-semibold px-3 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 transition cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Ganti Berkas
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                      <Upload className="h-7 w-7" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Tarik & letakkan file di sini
                      </p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium underline mt-0.5">
                        atau klik untuk memilih file
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-400 font-normal">
                      Mendukung format .xlsx, .xls, .csv (Maks. 10 MB)
                    </p>
                  </div>
                )}
              </div>

              {/* Validation / Error Alert */}
              {fileError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>

            {/* Right Column: Template & Structure Guidelines (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                2. Format & Template Kolom
              </span>

              {/* Download Template Banner */}
              <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      File Template Soal
                    </span>
                    <span className="text-[11.5px] text-slate-400">
                      Unduh berkas contoh untuk acuan pengisian data
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer shadow-xs shrink-0"
                >
                  <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Unduh Template
                </button>
              </div>

              {/* Column Structure Reference Table */}
              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                    Susunan Kolom Excel (Mulai dari Baris 2):
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] pt-1">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom A
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Soal Ujian (HTML / Teks)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom B
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pilihan 1 (Opsi A)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom C
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pilihan 2 (Opsi B)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom D
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pilihan 3 (Opsi C)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom E
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pilihan 4 (Opsi D)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom F
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pilihan 5 (Opsi E)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom G
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Kunci: A / B / C / D / E
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom H
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Jawaban Essay (opsional)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom I
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Pembahasan Soal (opsional)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 w-16 shrink-0">
                      Kolom J
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Kesulitan: mudah / sedang / sulit
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-1">
                  * Catatan: Baris ke-1 otomatis dianggap sebagai Header kolom dan dilewati saat proses import.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={importMutation.isPending}
              className="rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={!selectedFile || importMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-[0.98] disabled:opacity-50"
            >
              {importMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengimpor Soal...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Proses & Import Soal
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

