import { parseRegisterInput } from "@/server/auth/auth.schema";
import { register } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";

export async function POST(req: Request) {
  try {
    const input = parseRegisterInput(await req.json());
    const user = await register(input);
    return Response.json({ success: true, data: user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
