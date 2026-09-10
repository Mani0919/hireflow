import { prisma } from "@/lib/prisma";
import { getAdminApplication } from "@/server/applications/application.service";
import type { AuthUser } from "@/server/auth/auth.types";
import { ApiError } from "@/server/errors/api-error";
import { addInterviewEmailJob } from "@/server/queues/email.queue";
import type {
  CreateInterviewInput,
  InterviewStatusValue,
  UpdateInterviewInput,
} from "./interview.types";
import type {
  CreateFeedbackInput,
  UpdateFeedbackInput,
} from "./interview.schema";
import { addNotificationJob } from "../notifications/notification.queue";

const interviewInclude = {
  interviewer: {
    select: { id: true, name: true, email: true, role: true, },
  },
  application: {
    include: {
      job: { include: { company: true } },
      candidate: {
        include: {
          user: { select: { id: true, name: true, email: true, role: true, fcmToken: true } },
        },
      },
    },
  },
} as const;

function adminAccess(user: AuthUser) {
  return user.role === "ADMIN"
    ? {}
    : { application: { job: { createdById: user.userId } } };
}

function candidateAccess(user: AuthUser) {
  return { application: { candidate: { userId: user.userId } } };
}

export async function createInterview(input: CreateInterviewInput, user: AuthUser) {
  const application = await getAdminApplication(input.applicationId, user);

  if (application.status === "REJECTED" || application.status === "SELECTED") {
    throw new ApiError(409, `Cannot schedule an interview for a ${application.status} application`);
  }

  const interview = await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: input.applicationId },
      data: { status: "INTERVIEW" },
    });

    const interview = await tx.interview.create({
      data: input,
      include: interviewInclude,
    });

    return interview;
  });

  const candidate = interview.application.candidate.user;

  await addInterviewEmailJob({
    email: candidate.email,
    candidateName: candidate.name,
    scheduledAt: interview.scheduledAt.toISOString(),
    meetingUrl: interview.meetingUrl,
  });

  await addNotificationJob({
    userId: candidate.id,
    title: "Interview Scheduled",
    message: "Your interview has been scheduled",
    fcmToken: candidate.fcmToken,
  });



  return interview;
}

export function listAdminInterviews(user: AuthUser) {
  return prisma.interview.findMany({
    where: adminAccess(user),
    include: interviewInclude,
    orderBy: { scheduledAt: "asc" },
  });
}

export async function getAdminInterview(id: number, user: AuthUser) {
  const interview = await prisma.interview.findFirst({
    where: { id, ...adminAccess(user) },
    include: interviewInclude,
  });

  if (!interview) throw new ApiError(404, "Interview not found");
  return interview;
}

export async function updateInterview(
  id: number,
  input: UpdateInterviewInput,
  user: AuthUser,
) {
  await getAdminInterview(id, user);

  return prisma.interview.update({
    where: { id },
    data: {
      ...input,
      ...(input.scheduledAt && { status: "RESCHEDULED" as const }),
    },
    include: interviewInclude,
  });
}

export async function deleteInterview(id: number, user: AuthUser) {
  await getAdminInterview(id, user);
  return prisma.interview.delete({ where: { id }, include: interviewInclude });
}

export async function updateInterviewStatus(
  id: number,
  status: InterviewStatusValue,
  user: AuthUser,
) {
  await getAdminInterview(id, user);
  return prisma.interview.update({
    where: { id },
    data: { status },
    include: interviewInclude,
  });
}

export function listCandidateInterviews(user: AuthUser) {
  return prisma.interview.findMany({
    where: candidateAccess(user),
    include: interviewInclude,
    orderBy: { scheduledAt: "asc" },
  });
}

export async function getCandidateInterview(id: number, user: AuthUser) {
  const interview = await prisma.interview.findFirst({
    where: { id, ...candidateAccess(user) },
    include: interviewInclude,
  });

  if (!interview) throw new ApiError(404, "Interview not found");
  return interview;
}

export async function createFeedback(
  payload: CreateFeedbackInput,
  interviewId: number,
  user: AuthUser,
) {
  const interview = await getAdminInterview(Number(interviewId), user)


  if (interview.status !== "COMPLETED") {
    throw new ApiError(
      400,
      "Feedback can only be submitted after the interview is completed"
    );
  }
  const existingFeedback =
    await prisma.interviewFeedback.findUnique({
      where: {
        interviewId: interview.id
      }
    });

  if (existingFeedback) {
    throw new ApiError(
      400,
      "Feedback already exists for this interview"
    );
  }
  return prisma.interviewFeedback.create({
    data: {
      interviewId: interviewId,
      interviewerId: user.userId,
      ...payload
    }
  })
}

export async function getFeedback(id: number, user?: AuthUser) {
  if (user) await getAdminInterview(id, user);
  return prisma.interviewFeedback.findUnique({
    where: { interviewId: id },
    include: {
      interviewer: {
        select: {
          name: true,
          email: true,
          id: true
        }
      },
      interview: {
        include: {
          application: {
            include: {
              candidate: {
                include: {
                  user: true
                }
              }
              , job: true
            }
          }
        }
      }
    }
  })
}


export async function updateFeedback(
  payload: UpdateFeedbackInput,
  interviewId: number,
  feedbackId: number,
  user: AuthUser,
) {
  const interview = await getAdminInterview(interviewId, user);

  const feedback = await prisma.interviewFeedback.findFirst({
    where: {
      id: feedbackId,
      interviewId: interview.id,
    },
  });

  if (!feedback) {
    throw new ApiError(
      404,
      "Feedback not found"
    );
  }
  return prisma.interviewFeedback.update({
    where: { id: feedback.id },
    data: payload,
    include: {
      interviewer: {
        select: { id: true, name: true, email: true },
      },
      interview: true,
    },
  });
}
