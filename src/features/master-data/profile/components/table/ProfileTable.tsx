import { useMemo } from "react";
import { Plus, Users, FileSpreadsheet, Download, Loader2 } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Profile } from "../../types/profile.types";
import { getProfileColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";

type ProfileTableProps = {
  data: Profile[];
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
  onCreate?: () => void;
  onImport?: () => void;
  onDownloadTemplate?: () => void;
  isDownloadingTemplate?: boolean;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
  userTypeFilter: string;
  onUserTypeFilterChange: (userType: string) => void;
};

export function ProfileTable({
  data,
  onEdit,
  onDelete,
  onCreate,
  onImport,
  onDownloadTemplate,
  isDownloadingTemplate,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
  userTypeFilter,
  onUserTypeFilterChange,
}: ProfileTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("profiles.create");

  const columns = useMemo(
    () => getProfileColumns(onEdit, onDelete),
    [onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      {/*  Table Card  */}
      <Card
        id="profile-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Daftar Profile
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola data profile pengguna (Student, Tentor, Admin) pada sistem ERP
                  </CardDescription>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {onDownloadTemplate && (
                  <button
                    type="button"
                    onClick={onDownloadTemplate}
                    disabled={isDownloadingTemplate}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200 shadow-xs transition-all hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    title="Unduh template Excel profil"
                  >
                    {isDownloadingTemplate ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span>Template</span>
                  </button>
                )}

                {canCreate && onImport && (
                  <button
                    type="button"
                    onClick={onImport}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400 shadow-xs transition-all hover:bg-emerald-100 dark:hover:bg-emerald-900/50 active:scale-[0.98] cursor-pointer"
                    title="Import data profil dari file Excel/CSV"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Import</span>
                  </button>
                )}

                {canCreate && onCreate && (
                  <button
                    type="button"
                    onClick={onCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Profile</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={onSearchChange}
                placeholder="Cari berdasarkan nama, email, telepon, alamat..."
              />
            </div>

            <Tabs
              defaultValue="all"
              value={userTypeFilter}
              onValueChange={onUserTypeFilterChange}
              className="space-y-0"
            >
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="all" className="flex-1">Semua</TabsTrigger>
                <TabsTrigger value="student" className="flex-1">Siswa</TabsTrigger>
                <TabsTrigger value="tentor" className="flex-1">Tentor</TabsTrigger>
                <TabsTrigger value="parent" className="flex-1">Orang Tua</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>

        {/*  CardContent: DataTable  */}
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={data}
            serverSide={true}
            pageIndex={pageIndex}
            pageSize={pageSize}
            meta={meta}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </CardContent>
      </Card>
    </div>
  );
}
