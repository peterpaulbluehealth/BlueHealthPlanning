import { prisma } from "../../lib/prisma";

export function create(data: {
  scheduleId: string;
  shiftTemplateId: string;
  date: Date;
  isOpen?: boolean;
  notes?: string | null;
}) {
  return prisma.shiftInstance.create({
    data: {
      scheduleId: data.scheduleId,
      shiftTemplateId: data.shiftTemplateId,
      date: data.date,
      isOpen: data.isOpen ?? true,
      notes: data.notes ?? null,
    },
    include: { shiftTemplate: true },
  });
}

export function update(
  id: string,
  data: {
    date?: Date;
    isOpen?: boolean;
    notes?: string | null;
  },
) {
  return prisma.shiftInstance.update({
    where: { id },
    data,
    include: { shiftTemplate: true },
  });
}

export async function remove(id: string) {
  await prisma.shiftInstance.delete({ where: { id } });
}

export function findBySchedule(scheduleId: string) {
  return prisma.shiftInstance.findMany({
    where: { scheduleId },
    include: {
      assignments: {
        include: { user: true },
      },
      shiftTemplate: true,
    },
    orderBy: { date: "asc" },
  });
}
