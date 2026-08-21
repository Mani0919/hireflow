import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import {
  parseFeedbackId,
  parseInterviewId,
  parseUpdateFeedback,
} from "@/server/interviews/interview.schema";
import { updateFeedback } from "@/server/interviews/interview.service";

type FeedbackContext = {
  params: Promise<{ id: string; feedbackId: string }>;
};

export async function PUT(req: Request, { params }: FeedbackContext) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");

    const routeParams = await params;
    const interviewId = parseInterviewId(routeParams.id);
    const feedbackId = parseFeedbackId(routeParams.feedbackId);
    const input = parseUpdateFeedback(await req.json());
    const feedback = await updateFeedback(
      input,
      interviewId,
      feedbackId,
      user,
    );

    return Response.json({
      success: true,
      message: "Feedback updated successfully",
      data: feedback,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
