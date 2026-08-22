import { prisma } from "@/lib/prisma"


export async function DashBoard() {
    const [
        totalusers,
        totalcompanies,
        totaljobs,
        totalapplications,
        lastestuser
    ] = await prisma.$transaction([
        prisma.user.count(),
        prisma.company.count(),
        prisma.job.count(),
        prisma.application.count(),
        prisma.user.findMany({
            where:{
              role:"CANDIDATE"
            },
            orderBy:{
                createdAt:"desc"
            },
            take:10,
            select:{
                name:true,
                email:true,
                isActive:true,
                isVerified:true,
                createdAt:true
            }
        })
    ]);

    return {
        totalusers,
        totalcompanies,
        totaljobs,
        totalapplications,
        lastestuser
    };
}