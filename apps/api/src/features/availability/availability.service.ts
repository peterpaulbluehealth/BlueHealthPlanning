import { AppError } from "../../lib/errors";
import * as availabilityRepo from "./availability.repository";
import type { AvailabilityStatus, ShiftType } from "../../generated/prisma/client";

export function listAvailability(
  requesterId: string,
  requesterRole: string,
  filters: { userId?: string; dateFrom?: Date; dateTo?: Date },
) {
  // Non-admins can only see their own availability
  const effectiveFilters =
    requesterRole !== "ADMIN" ? { ...filters, userId: requesterId } : filters;
  return availabilityRepo.findAll(effectiveFilters);
}

export function setAvailability(
  userId: string,
  data: {
    date: Date;
    shiftType: ShiftType;
    status: AvailabilityStatus;
    note?: string | null;
  },
) {
  return availabilityRepo.upsert(userId, data.date, data.shiftType, {
    status: data.status,
    note: data.note,
  });
}

export async function deleteAvailability(
  requesterId: string,
  requesterRole: string,
  entryId: string,
) {
  const entry = await availabilityRepo.findById(entryId);
  if (!entry) throw new AppError(404, "NOT_FOUND", "Availability entry not found");
  if (requesterRole !== "ADMIN" && entry.userId !== requesterId) {
    throw new AppError(403, "FORBIDDEN", "Cannot delete another user's availability");
  }
  return availabilityRepo.remove(entryId);
}
