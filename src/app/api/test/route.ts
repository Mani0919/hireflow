import { messaging } from "@/lib/firebase/firebase-admin";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { addNotificationJob } from "@/server/notifications/notification.queue";


export async function POST(request: Request) {

    try {
        const user = authenticate(request);
        const user_data = await prisma.user.findUnique({
            where: {
                id: user.userId
            }
        })
        if (!user_data) {
            return new Response(JSON.stringify({ message: "User not found" }), { status: 404 })
        }
        if (!user_data.fcmToken) {
            return new Response(JSON.stringify({ message: "FCM token not found" }), { status: 404 })
        }
        await prisma.notification.create({
            data: {
                userId: user_data.id,
                type: "push",
                title: "Interview Scheduled",
                message: "Your interview has been scheduled",
                isRead: false
            }
        })
        await addNotificationJob({
            userId: user_data.id,
            title: "Interview Scheduled",
            message: "Your interview has been scheduled",
            fcmToken: user_data.fcmToken
        });

        return new Response(JSON.stringify({ message: "Notification sent successfully" }), { status: 200 })
    }
    catch (error) {
        return handleApiError(error);
    }
}
