import { ApiError } from "@/server/errors/api-error";
import type {
  CreateCandidateProfileInput,
  CreateEducationInput,
  CreateExperienceInput,
  UpdateCandidateProfileInput,
  UpdateEducationInput,
  UpdateExperienceInput,
} from "./candidate.types";

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError(400, "Payload is required");
  }
  return value as Record<string, unknown>;
}

function requiredString(body: Record<string, unknown>, field: string) {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${field} is required`);
  }
  return value.trim();
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new ApiError(400, `${field} is invalid`);
  return value.trim();
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new ApiError(400, "skills must be an array of strings");
  }
  return [...new Set(value.map((item) => item.trim()).filter(Boolean))];
}

function dateValue(value: unknown, field: string): Date {
  const date = new Date(typeof value === "string" ? value : "");
  if (Number.isNaN(date.getTime())) throw new ApiError(400, `${field} is invalid`);
  return date;
}

function optionalDate(value: unknown, field: string): Date | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return dateValue(value, field);
}

function positiveInteger(value: unknown, field: string): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new ApiError(400, `${field} must be a positive integer`);
  }
  return number;
}

function validateDateRange(startDate: Date, endDate?: Date) {
  if (endDate && endDate < startDate) {
    throw new ApiError(400, "endDate cannot be earlier than startDate");
  }
}

export function parseCreateCandidateProfile(
  value: unknown,
  userId: number,
): CreateCandidateProfileInput {
  const body = asObject(value);
  return {
    userId,
    phone: requiredString(body, "phone"),
    skills: body.skills === undefined ? [] : stringArray(body.skills),
    resume: optionalString(body.resume, "resume"),
    portfolio: optionalString(body.portfolio, "portfolio"),
  };
}

export function parseUpdateCandidateProfile(
  value: unknown,
): UpdateCandidateProfileInput {
  const body = asObject(value);
  const result: UpdateCandidateProfileInput = {};

  if (body.phone !== undefined) result.phone = requiredString(body, "phone");
  if (body.skills !== undefined) result.skills = stringArray(body.skills);
  if (body.resume !== undefined) result.resume = optionalString(body.resume, "resume");
  if (body.portfolio !== undefined) {
    result.portfolio = optionalString(body.portfolio, "portfolio");
  }
  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one profile field is required");
  }
  return result;
}

export function parseResume(value: unknown): string {
  const body = asObject(value);
  return requiredString(body, "resume");
}

export function parseSkills(value: unknown): string[] {
  const body = asObject(value);
  return stringArray(body.skills);
}

export function parseCreateExperience(value: unknown): CreateExperienceInput {
  const body = asObject(value);
  const startDate = dateValue(body.startDate, "startDate");
  const endDate = optionalDate(body.endDate, "endDate");
  validateDateRange(startDate, endDate);

  return {
    companyName: requiredString(body, "companyName"),
    role: requiredString(body, "role"),
    startDate,
    endDate,
  };
}

export function parseUpdateExperience(value: unknown): UpdateExperienceInput {
  const body = asObject(value);
  const result: UpdateExperienceInput = {};
  if (body.companyName !== undefined) {
    result.companyName = requiredString(body, "companyName");
  }
  if (body.role !== undefined) result.role = requiredString(body, "role");
  if (body.startDate !== undefined) result.startDate = dateValue(body.startDate, "startDate");
  if (body.endDate !== undefined) result.endDate = optionalDate(body.endDate, "endDate");
  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one experience field is required");
  }
  return result;
}

export function parseCreateEducation(value: unknown): CreateEducationInput {
  const body = asObject(value);
  const startDate = dateValue(body.startDate, "startDate");
  const endDate = optionalDate(body.endDate, "endDate");
  validateDateRange(startDate, endDate);

  return {
    instituteName: requiredString(body, "instituteName"),
    specialization: requiredString(body, "specialization"),
    startDate,
    endDate,
    yearOfPassout: positiveInteger(body.yearOfPassout, "yearOfPassout"),
  };
}

export function parseUpdateEducation(value: unknown): UpdateEducationInput {
  const body = asObject(value);
  const result: UpdateEducationInput = {};
  if (body.instituteName !== undefined) {
    result.instituteName = requiredString(body, "instituteName");
  }
  if (body.specialization !== undefined) {
    result.specialization = requiredString(body, "specialization");
  }
  if (body.startDate !== undefined) result.startDate = dateValue(body.startDate, "startDate");
  if (body.endDate !== undefined) result.endDate = optionalDate(body.endDate, "endDate");
  if (body.yearOfPassout !== undefined) {
    result.yearOfPassout = positiveInteger(body.yearOfPassout, "yearOfPassout");
  }
  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one education field is required");
  }
  return result;
}

export function parseCandidateRecordId(value: string): number {
  return positiveInteger(value, "id");
}

export function parseApplicationID(value:string):number{
   return positiveInteger(value,"id")
}