import { roles } from "@/lib/dummy/roleData";
import type { Role } from "@/types/role";

export async function getRoles(): Promise<Role[]> {
  return roles;
}
