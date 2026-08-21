import { ApiError } from "@/server/errors/api-error";

export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP";

export type JobStatus = "DRAFT" | "OPEN" | "CLOSED";

export type CreateJobInput = {
  title: string;
  description: string;
  location: string;
  employmentType: EmploymentType;
  status: JobStatus;
  companyId: number;
  createdById: number;
};

export type UpdateJobInput = Partial<
  Omit<CreateJobInput, "createdById">
>;

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError(400, "Payload is required");
  }

  return value as Record<string, unknown>;
}

function requiredString(
  body: Record<string, unknown>,
  field: string,
): string {
  const value = body[field];

  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${field} is required`);
  }

  return value.trim();
}

function positiveInteger(value: unknown, field: string): number {
  const parsedValue = typeof value === "number" ? value : Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new ApiError(400, `${field} must be a positive integer`);
  }

  return parsedValue;
}

function employmentType(value: unknown): EmploymentType {
  if (
    value === "FULL_TIME" ||
    value === "PART_TIME" ||
    value === "CONTRACT" ||
    value === "INTERNSHIP"
  ) {
    return value;
  }

  throw new ApiError(400, "employmentType is invalid");
}

type jobStatus = "DRAFT" | "OPEN" | "CLOSED"

function jobstatuses(value: unknown): jobStatus {
  if (
    value === "DRAFT" ||
    value === "OPEN" ||
    value === "CLOSED"
  ) {
    return value;
  }

  throw new ApiError(400, "status is invalid");
}

function jobStatus(value: unknown): JobStatus {
  if (value === "DRAFT" || value === "OPEN" || value === "CLOSED") {
    return value;
  }

  throw new ApiError(400, "status is invalid");
}

export function parseCreateJob(
  value: unknown,
  createdById: number,
): CreateJobInput {
  const body = asObject(value);

  return {
    title: requiredString(body, "title"),
    description: requiredString(body, "description"),
    location: requiredString(body, "location"),
    employmentType: employmentType(body.employmentType),
    status: body.status === undefined ? "DRAFT" : jobStatus(body.status),
    companyId: positiveInteger(body.companyId, "companyId"),
    createdById,
  };
}

export function parseUpdateJob(value: unknown): UpdateJobInput {
  const body = asObject(value);
  const result: UpdateJobInput = {};

  if (body.title !== undefined) result.title = requiredString(body, "title");
  if (body.description !== undefined) {
    result.description = requiredString(body, "description");
  }
  if (body.location !== undefined) {
    result.location = requiredString(body, "location");
  }
  if (body.employmentType !== undefined) {
    result.employmentType = employmentType(body.employmentType);
  }
  if (body.status !== undefined) result.status = jobStatus(body.status);
  if (body.companyId !== undefined) {
    throw new ApiError(400, "You can't the company")
  }

  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one job field is required");
  }

  return result;
}

export function parseJobId(value: string): number {
  return positiveInteger(value, "job id");
}

export function parseUpdateJobStatus(value: unknown) {
  const body = asObject(value)

  console.log("body",body)

  if(!body.status)
  {
    throw new ApiError(400,"Status is required")
  }

  if (body.status !== undefined) {
    return jobstatuses(body.status)
  }
}
