import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import { parseCreateNotification } from "@/server/notifications/notification.schema";
import { CreateNotificationApi } from "@/server/notifications/notification.service";


export async function POST(req:Request)
{
    try {
        const user=authenticate(req)
        authorize(user,"ADMIN","RECRUITER")
        const input=await parseCreateNotification((await req.json()),user.userId)
        const notification=await CreateNotificationApi(input)
        return Response.json({
            success:true,
            data:notification
        })
    } catch (error) {
        return handleApiError(error)
    }
}