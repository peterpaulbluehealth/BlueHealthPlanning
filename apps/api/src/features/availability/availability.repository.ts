import { prisma } from "../../lib/prisma";
import type { AvailabilityStatus, ShiftType } from "../../generated/prisma/client";

export function findAll(filters: { userId?: string; dateFrom?: Date; dateTo?: Date }) {
  return prisma.availabilityEntry.findMany({
    where: {
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.dateFrom || filters.dateTo
        ? {
            date: {
              ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
              ...(filters.dateTo ? { lte: filters.dateTo } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ date: "asc" }, { shiftType: "asc" }],
  });
}

export function findById(id: string) {
  return prisma.availabilityEntry.findUnique({ where: { id } });
}

/**
 * Create or update an availability entry.
 * No compound unique constraint in schema, so we do a findFirst + upsert manually.
 */
export async function upsert(
  userId: string,
  date: Date,
  shiftType: ShiftType | null,
  data: { status: AvailabilityStatus; note?: string | null },
) {
  const existing = await prisma.availabilityEntry.findFirst({
    where: { userId, date, shiftType: shiftType ?? undefined },
  });

  if (existing) {
    return prisma.availabilityEntry.update({
      where: { id: existing.id },
      data: { status: data.status, note: data.note ?? null },
    });
  }

  return prisma.availabilityEntry.create({
    data: {
      userId,
      date,
      shiftType: shiftType ?? undefined,
      status: data.status,
      note: data.note ?? null,
    },
  });
}

export async function remove(id: string) {
  await prisma.availabilityEntry.delete({ where: { id } });
}

export function findForUser(userId: string, dateFrom: Date, dateTo: Date) {
  return prisma.availabilityEntry.findMany({
    where: {
      userId,
      date: { gte: dateFrom, lte: dateTo },
    },
    orderBy: [{ date: "asc" }, { shiftType: "asc" }],
  });
}
