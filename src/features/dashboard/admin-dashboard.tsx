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
type ModalState = { kind: "company" | "job" | "interview"; applicationId?: number } | null;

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

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [companies, jobs, applications, interviews] = await Promise.all([
        dashboardRequest<Company[]>("/api/admin/companies"), dashboardRequest<Job[]>("/api/admin/jobs"),
        dashboardRequest<Application[]>("/api/admin/applications"), dashboardRequest<Interview[]>("/api/admin/interviews"),
      ]);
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
    } else {
      await mutate("/api/admin/interviews", { method: "POST", body: JSON.stringify({ ...values, applicationId: Number(values.applicationId), scheduledAt: new Date(String(values.scheduledAt)).toISOString() }) }, "Interview scheduled successfully");
    }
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
      <button className="admin-primary-button" onClick={() => setModal({ kind: "job" })} type="button">＋ New job</button>
    </div>
    {error && <div className="dashboard-alert" role="alert"><span>{error}</span><button onClick={() => setError("")} type="button">×</button></div>}
    {notice && <div className="admin-toast" role="status">✓ {notice}</div>}

    <section className="dashboard-stats" id="overview">
      <StatCard detail={`${activeJobs} currently open`} label="Jobs" value={data.jobs.length} />
      <StatCard detail={`${pendingApplications} need review`} label="Applications" value={data.applications.length} />
      <StatCard detail={`${todayInterviews} scheduled today`} label="Interviews" value={data.interviews.length} />
      <StatCard detail="Active organizations" label="Companies" value={data.companies.length} />
    </section>

    <AdminSection action={<button className="admin-primary-button compact" onClick={() => setModal({ kind: "company" })}>＋ Add company</button>} count={filtered.companies.length} eyebrow="Organizations" id="companies" title="Companies">
      <div className="admin-card-grid">
        {filtered.companies.map((company) => <article className="admin-company-card" key={company.id}>
          <div className="admin-card-top"><span>{company.name.slice(0, 2).toUpperCase()}</span><button aria-label={`Delete ${company.name}`} onClick={() => void remove("companies", company.id, company.name)}>•••</button></div>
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
          <span><button className="admin-text-danger" disabled={user.role !== "ADMIN"} onClick={() => void remove("jobs", job.id, job.title)}>Delete</button></span>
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
          <span><button className="admin-outline-button" onClick={() => setModal({ kind: "interview", applicationId: application.id })}>Schedule</button></span>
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
            <div className="admin-interview-actions"><select aria-label="Interview status" onChange={(event) => void updateStatus("interviews", interview.id, event.target.value)} value={interview.status}>{interviewStatuses.map((status) => <option key={status}>{status}</option>)}</select><button aria-label="Delete interview" onClick={() => void remove("interviews", interview.id, "interview")}>×</button></div>
          </article>;
        })}
        {!loading && filtered.interviews.length === 0 && <EmptyState>No interviews match your search.</EmptyState>}
      </div>
    </AdminSection>

    {modal && <AdminModal description={modal.kind === "company" ? "Add an organization to your hiring workspace." : modal.kind === "job" ? "Publish a new opportunity for candidates." : "Choose a candidate and reserve an interview slot."} onClose={() => setModal(null)} title={modal.kind === "company" ? "Create company" : modal.kind === "job" ? "Create job" : "Schedule interview"}>
      <form className="admin-form" onSubmit={submitCreate}>
        {modal.kind === "company" && <><label><span>Company name</span><input name="name" placeholder="Acme Labs" required /></label><label><span>Sector</span><input name="sector" placeholder="Technology" required /></label><label className="wide"><span>Location</span><input name="location" placeholder="Bengaluru, India" required /></label><label className="wide"><span>Description</span><textarea name="description" placeholder="Tell candidates what this company does…" required rows={4} /></label></>}
        {modal.kind === "job" && <><label className="wide"><span>Job title</span><input name="title" placeholder="Senior Product Designer" required /></label><label><span>Company</span><select name="companyId" required><option value="">Select company</option>{data.companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label><label><span>Location</span><input name="location" placeholder="Remote / City" required /></label><label><span>Employment type</span><select defaultValue="FULL_TIME" name="employmentType"><option value="FULL_TIME">Full time</option><option value="PART_TIME">Part time</option><option value="CONTRACT">Contract</option><option value="INTERNSHIP">Internship</option></select></label><label><span>Initial status</span><select defaultValue="DRAFT" name="status"><option>DRAFT</option><option>OPEN</option><option>CLOSED</option></select></label><label className="wide"><span>Description</span><textarea name="description" placeholder="Responsibilities, experience, and role details…" required rows={5} /></label></>}
        {modal.kind === "interview" && <><label className="wide"><span>Application</span><select defaultValue={modal.applicationId ?? ""} name="applicationId" required><option value="">Select candidate</option>{data.applications.filter((item) => item.status !== "REJECTED" && item.status !== "SELECTED").map((item) => <option key={item.id} value={item.id}>{item.candidate.user.name} — {item.job.title}</option>)}</select></label><label><span>Date and time</span><input min={new Date().toISOString().slice(0, 16)} name="scheduledAt" required type="datetime-local" /></label><label><span>Duration</span><select defaultValue="45 minutes" name="duration"><option>30 minutes</option><option>45 minutes</option><option>60 minutes</option><option>90 minutes</option></select></label><label className="wide"><span>Meeting URL</span><input name="meetingUrl" placeholder="https://meet.google.com/..." required type="url" /></label></>}
        <footer><button className="admin-secondary-button" onClick={() => setModal(null)} type="button">Cancel</button><button className="admin-primary-button" disabled={busy} type="submit">{busy ? "Saving…" : modal.kind === "interview" ? "Schedule interview" : `Create ${modal.kind}`}</button></footer>
      </form>
    </AdminModal>}
  </DashboardShell>;
}
