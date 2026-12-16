// Komponen field khusus role Tentor: tarif dasar per sesi dan data rekening bank untuk penggajian.
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import { ProfileFormField } from "./ProfileFormField";

interface ProfileTentorFieldsProps {
  register: UseFormRegister<ProfileFormValues>;
  errors: FieldErrors<ProfileFormValues>;
}

export function ProfileTentorFields({ register, errors }: ProfileTentorFieldsProps) {
  return (
    <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 space-y-4">
      <div>
        <h4 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
          Pengaturan Honor & Rekening Bank Tentor
        </h4>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          Tarif dasar per sesi untuk kalkulasi slip gaji otomatis dan info rekening tujuan transfer.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ProfileFormField label="Tarif Dasar per Sesi (Rp)" error={errors.session_rate?.message}>
          <Input
            type="number"
            min="0"
            step="1000"
            {...register("session_rate", { valueAsNumber: true })}
            placeholder="Contoh: 50000"
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
          />
        </ProfileFormField>

        <ProfileFormField label="Nama Bank Tentor" error={errors.bank_name?.message}>
          <Input
            type="text"
            {...register("bank_name")}
            placeholder="Contoh: BCA / Mandiri / BRI"
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
          />
        </ProfileFormField>

        <ProfileFormField label="Nomor Rekening" error={errors.bank_account_number?.message}>
          <Input
            type="text"
            {...register("bank_account_number")}
            placeholder="Nomor rekening bank..."
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
          />
        </ProfileFormField>

        <ProfileFormField label="Nama Pemilik Rekening" error={errors.bank_account_holder?.message}>
          <Input
            type="text"
            {...register("bank_account_holder")}
            placeholder="Nama sesuai buku tabungan..."
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
          />
        </ProfileFormField>
      </div>
    </div>
  );
}
