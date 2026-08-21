import { requireCandidate } from "@/server/candidates/candidate.guard";
import { parseResume } from "@/server/candidates/candidate.schema";
import {
  getCandidateProfile,
  updateCandidateProfile,
} from "@/server/candidates/candidate.service";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: Request) {
  try {
    const user = requireCandidate(req);
    const profile = await getCandidateProfile(user.userId);
    return Response.json({ success: true, data: { resume: profile.resume } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = requireCandidate(req);
    const resume = parseResume(await req.json());
    const profile = await updateCandidateProfile(user.userId, {
      resume,
    });
    return Response.json({ success: true, data: { resume: profile.resume } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = requireCandidate(req);
    await updateCandidateProfile(user.userId, { resume: null });
    return Response.json({ success: true, message: "Resume removed" });
  } catch (error) {
    return handleApiError(error);
  }
}
