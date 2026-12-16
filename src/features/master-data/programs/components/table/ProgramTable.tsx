import { useMemo } from "react";
import { Plus, FolderKanban } from "lucide-react";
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
import type { Program } from "../../types/program.type";
import { getProgramColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useLearningCategories } from "@/features/master-data/learning-categorie/hooks/useLearningCategories";

type CategoryFilterOption = {
  value: string;
  label: string;
};

type ProgramTableProps = {
  data: Program[];
  onEdit: (program: Program) => void;
  onDelete: (program: Program) => void;
  onCreate?: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
  learningCategoryId?: string;
  onLearningCategoryIdChange?: (categoryId: string) => void;
};

export function ProgramTable({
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
  learningCategoryId = "",
  onLearningCategoryIdChange,
}: ProgramTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("programs.create");

  const { data: categoriesResponse, isLoading: isLoadingCategories } = useLearningCategories({
    all: true,
  });
  const categoryOptions: CategoryFilterOption[] = useMemo(() => {
    const list = Array.isArray(categoriesResponse?.data) ? categoriesResponse.data : [];
    return [
      { value: "", label: "Semua Kategori Program" },
      ...list.map((cat) => ({
        value: cat.id,
        label: cat.name,
      })),
    ];
  }, [categoriesResponse]);

  const selectedCategoryOption = useMemo(() => {
    return categoryOptions.find((opt) => opt.value === learningCategoryId) ?? categoryOptions[0];
  }, [categoryOptions, learningCategoryId]);

  const columns = useMemo(
    () => getProgramColumns(onEdit, onDelete),
    [onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      {/*  Table Card  */}
      <Card
        id="program-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Program
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola data program pembelajaran, harga, kategori, dan modul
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
                  Program
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <SearchInput
                  autoFocus
                  value={search}
                  onChange={onSearchChange}
                  placeholder="Cari berdasarkan nama program..."
                  className="h-11"
                />
              </div>
              {onLearningCategoryIdChange && (
                <div className="w-full sm:w-72 shrink-0">
                  <Combobox<CategoryFilterOption>
                    items={categoryOptions}
                    value={selectedCategoryOption}
                    onValueChange={(item) => onLearningCategoryIdChange(item?.value ?? "")}
                    itemToStringLabel={(item) => item?.label ?? ""}
                    itemToStringValue={(item) => String(item?.value ?? "")}
                    filter={(item, query) => {
                      const q = query.toLowerCase().trim();
                      if (!q) return true;
                      return item.label.toLowerCase().includes(q);
                    }}
                  >
                    <ComboboxInput
                      placeholder={
                        isLoadingCategories ? "Memuat kategori..." : "Filter kategori program..."
                      }
                      showClear={Boolean(learningCategoryId)}
                      className="h-11"
                    />
                    <ComboboxContent>
                      <ComboboxList>
                        <ComboboxEmpty>Kategori tidak ditemukan</ComboboxEmpty>
                        <ComboboxCollection>
                          {(item: CategoryFilterOption) => (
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
