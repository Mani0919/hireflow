export const DASHBOARD_TOKEN_KEY = "api-console-token";

export type DashboardRole = "ADMIN" | "RECRUITER" | "CANDIDATE";

export type DashboardUser = {
  userId: number;
  email: string;
  role: DashboardRole;
};

type ApiEnvelope<T> = {
  success?: boolean;
  sucess?: boolean;
  data: T;
  message?: string;
};

export function readDashboardUser(token: string): DashboardUser | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>;
    const role = payload.role;
    const userId = Number(payload.sub);

    if (
      !Number.isInteger(userId) ||
      typeof payload.email !== "string" ||
      (role !== "ADMIN" && role !== "RECRUITER" && role !== "CANDIDATE")
    ) {
      return null;
    }

    return { userId, email: payload.email, role };
  } catch {
    return null;
  }
}

export async function dashboardRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = window.localStorage.getItem(DASHBOARD_TOKEN_KEY);
  if (!token) throw new Error("Please sign in to continue");

  const response = await fetch(endpoint, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const result = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok) throw new Error(result.message ?? "Request failed");
  return result.data;
}
