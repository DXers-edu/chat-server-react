export type AuthState = {
  accessToken: string;
  user: { userId: string; email: string; name: string };
};

const KEY = "chat_auth";

export function getAuth(): AuthState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthState;
  } catch {
    return null;
  }
}

export function setAuth(auth: AuthState) {
  localStorage.setItem(KEY, JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem(KEY);
}

export function getAccessToken(): string | null {
  return getAuth()?.accessToken ?? null;
}
