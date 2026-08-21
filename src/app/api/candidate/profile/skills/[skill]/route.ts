import { requireCandidate } from "@/server/candidates/candidate.guard";
import {
  getCandidateProfile,
  updateCandidateProfile,
} from "@/server/candidates/candidate.service";
import { ApiError, handleApiError } from "@/server/errors/api-error";

type SkillContext = { params: Promise<{ skill: string }> };

export async function DELETE(req: Request, { params }: SkillContext) {
  try {
    const user = requireCandidate(req);
    const skill = (await params).skill.trim().toLowerCase();
    const profile = await getCandidateProfile(user.userId);
    const skills = profile.skills.filter((item) => item.toLowerCase() !== skill);

    if (skills.length === profile.skills.length) {
      throw new ApiError(404, "Skill not found");
    }

    const updatedProfile = await updateCandidateProfile(user.userId, { skills });
    return Response.json({ success: true, data: updatedProfile.skills });
  } catch (error) {
    return handleApiError(error);
  }
}
