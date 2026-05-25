import { z } from "zod";
import { AppError } from "../../lib/errors";
import * as settingsRepo from "./settings.repository";

const ortRuleSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  daysOfWeek: z.string().min(1),
  percentage: z.number().nonnegative(),
  label: z.string().min(1),
  isActive: z.boolean().optional(),
});

const accrualRuleSchema = z.object({
  name: z.string().min(1),
  contractType: z.enum(["ZERO_HOURS", "FREELANCER", "FIXED_FULL_TIME", "FIXED_PART_TIME", "FLEXIBLE_PART_TIME"]),
  hoursPerYear: z.number().positive(),
  accrualMethod: z.string().min(1),
  isActive: z.boolean().optional(),
});

export function getAllSettings() {
  return settingsRepo.getAllSettings();
}

export async function updateSettings(entries: Record<string, string>) {
  await Promise.all(
    Object.entries(entries).map(([key, value]) => settingsRepo.setSetting(key, value)),
  );
  return settingsRepo.getAllSettings();
}

// ORT Rules
export function listOrtRules() {
  return settingsRepo.listOrtRules();
}

export function createOrtRule(data: unknown) {
  const validated = ortRuleSchema.parse(data);
  return settingsRepo.createOrtRule(validated);
}

export async function updateOrtRule(id: string, data: unknown) {
  const validated = ortRuleSchema.partial().parse(data);
  const existing = await settingsRepo.listOrtRules().then((rules) =>
    rules.find((r) => r.id === id),
  );
  if (!existing) throw new AppError(404, "NOT_FOUND", "ORT rule not found");
  return settingsRepo.updateOrtRule(id, validated);
}

export async function deleteOrtRule(id: string) {
  const existing = await settingsRepo.listOrtRules().then((rules) =>
    rules.find((r) => r.id === id),
  );
  if (!existing) throw new AppError(404, "NOT_FOUND", "ORT rule not found");
  return settingsRepo.removeOrtRule(id);
}

// Holiday Accrual Rules
export function listHolidayAccrualRules() {
  return settingsRepo.listHolidayAccrualRules();
}

export function createHolidayAccrualRule(data: unknown) {
  const validated = accrualRuleSchema.parse(data);
  return settingsRepo.createHolidayAccrualRule(validated);
}

export async function updateHolidayAccrualRule(id: string, data: unknown) {
  const validated = accrualRuleSchema.partial().parse(data);
  const existing = await settingsRepo.listHolidayAccrualRules().then((rules) =>
    rules.find((r) => r.id === id),
  );
  if (!existing) throw new AppError(404, "NOT_FOUND", "Holiday accrual rule not found");
  return settingsRepo.updateHolidayAccrualRule(id, validated);
}

export async function deleteHolidayAccrualRule(id: string) {
  const existing = await settingsRepo.listHolidayAccrualRules().then((rules) =>
    rules.find((r) => r.id === id),
  );
  if (!existing) throw new AppError(404, "NOT_FOUND", "Holiday accrual rule not found");
  return settingsRepo.removeHolidayAccrualRule(id);
}
