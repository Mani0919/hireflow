import { requireCandidate } from "@/server/candidates/candidate.guard";
import {
  parseCandidateRecordId,
  parseUpdateEducation,
} from "@/server/candidates/candidate.schema";
import {
  deleteEducation,
  updateEducation,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

type EducationContext = { params: Promise<{ educationId: string }> };

export async function PATCH(req: Request, { params }: EducationContext) {
  try {
    const user = requireCandidate(req);
    const id = parseCandidateRecordId((await params).educationId);
    const input = parseUpdateEducation(await req.json());
    const education = await updateEducation(user.userId, id, input);
    return Response.json({ success: true, data: education });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: EducationContext) {
  try {
    const user = requireCandidate(req);
    const id = parseCandidateRecordId((await params).educationId);
    const education = await deleteEducation(user.userId, id);
    return Response.json({ success: true, data: education });
  } catch (error) {
    return handleApiError(error);
  }
}
