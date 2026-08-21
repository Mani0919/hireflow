import type { Metadata } from "next";
import CandidateApplications from "@/features/candidate/candidate-applications";

export const metadata: Metadata = { title: "My applications · Jobspace" };
export default function CandidateApplicationsPage() { return <CandidateApplications />; }
