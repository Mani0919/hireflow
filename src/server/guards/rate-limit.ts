import { ApiError } from "../errors/api-error"
import { redis } from "../queues/redis"



export async function rateLimit(
    key: string,
    limit: number,
    windowSeconds: number
) {
    const radiskey = `rate-limit:${key}`

    const count = await redis.incr(radiskey)

    if (count === 1) {
        await redis.expire(radiskey, windowSeconds)
    }

    if (count > limit) {
        throw new ApiError(
            429,
            "Too many requests. Please try again later."
        );
    }

    return {
        success:count<=limit,
        count,
        remaining:Math.max(0, limit - count),
    }
}