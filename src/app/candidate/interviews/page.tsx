import type { Metadata } from "next";
import CandidateInterviews from "@/features/candidate/candidate-interviews";

export const metadata: Metadata = { title: "My interviews · Jobspace" };
export default function CandidateInterviewsPage() { return <CandidateInterviews />; }
