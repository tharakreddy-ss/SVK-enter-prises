export type Role = "ADMIN" | "STAFF";

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}

export function canManageMaterials(role: Role) {
  return role === "ADMIN" || role === "STAFF";
}

export function canViewReports(role: Role) {
  return role === "ADMIN" || role === "STAFF";
}
