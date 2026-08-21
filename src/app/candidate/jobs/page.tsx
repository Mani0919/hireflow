import type { Metadata } from "next";
import CandidateJobs from "@/features/candidate/candidate-jobs";

export const metadata: Metadata = { title: "Find jobs · Jobspace" };
export default function CandidateJobsPage() { return <CandidateJobs />; }
