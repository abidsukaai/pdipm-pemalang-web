import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import {
  AppError,
  FieldError,
  ForbiddenError,
  RateLimitError,
} from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";

/**
 * Validasi anti-CSRF dasar untuk request mutasi (POST/PUT/PATCH/DELETE).
 * Memastikan header Origin berasal dari host yang sama.
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return;

  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      throw new ForbiddenError("Sumber permintaan (Origin) tidak diizinkan.");
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new ForbiddenError("Header Origin tidak valid.");
  }
}

export function handleRouteError(err: unknown, requestId: string) {
  // Biarkan sinyal kontrol internal Next.js (prerender/dynamic bailout, redirect, notFound) lewat secara alami
  unstable_rethrow(err);

  if (err instanceof ZodError) {
    const errors: FieldError[] = err.issues.map((issue) => ({
      field: issue.path.join(".") || "input",
      message: issue.message,
    }));

    logger.warn("Zod validation error", {
      requestId,
      errors,
    });

    return NextResponse.json(
      {
        title: "VALIDATION_ERROR",
        status: 422,
        detail: errors[0]?.message || "Data yang dimasukkan belum valid.",
        errors,
        request_id: requestId,
      },
      { status: 422 }
    );
  }

  if (err instanceof RateLimitError) {
    logger.warn("Rate limit triggered", {
      requestId,
      retryAfterSec: err.retryAfterSec,
    });

    return NextResponse.json(
      {
        title: err.code,
        status: 429,
        detail: err.message,
        retryAfterSec: err.retryAfterSec,
        request_id: requestId,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(err.retryAfterSec),
        },
      }
    );
  }

  if (err instanceof AppError && err.isOperational) {
    logger.warn("Operational error", {
      requestId,
      code: err.code,
      statusCode: err.statusCode,
      detail: err.message,
    });

    return NextResponse.json(
      {
        title: err.code,
        status: err.statusCode,
        detail: err.message,
        errors: err.errors,
        request_id: requestId,
      },
      { status: err.statusCode }
    );
  }

  const unexpected = err instanceof Error ? err : new Error(String(err));
  logger.error("Unexpected route error", {
    requestId,
    error: unexpected.message,
    stack: unexpected.stack,
  });

  return NextResponse.json(
    {
      title: "INTERNAL_ERROR",
      status: 500,
      detail: "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.",
      request_id: requestId,
    },
    { status: 500 }
  );
}