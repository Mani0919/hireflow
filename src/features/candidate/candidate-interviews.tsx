"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { dashboardRequest } from "@/features/dashboard/dashboard-api";
import CandidateShell from "./candidate-shell";
import type { CandidateInterview } from "./candidate-types";

export default function CandidateInterviews() {
  const [interviews, setInterviews] = useState<CandidateInterview[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { dashboardRequest<CandidateInterview[]>("/api/candidate/interviews").then(setInterviews).finally(() => setLoading(false)); }, []);

  return <CandidateShell subtitle="Everything you need to arrive prepared and on time." title="Interview schedule">
    <div className="candidate-interview-list">
      {interviews.map((interview) => { const date = new Date(interview.scheduledAt); const upcoming = date > new Date() && interview.status !== "CANCELLED"; return <article className={`candidate-interview-item ${upcoming ? "upcoming" : ""}`} key={interview.id}>
        <div className="candidate-date-block"><span>{date.toLocaleString("en", { month: "short" })}</span><strong>{date.getDate()}</strong><small>{date.toLocaleString("en", { weekday: "short" })}</small></div>
        <div className="candidate-interview-details"><div><StatusBadge status={interview.status} />{upcoming && <span className="candidate-next-label">Upcoming</span>}</div><h2>{interview.application.job.title}</h2><p>{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {interview.duration}</p>{interview.application.interviewer && <small>With {interview.application.interviewer.name}</small>}</div>
        {upcoming && <a href={interview.meetingUrl} rel="noreferrer" target="_blank">Join meeting ↗</a>}
      </article>; })}
      {!loading && interviews.length === 0 && <div className="candidate-page-empty"><span>▦</span><h2>No interviews scheduled</h2><p>Your interview invitations will appear here.</p></div>}
    </div>
  </CandidateShell>;
}
