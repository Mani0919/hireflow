import { parseApplicationId } from "@/server/applications/application.schema";
import { getAdminApplication } from "@/server/applications/application.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

type ApplicationContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: ApplicationContext) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const application = await getAdminApplication(
      parseApplicationId((await params).id),
      user,
    );

    return Response.json({ success: true, data: application });
  } catch (error) {
    return handleApiError(error);
  }
}
