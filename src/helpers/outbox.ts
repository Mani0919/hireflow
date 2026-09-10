import { prisma } from "@/lib/prisma";
import { addNotificationJob } from "@/server/notifications/notification.queue";

async function processOutbox() {
  const events = await prisma.outBox.findMany({
    where: {
      processed: false,
    },
    orderBy: {
      createdAt: "asc",
    },
    take: 50,
  });

  for (const event of events) {
    try {
      console.log("Processing outbox:", event.id);

      if (event.type === "INTERVIEW_SCHEDULED") {
        const data = event.payload as {
          notificationId: number;
          userId: number;
          title: string;
          message: string;
          fcmToken: string;
        };

        await addNotificationJob(data);
      }

      await prisma.outBox.update({
        where: {
          id: event.id,
        },
        data: {
          processed: true,
        },
      });

    } catch (error) {
      console.error(
        `Outbox event ${event.id} failed`,
        error
      );
    }
  }
}


async function startOutboxWorker() {
  console.log("Outbox worker started");

  while (true) {
    try {
      await processOutbox();
    } catch (error) {
      console.error("Outbox worker error:", error);
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
}

startOutboxWorker();