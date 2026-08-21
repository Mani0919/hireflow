import { ApiError } from "@/server/errors/api-error";
import type { ApplicationStatusValue } from "./application.types";

export function parseApplicationId(value: string): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw new ApiError(400, "Invalid application id");
  }

  return id;
}

export function parseApplicationStatus(value: unknown): ApplicationStatusValue {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError(400, "Payload is required");
  }

  const status = (value as Record<string, unknown>).status;

  if (
    status === "APPLIED" ||
    status === "SHORTLISTED" ||
    status === "REJECTED" ||
    status === "INTERVIEW" ||
    status === "SELECTED"
  ) {
    return status;
  }

  throw new ApiError(400, "Application status is invalid");
}
