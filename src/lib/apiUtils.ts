import { NextResponse } from "next/server";
import { type ZodType, ZodError } from "zod";

import { HttpError } from "@/lib/errors";

function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "request";
      return `${path}: ${issue.message}`;
    })
    .join("; ");
}

export function parseWithSchema<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new HttpError(400, formatZodError(result.error));
  }

  return result.data;
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body.");
  }

  return parseWithSchema(schema, body);
}

export function successResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status },
  );
}

export function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    { status },
  );
}

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return errorResponse(error.message, error.statusCode);
  }

  console.error(error);

  return errorResponse("Internal server error.", 500);
}
