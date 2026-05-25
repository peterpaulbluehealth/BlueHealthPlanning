import { prisma } from "../../lib/prisma";

export function findAll(filters: {
  scheduleId?: string;
  userId?: string;
  date?: Date;
}) {
  return prisma.assignment.findMany({
    where: {
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.scheduleId || filters.date
        ? {
            shiftInstance: {
              ...(filters.scheduleId ? { scheduleId: filters.scheduleId } : {}),
              ...(filters.date ? { date: filters.date } : {}),
            },
          }
        : {}),
    },
    include: {
      user: true,
      shiftInstance: {
        include: { shiftTemplate: true },
      },
    },
    orderBy: { shiftInstance: { date: "asc" } },
  });
}

export function findById(id: string) {
  return prisma.assignment.findUnique({
    where: { id },
    include: {
      user: true,
      shiftInstance: {
        include: { shiftTemplate: true },
      },
    },
  });
}

export function create(data: {
  shiftInstanceId: string;
  userId: string;
  isBackup?: boolean;
  isTraining?: boolean;
  overrideWarning?: string | null;
  hours: number;
}) {
  return prisma.assignment.create({
    data: {
      shiftInstanceId: data.shiftInstanceId,
      userId: data.userId,
      isBackup: data.isBackup ?? false,
      isTraining: data.isTraining ?? false,
      overrideWarning: data.overrideWarning ?? null,
      hours: data.hours,
    },
    include: {
      user: true,
      shiftInstance: {
        include: { shiftTemplate: true },
      },
    },
  });
}

export function update(
  id: string,
  data: {
    isBackup?: boolean;
    isTraining?: boolean;
    overrideWarning?: string | null;
    hours?: number;
  },
) {
  return prisma.assignment.update({
    where: { id },
    data,
    include: {
      user: true,
      shiftInstance: {
        include: { shiftTemplate: true },
      },
    },
  });
}

export async function remove(id: string) {
  await prisma.assignment.delete({ where: { id } });
}

export async function getWeeklyHours(
  userId: string,
  weekStart: Date,
  weekEnd: Date,
): Promise<number> {
  const assignments = await prisma.assignment.findMany({
    where: {
      userId,
      shiftInstance: {
        date: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
    },
    select: { hours: true },
  });
  return assignments.reduce((sum, a) => sum + (a.hours ?? 0), 0);
}
