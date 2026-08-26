import { prisma } from "@/lib/prisma";


export async function CreateNotificationApi(payload:any)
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