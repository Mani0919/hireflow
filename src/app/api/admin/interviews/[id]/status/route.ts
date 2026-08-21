import {
  parseInterviewId,
  parseInterviewStatus,
} from "@/server/interviews/interview.schema";
import { updateInterviewStatus } from "@/server/interviews/interview.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

type InterviewContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: InterviewContext) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const id = parseInterviewId((await params).id);
    const status = parseInterviewStatus(await req.json());
    const interview = await updateInterviewStatus(id, status, user);
    return Response.json({ success: true, data: interview });
  } catch (error) {
    return handleApiError(error);
  }
}
