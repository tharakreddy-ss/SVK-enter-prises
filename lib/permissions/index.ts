export type Role = "SUPER_ADMIN" | "ADMIN" | "STAFF" | "CUSTOMER";

export function isSuperAdmin(role: Role) {
  return role === "SUPER_ADMIN";
}

export function isAdminOrAbove(role: Role) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function isCustomer(role: Role) {
  return role === "CUSTOMER";
}

export function canManageUsers(role: Role) {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

/** Only super admin can create/edit/deactivate ADMIN accounts */
export function canManageAdmins(role: Role) {
  return role === "SUPER_ADMIN";
}

export function canManageMaterials(role: Role) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "STAFF";
}

export function canViewReports(role: Role) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "STAFF";
}

export function canAccessSuperAdminPortal(role: Role) {
  return role === "SUPER_ADMIN";
}

export function homePathForRole(role: Role) {
  if (role === "SUPER_ADMIN") return "/super-admin/dashboard";
  if (role === "CUSTOMER") return "/store";
  return "/dashboard";
}
