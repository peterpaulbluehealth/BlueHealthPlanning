import { prisma } from "../../lib/prisma";

export async function getSetting(key: string): Promise<string | null> {
  const setting = await prisma.appSetting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const settings = await prisma.appSetting.findMany();
  return Object.fromEntries(settings.map((s) => [s.key, s.value]));
}

// ORT Rules
export function listOrtRules() {
  return prisma.ortRule.findMany({ orderBy: { label: "asc" } });
}

export function createOrtRule(data: {
  name: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  daysOfWeek: string;
  percentage: number;
  label: string;
  isActive?: boolean;
}) {
  return prisma.ortRule.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      startTime: data.startTime,
      endTime: data.endTime,
      daysOfWeek: data.daysOfWeek,
      percentage: data.percentage,
      label: data.label,
      isActive: data.isActive ?? true,
    },
  });
}

export function updateOrtRule(
  id: string,
  data: {
    name?: string;
    description?: string | null;
    startTime?: string;
    endTime?: string;
    daysOfWeek?: string;
    percentage?: number;
    label?: string;
    isActive?: boolean;
  },
) {
  return prisma.ortRule.update({ where: { id }, data });
}

export async function removeOrtRule(id: string) {
  await prisma.ortRule.delete({ where: { id } });
}

// Holiday Accrual Rules
export function listHolidayAccrualRules() {
  return prisma.holidayAccrualRule.findMany({ orderBy: { name: "asc" } });
}

export function createHolidayAccrualRule(data: {
  name: string;
  contractType: string;
  hoursPerYear: number;
  accrualMethod: string;
  isActive?: boolean;
}) {
  return prisma.holidayAccrualRule.create({
    data: {
      name: data.name,
      contractType: data.contractType as import("../../generated/prisma/client").ContractType,
      hoursPerYear: data.hoursPerYear,
      accrualMethod: data.accrualMethod,
      isActive: data.isActive ?? true,
    },
  });
}

export function updateHolidayAccrualRule(
  id: string,
  data: {
    name?: string;
    contractType?: string;
    hoursPerYear?: number;
    accrualMethod?: string;
    isActive?: boolean;
  },
) {
  return prisma.holidayAccrualRule.update({
    where: { id },
    data: {
      ...data,
      contractType: data.contractType
        ? (data.contractType as import("../../generated/prisma/client").ContractType)
        : undefined,
    },
  });
}

export async function removeHolidayAccrualRule(id: string) {
  await prisma.holidayAccrualRule.delete({ where: { id } });
}
