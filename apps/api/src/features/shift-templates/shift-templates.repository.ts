import { prisma } from "../../lib/prisma";
import type { ShiftType } from "../../generated/prisma/client";

export function findAll(locationId?: string) {
  return prisma.shiftTemplate.findMany({
    where: locationId ? { locationId } : undefined,
    orderBy: [{ locationId: "asc" }, { shiftType: "asc" }],
  });
}

export function findById(id: string) {
  return prisma.shiftTemplate.findUnique({ where: { id } });
}

export function create(data: {
  locationId: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  isActive?: boolean;
  minDoctors?: number;
  minNurses?: number;
  minFrontDesk?: number;
}) {
  return prisma.shiftTemplate.create({
    data: {
      locationId: data.locationId,
      shiftType: data.shiftType,
      startTime: data.startTime,
      endTime: data.endTime,
      isActive: data.isActive ?? true,
      minDoctors: data.minDoctors ?? 1,
      minNurses: data.minNurses ?? 1,
      minFrontDesk: data.minFrontDesk ?? 1,
    },
  });
}

export function update(
  id: string,
  data: {
    shiftType?: ShiftType;
    startTime?: string;
    endTime?: string;
    isActive?: boolean;
    minDoctors?: number;
    minNurses?: number;
    minFrontDesk?: number;
  },
) {
  return prisma.shiftTemplate.update({ where: { id }, data });
}

export async function remove(id: string) {
  await prisma.shiftTemplate.delete({ where: { id } });
}
