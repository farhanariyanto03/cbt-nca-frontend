import { useMemo } from "react";
import { DataTable } from "@/components/ui/data-table";
import type { TeachingSchedule } from "../../types/teaching-schedule.types";
import { getTeachingScheduleColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";

interface TeachingScheduleTableProps {
  data: TeachingSchedule[];
  onView: (schedule: TeachingSchedule) => void;
  onEdit?: (schedule: TeachingSchedule) => void;
  onDelete?: (schedule: TeachingSchedule) => void;
  onJournal?: (schedule: TeachingSchedule) => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
}

export function TeachingScheduleTable({
  data,
  onView,
  onEdit,
  onDelete,
  onJournal,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
}: TeachingScheduleTableProps) {
  const columns = useMemo(
    () => getTeachingScheduleColumns(onView, onEdit, onDelete, onJournal),
    [onView, onEdit, onDelete, onJournal]
  );

  return (
    <div className="overflow-hidden">
      <DataTable
        columns={columns}
        data={data}
        pageIndex={pageIndex}
        onPageChange={onPageChange}
        pageSize={pageSize}
        onPageSizeChange={onPageSizeChange}
        meta={meta}
        onRowClick={onView}
      />
    </div>
  );
}

export default TeachingScheduleTable;
