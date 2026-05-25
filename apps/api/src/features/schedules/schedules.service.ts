import { AppError } from "../../lib/errors";
import * as schedulesRepo from "./schedules.repository";
import type { ScheduleStatus } from "../../generated/prisma/client";

export function listSchedules(
  userId: string,
  userRole: string,
  filters: { locationId?: string; status?: ScheduleStatus },
) {
  // Non-admins only see PUBLISHED schedules
  const effectiveFilters =
    userRole !== "ADMIN" ? { ...filters, status: "PUBLISHED" as ScheduleStatus } : filters;
  return schedulesRepo.findAll(effectiveFilters);
}

export async function getSchedule(id: string, userId: string, userRole: string) {
  const schedule = await schedulesRepo.findById(id);
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");
  if (userRole !== "ADMIN" && schedule.status !== "PUBLISHED") {
    throw new AppError(403, "FORBIDDEN", "Schedule is not published");
  }
  return schedule;
}

export function createSchedule(
  userId: string,
  data: {
    locationId: string;
    name: string;
    startDate: Date;
    endDate: Date;
    notes?: string | null;
  },
) {
  return schedulesRepo.create({ ...data, createdById: userId });
}

export async function updateSchedule(
  id: string,
  data: {
    name?: string;
    startDate?: Date;
    endDate?: Date;
    notes?: string | null;
  },
) {
  const schedule = await schedulesRepo.findById(id);
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");
  return schedulesRepo.update(id, data);
}

export async function publishSchedule(id: string) {
  const schedule = await schedulesRepo.findById(id);
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");
  return schedulesRepo.publish(id);
}

export async function deleteSchedule(id: string) {
  const schedule = await schedulesRepo.findById(id);
  if (!schedule) throw new AppError(404, "NOT_FOUND", "Schedule not found");
  if (schedule.status !== "DRAFT") {
    throw new AppError(400, "BAD_REQUEST", "Only DRAFT schedules can be deleted");
  }
  return schedulesRepo.remove(id);
}
