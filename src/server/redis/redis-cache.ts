import { redis } from "../queues/redis";

export async function getCache<T>(key: string): Promise<T | null> {
    const redisKey = `cache:${key}`;

    const cachedValue = await redis.get(redisKey);

    if (!cachedValue) {
        console.log(`Cache MISS: ${redisKey}`);
        return null;
    }

    const parsedValue = JSON.parse(cachedValue);

    console.log(`Cache HIT: ${redisKey}`, parsedValue);

    return parsedValue;
}

export async function setCache(
    key: string,
    value: any,
    ttlSeconds: number
) {
    const redisKey = `cache:${key}`;

    await redis.set(
        redisKey,
        JSON.stringify(value),
        "EX",
        ttlSeconds
    );

    console.log(`Cache SET: ${redisKey}`);
}


export async function redisCache(
    handler: (req: Request, ...args: any[]) => Promise<Response>,
    key: string,
    ttlSeconds: number
) {
    const cachedValue = await getCache(key);

    if (cachedValue) {
        return cachedValue;
    }

    const result = async (req: Request,...args: any[]) => {
        return await handler(req, ...args);
    }

    await setCache(key, result, ttlSeconds);

    return result;
}