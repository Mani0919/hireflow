import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { CreateCompanyInput, UpdateCompanyInput } from "./company.types";

export async function listCompanies(take: number, search: string, skip = 0) {
  const normalizedSearch = search.trim();
  const where: Prisma.CompanyWhereInput | undefined = normalizedSearch
    ? {
        name: {
          contains: normalizedSearch,
          mode: "insensitive",
        },
      }
    : undefined;

  const [list, count] = await prisma.$transaction([
    prisma.company.findMany({
      take,
      skip,
      where,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    }),
    prisma.company.count({ where }),
  ]);

  return { list, count };
}

export function createCompany(input: CreateCompanyInput) {
  return prisma.company.create({ data: input });
}

export function getCompany(id: number) {
  return prisma.company.findUniqueOrThrow({
    where: { id }, include: {
      createdBy: true
    }
  });
}

export function updateCompany(id: number, input: UpdateCompanyInput) {
  return prisma.company.update({ where: { id }, data: input });
}

export function deleteCompany(id: number) {
  return prisma.company.delete({ where: { id } });
}
