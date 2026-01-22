import { getAccessToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

type ApiError = { message?: string } | string;

export async function api<T>(
  path: string,
  options?: RequestInit & { auth?: boolean },
): Promise<T> {
  const auth = options?.auth ?? true;
  const headers = new Headers(options?.headers ?? {});
  headers.set("Content-Type", "application/json");

  if (auth) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as ApiError;
      msg = typeof data === "string" ? data : data?.message ?? msg;
    } catch {}
    throw new Error(msg);
  }

  return (await res.json()) as T;
}
