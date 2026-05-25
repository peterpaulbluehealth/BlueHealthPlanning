import { AppError } from "../../lib/errors";
import * as usersRepo from "./users.repository";
import type { UserRole } from "../../generated/prisma/client";

export function listUsers() {
  return usersRepo.findAll();
}

export async function getUser(id: string) {
  const user = await usersRepo.findById(id);
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");
  return user;
}

export async function changeRole(adminId: string, targetId: string, role: UserRole) {
  if (adminId === targetId) {
    throw new AppError(400, "BAD_REQUEST", "Admins cannot change their own role");
  }
  const target = await usersRepo.findById(targetId);
  if (!target) throw new AppError(404, "NOT_FOUND", "User not found");
  return usersRepo.updateRole(targetId, role);
}

export async function updateProfile(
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
  const user = await usersRepo.findById(userId);
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");
  return usersRepo.upsertStaffProfile(userId, data);
}
