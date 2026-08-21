"use client";

import { useEffect, useMemo, useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { dashboardRequest } from "@/features/dashboard/dashboard-api";
import CandidateShell from "./candidate-shell";
import type { CandidateApplication, CandidateJob, CandidateProfile } from "./candidate-types";

export default function CandidateJobs() {
  const [jobs, setJobs] = useState<CandidateJob[]>([]);
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [hasProfile, setHasProfile] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState<number>();
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.allSettled([
      dashboardRequest<CandidateJob[]>("/api/admin/jobs"),
      dashboardRequest<CandidateApplication[]>("/api/candidate/applications"),
      dashboardRequest<CandidateProfile>("/api/candidate/profile"),
    ]).then(([jobResult, applicationResult, profileResult]) => {
      if (jobResult.status === "fulfilled") setJobs(jobResult.value.filter((job) => job.status === "OPEN"));
      if (applicationResult.status === "fulfilled") setApplications(applicationResult.value);
      setHasProfile(profileResult.status === "fulfilled"); setLoading(false);
    });
  }, []);

  const visibleJobs = useMemo(() => {
    const value = query.trim().toLowerCase();
    return jobs.filter((job) => !value || [job.title, job.location, job.company?.name, job.employmentType].some((field) => field?.toLowerCase().includes(value)));
  }, [jobs, query]);
  const appliedIds = new Set(applications.map((item) => item.job.id));

  async function apply(jobId: number) {
    setApplying(jobId); setMessage("");
    try {
      await dashboardRequest("/api/candidate/applications", { method: "POST", body: JSON.stringify({ jobId }) });
      setApplications(await dashboardRequest<CandidateApplication[]>("/api/candidate/applications"));
      setMessage("Application submitted successfully.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not apply"); }
    finally { setApplying(undefined); }
  }

  return <CandidateShell subtitle="Explore open roles and apply without leaving your workspace." title="Find your next role">
    <div className="candidate-page-toolbar"><label className="admin-search"><span>⌕</span><input onChange={(event) => setQuery(event.target.value)} placeholder="Search by role, company, or location" value={query} /></label><span>{visibleJobs.length} open roles</span></div>
    {message && <div className="candidate-message">{message}</div>}
    {!hasProfile && !loading && <div className="profile-notice"><div><strong>Complete your profile before applying</strong><span>Add contact details and skills so recruiters can review you.</span></div><a href="/candidate/profile">Set up profile</a></div>}
    <div className="candidate-job-list">
      {visibleJobs.map((job) => { const applied = appliedIds.has(job.id); return <article className="candidate-job-card" key={job.id}>
        <div className="candidate-job-logo">{job.company?.name?.[0] ?? "J"}</div>
        <div className="candidate-job-main"><div><span>{job.company?.name ?? "Company"}</span><StatusBadge status={job.employmentType} /></div><h2>{job.title}</h2><p>⌖ {job.location} · {job.company?.sector ?? "Hiring now"}</p><div className="candidate-job-description">{job.description}</div></div>
        <button disabled={!hasProfile || applied || applying === job.id} onClick={() => void apply(job.id)}>{applied ? "✓ Applied" : applying === job.id ? "Applying…" : "Apply now"}</button>
      </article>; })}
      {!loading && visibleJobs.length === 0 && <div className="candidate-page-empty"><span>⌕</span><h2>No matching jobs</h2><p>Try a different title, company, or location.</p></div>}
    </div>
  </CandidateShell>;
}
