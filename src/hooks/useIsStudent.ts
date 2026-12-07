import { useAuthStore } from "@/store/auth.store";

/**
 * Nama-nama role yang dianggap sebagai "student".
 * Sesuaikan dengan nama role di database kamu.
 */
const STUDENT_ROLES = ["student", "siswa", "peserta"];

export function useIsStudent(): boolean {
  const role = useAuthStore((s) => s.role);
  if (!role) return false;
  return STUDENT_ROLES.includes(role.toLowerCase());
}
