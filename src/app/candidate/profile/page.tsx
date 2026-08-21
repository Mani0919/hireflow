import type { Metadata } from "next";
import CandidateProfile from "@/features/candidate/candidate-profile";

export const metadata: Metadata = { title: "My profile · Jobspace" };
export default function CandidateProfilePage() { return <CandidateProfile />; }
