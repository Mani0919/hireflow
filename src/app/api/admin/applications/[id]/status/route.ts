import {
  parseApplicationId,
  parseApplicationStatus,
} from "@/server/applications/application.schema";
import { updateAdminApplicationStatus } from "@/server/applications/application.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

type ApplicationContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: ApplicationContext) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const id = parseApplicationId((await params).id);
    const status = parseApplicationStatus(await req.json());
    const application = await updateAdminApplicationStatus(id, status, user);

    return Response.json({
      success: true,
      message: "Application status updated",
      data: application,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
