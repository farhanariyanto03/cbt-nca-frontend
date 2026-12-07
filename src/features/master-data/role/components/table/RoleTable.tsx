import { useMemo, useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Role } from "../../types/role.types";
import { getRoleColumns } from "./columns";
import { RolePermissionsModal } from "../RolePermissionsModal";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";

type RoleTableProps = {
  data: Role[];
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
  onCreate?: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
};

export function RoleTable({
  data,
  onEdit,
  onDelete,
  onCreate,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
}: RoleTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("roles.create");

  const [selectedRoleForPermissions, setSelectedRoleForPermissions] = useState<Role | null>(null);

  const columns = useMemo(
    () =>
      getRoleColumns(onEdit, onDelete, (role) => {
        setSelectedRoleForPermissions(role);
      }),
    [onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      {/*  Table Card  */}
      <Card
        id="role-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Daftar Role
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola data hak akses role (Admin, Tentor, Student) pada sistem
                  </CardDescription>
                </div>
              </div>
              {canCreate && onCreate && (
                <button
                  type="button"
                  onClick={onCreate}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-[13px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer w-full sm:w-auto shrink-0 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Role
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={onSearchChange}
                placeholder="Cari berdasarkan nama role..."
              />
            </div>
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

      {/* Permissions Detail Modal */}
      <RolePermissionsModal
        role={selectedRoleForPermissions}
        isOpen={Boolean(selectedRoleForPermissions)}
        onClose={() => setSelectedRoleForPermissions(null)}
      />
    </div>
  );
}
