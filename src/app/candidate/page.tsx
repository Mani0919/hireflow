import type { Metadata } from "next";
import CandidateDashboard from "@/features/dashboard/candidate-dashboard";

export const metadata: Metadata = { title: "Candidate dashboard · Jobspace" };

export default function CandidatePage() {
  return <CandidateDashboard />;
}
