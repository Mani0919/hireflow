import type { AuthUser, UserRole } from "@/server/auth/auth.types";
import { ApiError } from "@/server/errors/api-error";

export function authorize(user: AuthUser, ...allowedRoles: UserRole[]) {
  if (!allowedRoles.includes(user.role)) {
    throw new ApiError(403, "You are not authorized to access this resource");
  }
}
