export interface ApiErrorBody {
  title?: string;
  status?: number;
  detail?: string;
  errors?: { field: string; message: string }[];
  request_id?: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiErrorBody | null
  ) {
    super(body?.detail || `Permintaan gagal dengan status ${status}`);
    this.name = "ApiError";
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return error.body?.detail || "Email atau kata sandi tidak sesuai.";
      case 403:
        return "Anda tidak memiliki izin untuk melakukan aksi ini.";
      case 404:
        return "Data yang dicari tidak ditemukan.";
      case 422: {
        const fields = error.body?.errors;
        if (fields?.length) {
          return fields.map((f) => f.message).join(" ");
        }
        return error.body?.detail || "Mohon periksa kembali isian formulir.";
      }
      case 429:
        return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
      default:
        return error.body?.detail || "Terjadi kendala pada server. Coba lagi nanti.";
    }
  }

  if (error instanceof TypeError && error.message === "Failed to fetch") {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
  }

  return "Terjadi kesalahan tak terduga. Silakan coba lagi.";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: data !== undefined ? JSON.stringify(data) : undefined,
    }),
  put: <T>(path: string, data: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(data) }),
  patch: <T>(path: string, data: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(data) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};