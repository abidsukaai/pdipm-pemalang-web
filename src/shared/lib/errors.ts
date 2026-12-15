export interface FieldError {
  field: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number,
    public readonly isOperational: boolean = true,
    public readonly errors?: FieldError[]
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Permintaan tidak valid.") {
    super(message, "BAD_REQUEST", 400, true);
  }
}

export class ValidationError extends AppError {
  constructor(errors: FieldError[], message = "Data yang dimasukkan belum valid.") {
    super(message, "VALIDATION_ERROR", 422, true, errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Email/username atau kata sandi tidak sesuai.") {
    super(message, "UNAUTHORIZED", 401, true);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Anda tidak memiliki izin untuk mengakses fitur ini.") {
    super(message, "FORBIDDEN", 403, true);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} dengan ID "${id}" tidak ditemukan.` : `${resource} tidak ditemukan.`,
      "NOT_FOUND",
      404,
      true
    );
  }
}

export class ConflictError extends AppError {
  constructor(message = "Data sudah terdaftar atau bentrok.") {
    super(message, "CONFLICT", 409, true);
  }
}

export class RateLimitError extends AppError {
  constructor(
    public readonly retryAfterSec: number,
    message = "Terlalu banyak percobaan login gagal. Coba lagi beberapa menit lagi."
  ) {
    super(message, "RATE_LIMITED", 429, true);
  }
}