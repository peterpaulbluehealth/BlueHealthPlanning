import { AppError } from "../../lib/errors";
import * as shiftInstancesRepo from "./shift-instances.repository";

export function createShiftInstance(data: {
  scheduleId: string;
  shiftTemplateId: string;
  date: Date;
  isOpen?: boolean;
  notes?: string | null;
}) {
  return shiftInstancesRepo.create(data);
}

export async function updateShiftInstance(
  id: string,
  data: {
    date?: Date;
    isOpen?: boolean;
    notes?: string | null;
  },
) {
  return shiftInstancesRepo.update(id, data);
}

export async function deleteShiftInstance(id: string) {
  try {
    await shiftInstancesRepo.remove(id);
  } catch {
    throw new AppError(404, "NOT_FOUND", "Shift instance not found");
  }
}

export function listBySchedule(scheduleId: string) {
  return shiftInstancesRepo.findBySchedule(scheduleId);
}
