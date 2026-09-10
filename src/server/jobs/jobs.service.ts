import { prisma } from "@/lib/prisma";
import { ApiError } from "../errors/api-error";
import type { AuthUser } from "../auth/auth.types";
import type { Prisma } from "@/generated/prisma/client";
import type {
    CreateJobInput,
    JobStatus,
    UpdateJobInput,
} from "./job.schema";



export async function CreateJob(payload: CreateJobInput) {
    return await prisma.job.create({ data: payload })
}

export async function GetJobs(
    limit: number,
    skip: number,
    search: string,
    status?: JobStatus,
    user?: AuthUser,
) {
    const normalizedSearch = search.trim();
    const where: Prisma.JobWhereInput = {
        ...(user && user.role !== "ADMIN" && { createdById: user.userId }),
        ...(status && { status }),
        ...(normalizedSearch && {
            OR: [
                {
                    title: {
                        contains: normalizedSearch,
                        mode: "insensitive",
                    },
                },
                {
                    description: {
                        contains: normalizedSearch,
                        mode: "insensitive",
                    },
                },
                {
                    location: {
                        contains: normalizedSearch,
                        mode: "insensitive",
                    },
                },
                {
                    company: {
                        name: {
                            contains: normalizedSearch,
                            mode: "insensitive",
                        },
                    },
                },
            ],
        }),
    };

    const [list, count] = await prisma.$transaction([
        prisma.job.findMany({
            take: limit,
            skip: skip,
            where,
            orderBy: { createdAt: "desc" },
            include: {
                company: true,
                CreatedUser: true
            }
        }),
        prisma.job.count({ where })
    ])

    return { list, count };
}

export async function getJob(id: number, user?: AuthUser) {
    const job = await prisma.job.findUnique({
        where: { id: id, ...(user && user.role !== "ADMIN" && { createdById: user.userId }) },
        include: {
            company: true,
            CreatedUser: true
        }
    })
    if (!job) {
        throw new ApiError(404, "Job not found")
    }

    return job
}

export async function deleteJob(id: number, user?: AuthUser) {
    await getJob(id, user)
    return await prisma.job.delete({
        where: {
            id: id
        }
    })
}

export async function UpdateJob(payload: UpdateJobInput, id: number | string, user?: AuthUser) {
    await getJob(Number(id), user)
    return prisma.job.update({
        where: {
            id: Number(id)
        },
        data: payload
    })
}

export async function UpdateJobStatus(status: JobStatus, id: number, user?: AuthUser) {
    await getJob(id, user)
    return prisma.job.update({
        where: {
            id: id
        },
        data: {
            status: status
        }
    })
}
