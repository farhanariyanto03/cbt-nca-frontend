import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  Edit2,
  Trash2,
  Calendar,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PayrollStatusBadge } from "@/components/ui/status-badge";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePayrollById, useDeletePayroll } from "../hooks/usePayrolls";
import { PayPayrollModal } from "../components/modal/PayPayrollModal";
import { openPayrollProof } from "../services/payroll.service";
import { showDeleteConfirmation, showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";

export default function PayrollDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  usePageTitle("Detail Slip Gaji Tentor");

  const { hasPermission } = useHasPermission();
  const canShow = hasPermission("payrolls.show");
  const canUpdate = hasPermission("payrolls.update");
  const canPay = hasPermission("payrolls.pay");
  const canDelete = hasPermission("payrolls.delete");

  const [isPayOpen, setIsPayOpen] = useState(false);
  const [isOpeningProof, setIsOpeningProof] = useState(false);

  const { data: payrollResponse, isLoading, refetch } = usePayrollById(id);
  const payroll = payrollResponse?.data;
  const deleteMutation = useDeletePayroll();

  const isDraft = payroll?.status === "draft";
  const isPaid = payroll?.status === "paid";

  const formatCurrency = (val: number = 0) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr?: string | null) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return (
        new Intl.DateTimeFormat("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(d) + " WIB"
      );
    } catch {
      return dateStr;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleOpenProof = async () => {
    if (!payroll) return;
    try {
      setIsOpeningProof(true);
      if (payroll.payment_proof_url) {
        window.open(payroll.payment_proof_url, "_blank");
      } else {
        await openPayrollProof(payroll.id);
      }
    } catch (e) {
      console.error("Gagal membuka bukti:", e);
    } finally {
      setIsOpeningProof(false);
    }
  };

  const handleDelete = () => {
    if (!payroll) return;
    showDeleteConfirmation(
      "Hapus Slip Gaji?",
      `Apakah Anda yakin ingin menghapus slip gaji ${payroll.payroll_number}? Sesi mengajar yang terkait akan dikembalikan sehingga dapat digaji di payroll berikutnya.`,
      "Ya, Hapus!",
      "Batal"
    ).then((res) => {
      if (res.isConfirmed) {
        deleteMutation.mutate(payroll.id, {
          onSuccess: () => {
            showSuccessToast("Slip gaji berhasil dihapus.");
            navigate("/administrasi/payrolls");
          },
          onError: (err: unknown) => {
            const apiMessage =
              err && typeof err === "object" && "response" in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data
                    ?.message
                : "Gagal menghapus slip gaji.";
            showErrorAlert("Gagal", apiMessage || "Gagal menghapus slip gaji.");
          },
        });
      }
    });
  };

  if (!canShow) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat detail gaji tentor." />;
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!payroll) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Slip gaji tidak ditemukan.
      </div>
    );
  }

  const items = payroll.items || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto print:max-w-none print:m-0 print:p-0">
      {/* Top Bar (Hidden on Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link to="/administrasi/payrolls">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl h-9 w-9 p-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {payroll.payroll_number}
              </h1>
              <PayrollStatusBadge status={payroll.status} size="sm" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dibuat pada: {formatDateTime(payroll.created_at)}
            </p>
          </div>
        </div>

        {/* Action Buttons: cukup ada bayar sama ke halaman edit */}
        <div className="flex items-center gap-2.5">
          {isDraft && canUpdate && (
            <Link to={`/administrasi/payrolls/${payroll.id}/edit`}>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl text-xs inline-flex items-center gap-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer px-4 font-semibold shadow-xs transition active:scale-[0.98]"
              >
                <Edit2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Edit Slip Gaji</span>
              </Button>
            </Link>
          )}

          {!isPaid && canPay && (
            <Button
              type="button"
              onClick={() => setIsPayOpen(true)}
              className="h-10 rounded-xl text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer px-5 active:scale-[0.98] transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Bayar Gaji (Lunas)</span>
            </Button>
          )}

          {canDelete && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              className="h-10 rounded-xl text-xs inline-flex items-center gap-2 border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer px-4 font-semibold shadow-xs transition active:scale-[0.98]"
            >
              <Trash2 className="h-4 w-4" />
              <span>Hapus</span>
            </Button>
          )}

          {isPaid && (
            <Button
              type="button"
              variant="outline"
              onClick={handlePrint}
              className="h-10 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer shadow-xs px-4"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / Unduh PDF</span>
            </Button>
          )}
        </div>
      </div>

      {/* Slip Gaji Sheet (Printable Area) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Slip Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Slip Honor Mengajar Tentor
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
              {payroll.payroll_number}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Periode: <strong>{formatDate(payroll.period_start)}</strong> s/d{" "}
                <strong>{formatDate(payroll.period_end)}</strong>
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1 text-xs">
            <span className="text-slate-400 block text-[11px]">Status Pembayaran</span>
            <div>
              <PayrollStatusBadge status={payroll.status} size="md" />
            </div>
            {isPaid && payroll.payment_date && (
              <span className="text-[11px] text-emerald-600 font-semibold block pt-1">
                Dibayar pada: {formatDateTime(payroll.payment_date)}
              </span>
            )}
          </div>
        </div>

        {/* Tentor & Bimbel Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          {/* Data Tentor */}
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Penerima Honor (Tentor)
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">
              {payroll.tentor?.name}
            </p>
            <div className="space-y-1 text-slate-600 dark:text-slate-400">
              {payroll.tentor?.phone && <div>No. Telepon: {payroll.tentor.phone}</div>}
              {payroll.tentor?.education && <div>Pendidikan: {payroll.tentor.education}</div>}
              {payroll.tentor?.bank_account_number && (
                <div className="pt-1 font-semibold text-slate-800 dark:text-slate-200">
                  Rekening: {payroll.tentor.bank_name || "Bank"} {payroll.tentor.bank_account_number}
                  {payroll.tentor.bank_account_holder && ` (a.n ${payroll.tentor.bank_account_holder})`}
                </div>
              )}
            </div>
          </div>

          {/* Ringkasan Beban & Tarif */}
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Ringkasan Jam Mengajar
            </span>
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {payroll.rate_type === "per_session" ? "Tarif per Sesi:" : "Tarif per Jam:"}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {formatCurrency(payroll.hourly_rate)} {payroll.rate_type === "per_session" ? "/ Sesi" : "/ Jam"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Sesi Mengajar:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {payroll.total_sessions} Sesi
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Durasi Jam:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {payroll.total_hours} Jam
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Rincian Sesi Mengajar (Itemized) */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
            Rincian Sesi Mengajar yang Disetujui (Approved)
          </span>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">Tanggal & Waktu</th>
                  <th className="px-4 py-3">Materi / Kelas</th>
                  <th className="px-4 py-3 text-center">Durasi</th>
                  <th className="px-4 py-3 text-right">
                    {payroll.rate_type === "per_session" ? "Tarif/Sesi" : "Tarif/Jam"}
                  </th>
                  <th className="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        {item.teaching_date}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {item.start_time} - {item.end_time}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                        {item.title}
                      </span>
                      {(item.program_name || item.modul_name) && (
                        <span className="text-[11px] text-slate-400 block">
                          {item.program_name} {item.modul_name ? `• ${item.modul_name}` : ""}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className="inline-flex rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                        {item.duration_hours} Jam
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        ({item.duration_minutes} mnt)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {formatCurrency(item.hourly_rate)}
                      <span className="text-[10px] text-slate-400 block">
                        {(item.rate_type || payroll.rate_type) === "per_session" ? "/sesi" : "/jam"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kalkulasi Akhir & Take Home Pay */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-t border-slate-100 dark:border-slate-800 pt-6">
          <div className="space-y-2 max-w-sm text-xs text-slate-500">
            {payroll.notes && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Catatan:
                </span>
                <p className="whitespace-pre-wrap">{payroll.notes}</p>
              </div>
            )}

            {isPaid && payroll.payment_proof && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleOpenProof}
                  disabled={isOpeningProof}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-500 underline cursor-pointer"
                >
                  {isOpeningProof ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" />
                  )}
                  <span>Lihat Bukti Transfer Pembayaran</span>
                </button>
              </div>
            )}
          </div>

          <div className="w-full sm:w-80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Honor Mengajar ({payroll.total_hours} Jam):</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(payroll.teaching_honor)}
              </span>
            </div>

            {payroll.bonus_amount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>+ Bonus {payroll.bonus_notes ? `(${payroll.bonus_notes})` : ""}:</span>
                <span className="font-bold">+{formatCurrency(payroll.bonus_amount)}</span>
              </div>
            )}

            {payroll.deduction_amount > 0 && (
              <div className="flex justify-between text-rose-600 dark:text-rose-400">
                <span>- Potongan {payroll.deduction_notes ? `(${payroll.deduction_notes})` : ""}:</span>
                <span className="font-bold">-{formatCurrency(payroll.deduction_amount)}</span>
              </div>
            )}

            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-slate-100">
              <span className="text-sm">Total Diterima (Take Home Pay):</span>
              <span className="text-xl font-black text-blue-600 dark:text-blue-400">
                {formatCurrency(payroll.net_amount)}
              </span>
            </div>
          </div>
        </div>

        {/* Tanda Tangan (Khusus Cetak) */}
        <div className="hidden print:grid grid-cols-2 pt-16 text-center text-xs">
          <div>
            <p className="font-semibold text-slate-600">Penerima Honor (Tentor)</p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline">{payroll.tentor?.name}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-600">Owner / Finance Bimbel</p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline">
              {payroll.creator?.name || "Bimbel Finance"}
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PayPayrollModal
        open={isPayOpen}
        onOpenChange={setIsPayOpen}
        payroll={payroll}
        onSuccess={() => refetch()}
      />
    </div>
  );
}

