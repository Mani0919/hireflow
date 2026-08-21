import { requireCandidate } from "@/server/candidates/candidate.guard";
import { parseApplicationID } from "@/server/candidates/candidate.schema";
import { DeleteApplication, SingleApplication } from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";



export async function GET(req: Request, { params }: any) {
    try {
       const id=parseApplicationID((await params).id)
        const user = requireCandidate(req);
        const application =await SingleApplication(id,Number(user.userId))
        return Response.json({
            success:true,
            data:application
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function DELETE(req:Request,{params}:any)
{
    try {
        const id=parseApplicationID((await params).id)
        const user=requireCandidate(req)
        const application=await DeleteApplication(id,Number(user.userId))

        return Response.json({
            success:true,
            data:application
        })

    } catch (error) {
        return handleApiError(error)
    }
}