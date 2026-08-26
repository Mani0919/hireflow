import { rateLimit } from "@/server/guards/rate-limit"
import { getClientIp } from "./getclientip"


export function withRateLimit(
    handler: (req: Request, ...args: any[]) => Promise<Response>,
    limit?:number,
    windowSeconds?:number
) {

    return async (req: Request, ...args: any[]) => {
        const ip = getClientIp(req)
        const result = await rateLimit(ip, limit??100, windowSeconds??60)
        if (!result.success) {
            return Response.json(
                {
                    success: false,
                    message: "Too many requests",
                },
                { status: 429 }
            );
        }

        return handler(req, ...args);

    }

}