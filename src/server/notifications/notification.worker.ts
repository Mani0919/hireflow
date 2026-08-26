import { Worker } from "bullmq";
import { redis } from "@/server/queues/redis"
import { messaging } from "@/lib/firebase/firebase-admin";

export const notificationWorker = new Worker(
    "notifications",
    async (job) => {
        console.log("Received job:", job.name);
        console.log("Job data:", job.data);

        const {
            userId,
            title,
            message,
            fcmToken,
        } = job.data;
        
        
        const result = await messaging.send({
            token: fcmToken,
            notification: {
                title: title,
                body: message,
            },
            data: {
                userId: userId.toString(),
            },
        });
         return result;
    },
    {
        connection: redis,
    }
);