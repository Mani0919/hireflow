import { Worker, type Job } from "bullmq";
import { redis } from "./redis";
import type { InterviewEmailJobData } from "./email.queue";

const worker = new Worker(
  "email",
  async (job: Job<InterviewEmailJobData>) => {

    console.log("Processing job:", job.name);

    if (job.name === "interview-scheduled") {

      const {
        email,
        candidateName,
        scheduledAt,
        meetingUrl,
      } = job.data;

      console.log(
        `Sending interview email to ${candidateName} <${email}> for ${scheduledAt}: ${meetingUrl}`
      );

      // Send email here
    }
  },
  {
    connection: redis,
  }
);

worker.on("completed", (job) => {
  console.log(
    `Job ${job.id} completed`
  );
});

worker.on("failed", (job, error) => {
  console.error(
    `Job ${job?.id} failed`,
    error
  );
});
