import { prisma } from "../../lib/prisma";
import type { LeaveStatus } from "../../generated/prisma/client";

export function findAll(filters: { userId?: string; status?: LeaveStatus }) {
  return prisma.leaveRequest.findMany({
    where: {
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: { user: true, approvedBy: true },
    orderBy: { startDate: "desc" },
  });
}

export function findById(id: string) {
  return prisma.leaveRequest.findUnique({
    where: { id },
    include: { user: true, approvedBy: true },
  });
}

export function create(data: {
  userId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  note?: string | null;
  hours?: number;
}) {
  return prisma.leaveRequest.create({
    data: {
      userId: data.userId,
      startDate: data.startDate,
      endDate: data.endDate,
      type: data.type as import("../../generated/prisma/client").LeaveType,
      status: "PENDING",
      note: data.note ?? null,
      hours: data.hours ?? null,
    },
    include: { user: true, approvedBy: true },
  });
}

export function approve(id: string, approverId: string) {
  return prisma.leaveRequest.update({
    where: { id },
    data: {
      status: "APPROVED",
      approvedById: approverId,
      approvedAt: new Date(),
    },
    include: { user: true, approvedBy: true },
  });
}

export function reject(id: string, approverId: string) {
  return prisma.leaveRequest.update({
    where: { id },
    data: {
      status: "REJECTED",
      approvedById: approverId,
      approvedAt: new Date(),
    },
    include: { user: true, approvedBy: true },
  });
}

export async function remove(id: string) {
  await prisma.leaveRequest.delete({ where: { id } });
}
