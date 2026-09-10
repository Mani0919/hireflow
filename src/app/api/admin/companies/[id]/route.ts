import {
  parseCompanyId,
  parseUpdateCompany,
} from "@/server/companies/company.schema";
import {
  deleteCompany,
  getCompany,
  updateCompany,
} from "@/server/companies/company.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";

type CompanyContext = { params: Promise<{ id: string }> };

function requireAdmin(req: Request) {
  const user = authenticate(req);
  authorize(user, "ADMIN", "RECRUITER");
  return user;
}

export async function GET(req: Request, { params }: CompanyContext) {
  try {
    const user = requireAdmin(req);
    const company = await getCompany(parseCompanyId((await params).id), user);
    return Response.json({ success: true, data: company });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request, { params }: CompanyContext) {
  try {
    const user = requireAdmin(req);
    const id = parseCompanyId((await params).id);
    const input = parseUpdateCompany(await req.json());
    const company = await updateCompany(id, input, user);
    return Response.json({ success: true, data: company });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: CompanyContext) {
  try {
    const user = requireAdmin(req);
    const company = await deleteCompany(parseCompanyId((await params).id), user);
    return Response.json({ success: true, data: company });
  } catch (error) {
    return handleApiError(error);
  }
}
