import type { Metadata } from "next";
import AdminDashboard from "@/features/dashboard/admin-dashboard";

export const metadata: Metadata = { title: "Hiring dashboard · Jobspace" };

export default function AdminPage() {
  return <AdminDashboard />;
}
