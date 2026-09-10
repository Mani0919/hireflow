import { prisma } from "@/lib/prisma";
import type { CreateNotification } from "./notification.types";


export async function CreateNotificationApi(payload: CreateNotification)
{
    return await prisma.notification.create({
        data:{
            title:payload.title,
            type:payload.type,
            message:payload.message,
            isRead:false,
            userId:payload.userId
        }
    })
}