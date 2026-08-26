import { ApiError } from "../errors/api-error";
import { CreateNotification } from "./notification.types";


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



export function parseCreateNotification(
    value: unknown,
    userId: number,
): CreateNotification {
    const body = asObject(value);
    return {
        userId,
        title: requiredString(body, "title"),
        message: requiredString(body, "message"),
        type: requiredString(body, "type")
    };
}