"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import AdminModal from "@/components/dashboard/admin-modal";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import StatCard from "@/components/dashboard/stat-card";
import StatusBadge from "@/components/dashboard/status-badge";
import { dashboardRequest } from "./dashboard-api";
import { useDashboardSession } from "./use-dashboard-session";

type Company = { id: number; name: string; description: string; sector: string; location: string };
type Job = { id: number; title: string; description: string; location: string; employmentType: string; status: string; companyId: number; company?: { name: string } };
type Application = { id: number; status: string; appliedAt: string; candidate: { user: { name: string; email: string } }; job: { title: string; company?: { name: string } } };
type Interview = { id: number; status: string; scheduledAt: string; duration: string; meetingUrl: string; application: { candidate: { user: { name: string; email: string } }; job: { title: string } } };
type AdminData = { companies: Company[]; jobs: Job[]; applications: Application[]; interviews: Interview[] };
type Feedback = { id: number; rating: number; technicalScore: number; communicationScore: number; comments: string; recommendation: string };
type ModalState = { kind: "company" | "job" | "interview" | "notification" | "edit-company" | "edit-job"; id?: number; applicationId?: number } | null;

const emptyData: AdminData = { companies: [], jobs: [], applications: [], interviews: [] };
const applicationStatuses = ["APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED"];
const interviewStatuses = ["SCHEDULED", "RESCHEDULED", "COMPLETED", "CANCELLED"];

function includesQuery(query: string, ...values: Array<string | undefined>) {
  return values.some((value) => value?.toLowerCase().includes(query));
}

function AdminSection({ eyebrow, title, count, action, children, id }: { eyebrow: string; title: string; count: number; action?: ReactNode; children: ReactNode; id: string }) {
  return <section className="dashboard-panel admin-section" id={id}>
    <div className="admin-section-heading"><div><p>{eyebrow}</p><h2>{title}</h2><span>{count} total</span></div>{action}</div>
    {children}
  </section>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="admin-empty"><span>⌁</span><p>{children}</p></div>;
}

