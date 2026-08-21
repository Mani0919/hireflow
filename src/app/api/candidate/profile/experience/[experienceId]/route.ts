import { requireCandidate } from "@/server/candidates/candidate.guard";
import {
  parseCandidateRecordId,
  parseUpdateExperience,
} from "@/server/candidates/candidate.schema";
import {
  deleteExperience,
  updateExperience,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

type ExperienceContext = { params: Promise<{ experienceId: string }> };

export async function PATCH(req: Request, { params }: ExperienceContext) {
  try {
    const user = requireCandidate(req);
    const id = parseCandidateRecordId((await params).experienceId);
    const input = parseUpdateExperience(await req.json());
    const experience = await updateExperience(user.userId, id, input);
    return Response.json({ success: true, data: experience });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: ExperienceContext) {
  try {
    const user = requireCandidate(req);
    const id = parseCandidateRecordId((await params).experienceId);
    const experience = await deleteExperience(user.userId, id);
    return Response.json({ success: true, data: experience });
  } catch (error) {
    return handleApiError(error);
  }
}
