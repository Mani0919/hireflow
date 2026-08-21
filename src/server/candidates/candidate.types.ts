export type CreateCandidateProfileInput = {
  userId: number;
  phone: string;
  resume?: string;
  skills: string[];
  portfolio?: string;
};

export type UpdateCandidateProfileInput = Partial<
  Omit<CreateCandidateProfileInput, "userId" | "resume" | "portfolio">
> & {
  resume?: string | null;
  portfolio?: string | null;
};

export type CreateExperienceInput = {
  companyName: string;
  role: string;
  startDate: Date;
  endDate?: Date;
};

export type UpdateExperienceInput = Partial<CreateExperienceInput>;

export type CreateEducationInput = {
  instituteName: string;
  specialization: string;
  startDate: Date;
  endDate?: Date;
  yearOfPassout: number;
};

export type UpdateEducationInput = Partial<CreateEducationInput>;
