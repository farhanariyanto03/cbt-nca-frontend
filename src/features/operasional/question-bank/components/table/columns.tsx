"use client";

import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Edit2,
  Trash2,
  ArrowUpDown,
  BookOpen,
  Layers,
  Eye,
  Plus,
  FileSpreadsheet,
  Globe,
  Lock,
  FileQuestion,
} from "lucide-react";
import type { QuestionBank } from "../../types/question-bank.types";
import { checkHasPermission } from "@/hooks/useHasPermission";

const renderSortableHeader = (label: string, onClick: () => void) => (
  <Button
    variant="ghost"
    size="sm"
    className="-ml-2 h-8 gap-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 hover:bg-transparent hover:text-slate-700 cursor-pointer"
    onClick={onClick}
  >
    {label}
    <ArrowUpDown className="h-3 w-3 opacity-60" />
  </Button>
);

export const getQuestionBankColumns = (
  onEdit: (qb: QuestionBank) => void,
  onDelete: (qb: QuestionBank) => void,
  onPreview?: (qb: QuestionBank) => void,
  onImport?: (qb: QuestionBank) => void,
  onToggleStatus?: (qb: QuestionBank) => void,
  onTogglePractice?: (qb: QuestionBank) => void
): ColumnDef<QuestionBank>[] => [
    {
      accessorKey: "name",
      header: ({ column }) =>
        renderSortableHeader("Nama Bank Soal", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ row }) => {
        const qb = row.original;
        const questionsCount = qb.questions_count ?? 0;
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm shrink-0">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate max-w-[280px]">
                  {qb.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>{questionsCount} butir soal</span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "modul",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Modul
        </span>
      ),
      cell: ({ row }) => {
        const modul = row.original.modul;
        if (!modul?.name) {
          return <span className="text-xs text-slate-400 italic">-</span>;
        }
        return (
          <div className="flex flex-col gap-0.5 max-w-[260px]">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
              <Layers className="h-3 w-3 text-slate-400 shrink-0" />
              {modul.name}
            </span>
            {modul.description && (
              <span className="text-[11px] text-slate-400 truncate">
                {modul.description}
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Status
        </span>
      ),
      cell: ({ row }) => {
        const qb = row.original;
        const status = (qb.status || "draft").toLowerCase();
        const isPublic = status === "public";
        const canUpdate = checkHasPermission("question-banks.update");

        if (onToggleStatus && canUpdate) {
          return (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus(qb);
              }}
              title={`Klik untuk mengubah status menjadi ${isPublic ? "draft" : "public"}`}
              className={cn(
                "h-6 px-2.5 rounded-md text-[11px] font-semibold capitalize border transition-all cursor-pointer",
                isPublic
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-900/80"
                  : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 hover:text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800 dark:hover:bg-amber-900/80"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full mr-1",
                  isPublic ? "bg-emerald-500" : "bg-amber-500"
                )}
              />
              {status}
            </Button>
          );
        }

        const badgeClass = isPublic
          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800";

        return (
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "practice",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Latihan Soal
        </span>
      ),
      cell: ({ row }) => {
        const qb = row.original;
        const isPractice = Boolean(qb.practice === true || qb.practice === 1);
        const canUpdate = checkHasPermission("question-banks.update");

        if (onTogglePractice && canUpdate) {
          return (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePractice(qb);
              }}
              title={`Klik untuk ${isPractice ? "menonaktifkan" : "mengaktifkan"} latihan soal`}
              className={cn(
                "h-6 px-2.5 rounded-md text-[11px] font-semibold capitalize border transition-all cursor-pointer gap-1.5",
                isPractice
                  ? "bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700"
                  : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:bg-slate-800"
              )}
            >
              <FileQuestion
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  isPractice ? "text-slate-700 dark:text-slate-300" : "text-slate-400 opacity-60"
                )}
              />
              <span>{isPractice ? "Aktif" : "Nonaktif"}</span>
            </Button>
          );
        }

        if (isPractice) {
          return (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <FileQuestion className="h-3.5 w-3.5 text-slate-700 dark:text-slate-300" />
              Aktif
            </span>
          );
        }

        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">
            -
          </span>
        );
      },
    },
    {
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const qb = row.original;
        const canEdit = checkHasPermission("question-banks.update");
        const canDelete = checkHasPermission("question-banks.delete");
        const canView =
          checkHasPermission("questions.show") ||
          checkHasPermission("questions.list") ||
          checkHasPermission("question-banks.list");
        const canCreateQuestion = checkHasPermission("questions.create");

        if (!canEdit && !canDelete && !canView && !canCreateQuestion) return null;

        const isPublic = (qb.status || "draft").toLowerCase() === "public";
        const isPractice = Boolean(qb.practice === true || qb.practice === 1);

        return (
          <div className="flex justify-end items-center gap-1">
            {onToggleStatus && canEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStatus(qb);
                }}
                title={isPublic ? "Ubah ke Draft" : "Publikasikan Bank Soal"}
                className={cn(
                  "rounded-lg p-1.5 transition cursor-pointer",
                  isPublic
                    ? "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/60"
                    : "text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/60"
                )}
              >
                {isPublic ? <Lock className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
              </Button>
            )}
            {onTogglePractice && canEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePractice(qb);
                }}
                title={isPractice ? "Nonaktifkan untuk Latihan Soal" : "Aktifkan untuk Latihan Soal"}
                className={cn(
                  "rounded-lg p-1.5 transition cursor-pointer",
                  isPractice
                    ? "text-slate-400 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                )}
              >
                <FileQuestion className="h-4 w-4" />
              </Button>
            )}
            {canCreateQuestion && (
              <>
                {onImport && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onImport(qb);
                    }}
                    title="Import Soal Excel"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-400 transition cursor-pointer bg-transparent"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                  </Button>
                )}
                <Link
                  to={`/operasional/question-bank/${qb.id}/question/create`}
                  onClick={(e) => e.stopPropagation()}
                  title="Tambah Soal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition inline-flex items-center justify-center cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </Link>
              </>
            )}
            {canView && (
              <Link
                to={`/operasional/question-bank/${qb.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onPreview?.(qb);
                }}
                title="Preview Soal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition inline-flex items-center justify-center cursor-pointer"
              >
                <Eye className="h-4 w-4" />
              </Link>
            )}
            {canEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => onEdit(qb)}
                title="Edit"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer bg-transparent"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(qb)}
                title="Hapus"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 transition cursor-pointer bg-transparent"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
      enableSorting: false,
    },
  ];


