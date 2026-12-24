import type { UserRole } from "@/features/authentication/types";

/**
 * Generic role comparison only. The role source and action matrix remain
 * intentionally undefined until the approved authorization decisions exist.
 */
export function hasRequiredRole(
  userRole: UserRole | null,
  allowedRoles: readonly UserRole[],
): boolean {
  return userRole !== null && allowedRoles.includes(userRole);
}
