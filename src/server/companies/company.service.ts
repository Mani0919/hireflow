import { prisma } from "@/lib/prisma";
import type { CreateCompanyInput, UpdateCompanyInput } from "./company.types";

export function listCompanies() {
  return prisma.company.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true, email: true, role: true } },
    },
  });
}

export function createCompany(input: CreateCompanyInput) {
  return prisma.company.create({ data: input });
}

export function getCompany(id: number) {
  return prisma.company.findUniqueOrThrow({ where: { id } ,include:{
    createdBy:true
  }});
}

export function updateCompany(id: number, input: UpdateCompanyInput) {
  return prisma.company.update({ where: { id }, data: input });
}

export function deleteCompany(id: number) {
  return prisma.company.delete({ where: { id } });
}
