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
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10));
    const search = searchParams.get("search") ?? "";
    const skip = (page - 1) * limit;
    const user = authenticate(req);
    authorize(user, "ADMIN", "RECRUITER");
    const { list, count } = await listCompanies(limit, search, skip, user);
    return Response.json({
      success: true,
      data: list,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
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
