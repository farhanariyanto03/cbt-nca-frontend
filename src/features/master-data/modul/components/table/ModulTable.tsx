import { useMemo } from "react";
import { Plus, BookOpen } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Modul } from "../../types/modul.type";
import { getModulColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";

type ProgramFilterOption = {
  value: string;
  label: string;
};

type ModulTableProps = {
  data: Modul[];
  onEdit: (modul: Modul) => void;
  onDelete: (modul: Modul) => void;
  onCreate?: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
  programId?: string;
  onProgramIdChange?: (programId: string) => void;
};

export function ModulTable({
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
  programId = "",
  onProgramIdChange,
}: ModulTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("moduls.create");

  const { data: programsResponse, isLoading: isLoadingPrograms } = usePrograms({ all: true });
  const programOptions: ProgramFilterOption[] = useMemo(() => {
    const list = Array.isArray(programsResponse?.data) ? programsResponse.data : [];
    return [
      { value: "", label: "Semua Program" },
      ...list.map((prog) => ({
        value: prog.id,
        label: formatProgramLabel(prog),
      })),
    ];
  }, [programsResponse]);

  const selectedProgramOption = useMemo(() => {
    return programOptions.find((opt) => opt.value === programId) ?? programOptions[0];
  }, [programOptions, programId]);

  const columns = useMemo(
    () => getModulColumns(onEdit, onDelete),
    [onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      {/*  Table Card  */}
      <Card
        id="modul-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Modul
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola data modul pembelajaran dan hubungkan dengan program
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
                  Modul
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <SearchInput
                  autoFocus
                  value={search}
                  onChange={onSearchChange}
                  placeholder="Cari berdasarkan nama modul..."
                />
              </div>
              {onProgramIdChange && (
                <div className="w-full sm:w-60 shrink-0">
                  <Combobox<ProgramFilterOption>
                    items={programOptions}
                    value={selectedProgramOption}
                    onValueChange={(item) => onProgramIdChange(item?.value ?? "")}
                    itemToStringLabel={(item) => item?.label ?? ""}
                    itemToStringValue={(item) => String(item?.value ?? "")}
                    filter={(item, query) => {
                      const q = query.toLowerCase().trim();
                      if (!q) return true;
                      return item.label.toLowerCase().includes(q);
                    }}
                  >
                    <ComboboxInput
                      placeholder={isLoadingPrograms ? "Memuat program..." : "Filter program..."}
                      showClear={Boolean(programId)}
                      className="h-11"
                    />
                    <ComboboxContent>
                      <ComboboxList>
                        <ComboboxEmpty>Program tidak ditemukan</ComboboxEmpty>
                        <ComboboxCollection>
                          {(item: ProgramFilterOption) => (
                            <ComboboxItem key={item.value || "all"} value={item} className="text-xs">
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxCollection>
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </div>
              )}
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
    </div>
  );
}
