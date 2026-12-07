interface UnderConstructionProps {
  title: string;
}

export default function UnderConstruction({ title }: UnderConstructionProps) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
          />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900 font-sans dark:text-slate-100">
        Halaman {title} sedang dalam pengembangan
      </h3>
      <p className="mt-2 text-sm text-slate-500 font-sans dark:text-slate-400">
        Halaman ini berada di dalam folder super-admin dan siap untuk diimplementasikan lebih lanjut.
      </p>
    </div>
  );
}
