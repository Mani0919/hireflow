import { prisma } from "@/lib/prisma";
import type { AuthUser } from "@/server/auth/auth.types";
import { ApiError } from "@/server/errors/api-error";
import type { ApplicationStatusValue } from "./application.types";

const applicationInclude = {
  job: {
    include: {
      company: true,
      CreatedUser: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  },
  candidate: {
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
      experience: true,
      education: true,
    },
  },
} as const;

function applicationAccess(user: AuthUser) {
  return user.role === "ADMIN"
    ? {}
    : { job: { createdById: user.userId } };
}

export function listAdminApplications(user: AuthUser) {
  return prisma.application.findMany({
    where: applicationAccess(user),
    include: applicationInclude,
    orderBy: { appliedAt: "desc" },
  });
}

export async function getAdminApplication(id: number, user: AuthUser) {
  const application = await prisma.application.findFirst({
    where: { id, ...applicationAccess(user) },
    include: applicationInclude,
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  return application;
}

export async function updateAdminApplicationStatus(
  id: number,
  status: ApplicationStatusValue,
  user: AuthUser,
) {
  await getAdminApplication(id, user);

  return prisma.application.update({
    where: { id },
    data: { status },
    include: applicationInclude,
  });
}
