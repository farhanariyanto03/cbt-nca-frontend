import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Building2,
  Users,
  GraduationCap,
  FolderKanban,
  ClipboardCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  User,
} from "lucide-react";
import type { Bimbel } from "../../types/bimbel.types";

interface BimbelDetailModalProps {
  bimbel: Bimbel | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BimbelDetailModal({ bimbel, isOpen, onClose }: BimbelDetailModalProps) {
  if (!bimbel) return null;

  const isExpired = bimbel.subscription_expires_at
    ? new Date(bimbel.subscription_expires_at) < new Date()
    : false;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Aktif
          </span>
        );
      case "suspended":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Ditangguhkan (Suspended)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Nonaktif
          </span>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl rounded-2xl p-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
        {/* Header with gradient banner */}
        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-white border border-white/30 shrink-0 font-bold text-xl shadow-inner">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <DialogTitle className="text-xl font-bold text-white tracking-tight">
                  {bimbel.name}
                </DialogTitle>
                {getStatusBadge(bimbel.status)}
              </div>
              <DialogDescription className="text-xs text-blue-100 mt-1 font-mono">
                Slug: /{bimbel.slug}
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex flex-col gap-6 p-6 max-h-[75vh] overflow-y-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 flex flex-col">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-blue-500" />
                Siswa
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
                {bimbel.students_count ?? 0}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  / {bimbel.max_students}
                </span>
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 flex flex-col">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
                Tentor
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
                {bimbel.tentors_count ?? bimbel.teachers_count ?? 0}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  / {bimbel.max_tentors ?? bimbel.max_teachers}
                </span>
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 flex flex-col">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <FolderKanban className="h-3.5 w-3.5 text-emerald-500" />
                Program
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
                {bimbel.programs_count ?? 0}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 flex flex-col">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <ClipboardCheck className="h-3.5 w-3.5 text-purple-500" />
                Ujian CBT
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
                {bimbel.exams_count ?? 0}
              </span>
            </div>
          </div>

          {/* Contact & Subscription Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-blue-500" />
                Informasi Kontak
              </h4>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{bimbel.email || "Tidak ada email"}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{bimbel.phone || "Tidak ada telepon"}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{bimbel.address || "Tidak ada alamat tercatat"}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-500" />
                Langganan Tenant
              </h4>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Biaya Berlangganan:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(bimbel.subscription_price ?? 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Masa Berlaku:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                    {bimbel.subscription_expires_at || "Selamanya (Unlimited)"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Status Langganan:</span>
                  {bimbel.subscription_expires_at ? (
                    isExpired ? (
                      <span className="text-rose-600 font-semibold text-[11px] bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-md">
                        Kedaluwarsa
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-semibold text-[11px] bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                        Aktif Berlangganan
                      </span>
                    )
                  ) : (
                    <span className="text-blue-600 font-semibold text-[11px] bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md">
                      Permanen
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Owners List */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-amber-500" />
              Daftar Akun Owner ({bimbel.owners?.length ?? 0})
            </h4>

            {bimbel.owners && bimbel.owners.length > 0 ? (
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {bimbel.owners.map((owner) => (
                  <div key={owner.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {owner.name}
                        </span>
                        {owner.user?.email && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                            <Mail className="h-3 w-3 text-slate-400" />
                            {owner.user.email}
                          </span>
                        )}
                      </div>
                    </div>
                    {owner.phone && (
                      <span className="text-[11.5px] text-slate-600 dark:text-slate-300 font-mono flex items-center gap-1 shrink-0">
                        <Phone className="h-3 w-3 text-slate-400" />
                        {owner.phone}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-2">
                Belum ada akun Owner yang ditautkan ke bimbel ini.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
