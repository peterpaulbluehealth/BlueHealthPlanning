import { prisma } from "../../lib/prisma";
import type { UserRole } from "../../generated/prisma/client";

export function findAll() {
  return prisma.user.findMany({
    include: { staffProfile: true },
    orderBy: { createdAt: "asc" },
  });
}

export function findById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: { staffProfile: true },
  });
}

export function updateRole(id: string, role: UserRole) {
  return prisma.user.update({
    where: { id },
    data: { role },
    include: { staffProfile: true },
  });
}

export function upsertStaffProfile(
  userId: string,
  data: {
    contractType?: string;
    maxHoursPerWeek?: number;
    locationId?: string | null;
    preferredShifts?: string | null;
    notes?: string | null;
    holidayBalance?: number;
    holidayAccrued?: number;
    startDate?: Date | null;
  },
) {
  return prisma.staffProfile.upsert({
    where: { userId },
    create: {
      userId,
      contractType: (data.contractType as import("../../generated/prisma/client").ContractType) ?? "FIXED_FULL_TIME",
      maxHoursPerWeek: data.maxHoursPerWeek ?? 40,
      locationId: data.locationId ?? undefined,
      preferredShifts: data.preferredShifts ?? "[]",
      notes: data.notes ?? null,
      holidayBalance: data.holidayBalance ?? 0,
      holidayAccrued: data.holidayAccrued ?? 0,
      startDate: data.startDate ?? null,
    },
    update: {
      contractType: data.contractType
        ? (data.contractType as import("../../generated/prisma/client").ContractType)
        : undefined,
      maxHoursPerWeek: data.maxHoursPerWeek,
      locationId: data.locationId ?? undefined,
      preferredShifts: data.preferredShifts ?? undefined,
      notes: data.notes,
      holidayBalance: data.holidayBalance,
      holidayAccrued: data.holidayAccrued,
      startDate: data.startDate,
    },
  });
}

export function deactivate(id: string) {
  return prisma.user.update({
    where: { id },
    data: { isActive: false },
    include: { staffProfile: true },
  });
}
