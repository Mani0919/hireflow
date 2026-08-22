import { withRateLimit } from "@/helpers/ratelimiewrapper";
import { parseLoginInput } from "@/server/auth/auth.schema";
import { login } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";
import { rateLimit } from "@/server/guards/rate-limit";


export const POST = withRateLimit(async (req: Request) => {
  try {
    const input = parseLoginInput(await req.json());

    const result = await login(input);

    return Response.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleApiError(error);
  }
});