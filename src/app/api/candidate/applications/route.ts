import { requireCandidate } from "@/server/candidates/candidate.guard";
import { AllApplications, CreateApplication } from "@/server/candidates/candidate.service";
import { ApiError, handleApiError } from "@/server/errors/api-error";



export async function POST(req: Request) {
    try {
        const body = await req.json()
        if (!body) {
            throw new ApiError(400, "Payload is required")
        }
        if (!body.jobId) {
            throw new ApiError(400, "JobId is required")
        }
        const user = requireCandidate(req);
        const application =await CreateApplication(Number(user.userId),Number(body.jobId))
        return Response.json({
            success:true,
            data:application
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function GET(req:Request)
{
    try {
        const user = requireCandidate(req);
        const all_applications=await AllApplications(user.userId)
        return Response.json({
            success:true,
            data:all_applications
        })
    } catch (error) {
        return handleApiError(error)
    }
}
