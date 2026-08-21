export type InterviewStatusValue =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED"
  | "RESCHEDULED";

export type CreateInterviewInput = {
  applicationId: number;
  interviewerId: number;
  scheduledAt: Date;
  duration: string;
  meetingUrl: string;
};

export type UpdateInterviewInput = Partial<
  Pick<CreateInterviewInput, "scheduledAt" | "duration" | "meetingUrl">
>;
