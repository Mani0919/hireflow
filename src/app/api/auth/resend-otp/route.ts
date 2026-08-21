import { parseResendOtpInput } from "@/server/auth/auth.schema";
import { resendOTP } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";

export async function POST(req: Request) {
  try {
    const input = parseResendOtpInput(await req.json());
    const result = await resendOTP(input);
    return Response.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
