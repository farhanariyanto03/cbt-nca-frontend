interface EssayAnswerSectionProps {
  essayAnswer: string | null;
}

export function EssayAnswerSection({ essayAnswer }: EssayAnswerSectionProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-4">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 block mb-1.5">
        Jawaban Siswa (Essay)
      </span>
      {essayAnswer ? (
        <div
          className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed prose prose-xs dark:prose-invert max-w-none [&_p]:mb-2 [&_p:last-child]:mb-0"
          dangerouslySetInnerHTML={{ __html: essayAnswer }}
        />
      ) : (
        <p className="text-xs text-slate-400 italic">
          (Tidak ada jawaban yang diisi oleh siswa)
        </p>
      )}
    </div>
  );
}
