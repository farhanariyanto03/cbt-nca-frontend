import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import type { Bimbel } from "@/features/master-data/bimbel/types/bimbel.types";

export function useAdminBimbelFilter() {
  const role = useAuthStore((s) => s.role);
  const isAdmin =
    role?.toLowerCase() === "admin" || role?.toLowerCase() === "superadmin";

  const [selectedBimbel, setSelectedBimbel] = useState<Bimbel | null>(null);

  const shouldShowBimbelSelector = isAdmin && selectedBimbel === null;
  const bimbelId = selectedBimbel?.id;

  const selectBimbel = (bimbel: Bimbel) => {
    setSelectedBimbel(bimbel);
  };

  const resetBimbel = () => {
    setSelectedBimbel(null);
  };

  return {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  };
}
