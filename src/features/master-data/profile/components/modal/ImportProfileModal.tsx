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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useImportProfiles } from "../../hooks/useProfiles";
import { downloadProfileTemplate } from "../../services/profile.service";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";

interface ImportProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-excel", // .xls
  "text/csv", // .csv
];
const ACCEPTED_EXTENSIONS = [".xlsx", ".xls", ".csv"];

export function ImportProfileModal({
  isOpen,
  onClose,
  onSuccess,
}: ImportProfileModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [userType, setUserType] = useState<string>("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const importMutation = useImportProfiles();

  const resetState = useCallback(() => {
    setSelectedFile(null);
    setUserType("");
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

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloading(true);
      await downloadProfileTemplate();
      showSuccessToast("Template Excel berhasil diunduh");
    } catch (err: unknown) {
      const apiMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      showErrorAlert("Gagal Mengunduh!", apiMessage || "Gagal mengunduh template Excel profil.");
      showErrorToast("Gagal mengunduh template");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setFileError("Silakan pilih atau unggah file Excel/CSV terlebih dahulu.");
      return;
    }

    importMutation.mutate(
      {
        file: selectedFile,
        user_type: userType || undefined,
      },
      {
        onSuccess: (res) => {
          showSuccessAlert(
            "Berhasil!",
            res.message || "Data profil pengguna berhasil diimpor ke sistem."
          );
          showSuccessToast("Profil berhasil diimpor");
          handleClose();
          onSuccess?.();
        },
        onError: (error: unknown) => {
          let errorMessage = "Terjadi kesalahan saat mengimpor profile.";
          if (error && typeof error === "object" && "response" in error) {
            const errResponse = (
              error as {
                response?: {
                  data?: {
                    message?: string;
                    errors?: Record<string, string[] | string>;
                  };
                };
              }
            ).response?.data;

            if (errResponse?.errors) {
              const firstKey = Object.keys(errResponse.errors)[0];
              const val = errResponse.errors[firstKey];
              if (Array.isArray(val) && val.length > 0) {
                errorMessage = val[0];
              } else if (typeof val === "string") {
                errorMessage = val;
              }
            } else if (errResponse?.message) {
              errorMessage = errResponse.message;
            }
          }

          showErrorAlert("Gagal Mengimpor!", errorMessage);
          showErrorToast(errorMessage);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-3xl md:max-w-4xl p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  Import Profil Pengguna (Excel)
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Unggah berkas Excel (.xlsx, .xls) atau CSV untuk memasukkan data akun & profil pengguna secara massal.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="-mx-4 no-scrollbar max-h-[55vh] overflow-y-auto px-4 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
              {/* Left Column: File Dropzone & Default User Type (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    1. Unggah File Data
                  </span>

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-2 flex flex-col items-center justify-center min-h-[200px] p-5 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center ${isDragOver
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
                      <div className="flex flex-col items-center gap-2.5">
                        <div className="h-12 w-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                          <FileCheck className="h-6 w-6" />
                        </div>
                        <div className="flex flex-col text-center">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-[220px]">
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
                          className="mt-1 inline-flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 font-semibold px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Ganti Berkas
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2.5">
                        <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                          <Upload className="h-6 w-6" />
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
                          Format .xlsx, .xls, .csv (Maks. 10 MB)
                        </p>
                      </div>
                    )}
                  </div>

                  {fileError && (
                    <div className="mt-2.5 flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{fileError}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Template & Structure Guidelines (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  2. Format & Template Kolom
                </span>

                {/* Download Template Banner */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="h-4.5 w-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        File Template Profil Excel
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Unduh template acuan untuk pengisian data
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    disabled={isDownloading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition cursor-pointer shadow-xs shrink-0 disabled:opacity-50"
                  >
                    {isDownloading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {isDownloading ? "Mengunduh..." : "Unduh Template"}
                  </button>
                </div>

                {/* Column Structure Reference Table */}
                <div className="p-3.5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                      Susunan Kolom Excel (Mulai Baris ke-2):
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] pt-1">
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom A</span>
                      <span className="text-slate-700 dark:text-slate-300">Nama Lengkap <span className="text-rose-500">*</span></span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom B</span>
                      <span className="text-slate-700 dark:text-slate-300">Email (Unik) <span className="text-rose-500">*</span></span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom C</span>
                      <span className="text-slate-700 dark:text-slate-300">Password (default: password)</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom D</span>
                      <span className="text-slate-700 dark:text-slate-300">No Telepon</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom E</span>
                      <span className="text-slate-700 dark:text-slate-300">Jenis Kelamin (Laki-laki/Perempuan)</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom F</span>
                      <span className="text-slate-700 dark:text-slate-300">Tanggal Lahir (YYYY-MM-DD)</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom G</span>
                      <span className="text-slate-700 dark:text-slate-300">Alamat</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom H</span>
                      <span className="text-slate-700 dark:text-slate-300">Pendidikan Terakhir</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom I</span>
                      <span className="text-slate-700 dark:text-slate-300">Tipe (student/tentor/owner/admin)</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom J</span>
                      <span className="text-slate-700 dark:text-slate-300">Status (active/inactive)</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom K</span>
                      <span className="text-slate-700 dark:text-slate-300">Nama Bimbel</span>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 px-2 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 w-14 shrink-0">Kolom L</span>
                      <span className="text-slate-700 dark:text-slate-300">Program (pisahkan koma)</span>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 italic">
                    * Baris ke-1 adalah Header kolom dan otomatis dilewati. Data dimulai dari baris ke-2.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={importMutation.isPending}
                  className="rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={!selectedFile || importMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-[0.98] disabled:opacity-50"
            >
              {importMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengimpor Data...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Proses Import
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
