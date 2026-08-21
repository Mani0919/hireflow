import { listAdminApplications } from "@/server/applications/application.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

export async function GET(req: Request) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const applications = await listAdminApplications(user);

    return Response.json({ success: true, data: applications });
  } catch (error) {
    return handleApiError(error);
  }
}
