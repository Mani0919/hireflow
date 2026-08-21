import jwt from "jsonwebtoken";
import { ApiError } from "@/server/errors/api-error";
import type { AuthUser, UserRole } from "@/server/auth/auth.types";

export function authenticate(req: Request): AuthUser {
  const authHeader = req.headers.get("authorization");

  if (!authHeader) {
    throw new ApiError(401, "Authorization header is missing");
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Invalid authorization format");
  }

  const secret = process.env.JWT_SECRET ?? process.env.Secret_key;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.email !== "string" ||
      !isUserRole(decoded.role)
    ) {
      throw new Error("Invalid token payload");
    }

    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId)) throw new Error("Invalid user id");

    return { userId, email: decoded.email, role: decoded.role };
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
}

function isUserRole(role: unknown): role is UserRole {
  return role === "ADMIN" || role === "RECRUITER" || role === "CANDIDATE";
}
