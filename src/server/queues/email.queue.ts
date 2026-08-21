import type { Queue } from "bullmq";

export type InterviewEmailJobData = {
  email: string;
  candidateName: string;
  scheduledAt: string;
  meetingUrl: string;
};

let emailQueue: Queue<InterviewEmailJobData> | undefined;

async function getEmailQueue() {
  if (!emailQueue) {
    const [{ Queue }, { redis }] = await Promise.all([
      import("bullmq"),
      import("./redis"),
    ]);

    emailQueue = new Queue<InterviewEmailJobData>("email", {
      connection: redis,
    });
  }

  return emailQueue;
}

export async function addInterviewEmailJob(data: InterviewEmailJobData) {
  const queue = await getEmailQueue();

  return queue.add("interview-scheduled", data, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2_000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
  });
}
