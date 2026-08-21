import type { Prisma } from "@/generated/prisma/client";

export const candidateProfileSelect = {
  id: true,
  phone: true,
  resume: true,
  skills: true,
  portfolio: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: { id: true, name: true, email: true, role: true },
  },
  experience: {
    orderBy: { startDate: "desc" },
  },
  education: {
    orderBy: { startDate: "desc" },
  },
} satisfies Prisma.CandidateProfileSelect;
