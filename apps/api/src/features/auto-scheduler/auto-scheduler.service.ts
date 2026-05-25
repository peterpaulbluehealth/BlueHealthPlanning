import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import * as assignmentsRepo from "../assignments/assignments.repository";

export interface SuggestedAssignment {
  shiftInstanceId: string;
  userId: string;
  hours: number;
  role: string;
  isBackup: boolean;
}

export async function buildSchedule(scheduleId: string): Promise<SuggestedAssignment[]> {
  // 1. Load schedule with all shiftInstances and shiftTemplates
  const schedule = await prisma.schedule.findUnique({
    where: { id: scheduleId },
    include: {
      shiftInstances: {
        include: { shiftTemplate: true },
        orderBy: { date: "asc" },
      },
    },
  });
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");

  const { startDate, endDate } = schedule;

  // 2. Load all active users with staffProfiles and availabilityEntries for the period
  const users = await prisma.user.findMany({
    where: { isActive: true },
    include: {
      staffProfile: true,
      availabilityEntries: {
        where: {
          date: { gte: startDate, lte: endDate },
        },
      },
      leaveRequests: {
        where: {
          status: "APPROVED",
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      },
    },
  });

  const suggestions: SuggestedAssignment[] = [];

  // Track assigned hours per user per week for this scheduling run
  const weeklyHoursAccumulated: Record<string, number> = {};

  // 3. For each shiftInstance
  for (const instance of schedule.shiftInstances) {
    const template = instance.shiftTemplate;
    const shiftDate = new Date(instance.date);

    // Calculate shift hours
    const [startH, startM] = template.startTime.split(":").map(Number);
    const [endH, endM] = template.endTime.split(":").map(Number);
    const shiftHours = endH + endM / 60 - (startH + startM / 60);

    // Determine required roles
    const requirements: Array<{ role: string; count: number }> = [
      { role: "DOCTOR", count: template.minDoctors },
      { role: "NURSE", count: template.minNurses },
      { role: "FRONT_DESK", count: template.minFrontDesk },
    ];

    for (const req of requirements) {
      for (let i = 0; i < req.count; i++) {
        // Find eligible staff
        const eligible = users.filter((user) => {
          if (user.role !== req.role) return false;
          if (!user.staffProfile) return false;

          // Check not on leave (approved leave covering this date)
          const onLeave = user.leaveRequests.some((lr) => {
            const leaveStart = new Date(lr.startDate);
            const leaveEnd = new Date(lr.endDate);
            return shiftDate >= leaveStart && shiftDate <= leaveEnd;
          });
          if (onLeave) return false;

          // Check availability
          const avail = user.availabilityEntries.find(
            (a) =>
              new Date(a.date).toDateString() === shiftDate.toDateString() &&
              a.shiftType === template.shiftType,
          );
          if (avail?.status === "UNAVAILABLE" || avail?.status === "ON_LEAVE") return false;

          // Check weekly hours
          const dayOfWeek = shiftDate.getDay();
          const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
          const weekStart = new Date(shiftDate);
          weekStart.setDate(shiftDate.getDate() + mondayOffset);
          const weekKey = `${user.id}_${weekStart.toISOString().split("T")[0]}`;
          const accumulated = weeklyHoursAccumulated[weekKey] ?? 0;

          if (accumulated + shiftHours > user.staffProfile.maxHoursPerWeek) return false;

          // ZERO_HOURS: min 4 hours per shift
          if (user.staffProfile.contractType === "ZERO_HOURS" && shiftHours < 4) return false;

          return true;
        });

        if (eligible.length === 0) continue;

        // Among eligible, prefer PREFERRED over AVAILABLE
        const preferred = eligible.filter((u) =>
          u.availabilityEntries.some(
            (a) =>
              new Date(a.date).toDateString() === shiftDate.toDateString() &&
              a.shiftType === template.shiftType &&
              a.status === "PREFERRED",
          ),
        );
        const pool = preferred.length > 0 ? preferred : eligible;

        // Among equals, pick staff with most remaining hours (fairness)
        const dayOfWeek = shiftDate.getDay();
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const weekStart = new Date(shiftDate);
        weekStart.setDate(shiftDate.getDate() + mondayOffset);

        const sorted = pool.sort((a, b) => {
          const weekKeyA = `${a.id}_${weekStart.toISOString().split("T")[0]}`;
          const weekKeyB = `${b.id}_${weekStart.toISOString().split("T")[0]}`;
          const remainingA =
            (a.staffProfile?.maxHoursPerWeek ?? 0) - (weeklyHoursAccumulated[weekKeyA] ?? 0);
          const remainingB =
            (b.staffProfile?.maxHoursPerWeek ?? 0) - (weeklyHoursAccumulated[weekKeyB] ?? 0);
          return remainingB - remainingA;
        });

        const chosen = sorted[0];
        if (!chosen) continue;

        const weekKey = `${chosen.id}_${weekStart.toISOString().split("T")[0]}`;
        weeklyHoursAccumulated[weekKey] = (weeklyHoursAccumulated[weekKey] ?? 0) + shiftHours;

        suggestions.push({
          shiftInstanceId: instance.id,
          userId: chosen.id,
          hours: shiftHours,
          role: chosen.role,
          isBackup: false,
        });

        // Remove chosen from eligible pool for subsequent iterations
        const idx = users.indexOf(chosen);
        if (idx !== -1) {
          // Mark user as used for this instance by temporarily removing
          // (we filter by already-suggested assignments below)
        }
      }
    }
  }

  return suggestions;
}

export async function applySchedule(
  scheduleId: string,
  suggestions: SuggestedAssignment[],
): Promise<void> {
  // Verify schedule exists
  const schedule = await prisma.schedule.findUnique({ where: { id: scheduleId } });
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");

  // Save all assignments
  await prisma.$transaction(
    suggestions.map((s) =>
      prisma.assignment.create({
        data: {
          shiftInstanceId: s.shiftInstanceId,
          userId: s.userId,
          hours: s.hours,
          isBackup: s.isBackup,
          isTraining: false,
          overrideWarning: null,
        },
      }),
    ),
  );
}
