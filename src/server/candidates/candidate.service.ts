import { prisma } from "@/lib/prisma";
import { ApiError } from "@/server/errors/api-error";
import { candidateProfileSelect } from "./candidate.select";
import type {
  CreateCandidateProfileInput,
  CreateEducationInput,
  CreateExperienceInput,
  UpdateCandidateProfileInput,
  UpdateEducationInput,
  UpdateExperienceInput,
} from "./candidate.types";

export async function getCandidateProfile(userId: number) {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: candidateProfileSelect,
  });
  if (!profile) throw new ApiError(404, "Candidate profile not found");
  return profile;
}

export async function createCandidateProfile(input: CreateCandidateProfileInput) {
  const existingProfile = await prisma.candidateProfile.findUnique({
    where: { userId: input.userId },
    select: { id: true },
  });
  if (existingProfile) throw new ApiError(409, "Profile already exists");

  return prisma.candidateProfile.create({
    data: input,
    select: candidateProfileSelect,
  });
}

export function updateCandidateProfile(
  userId: number,
  input: UpdateCandidateProfileInput,
) {
  return prisma.candidateProfile.update({
    where: { userId },
    data: input,
    select: candidateProfileSelect,
  });
}

async function profileIdFor(userId: number) {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) throw new ApiError(404, "Candidate profile not found");
  return profile.id;
}

export async function addExperience(userId: number, input: CreateExperienceInput) {
  return prisma.candidateExperience.create({
    data: { ...input, profileId: await profileIdFor(userId) },
  });
}

export async function updateExperience(
  userId: number,
  experienceId: number,
  input: UpdateExperienceInput,
) {
  await requireOwnedExperience(userId, experienceId);
  return prisma.candidateExperience.update({ where: { id: experienceId }, data: input });
}

export async function deleteExperience(userId: number, experienceId: number) {
  await requireOwnedExperience(userId, experienceId);
  return prisma.candidateExperience.delete({ where: { id: experienceId } });
}

async function requireOwnedExperience(userId: number, experienceId: number) {
  const record = await prisma.candidateExperience.findFirst({
    where: { id: experienceId, profile: { userId } },
    select: { id: true },
  });
  if (!record) throw new ApiError(404, "Experience not found");
}

export async function addEducation(userId: number, input: CreateEducationInput) {
  return prisma.candidateEducation.create({
    data: { ...input, profileId: await profileIdFor(userId) },
  });
}

export async function updateEducation(
  userId: number,
  educationId: number,
  input: UpdateEducationInput,
) {
  await requireOwnedEducation(userId, educationId);
  return prisma.candidateEducation.update({ where: { id: educationId }, data: input });
}

export async function deleteEducation(userId: number, educationId: number) {
  await requireOwnedEducation(userId, educationId);
  return prisma.candidateEducation.delete({ where: { id: educationId } });
}

async function requireOwnedEducation(userId: number, educationId: number) {
  const record = await prisma.candidateEducation.findFirst({
    where: { id: educationId, profile: { userId } },
    select: { id: true },
  });
  if (!record) throw new ApiError(404, "Education not found");
}


//applications

export async function CreateApplication(userId: number, jobId: number) {
 const profile = await getCandidateProfile(Number(userId));

  return await prisma.application.create({
    data: {
      jobId: Number(jobId),
      candidateProfileId: Number(profile.id)
    }
  })
}

export async function AllApplications(userId: number)
{
  const profileId = await profileIdFor(userId);

  return await prisma.application.findMany({
    where: { candidateProfileId: profileId },
    include:{
      job:true,
      candidate:true
    },
    orderBy: { appliedAt: "desc" },
  })
}

export async function SingleApplication(
    id: number,
    userId: number
) {
    const profile = await getCandidateProfile(userId);

    const application = await prisma.application.findUnique({
        where: {
           candidateProfileId_jobId:{
            jobId:id,
            candidateProfileId:profile.id
           }
        },
        include: {
            job: true
        }
    });

    if (!application) {
        throw new ApiError(
            404,
            "Application not found"
        );
    }

    return application;
}

export async function DeleteApplication(id:number,userId:number)
{
  await SingleApplication(id,userId)
  const application=prisma.application.delete({
    where:{
      id:id
    }
  })
  return application
}
