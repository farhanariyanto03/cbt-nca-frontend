import React from "react";
import { useHasPermission } from "@/hooks/useHasPermission";

export interface CanProps {
  permission?: string;
  permissions?: string[];
  match?: "all" | "any";
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function Can({
  permission,
  permissions,
  match = "any",
  fallback = null,
  children,
}: CanProps) {
  const { hasPermission } = useHasPermission();

  let allowed = true;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (permissions && permissions.length > 0) {
    allowed = hasPermission(permissions, match === "all");
  }

  if (!allowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default Can;
