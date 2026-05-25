import { AppError } from "../../lib/errors";
import * as leaveRepo from "./leave.repository";
import type { LeaveStatus, LeaveType } from "../../generated/prisma/client";

export function listLeave(
  requesterId: string,
  requesterRole: string,
  filters: { userId?: string; status?: LeaveStatus },
) {
  // Non-admins can only see their own leave
  const effectiveFilters =
    requesterRole !== "ADMIN" ? { ...filters, userId: requesterId } : filters;
  return leaveRepo.findAll(effectiveFilters);
}

export function submitLeave(
  userId: string,
  data: {
    startDate: Date;
    endDate: Date;
    type: LeaveType;
    note?: string | null;
    hours?: number;
  },
) {
  return leaveRepo.create({ ...data, userId });
}

export async function approveLeave(adminId: string, leaveId: string) {
  const leave = await leaveRepo.findById(leaveId);
  if (!leave) throw new AppError(404, "NOT_FOUND", "Leave request not found");
  if (leave.status !== "PENDING") {
    throw new AppError(400, "BAD_REQUEST", "Only PENDING leave can be approved");
  }
  return leaveRepo.approve(leaveId, adminId);
}

export async function rejectLeave(adminId: string, leaveId: string) {
  const leave = await leaveRepo.findById(leaveId);
  if (!leave) throw new AppError(404, "NOT_FOUND", "Leave request not found");
  if (leave.status !== "PENDING") {
    throw new AppError(400, "BAD_REQUEST", "Only PENDING leave can be rejected");
  }
  return leaveRepo.reject(leaveId, adminId);
}

export async function cancelLeave(userId: string, leaveId: string) {
  const leave = await leaveRepo.findById(leaveId);
  if (!leave) throw new AppError(404, "NOT_FOUND", "Leave request not found");
  if (leave.userId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Cannot cancel another user's leave");
  }
  if (leave.status !== "PENDING") {
    throw new AppError(400, "BAD_REQUEST", "Only PENDING leave can be cancelled");
  }
  return leaveRepo.remove(leaveId);
}
