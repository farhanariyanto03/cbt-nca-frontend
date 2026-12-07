import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

export function NoPermission({
  title = "Akses Ditolak",
  description = "Anda tidak memiliki izin untuk melihat atau mengakses halaman ini.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}

export default NoPermission;
