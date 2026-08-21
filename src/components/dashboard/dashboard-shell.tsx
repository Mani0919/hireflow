"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { DashboardUser } from "@/features/dashboard/dashboard-api";
import { DASHBOARD_TOKEN_KEY } from "@/features/dashboard/dashboard-api";
import NotificationCenter from "@/features/notifications/notification-center";

type DashboardShellProps = {
  user: DashboardUser;
  title: string;
  subtitle: string;
  nav: Array<{ label: string; href: string }>;
  children: ReactNode;
};

export default function DashboardShell({ user, title, subtitle, nav, children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  function logout() {
    window.localStorage.removeItem(DASHBOARD_TOKEN_KEY);
    router.replace("/login");
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" href="/"><span>J</span> Jobspace</Link>
        <nav>
          {nav.map((item) => <Link className={item.href === pathname ? "active" : ""} href={item.href} key={item.href}>{item.label}</Link>)}
        </nav>
        <div className="dashboard-account">
          <span>{user.email.slice(0, 1).toUpperCase()}</span>
          <div><strong>{user.role === "RECRUITER" ? "Recruiter" : user.role.toLowerCase()}</strong><small>{user.email}</small></div>
          <button onClick={logout} title="Sign out">↗</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div><p>Workspace</p><h1>{title}</h1><span>{subtitle}</span></div>
          <div className="dashboard-header-actions"><NotificationCenter /><div className="dashboard-role">{user.role}</div></div>
        </header>
        {children}
      </main>
    </div>
  );
}
