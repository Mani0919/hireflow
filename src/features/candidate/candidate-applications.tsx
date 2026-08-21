"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { dashboardRequest } from "@/features/dashboard/dashboard-api";
import CandidateShell from "./candidate-shell";
import type { CandidateApplication } from "./candidate-types";

const steps = ["APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED"];

export default function CandidateApplications() {
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  useEffect(() => { dashboardRequest<CandidateApplication[]>("/api/candidate/applications").then(setApplications).finally(() => setLoading(false)); }, []);
  const visible = filter === "ALL" ? applications : applications.filter((item) => item.status === filter);

  return <CandidateShell subtitle="Follow every application from submission to final decision." title="My applications">
    <div className="candidate-filter-tabs">{["ALL", "APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED"].map((item) => <button className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item.replaceAll("_", " ")}</button>)}</div>
    <div className="candidate-application-list">
      {visible.map((application) => { const activeStep = steps.indexOf(application.status); return <article className="candidate-application-card" key={application.id}>
        <header><div className="candidate-job-logo">{application.job.company?.name?.[0] ?? application.job.title[0]}</div><div><small>{application.job.company?.name ?? "Company"}</small><h2>{application.job.title}</h2><p>{application.job.location} · Applied {new Date(application.appliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p></div><StatusBadge status={application.status} /></header>
        {application.status === "REJECTED" ? <div className="candidate-rejected-note">This application is no longer progressing. Keep exploring—your next opportunity is waiting.</div> : <div className="candidate-progress">{steps.map((step, index) => <div className={index <= activeStep ? "complete" : ""} key={step}><i>{index < activeStep ? "✓" : index + 1}</i><span>{step}</span></div>)}</div>}
      </article>; })}
      {!loading && visible.length === 0 && <div className="candidate-page-empty"><span>◫</span><h2>No applications here</h2><p>Browse open jobs and submit your first application.</p><a href="/candidate/jobs">Find jobs</a></div>}
    </div>
  </CandidateShell>;
}
