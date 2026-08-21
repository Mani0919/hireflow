import { ApiError } from "@/server/errors/api-error";
import type { CreateCompanyInput, UpdateCompanyInput } from "./company.types";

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

export function parseCreateCompany(
  value: unknown,
  createdById: number,
): CreateCompanyInput {
  const body = asObject(value);
  return {
    name: requiredString(body, "name"),
    description: requiredString(body, "description"),
    sector: requiredString(body, "sector"),
    location: requiredString(body, "location"),
    createdById,
  };
}

export function parseUpdateCompany(value: unknown): UpdateCompanyInput {
  const body = asObject(value);
  const fields = ["name", "description", "sector", "location"] as const;
  const result: UpdateCompanyInput = {};

  for (const field of fields) {
    if (body[field] !== undefined) result[field] = requiredString(body, field);
  }
  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one company field is required");
  }
  return result;
}

export function parseCompanyId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new ApiError(400, "Invalid company id");
  return id;
}
