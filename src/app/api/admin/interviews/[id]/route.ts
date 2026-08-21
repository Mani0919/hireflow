import {
  parseInterviewId,
  parseUpdateInterview,
} from "@/server/interviews/interview.schema";
import {
  deleteInterview,
  getAdminInterview,
  updateInterview,
} from "@/server/interviews/interview.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

type InterviewContext = { params: Promise<{ id: string }> };

function requireInterviewer(req: Request) {
  const user = authenticate(req);
  authorize(user, "ADMIN", "RECRUITER");
  return user;
}

export async function GET(req: Request, { params }: InterviewContext) {
  try {
    const user = requireInterviewer(req);
    const interview = await getAdminInterview(
      parseInterviewId((await params).id),
      user,
    );
    return Response.json({ success: true, data: interview });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: Request, { params }: InterviewContext) {
  try {
    const user = requireInterviewer(req);
    const id = parseInterviewId((await params).id);
    const input = parseUpdateInterview(await req.json());
    const interview = await updateInterview(id, input, user);
    return Response.json({ success: true, data: interview });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: InterviewContext) {
  try {
    const user = requireInterviewer(req);
    const interview = await deleteInterview(
      parseInterviewId((await params).id),
      user,
    );
    return Response.json({ success: true, data: interview });
  } catch (error) {
    return handleApiError(error);
  }
}
