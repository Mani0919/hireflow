import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import { parseJobId, parseUpdateJob, parseUpdateJobStatus } from "@/server/jobs/job.schema";
import { getJob,deleteJob,UpdateJob,UpdateJobStatus } from "@/server/jobs/jobs.service";

type JobContext = { params: Promise<{ id: string }> };

export type UserRole = "ADMIN" | "RECRUITER" | "CANDIDATE";

function requireAdmin(
  req: Request,
  roles: UserRole[] = ["ADMIN", "RECRUITER"]
) {
  const user = authenticate(req);

  authorize(user, ...roles);
}

export async function GET(req:Request,{params}:JobContext){
   try {
       requireAdmin(req,["ADMIN","CANDIDATE","RECRUITER"])

       const job=await getJob(parseJobId((await params).id));
       return Response.json({
        success:true,
        data:job
       })
   } catch (error) {
      return handleApiError(error)
   }
}

export async function DELETE(req:Request,{params}:JobContext)
{
    try {
         const user = authenticate(req)
         authorize(user,"ADMIN")
         const job= await deleteJob(parseJobId(((await params).id)), user)
        return Response.json({
            success:true,
            data:job
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function PUT(req:Request,{params}:JobContext)
{
    try {
        const user = authenticate(req)
        authorize(user,"ADMIN","RECRUITER")
        const updatedjob=await UpdateJob(parseUpdateJob((await req.json())),(await params).id, user)
        return Response.json({
            sucess:true,
            message:"Job updated successfully",
            data:updatedjob
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function PATCH(req:Request,{params}:JobContext)
{
    try {
         const user = authenticate(req)
         authorize(user,"ADMIN","RECRUITER")
         const updatesStatus=await UpdateJobStatus(parseUpdateJobStatus((await req.json())),Number((await params).id), user)
         return Response.json({
            success:true,
            data:updatesStatus
         })
    } catch (error) {
        return handleApiError(error)
    }
}