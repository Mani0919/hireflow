import { Queue } from "bullmq";
import { redis } from "@/server/queues/redis"


export const notificationQueue = new Queue("notifications", {
  connection: redis,
});

export async function addNotificationJob(data: {
  notificationId: number;
  userId: number;
  title: string;
  message: string;
  fcmToken: string;
}) {
  return notificationQueue.add("send-push", data, {
    jobId: `notification-${data.notificationId}`,
  });
}