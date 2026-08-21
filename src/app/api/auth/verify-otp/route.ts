import { parseVerifyOtpInput } from "@/server/auth/auth.schema";
import { verifyOtp } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";

export async function POST(req: Request) {
  try {
    const input = parseVerifyOtpInput(await req.json());
    const result = await verifyOtp(input);
    return Response.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
