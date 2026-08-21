import { ApiError } from "@/server/errors/api-error";
import type {
  CreateInterviewInput,
  InterviewStatusValue,
  UpdateInterviewInput,
} from "./interview.types";

export type FeedbackRecommendation =
  | "STRONG_YES"
  | "YES"
  | "MAYBE"
  | "NO"
  | "STRONG_NO";

export type CreateFeedbackInput = {
  rating: number;
  technicalScore: number;
  communicationScore: number;
  comments: string;
  recommendation: FeedbackRecommendation;
};

export type UpdateFeedbackInput = Partial<CreateFeedbackInput>;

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

function positiveInteger(value: unknown, field: string) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new ApiError(400, `${field} must be a positive integer`);
  }
  return number;
}

function boundedNumber(
  value: unknown,
  field: string,
  minimum: number,
  maximum: number,
): number {
  const number = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(number) || number < minimum || number > maximum) {
    throw new ApiError(
      400,
      `${field} must be between ${minimum} and ${maximum}`,
    );
  }

  return number;
}

function feedbackRecommendation(value: unknown): FeedbackRecommendation {
  if (
    value === "STRONG_YES" ||
    value === "YES" ||
    value === "MAYBE" ||
    value === "NO" ||
    value === "STRONG_NO"
  ) {
    return value;
  }

  throw new ApiError(400, "recommendation is invalid");
}

function futureDate(value: unknown): Date {
  const date = new Date(typeof value === "string" ? value : "");
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "scheduledAt is invalid");
  }
  if (date <= new Date()) {
    throw new ApiError(400, "scheduledAt must be in the future");
  }
  return date;
}

function meetingUrl(value: unknown): string {
  if (typeof value !== "string") throw new ApiError(400, "meetingUrl is required");

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new ApiError(400, "meetingUrl must be a valid HTTP URL");
  }
}

export function parseInterviewId(value: string): number {
  return positiveInteger(value, "interview id");
}

export function parseCreateInterview(
  value: unknown,
  interviewerId: number,
): CreateInterviewInput {
  const body = asObject(value);
  return {
    applicationId: positiveInteger(body.applicationId, "applicationId"),
    interviewerId,
    scheduledAt: futureDate(body.scheduledAt),
    duration: requiredString(body, "duration"),
    meetingUrl: meetingUrl(body.meetingUrl),
  };
}

export function parseUpdateInterview(value: unknown): UpdateInterviewInput {
  const body = asObject(value);
  const result: UpdateInterviewInput = {};

  if (body.scheduledAt !== undefined) result.scheduledAt = futureDate(body.scheduledAt);
  if (body.duration !== undefined) result.duration = requiredString(body, "duration");
  if (body.meetingUrl !== undefined) result.meetingUrl = meetingUrl(body.meetingUrl);

  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one interview field is required");
  }

  return result;
}

export function parseInterviewStatus(value: unknown): InterviewStatusValue {
  const body = asObject(value);
  const status = body.status;

  if (
    status === "SCHEDULED" ||
    status === "COMPLETED" ||
    status === "CANCELLED" ||
    status === "RESCHEDULED"
  ) {
    return status;
  }

  throw new ApiError(400, "Interview status is invalid");
}

export function parseCreateFeedback(value: unknown): CreateFeedbackInput {
  const body = asObject(value);

  return {
    rating: boundedNumber(body.rating, "rating", 1, 5),
    technicalScore: boundedNumber(
      body.technicalScore,
      "technicalScore",
      1,
      10,
    ),
    communicationScore: boundedNumber(
      body.communicationScore,
      "communicationScore",
      1,
      10,
    ),
    comments: requiredString(body, "comments"),
    recommendation: feedbackRecommendation(body.recommendation),
  };
}

export function parseUpdateFeedback(value: unknown): UpdateFeedbackInput {
  const body = asObject(value);
  const result: UpdateFeedbackInput = {};

  if (body.rating !== undefined) {
    result.rating = boundedNumber(body.rating, "rating", 1, 5);
  }
  if (body.technicalScore !== undefined) {
    result.technicalScore = boundedNumber(
      body.technicalScore,
      "technicalScore",
      1,
      10,
    );
  }
  if (body.communicationScore !== undefined) {
    result.communicationScore = boundedNumber(
      body.communicationScore,
      "communicationScore",
      1,
      10,
    );
  }
  if (body.comments !== undefined) {
    result.comments = requiredString(body, "comments");
  }
  if (body.recommendation !== undefined) {
    result.recommendation = feedbackRecommendation(body.recommendation);
  }

  if (Object.keys(result).length === 0) {
    throw new ApiError(400, "At least one feedback field is required");
  }

  return result;
}

export function parseFeedbackId(value: string): number {
  return positiveInteger(value, "feedback id");
}


export function parseId(value: string): number {
  return parseInterviewId(value);
}
