import { prisma } from "@/lib/prisma"
import { getCache, setCache, } from "../redis/redis-cache";


export async function DashBoard() {

    const cacheDate=await getCache("dashboard")
    if(cacheDate) {
        return cacheDate
    }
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

    await setCache("dashboard",{
        totalusers,
        totalcompanies,
        totaljobs,
        totalapplications,
        lastestuser
    },60)

    return {
        totalusers,
        totalcompanies,
        totaljobs,
        totalapplications,
        lastestuser
    };
}