import { requireCandidate } from "@/server/candidates/candidate.guard";
import { handleApiError } from "@/server/errors/api-error";
import { parseInterviewId } from "@/server/interviews/interview.schema";
import { getCandidateInterview } from "@/server/interviews/interview.service";

type InterviewContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: InterviewContext) {
  try {
    const user = requireCandidate(req);
    const interview = await getCandidateInterview(
      parseInterviewId((await params).id),
      user,
    );
    return Response.json({ success: true, data: interview });
  } catch (error) {
    return handleApiError(error);
  }
}
