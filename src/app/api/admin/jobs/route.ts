import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import { parseCreateJob } from "@/server/jobs/job.schema";
import { CreateJob, GetJobs } from "@/server/jobs/jobs.service";


export async function GET(req:Request)
{
    try {
        const alljobs=await GetJobs()
        return Response.json({
            sucess:true,
            data:alljobs
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function POST(req: Request) {
    try {
        const user = authenticate(req);
        authorize(user, "ADMIN", "RECRUITER");
        const input=parseCreateJob(await req.json(),user.userId)
        const job=await CreateJob(input)
        return Response.json({
            sucees:true,
            data:job
        })
    } catch (error) {
        return handleApiError(error)
    }
}