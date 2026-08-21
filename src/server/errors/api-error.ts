import { Prisma } from "@/generated/prisma/client";

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const prismaStatusCodes: Record<string, number> = {
  P2002: 409,
  P2025: 404,
};

export function handleApiError(error: unknown): Response {
  console.error(error);

  if (error instanceof ApiError) {
    return Response.json(
      { success: false, message: error.message },
      { status: error.statusCode },
    );
  }

  const showDetails = process.env.NODE_ENV !== "production";

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return Response.json(
      {
        success: false,
        message: showDetails ? error.message : "Database request failed",
        code: error.code,
        ...(showDetails && { meta: error.meta }),
      },
      { status: prismaStatusCodes[error.code] ?? 400 },
    );
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return Response.json(
      {
        success: false,
        message: showDetails ? error.message : "Invalid database query",
        code: "PRISMA_VALIDATION_ERROR",
      },
      { status: 400 },
    );
  }

  if (error instanceof SyntaxError) {
    return Response.json(
      { success: false, message: "Request body must contain valid JSON" },
      { status: 400 },
    );
  }

  return Response.json(
    {
      success: false,
      message:
        showDetails && error instanceof Error
          ? error.message
          : "Internal Server Error",
    },
    { status: 500 },
  );
}
