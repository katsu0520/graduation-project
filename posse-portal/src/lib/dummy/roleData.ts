import type { Role, UserRole } from "@/types/role";

export const roles: Role[] = [
  {
    id: 1,
    key: "admin",
    name: "運営",
  },
  {
    id: 2,
    key: "savari",
    name: "サバリ",
  },
  {
    id: 3,
    key: "mentor",
    name: "メンター",
  },
];

export const userRoles: UserRole[] = [
  {
    userId: "u-0001",
    roleId: 1,
  },
  {
    userId: "u-0002",
    roleId: 2,
  },
  {
    userId: "u-0002",
    roleId: 3,
  },
  {
    userId: "u-0003",
    roleId: 2,
  },
  {
    userId: "u-0004",
    roleId: 2,
  },
];
