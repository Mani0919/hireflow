export type CandidateProfile = {
  id: number;
  phone: string;
  skills: string[];
  resume?: string | null;
  portfolio?: string | null;
  user: { name: string; email: string };
  experience: Array<{ id: number; companyName: string; role: string; startDate: string; endDate?: string | null }>;
  education: Array<{ id: number; instituteName: string; specialization: string; startDate: string; endDate?: string | null; yearOfPassout: number }>;
};

export type CandidateJob = {
  id: number;
  title: string;
  description: string;
  location: string;
  employmentType: string;
  status: string;
  company?: { name: string; sector?: string };
};

export type CandidateApplication = {
  id: number;
  status: string;
  appliedAt: string;
  job: CandidateJob;
};

export type CandidateInterview = {
  id: number;
  status: string;
  scheduledAt: string;
  duration: string;
  meetingUrl: string;
  application: { job: CandidateJob; interviewer?: { name: string; email: string } };
};
