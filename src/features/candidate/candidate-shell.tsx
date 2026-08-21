"use client";

import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { useDashboardSession } from "@/features/dashboard/use-dashboard-session";

export default function CandidateShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const user = useDashboardSession(["CANDIDATE"]);
  if (!user) return <div className="dashboard-loading">Opening your workspace…</div>;

  return <DashboardShell
    nav={[
      { label: "Overview", href: "/candidate" },
      { label: "Find jobs", href: "/candidate/jobs" },
      { label: "Applications", href: "/candidate/applications" },
      { label: "Interviews", href: "/candidate/interviews" },
      { label: "My profile", href: "/candidate/profile" },
    ]}
    subtitle={subtitle}
    title={title}
    user={user}
  >{children}</DashboardShell>;
}
