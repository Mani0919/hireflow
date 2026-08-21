import { requireCandidate } from "@/server/candidates/candidate.guard";
import { handleApiError } from "@/server/errors/api-error";
import { listCandidateInterviews } from "@/server/interviews/interview.service";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const interviews = await listCandidateInterviews(user);
    return Response.json({ success: true, data: interviews });
  } catch (error) {
    return handleApiError(error);
  }
}
