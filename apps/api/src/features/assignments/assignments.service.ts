import { AppError } from "../../lib/errors";
import * as assignmentsRepo from "./assignments.repository";
import { prisma } from "../../lib/prisma";

export function listAssignments(filters: {
  scheduleId?: string;
  userId?: string;
  date?: Date;
}) {
  return assignmentsRepo.findAll(filters);
}

export async function createAssignment(data: {
  shiftInstanceId: string;
  userId: string;
  isBackup?: boolean;
  isTraining?: boolean;
  overrideWarning?: string | null;
  hours: number;
}): Promise<{ assignment: Awaited<ReturnType<typeof assignmentsRepo.create>>; warnings: string[] }> {
  const warnings: string[] = [];

  // Load shift instance to get date and shiftType
  const shiftInstance = await prisma.shiftInstance.findUnique({
    where: { id: data.shiftInstanceId },
    include: { shiftTemplate: true },
  });
  if (!shiftInstance) {
    throw new AppError(404, "NOT_FOUND", "Shift instance not found");
  }

  // Load user with staffProfile
  const user = await prisma.user.findUnique({
    where: { id: data.userId },
    include: { staffProfile: true },
  });
  if (!user) {
    throw new AppError(404, "NOT_FOUND", "User not found");
  }

  // Check availability for that date/shiftType
  const availability = await prisma.availabilityEntry.findFirst({
    where: {
      userId: data.userId,
      date: shiftInstance.date,
      shiftType: shiftInstance.shiftTemplate.shiftType,
    },
  });

  if (availability?.status === "ON_LEAVE") {
    warnings.push("User is marked as ON_LEAVE for this shift");
  } else if (availability?.status === "UNAVAILABLE") {
    warnings.push("User is marked as UNAVAILABLE for this shift");
  }

  // Check weekly hours
  if (user.staffProfile) {
    const shiftDate = new Date(shiftInstance.date);
    const dayOfWeek = shiftDate.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(shiftDate);
    weekStart.setDate(shiftDate.getDate() + mondayOffset);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const currentWeeklyHours = await assignmentsRepo.getWeeklyHours(
      data.userId,
      weekStart,
      weekEnd,
    );

    if (currentWeeklyHours + data.hours > user.staffProfile.maxHoursPerWeek) {
      warnings.push(
        `Assignment would exceed maxHoursPerWeek (${user.staffProfile.maxHoursPerWeek}h). Current: ${currentWeeklyHours}h, Adding: ${data.hours}h`,
      );
    }

    // ZERO_HOURS contract: minimum 4 hours per day
    if (user.staffProfile.contractType === "ZERO_HOURS" && data.hours < 4) {
      warnings.push("ZERO_HOURS contract requires minimum 4 hours per shift");
    }
  }

  const assignment = await assignmentsRepo.create(data);
  return { assignment, warnings };
}

export async function updateAssignment(
  id: string,
  data: {
    isBackup?: boolean;
    isTraining?: boolean;
    overrideWarning?: string | null;
    hours?: number;
  },
) {
  const existing = await assignmentsRepo.findById(id);
  if (!existing) throw new AppError(404, "NOT_FOUND", "Assignment not found");
  return assignmentsRepo.update(id, data);
}

export async function deleteAssignment(id: string) {
  const existing = await assignmentsRepo.findById(id);
  if (!existing) throw new AppError(404, "NOT_FOUND", "Assignment not found");
  return assignmentsRepo.remove(id);
}
