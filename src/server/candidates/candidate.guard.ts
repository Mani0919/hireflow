import type { AuthUser } from "@/server/auth/auth.types";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

export function requireCandidate(req: Request): AuthUser {
  const user = authenticate(req);
  authorize(user, "CANDIDATE");
  return user;
}
