import { prisma } from "@/lib/prisma";
import { ApiError } from "../errors/api-error";



export async function CreateJob(payload: any) {
    return await prisma.job.create({ data: payload })
}

export async function GetJobs() {
    return await prisma.job.findMany({
        include: {
            company: true,
            CreatedUser: true
        }
    })
}

export async function getJob(id: any) {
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

export async function deleteJob(id: any) {
    const isJobExits = await getJob(id)
    return await prisma.job.delete({
        where: {
            id: id
        }
    })
}

export async function UpdateJob(payload: any, id: any) {
    await getJob(Number(id))
    return prisma.job.update({
        where: {
            id: Number(id)
        },
        data: payload
    })
}

export async function UpdateJobStatus(status:any,id:any)
{
    await getJob(id)
    return prisma.job.update({
        where:{
            id:id
        },
        data:{
            status:status
        }
    })
}