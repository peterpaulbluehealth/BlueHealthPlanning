import { prisma } from "../../lib/prisma";
import type { ScheduleStatus } from "../../generated/prisma/client";

export function findAll(filters: { locationId?: string; status?: ScheduleStatus }) {
  return prisma.schedule.findMany({
    where: {
      ...(filters.locationId ? { locationId: filters.locationId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: { location: true },
    orderBy: { startDate: "desc" },
  });
}

export function findById(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    include: {
      location: true,
      shiftInstances: {
        include: {
          assignments: {
            include: { user: true },
          },
          shiftTemplate: true,
        },
        orderBy: { date: "asc" },
      },
    },
  });
}

export function create(data: {
  locationId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  createdById: string;
  notes?: string | null;
}) {
  return prisma.schedule.create({
    data: {
      locationId: data.locationId,
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      createdById: data.createdById,
      notes: data.notes ?? null,
      status: "DRAFT",
    },
    include: { location: true },
  });
}

export function update(
  id: string,
  data: {
    name?: string;
    startDate?: Date;
    endDate?: Date;
    notes?: string | null;
  },
) {
  return prisma.schedule.update({
    where: { id },
    data,
    include: { location: true },
  });
}

export function publish(id: string) {
  return prisma.schedule.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
    include: { location: true },
  });
}

export async function remove(id: string) {
  await prisma.schedule.delete({ where: { id } });
}
