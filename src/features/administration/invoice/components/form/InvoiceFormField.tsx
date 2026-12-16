// Komponen wrapper field form tagihan untuk menampilkan label, indikator wajib (*), dan pesan error validasi.
import { X } from "lucide-react";
import { Label } from "@/components/ui/label";

interface InvoiceFormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

export function InvoiceFormField({
  label,
  required,
  error,
  children,
}: InvoiceFormFieldProps) {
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
