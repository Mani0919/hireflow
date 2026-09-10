import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { AuthUser } from "@/server/auth/auth.types";
import { ApiError } from "@/server/errors/api-error";
import type { CreateCompanyInput, UpdateCompanyInput } from "./company.types";

function companyAccess(user?: AuthUser): Prisma.CompanyWhereInput {
  return user && user.role !== "ADMIN" ? { createdById: user.userId } : {};
}

export async function listCompanies(take: number, search: string, skip = 0, user?: AuthUser) {
  const normalizedSearch = search.trim();
  const where: Prisma.CompanyWhereInput = {
    ...companyAccess(user),
    ...(normalizedSearch
      ? {
        name: {
          contains: normalizedSearch,
          mode: "insensitive",
        },
      }
      : {}),
  };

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

export async function getCompany(id: number, user?: AuthUser) {
  const company = await prisma.company.findFirst({
    where: { id, ...companyAccess(user) }, include: {
      createdBy: true
    }
  });
  if (!company) throw new ApiError(404, "Company not found");
  return company;
}

export async function updateCompany(id: number, input: UpdateCompanyInput, user?: AuthUser) {
  await getCompany(id, user);
  return prisma.company.update({ where: { id }, data: input });
}

export async function deleteCompany(id: number, user?: AuthUser) {
  await getCompany(id, user);
  return prisma.company.delete({ where: { id } });
}
