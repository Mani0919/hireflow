import { parseCreateCompany } from "@/server/companies/company.schema";
import {
  createCompany,
  listCompanies,
} from "@/server/companies/company.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

export async function GET(req: Request) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const companies = await listCompanies();
    return Response.json({ success: true, data: companies });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const input = parseCreateCompany(await req.json(), user.userId);
    const company = await createCompany(input);
    return Response.json({ success: true, data: company }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
