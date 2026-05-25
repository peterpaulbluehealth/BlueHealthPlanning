import { prisma } from "../../lib/prisma";

export function findAll() {
  return prisma.location.findMany({ orderBy: { name: "asc" } });
}

export function findById(id: string) {
  return prisma.location.findUnique({ where: { id } });
}

export function create(data: { name: string; address?: string | null; isActive?: boolean }) {
  return prisma.location.create({
    data: {
      name: data.name,
      address: data.address ?? null,
      isActive: data.isActive ?? true,
    },
  });
}

export function update(
  id: string,
  data: { name?: string; address?: string | null; isActive?: boolean },
) {
  return prisma.location.update({ where: { id }, data });
}
