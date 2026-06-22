export const PermissionKeys = [
  "club:read",
  "club:manage",
  "court:manage",
  "class:manage",
  "reservation:manage",
  "tournament:read",
  "tournament:manage",
  "registration:manage",
  "match:manage",
  "match:score",
  "payments:manage",
  "users:manage",
  "audit:read",
] as const;

export type PermissionKey = (typeof PermissionKeys)[number];
