"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { dashboardRequest } from "@/features/dashboard/dashboard-api";
import CandidateShell from "./candidate-shell";
import type { CandidateProfile as Profile } from "./candidate-types";

export default function CandidateProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadProfile = useCallback(async () => {
    try { setProfile(await dashboardRequest<Profile>("/api/candidate/profile")); }
    catch { setProfile(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timeout = window.setTimeout(() => void loadProfile(), 0); return () => window.clearTimeout(timeout); }, [loadProfile]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const payload = { phone: values.phone, portfolio: values.portfolio, resume: values.resume, skills: String(values.skills).split(",").map((item) => item.trim()).filter(Boolean) };
    try {
      await dashboardRequest("/api/candidate/profile", { method: profile ? "PATCH" : "POST", body: JSON.stringify(payload) });
      setMessage(profile ? "Profile updated successfully." : "Profile created successfully."); await loadProfile();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save profile"); }
    finally { setBusy(false); }
  }

  async function addRecord(event: FormEvent<HTMLFormElement>, type: "education" | "experience") {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      await dashboardRequest(`/api/candidate/profile/${type}`, { method: "POST", body: JSON.stringify(type === "education" ? { ...values, yearOfPassout: Number(values.yearOfPassout) } : values) });
      form.reset(); setMessage(`${type === "education" ? "Education" : "Experience"} added.`); await loadProfile();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save record"); }
    finally { setBusy(false); }
  }

  async function removeRecord(type: "education" | "experience", id: number) {
    if (!window.confirm("Remove this record?")) return;
    try { await dashboardRequest(`/api/candidate/profile/${type}/${id}`, { method: "DELETE" }); await loadProfile(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not remove record"); }
  }

  return <CandidateShell subtitle="Keep your details current so recruiters see your strongest profile." title="My profile">
    {message && <div className="candidate-message">{message}</div>}
    <div className="candidate-profile-layout">
      <section className="dashboard-panel candidate-profile-card">
        <header><div className="candidate-profile-avatar">{profile?.user.name?.[0] ?? "U"}</div><div><p>Personal information</p><h2>{profile?.user.name ?? "Set up your profile"}</h2><span>{profile?.user.email ?? "Add the details recruiters need"}</span></div><b>{profile ? "Profile active" : "Setup required"}</b></header>
        {!loading && <form className="candidate-profile-form" onSubmit={saveProfile}>
          <label><span>Phone number</span><input defaultValue={profile?.phone} name="phone" placeholder="+91 98765 43210" required /></label>
          <label><span>Portfolio URL</span><input defaultValue={profile?.portfolio ?? ""} name="portfolio" placeholder="https://yourportfolio.com" type="url" /></label>
          <label className="wide"><span>Skills <small>Separate with commas</small></span><input defaultValue={profile?.skills.join(", ")} name="skills" placeholder="TypeScript, React, Node.js" /></label>
          <label className="wide"><span>Resume URL</span><input defaultValue={profile?.resume ?? ""} name="resume" placeholder="https://drive.google.com/..." type="url" /></label>
          <footer><button className="admin-primary-button" disabled={busy}>{busy ? "Saving…" : profile ? "Save changes" : "Create profile"}</button></footer>
        </form>}
      </section>

      <aside className="candidate-profile-score"><p>Profile strength</p><strong>{profile ? Math.min(100, 35 + profile.skills.length * 5 + profile.education.length * 15 + profile.experience.length * 15) : 10}%</strong><div><i style={{ width: `${profile ? Math.min(100, 35 + profile.skills.length * 5 + profile.education.length * 15 + profile.experience.length * 15) : 10}%` }} /></div><span>Add skills, education, and experience to improve visibility.</span></aside>
    </div>

    {profile && <div className="candidate-record-grid">
      <section className="dashboard-panel candidate-record-section"><header><div><p>Career history</p><h2>Experience</h2></div><span>{profile.experience.length}</span></header><div className="candidate-records">{profile.experience.map((item) => <article key={item.id}><i>↗</i><div><strong>{item.role}</strong><span>{item.companyName}</span><small>{new Date(item.startDate).toLocaleDateString("en", { month: "short", year: "numeric" })} — {item.endDate ? new Date(item.endDate).toLocaleDateString("en", { month: "short", year: "numeric" }) : "Present"}</small></div><button onClick={() => void removeRecord("experience", item.id)}>×</button></article>)}</div><form className="candidate-inline-form" onSubmit={(event) => void addRecord(event, "experience")}><input name="role" placeholder="Role" required /><input name="companyName" placeholder="Company" required /><label><span>Start</span><input name="startDate" required type="date" /></label><label><span>End</span><input name="endDate" type="date" /></label><button disabled={busy}>Add experience</button></form></section>
      <section className="dashboard-panel candidate-record-section"><header><div><p>Academic background</p><h2>Education</h2></div><span>{profile.education.length}</span></header><div className="candidate-records">{profile.education.map((item) => <article key={item.id}><i>⌂</i><div><strong>{item.specialization}</strong><span>{item.instituteName}</span><small>Class of {item.yearOfPassout}</small></div><button onClick={() => void removeRecord("education", item.id)}>×</button></article>)}</div><form className="candidate-inline-form" onSubmit={(event) => void addRecord(event, "education")}><input name="specialization" placeholder="Degree / specialization" required /><input name="instituteName" placeholder="Institute" required /><label><span>Start</span><input name="startDate" required type="date" /></label><label><span>End</span><input name="endDate" type="date" /></label><input min="1950" name="yearOfPassout" placeholder="Passout year" required type="number" /><button disabled={busy}>Add education</button></form></section>
    </div>}
  </CandidateShell>;
}
