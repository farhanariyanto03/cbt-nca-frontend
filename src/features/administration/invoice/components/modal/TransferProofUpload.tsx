import { useEffect, useRef, useState } from "react";
import { AlertCircle, Eye, FileCheck, Upload, X } from "lucide-react";
import { Label } from "@/components/ui/label";

interface TransferProofUploadProps {
  proofFile: File | null;
  onChangeFile: (file: File | null) => void;
}

const ALLOWED_PROOF_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp",
  "application/pdf",
];
const MAX_PROOF_SIZE_BYTES = 2 * 1024 * 1024;

export function TransferProofUpload({ proofFile, onChangeFile }: TransferProofUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSetFile = (file: File) => {
    setFileError(null);
    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setFileError("Format file harus berupa JPG, PNG, WEBP, atau PDF.");
      onChangeFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > MAX_PROOF_SIZE_BYTES) {
      setFileError("Ukuran foto bukti maksimal 2MB.");
      onChangeFile(null);
      setPreviewUrl(null);
      return;
    }
    onChangeFile(file);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
  };

  return (
    <div className="lg:col-span-6 flex flex-col gap-1.5">
      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        Unggah Bukti Struk / Transfer <span className="text-rose-500">*</span>
      </Label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/jpg,image/webp,application/pdf"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) validateAndSetFile(file);
        }}
        className="hidden"
      />

      {proofFile ? (
        <div className="relative h-[175px] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 flex items-center justify-center group shadow-xs">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover blur-md opacity-35 scale-105 pointer-events-none"
              />
              <img
                src={previewUrl}
                alt="Bukti Transfer"
                className="relative z-10 max-h-[175px] max-w-full object-contain p-2 drop-shadow-md rounded-xl transition duration-200"
              />
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 p-4 text-center z-10">
              <div className="h-12 w-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <FileCheck className="h-6 w-6" />
              </div>
              <span className="text-xs font-bold text-white max-w-[200px] truncate">
                {proofFile.name}
              </span>
              <span className="text-[11px] text-slate-400">
                {(proofFile.size / 1024).toFixed(1)} KB (Dokumen PDF)
              </span>
            </div>
          )}

          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
            {previewUrl && (
              <button
                type="button"
                title="Lihat Foto Penuh"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(previewUrl, "_blank");
                }}
                className="h-7 w-7 rounded-lg bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer border border-white/10 shadow-xs"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              title="Hapus Berkas"
              onClick={(e) => {
                e.stopPropagation();
                onChangeFile(null);
                setPreviewUrl(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="h-7 w-7 rounded-lg bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer border border-white/10 shadow-xs"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black/90 via-black/55 to-transparent p-3 pt-6 flex items-center justify-between text-white rounded-b-2xl">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-xs font-bold truncate text-slate-100 max-w-[170px] sm:max-w-[220px]">
                {proofFile.name}
              </span>
              <span className="text-[10.5px] text-slate-300 font-medium">
                {(proofFile.size / 1024).toFixed(1)} KB
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/35 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 transition cursor-pointer shadow-xs shrink-0 active:scale-95"
            >
              <Upload className="h-3 w-3" />
              <span>Ganti Berkas</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) validateAndSetFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center h-[175px] p-4 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center ${
            isDragOver
              ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 ring-2 ring-blue-400/20"
              : "border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 hover:border-blue-400 hover:bg-blue-50/20 dark:hover:bg-slate-800/60"
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
              <Upload className="h-5 w-5" />
            </div>
            <div className="text-center">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Tarik & letakkan foto di sini
              </p>
              <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium underline mt-0.5">
                atau klik untuk memilih file
              </p>
            </div>
            <p className="text-[10.5px] text-slate-400 font-normal">
              Format JPG, PNG, WEBP, atau PDF (Maks. 2 MB)
            </p>
          </div>
        </div>
      )}

      {fileError && (
        <div className="mt-1 flex items-start gap-1.5 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-[11px]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{fileError}</span>
        </div>
      )}
    </div>
  );
}
