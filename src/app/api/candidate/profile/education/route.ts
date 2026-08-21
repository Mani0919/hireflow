import { requireCandidate } from "@/server/candidates/candidate.guard";
import { parseCreateEducation } from "@/server/candidates/candidate.schema";
import {
  addEducation,
  getCandidateProfile,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const profile = await getCandidateProfile(user.userId);
    return Response.json({ success: true, data: profile.education });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = requireCandidate(req);
    const input = parseCreateEducation(await req.json());
    const education = await addEducation(user.userId, input);
    return Response.json({ success: true, data: education }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
