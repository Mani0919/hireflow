import { prisma } from "@/lib/prisma";
import { ApiError } from "../errors/api-error";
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
) {
    const normalizedSearch = search.trim();
    const where: Prisma.JobWhereInput = {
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

export async function getJob(id: number) {
    const job = await prisma.job.findUnique({
        where: {
            id: id
        },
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

export async function deleteJob(id: number) {
    await getJob(id)
    return await prisma.job.delete({
        where: {
            id: id
        }
    })
}

export async function UpdateJob(payload: UpdateJobInput, id: number | string) {
    await getJob(Number(id))
    return prisma.job.update({
        where: {
            id: Number(id)
        },
        data: payload
    })
}

export async function UpdateJobStatus(status: JobStatus, id: number) {
    await getJob(id)
    return prisma.job.update({
        where: {
            id: id
        },
        data: {
            status: status
        }
    })
}
