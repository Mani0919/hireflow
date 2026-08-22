import { DashBoard } from "@/server/dashboard/dashboard.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";


export async function GET(req:Request)
{
    try {
        const user=authenticate(req)
        authorize(user,"ADMIN","RECRUITER")
        const res=await DashBoard()
        return Response.json(res)
    } catch (error) {
        return handleApiError(error)
    }
}