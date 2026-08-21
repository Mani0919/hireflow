import { parseCreateInterview } from "@/server/interviews/interview.schema";
import {
  createInterview,
  listAdminInterviews,
} from "@/server/interviews/interview.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

export async function GET(req: Request) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const interviews = await listAdminInterviews(user);
    return Response.json({ success: true, data: interviews });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const input = parseCreateInterview(await req.json(), user.userId);
    const interview = await createInterview(input, user);
    return Response.json({ success: true, data: interview }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
