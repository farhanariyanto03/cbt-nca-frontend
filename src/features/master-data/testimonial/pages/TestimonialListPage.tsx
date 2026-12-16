import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTestimonials, useDeleteTestimonial } from "../hooks/useTestimonials";
import { TestimonialTable } from "../components/table/TestimonialTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Testimonial } from "../types/testimonial.type";
import {
  showConfirmation,
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useDebounce } from "@/hooks/useDebounce";
import NotAuthorized from "@/features/NotAuthorized";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function TestimonialListPage() {
  usePageTitle("Testimoni");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("testimonials.list");

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: apiResponse, isLoading } = useTestimonials({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const deleteMutation = useDeleteTestimonial();

  const testimonialsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/testimonials/create");
  };

  const handleOpenEdit = (testimonial: Testimonial) => {
    navigate(`/master-data/testimonials/update/${testimonial.id}`);
  };

  const handleOpenDelete = async (testimonial: Testimonial) => {
    const result = await showConfirmation(
      "Hapus Testimoni",
      `Apakah Anda yakin ingin menghapus testimoni dari "${testimonial.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(testimonial.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Testimoni dari "${testimonial.name}" berhasil dihapus.`);
          showSuccessToast("Testimoni berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus testimoni.");
          showErrorToast(apiMessage || "Gagal menghapus testimoni");
        },
      });
    }
  };

  if (!canList) {
    return <NotAuthorized />;
  }

  return (
    <div className="space-y-6">
      {isLoading ? (
        <TableSkeleton />
      ) : (
        <TestimonialTable
          data={testimonialsData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onCreate={handleOpenCreate}
          pageIndex={pageIndex}
          onPageChange={setPageIndex}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPageIndex(0);
          }}
          meta={apiResponse?.meta}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPageIndex(0);
          }}
        />
      )}
    </div>
  );
}