export default function AdminDashboard() {
  const user = useDashboardSession(["ADMIN", "RECRUITER"]);
  const [data, setData] = useState<AdminData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [metrics, setMetrics] = useState<{ totalusers: number; totalcompanies: number; totaljobs: number; totalapplications: number } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [summary, companies, jobs, applications, interviews] = await Promise.all([
        dashboardRequest<{ totalusers: number; totalcompanies: number; totaljobs: number; totalapplications: number }>("/api/admin/dashboard"), dashboardRequest<Company[]>("/api/admin/companies?limit=100"), dashboardRequest<Job[]>("/api/admin/jobs?limit=100"),
        dashboardRequest<Application[]>("/api/admin/applications"), dashboardRequest<Interview[]>("/api/admin/interviews"),
      ]);
      setMetrics(summary);
      setData({ companies, jobs, applications, interviews });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the workspace");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timeout = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timeout);
  }, [loadData, user]);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return data;
    return {
      companies: data.companies.filter((item) => includesQuery(value, item.name, item.sector, item.location)),
      jobs: data.jobs.filter((item) => includesQuery(value, item.title, item.location, item.company?.name, item.status)),
      applications: data.applications.filter((item) => includesQuery(value, item.candidate.user.name, item.candidate.user.email, item.job.title, item.status)),
      interviews: data.interviews.filter((item) => includesQuery(value, item.application.candidate.user.name, item.application.job.title, item.status)),
    };
  }, [data, query]);

  async function mutate<T>(endpoint: string, options: RequestInit, successMessage: string) {
    setBusy(true); setError("");
    try {
      const result = await dashboardRequest<T>(endpoint, options);
      setNotice(successMessage); setModal(null); await loadData(); return result;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Action failed");
    } finally { setBusy(false); }
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal) return;
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (modal.kind === "company") {
      await mutate("/api/admin/companies", { method: "POST", body: JSON.stringify(values) }, "Company created successfully");
    } else if (modal.kind === "job") {
      await mutate("/api/admin/jobs", { method: "POST", body: JSON.stringify({ ...values, companyId: Number(values.companyId) }) }, "Job created successfully");
    } else if (modal.kind === "interview") {
      await mutate("/api/admin/interviews", { method: "POST", body: JSON.stringify({ ...values, applicationId: Number(values.applicationId), scheduledAt: new Date(String(values.scheduledAt)).toISOString() }) }, "Interview scheduled successfully");
    } else if (modal.kind === "notification") {
      await mutate("/api/admin/notifications", { method: "POST", body: JSON.stringify(values) }, "Notification created successfully");
    } else if (modal.kind === "edit-company") {
      await mutate(`/api/admin/companies/${modal.id}`, { method: "PATCH", body: JSON.stringify(values) }, "Company updated successfully");
    } else if (modal.kind === "edit-job") {
      await mutate(`/api/admin/jobs/${modal.id}`, { method: "PUT", body: JSON.stringify(values) }, "Job updated successfully");
    }
  }

  async function showApplication(application: Application) {
    try { setSelectedApplication(await dashboardRequest<Application>(`/api/admin/applications/${application.id}`)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load application"); }
  }

  async function showInterview(interview: Interview) {
    try {
      const [record, existingFeedback] = await Promise.all([
        dashboardRequest<Interview>(`/api/admin/interviews/${interview.id}`),
        dashboardRequest<Feedback | null>(`/api/admin/interviews/${interview.id}/feedback`),
      ]);
      setSelectedInterview(record); setFeedback(existingFeedback);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load interview"); }
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedInterview) return;
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const endpoint = feedback ? `/api/admin/interviews/${selectedInterview.id}/feedback/${feedback.id}` : `/api/admin/interviews/${selectedInterview.id}/feedback`;
    await mutate(endpoint, { method: feedback ? "PUT" : "POST", body: JSON.stringify({ ...values, rating: Number(values.rating), technicalScore: Number(values.technicalScore), communicationScore: Number(values.communicationScore) }) }, feedback ? "Feedback updated" : "Feedback submitted");
    setSelectedInterview(null);
  }

  async function updateStatus(resource: "applications" | "interviews" | "jobs", id: number, status: string) {
    const endpoint = resource === "jobs" ? `/api/admin/jobs/${id}` : `/api/admin/${resource}/${id}/status`;
    await mutate(endpoint, { method: "PATCH", body: JSON.stringify({ status }) }, "Status updated");
  }

  async function remove(resource: "companies" | "jobs" | "interviews", id: number, label: string) {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;
    await mutate(`/api/admin/${resource}/${id}`, { method: "DELETE" }, `${label} deleted`);
  }

  if (!user) return <div className="dashboard-loading">Opening your workspace…</div>;
  const today = new Date().toDateString();
  const todayInterviews = data.interviews.filter((item) => new Date(item.scheduledAt).toDateString() === today).length;
  const activeJobs = data.jobs.filter((item) => item.status === "OPEN").length;
  const pendingApplications = data.applications.filter((item) => item.status === "APPLIED" || item.status === "SHORTLISTED").length;

  return <DashboardShell
    nav={[{ label: "Overview", href: "#overview" }, { label: "Companies", href: "#companies" }, { label: "Jobs", href: "#jobs" }, { label: "Applications", href: "#applications" }, { label: "Interviews", href: "#interviews" }]}
    subtitle="Run your entire hiring pipeline from one workspace."
    title={user.role === "ADMIN" ? "Hiring command center" : "Recruiter workspace"}
    user={user}
  >
    <div className="admin-toolbar">
      <label className="admin-search"><span>⌕</span><input aria-label="Search workspace" onChange={(event) => setQuery(event.target.value)} placeholder="Search candidates, jobs, companies…" value={query} /></label>
      <button className="admin-secondary-button" disabled={loading} onClick={() => void loadData()} type="button">{loading ? "Refreshing…" : "↻ Refresh"}</button>
      <button className="admin-secondary-button" onClick={() => setModal({ kind: "notification" })} type="button">＋ Notify me</button>
      <button className="admin-primary-button" onClick={() => setModal({ kind: "job" })} type="button">＋ New job</button>
    </div>
    {error && <div className="dashboard-alert" role="alert"><span>{error}</span><button onClick={() => setError("")} type="button">×</button></div>}
    {notice && <div className="admin-toast" role="status">✓ {notice}</div>}

    <section className="dashboard-stats" id="overview">
      <StatCard detail={`${activeJobs} currently open`} label="Jobs" value={metrics?.totaljobs ?? data.jobs.length} />
      <StatCard detail={`${pendingApplications} need review`} label="Applications" value={metrics?.totalapplications ?? data.applications.length} />
      <StatCard detail={`${todayInterviews} scheduled today`} label="Interviews" value={data.interviews.length} />
      <StatCard detail={`${metrics?.totalusers ?? 0} registered users`} label="Companies" value={metrics?.totalcompanies ?? data.companies.length} />
    </section>

    <AdminSection action={<button className="admin-primary-button compact" onClick={() => setModal({ kind: "company" })}>＋ Add company</button>} count={filtered.companies.length} eyebrow="Organizations" id="companies" title="Companies">
      <div className="admin-card-grid">
        {filtered.companies.map((company) => <article className="admin-company-card" key={company.id}>
          <div className="admin-card-top"><span>{company.name.slice(0, 2).toUpperCase()}</span><span><button aria-label={`Edit ${company.name}`} onClick={() => setModal({ kind: "edit-company", id: company.id })}>Edit</button><button aria-label={`Delete ${company.name}`} onClick={() => void remove("companies", company.id, company.name)}>•••</button></span></div>
          <h3>{company.name}</h3><p>{company.description}</p><footer><span>{company.sector}</span><span>⌖ {company.location}</span></footer>
        </article>)}
        {!loading && filtered.companies.length === 0 && <EmptyState>No companies match your search.</EmptyState>}
      </div>
    </AdminSection>

    <AdminSection action={<button className="admin-primary-button compact" onClick={() => setModal({ kind: "job" })}>＋ Create job</button>} count={filtered.jobs.length} eyebrow="Open roles" id="jobs" title="Jobs">
      <div className="admin-data-table admin-jobs-table">
        <div className="admin-table-head"><span>Role</span><span>Company</span><span>Type</span><span>Status</span><span>Actions</span></div>
        {filtered.jobs.map((job) => <div className="admin-table-row" key={job.id}>
          <span><strong>{job.title}</strong><small>⌖ {job.location}</small></span><span>{job.company?.name ?? "—"}</span><span>{job.employmentType.replaceAll("_", " ")}</span>
          <span><select aria-label={`Status for ${job.title}`} onChange={(event) => void updateStatus("jobs", job.id, event.target.value)} value={job.status}>{["DRAFT", "OPEN", "CLOSED"].map((status) => <option key={status}>{status}</option>)}</select></span>
          <span><button className="admin-outline-button" onClick={() => setModal({ kind: "edit-job", id: job.id })}>Edit</button> <button className="admin-text-danger" disabled={user.role !== "ADMIN"} onClick={() => void remove("jobs", job.id, job.title)}>Delete</button></span>
        </div>)}
        {!loading && filtered.jobs.length === 0 && <EmptyState>No jobs match your search.</EmptyState>}
      </div>
    </AdminSection>

    <AdminSection count={filtered.applications.length} eyebrow="Candidate pipeline" id="applications" title="Applications">
      <div className="admin-data-table admin-applications-table">
        <div className="admin-table-head"><span>Candidate</span><span>Position</span><span>Applied</span><span>Status</span><span>Next step</span></div>
        {filtered.applications.map((application) => <div className="admin-table-row" key={application.id}>
          <span className="admin-person"><i>{application.candidate.user.name[0]}</i><span><strong>{application.candidate.user.name}</strong><small>{application.candidate.user.email}</small></span></span>
          <span><strong>{application.job.title}</strong><small>{application.job.company?.name}</small></span><span>{new Date(application.appliedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
          <span><select aria-label={`Application status for ${application.candidate.user.name}`} onChange={(event) => void updateStatus("applications", application.id, event.target.value)} value={application.status}>{applicationStatuses.map((status) => <option key={status}>{status}</option>)}</select></span>
          <span><button className="admin-outline-button" onClick={() => void showApplication(application)}>Details</button> <button className="admin-outline-button" onClick={() => setModal({ kind: "interview", applicationId: application.id })}>Schedule</button></span>
        </div>)}
        {!loading && filtered.applications.length === 0 && <EmptyState>No applications match your search.</EmptyState>}
      </div>
    </AdminSection>

    <AdminSection action={<button className="admin-primary-button compact" disabled={data.applications.length === 0} onClick={() => setModal({ kind: "interview" })}>＋ Schedule</button>} count={filtered.interviews.length} eyebrow="Hiring calendar" id="interviews" title="Interviews">
      <div className="admin-interview-grid">
        {filtered.interviews.map((interview) => {
          const date = new Date(interview.scheduledAt);
          return <article className="admin-interview-card" key={interview.id}>
            <div className="admin-interview-date"><strong>{date.getDate()}</strong><span>{date.toLocaleString("en", { month: "short" })}</span></div>
            <div className="admin-interview-copy"><div><StatusBadge status={interview.status} /><small>{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {interview.duration}</small></div><h3>{interview.application.candidate.user.name}</h3><p>{interview.application.job.title}</p><a href={interview.meetingUrl} rel="noreferrer" target="_blank">Open meeting ↗</a></div>
            <div className="admin-interview-actions"><button className="admin-outline-button" onClick={() => void showInterview(interview)}>Details</button><select aria-label="Interview status" onChange={(event) => void updateStatus("interviews", interview.id, event.target.value)} value={interview.status}>{interviewStatuses.map((status) => <option key={status}>{status}</option>)}</select><button aria-label="Delete interview" onClick={() => void remove("interviews", interview.id, "interview")}>×</button></div>
          </article>;
        })}
        {!loading && filtered.interviews.length === 0 && <EmptyState>No interviews match your search.</EmptyState>}
      </div>
    </AdminSection>

    {modal && <AdminModal description={modal.kind.includes("company") ? "Keep organization details current in your hiring workspace." : modal.kind.includes("job") ? "Keep role details current for candidates." : modal.kind === "notification" ? "Create a notification in your workspace." : "Choose a candidate and reserve an interview slot."} onClose={() => setModal(null)} title={modal.kind === "company" ? "Create company" : modal.kind === "edit-company" ? "Edit company" : modal.kind === "job" ? "Create job" : modal.kind === "edit-job" ? "Edit job" : modal.kind === "notification" ? "Create notification" : "Schedule interview"}>
      <form className="admin-form" onSubmit={submitCreate}>
        {(modal.kind === "company" || modal.kind === "edit-company") && <><label><span>Company name</span><input defaultValue={modal.kind === "edit-company" ? data.companies.find((item) => item.id === modal.id)?.name : undefined} name="name" placeholder="Acme Labs" required /></label><label><span>Sector</span><input defaultValue={modal.kind === "edit-company" ? data.companies.find((item) => item.id === modal.id)?.sector : undefined} name="sector" placeholder="Technology" required /></label><label className="wide"><span>Location</span><input defaultValue={modal.kind === "edit-company" ? data.companies.find((item) => item.id === modal.id)?.location : undefined} name="location" placeholder="Bengaluru, India" required /></label><label className="wide"><span>Description</span><textarea defaultValue={modal.kind === "edit-company" ? data.companies.find((item) => item.id === modal.id)?.description : undefined} name="description" placeholder="Tell candidates what this company does…" required rows={4} /></label></>}
        {(modal.kind === "job" || modal.kind === "edit-job") && <><label className="wide"><span>Job title</span><input defaultValue={modal.kind === "edit-job" ? data.jobs.find((item) => item.id === modal.id)?.title : undefined} name="title" placeholder="Senior Product Designer" required /></label>{modal.kind === "job" && <label><span>Company</span><select name="companyId" required><option value="">Select company</option>{data.companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label>}<label><span>Location</span><input defaultValue={modal.kind === "edit-job" ? data.jobs.find((item) => item.id === modal.id)?.location : undefined} name="location" placeholder="Remote / City" required /></label><label><span>Employment type</span><select defaultValue={modal.kind === "edit-job" ? data.jobs.find((item) => item.id === modal.id)?.employmentType : "FULL_TIME"} name="employmentType"><option value="FULL_TIME">Full time</option><option value="PART_TIME">Part time</option><option value="CONTRACT">Contract</option><option value="INTERNSHIP">Internship</option></select></label><label><span>Initial status</span><select defaultValue={modal.kind === "edit-job" ? data.jobs.find((item) => item.id === modal.id)?.status : "DRAFT"} name="status"><option>DRAFT</option><option>OPEN</option><option>CLOSED</option></select></label><label className="wide"><span>Description</span><textarea defaultValue={modal.kind === "edit-job" ? data.jobs.find((item) => item.id === modal.id)?.description : undefined} name="description" placeholder="Responsibilities, experience, and role details…" required rows={5} /></label></>}
        {modal.kind === "interview" && <><label className="wide"><span>Application</span><select defaultValue={modal.applicationId ?? ""} name="applicationId" required><option value="">Select candidate</option>{data.applications.filter((item) => item.status !== "REJECTED" && item.status !== "SELECTED").map((item) => <option key={item.id} value={item.id}>{item.candidate.user.name} — {item.job.title}</option>)}</select></label><label><span>Date and time</span><input min={new Date().toISOString().slice(0, 16)} name="scheduledAt" required type="datetime-local" /></label><label><span>Duration</span><select defaultValue="45 minutes" name="duration"><option>30 minutes</option><option>45 minutes</option><option>60 minutes</option><option>90 minutes</option></select></label><label className="wide"><span>Meeting URL</span><input name="meetingUrl" placeholder="https://meet.google.com/..." required type="url" /></label></>}
        {modal.kind === "notification" && <><label className="wide"><span>Title</span><input name="title" placeholder="Interview reminder" required /></label><label><span>Type</span><input name="type" placeholder="INTERVIEW" required /></label><label className="wide"><span>Message</span><textarea name="message" placeholder="Your workspace update…" required rows={4} /></label></>}
        <footer><button className="admin-secondary-button" onClick={() => setModal(null)} type="button">Cancel</button><button className="admin-primary-button" disabled={busy} type="submit">{busy ? "Saving…" : modal.kind === "interview" ? "Schedule interview" : modal.kind.startsWith("edit-") ? "Save changes" : `Create ${modal.kind}`}</button></footer>
      </form>
    </AdminModal>}
    {selectedApplication && <AdminModal description="Review the candidate and role before taking the next pipeline action." onClose={() => setSelectedApplication(null)} title="Application details">
      <div className="admin-detail"><strong>{selectedApplication.candidate.user.name}</strong><span>{selectedApplication.candidate.user.email}</span><p>{selectedApplication.job.title} · {selectedApplication.job.company?.name ?? "Company"}</p><StatusBadge status={selectedApplication.status} /><small>Applied {new Date(selectedApplication.appliedAt).toLocaleDateString()}</small><footer><button className="admin-secondary-button" onClick={() => setSelectedApplication(null)} type="button">Close</button><button className="admin-primary-button" onClick={() => { setSelectedApplication(null); setModal({ kind: "interview", applicationId: selectedApplication.id }); }} type="button">Schedule interview</button></footer></div>
    </AdminModal>}
    {selectedInterview && <AdminModal description="Review the interview record and capture the hiring recommendation." onClose={() => setSelectedInterview(null)} title="Interview details">
      <div className="admin-detail"><strong>{selectedInterview.application.candidate.user.name}</strong><span>{selectedInterview.application.job.title}</span><p>{new Date(selectedInterview.scheduledAt).toLocaleString()} · {selectedInterview.duration}</p><StatusBadge status={selectedInterview.status} />{selectedInterview.status === "COMPLETED" && <form className="admin-form" onSubmit={submitFeedback}><label><span>Rating</span><input defaultValue={feedback?.rating ?? 3} max="5" min="1" name="rating" required type="number" /></label><label><span>Technical score</span><input defaultValue={feedback?.technicalScore ?? 5} max="10" min="1" name="technicalScore" required type="number" /></label><label><span>Communication score</span><input defaultValue={feedback?.communicationScore ?? 5} max="10" min="1" name="communicationScore" required type="number" /></label><label><span>Recommendation</span><select defaultValue={feedback?.recommendation ?? "MAYBE"} name="recommendation"><option>STRONG_YES</option><option>YES</option><option>MAYBE</option><option>NO</option><option>STRONG_NO</option></select></label><label className="wide"><span>Comments</span><textarea defaultValue={feedback?.comments ?? ""} name="comments" required rows={4} /></label><footer><button className="admin-secondary-button" onClick={() => setSelectedInterview(null)} type="button">Close</button><button className="admin-primary-button" disabled={busy} type="submit">{feedback ? "Update feedback" : "Submit feedback"}</button></footer></form>}</div>
    </AdminModal>}
  </DashboardShell>;
}
