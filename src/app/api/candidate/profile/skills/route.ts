import { requireCandidate } from "@/server/candidates/candidate.guard";
import { parseSkills } from "@/server/candidates/candidate.schema";
import {
  getCandidateProfile,
  updateCandidateProfile,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const profile = await getCandidateProfile(user.userId);
    return Response.json({ success: true, data: profile.skills });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = requireCandidate(req);
    const skills = parseSkills(await req.json());
    const profile = await updateCandidateProfile(user.userId, {
      skills,
    });
    return Response.json({ success: true, data: profile.skills });
  } catch (error) {
    return handleApiError(error);
  }
}
