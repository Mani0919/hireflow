import { requireCandidate } from "@/server/candidates/candidate.guard";
import { parseCreateExperience } from "@/server/candidates/candidate.schema";
import {
  addExperience,
  getCandidateProfile,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const profile = await getCandidateProfile(user.userId);
    return Response.json({ success: true, data: profile.experience });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = requireCandidate(req);
    const input = parseCreateExperience(await req.json());
    const experience = await addExperience(user.userId, input);
    return Response.json({ success: true, data: experience }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
