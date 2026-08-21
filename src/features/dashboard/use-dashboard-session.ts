"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  DASHBOARD_TOKEN_KEY,
  readDashboardUser,
  type DashboardRole,
} from "./dashboard-api";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function snapshot() {
  return window.localStorage.getItem(DASHBOARD_TOKEN_KEY) ?? "";
}

export function useDashboardSession(allowedRoles: DashboardRole[]) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, snapshot, () => "");
  const user = useMemo(() => readDashboardUser(token), [token]);
  const allowed = user !== null && allowedRoles.includes(user.role);

  useEffect(() => {
    if (!token) router.replace("/login");
    else if (user && !allowed) {
      router.replace(user.role === "CANDIDATE" ? "/candidate" : "/admin");
    }
  }, [allowed, router, token, user]);

  return allowed ? user : null;
}
