import { ApiError } from "@/server/errors/api-error";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  UserRole,
  VerifyOtpInput,
} from "./auth.types";

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError(400, "Payload is required");
  }
  return value as Record<string, unknown>;
}

function requiredString(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${field} is required`);
  }
  return value.trim();
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${field} is invalid`);
  }
  return value.trim();
}

function parseRole(value: unknown): UserRole {
  if (value === undefined) return "CANDIDATE";
  if (value === "ADMIN" || value === "RECRUITER" || value === "CANDIDATE") {
    return value;
  }
  throw new ApiError(400, "role is invalid");
}

export function parseRegisterInput(value: unknown): RegisterInput {
  const body = asObject(value);
  return {
    name: requiredString(body, "name"),
    email: requiredString(body, "email").toLowerCase(),
    password: requiredString(body, "password"),
    role: parseRole(body.role),
  };
}

export function parseLoginInput(value: unknown): LoginInput {
  const body = asObject(value);
  return {
    email: requiredString(body, "email").toLowerCase(),
    password: requiredString(body, "password"),
    fcm_token: optionalString(body.fcm_token, "fcm_token"),
  };
}

export function parseforgotpasswordInput(value: unknown): ForgotPasswordInput {
  const body = asObject(value);
  return {
    email: requiredString(body, "email").toLowerCase()
  };
}

export function parsechangepassword(value: unknown): ChangePasswordInput {
  const body = asObject(value);
  return {
    password: requiredString(body, "password")
  };
}

export function parseVerifyOtpInput(value: unknown): VerifyOtpInput {
  const body = asObject(value);
  return {
    email: requiredString(body, "email").toLowerCase(),
    otp: requiredString(body, "otp"),
  };
}

export function parseResendOtpInput(value: unknown): ResendOtpInput {
  const body = asObject(value);
  return {
    email: requiredString(body, "email").toLowerCase(),
  };
}
