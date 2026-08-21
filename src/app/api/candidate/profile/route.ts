import { requireCandidate } from "@/server/candidates/candidate.guard";
import {
  parseCreateCandidateProfile,
  parseUpdateCandidateProfile,
} from "@/server/candidates/candidate.schema";
import {
  createCandidateProfile,
  getCandidateProfile,
  updateCandidateProfile,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const profile = await getCandidateProfile(user.userId);
    return Response.json({ success: true, data: profile });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = requireCandidate(req);
    const input = parseCreateCandidateProfile(await req.json(), user.userId);
    const profile = await createCandidateProfile(input);
    return Response.json({ success: true, data: profile }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = requireCandidate(req);
    const input = parseUpdateCandidateProfile(await req.json());
    const profile = await updateCandidateProfile(user.userId, input);
    return Response.json({ success: true, data: profile });
  } catch (error) {
    return handleApiError(error);
  }
}
