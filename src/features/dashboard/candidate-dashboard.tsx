"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import StatCard from "@/components/dashboard/stat-card";
import StatusBadge from "@/components/dashboard/status-badge";
import { dashboardRequest } from "./dashboard-api";
import { useDashboardSession } from "./use-dashboard-session";

type Profile = { phone: string; skills: string[]; resume?: string | null; portfolio?: string | null; experience: unknown[]; education: unknown[] };
type Job = { id: number; title: string; description: string; location: string; employmentType: string; status: string; company?: { name: string } };
type Application = { id: number; status: string; appliedAt: string; job: Job };
type Interview = { id: number; status: string; scheduledAt: string; meetingUrl: string; application: { job: Job } };

export default function CandidateDashboard() {
  const user = useDashboardSession(["CANDIDATE"]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyingId, setApplyingId] = useState<number>();

  useEffect(() => {
    if (!user) return;
    let active = true;

    Promise.allSettled([
      dashboardRequest<Profile>("/api/candidate/profile"),
      dashboardRequest<Job[]>("/api/admin/jobs"),
      dashboardRequest<Application[]>("/api/candidate/applications"),
      dashboardRequest<Interview[]>("/api/candidate/interviews"),
    ]).then(([profileResult, jobsResult, applicationsResult, interviewsResult]) => {
      if (!active) return;
      if (profileResult.status === "fulfilled") setProfile(profileResult.value);
      if (jobsResult.status === "fulfilled") setJobs(jobsResult.value.filter((job) => job.status === "OPEN"));
      if (applicationsResult.status === "fulfilled") setApplications(applicationsResult.value);
      if (interviewsResult.status === "fulfilled") setInterviews(interviewsResult.value);
      setLoading(false);
    });

    return () => { active = false; };
  }, [user]);

  async function apply(jobId: number) {
    setApplyingId(jobId);
    setError("");
    try {
      await dashboardRequest("/api/candidate/applications", {
        method: "POST",
        body: JSON.stringify({ jobId }),
      });
      const updated = await dashboardRequest<Application[]>("/api/candidate/applications");
      setApplications(updated);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not submit application");
    } finally {
      setApplyingId(undefined);
    }
  }

  if (!user) return <div className="dashboard-loading">Opening your workspace…</div>;
  const appliedJobIds = new Set(applications.map((application) => application.job.id));

  return (
    <DashboardShell
      nav={[
        { label: "Overview", href: "/candidate" }, { label: "Find jobs", href: "/candidate/jobs" },
        { label: "Applications", href: "/candidate/applications" }, { label: "Interviews", href: "/candidate/interviews" },
        { label: "My profile", href: "/candidate/profile" },
      ]}
      subtitle="Discover roles and keep your progress moving."
      title="Candidate dashboard"
      user={user}
    >
      {error && <div className="dashboard-alert">{error}</div>}
      {!profile && !loading && <div className="profile-notice"><div><strong>Complete your candidate profile</strong><span>Add your skills, education and resume before applying.</span></div><Link href="/candidate/profile">Set up profile</Link></div>}

      <section className="dashboard-stats" id="overview">
        <StatCard detail="Available now" label="Open jobs" value={jobs.length} />
        <StatCard detail="Your submissions" label="Applications" value={applications.length} />
        <StatCard detail="Upcoming and past" label="Interviews" value={interviews.length} />
        <StatCard detail="Added to profile" label="Skills" value={profile?.skills.length ?? 0} />
      </section>

      <section className="dashboard-grid candidate-grid">
        <div className="dashboard-panel" id="jobs">
          <div className="panel-heading"><div><p>Opportunities</p><h2>Jobs for you</h2></div><span>{jobs.length}</span></div>
          <div className="job-card-grid">
            {loading ? <p className="empty-state">Finding open roles…</p> : jobs.slice(0, 6).map((job) => {
              const applied = appliedJobIds.has(job.id);
              return <article className="job-card" key={job.id}><div className="row-icon">{job.company?.name?.[0] ?? "J"}</div><StatusBadge status={job.employmentType} /><h3>{job.title}</h3><p>{job.company?.name ?? "Company"} · {job.location}</p><span>{job.description}</span><button disabled={applied || applyingId === job.id || !profile} onClick={() => apply(job.id)}>{applied ? "Applied" : applyingId === job.id ? "Applying…" : "Apply now"}</button></article>;
            })}
            {!loading && jobs.length === 0 && <p className="empty-state">No open roles right now.</p>}
          </div>
        </div>

        <div className="dashboard-panel profile-panel">
          <div className="panel-heading"><div><p>Profile</p><h2>Your snapshot</h2></div><span>{profile ? "Ready" : "Setup"}</span></div>
          {profile ? <div className="profile-summary"><div><small>Phone</small><strong>{profile.phone}</strong></div><div><small>Skills</small><div className="skill-list">{profile.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div><div className="profile-links">{profile.resume && <a href={profile.resume}>Resume ↗</a>}{profile.portfolio && <a href={profile.portfolio}>Portfolio ↗</a>}</div></div> : <p className="empty-state">Your profile details will appear here.</p>}
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel" id="applications">
          <div className="panel-heading"><div><p>Progress</p><h2>Applications</h2></div><span>{applications.length}</span></div>
          <div className="dashboard-list">{applications.slice(0, 6).map((application) => <article className="list-row" key={application.id}><div className="row-icon">{application.job.title[0]}</div><div><strong>{application.job.title}</strong><span>{application.job.location} · {new Date(application.appliedAt).toLocaleDateString()}</span></div><StatusBadge status={application.status} /></article>)}{!loading && applications.length === 0 && <p className="empty-state">You have not applied to a job yet.</p>}</div>
        </div>
        <div className="dashboard-panel" id="interviews">
          <div className="panel-heading"><div><p>Schedule</p><h2>Interviews</h2></div><span>{interviews.length}</span></div>
          <div className="dashboard-list">{interviews.slice(0, 6).map((interview) => <article className="list-row" key={interview.id}><div className="date-icon"><b>{new Date(interview.scheduledAt).getDate()}</b><small>{new Date(interview.scheduledAt).toLocaleString("en", { month: "short" })}</small></div><div><strong>{interview.application.job.title}</strong><span>{new Date(interview.scheduledAt).toLocaleString()}</span></div><StatusBadge status={interview.status} /></article>)}{!loading && interviews.length === 0 && <p className="empty-state">No interviews scheduled yet.</p>}</div>
        </div>
      </section>
    </DashboardShell>
  );
}
