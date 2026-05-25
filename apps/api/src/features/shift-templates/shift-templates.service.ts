import { AppError } from "../../lib/errors";
import * as templatesRepo from "./shift-templates.repository";
import type { ShiftType } from "../../generated/prisma/client";

export function listShiftTemplates(locationId?: string) {
  return templatesRepo.findAll(locationId);
}

export async function getShiftTemplate(id: string) {
  const template = await templatesRepo.findById(id);
  if (!template) throw new AppError(404, "NOT_FOUND", "Shift template not found");
  return template;
}

export function createShiftTemplate(data: {
  locationId: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  isActive?: boolean;
  minDoctors?: number;
  minNurses?: number;
  minFrontDesk?: number;
}) {
  return templatesRepo.create(data);
}

export async function updateShiftTemplate(
  id: string,
  data: {
    shiftType?: ShiftType;
    startTime?: string;
    endTime?: string;
    isActive?: boolean;
    minDoctors?: number;
    minNurses?: number;
    minFrontDesk?: number;
  },
) {
  await getShiftTemplate(id);
  return templatesRepo.update(id, data);
}

export async function deleteShiftTemplate(id: string) {
  await getShiftTemplate(id);
  return templatesRepo.remove(id);
}
