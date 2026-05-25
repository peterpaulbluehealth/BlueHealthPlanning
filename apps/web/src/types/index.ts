export type UserRole = 'ADMIN' | 'DOCTOR' | 'NURSE' | 'FRONT_DESK' | 'OPS_MANAGER';
export type ContractType = 'ZERO_HOURS' | 'FREELANCER' | 'FIXED_FULL_TIME' | 'FIXED_PART_TIME' | 'FLEXIBLE_PART_TIME';
export type ShiftType = 'MORNING' | 'MIDDAY' | 'EVENING';
export type ScheduleStatus = 'DRAFT' | 'PUBLISHED';
export type AvailabilityStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'PREFERRED' | 'ON_LEAVE';
export type LeaveType = 'HOLIDAY' | 'SICK' | 'SPECIAL' | 'UNPAID';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  staffProfile?: StaffProfile;
}

export interface StaffProfile {
  id: string;
  userId: string;
  contractType: ContractType;
  maxHoursPerWeek: number;
  locationId?: string;
  preferredShifts: string; // JSON
  notes?: string;
  holidayBalance: number;
  holidayAccrued: number;
  startDate?: string;
}

export interface Location {
  id: string;
  name: string;
  address?: string;
  isActive: boolean;
}

export interface ShiftTemplate {
  id: string;
  locationId: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  isActive: boolean;
  minDoctors: number;
  minNurses: number;
  minFrontDesk: number;
}

export interface Schedule {
  id: string;
  locationId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: ScheduleStatus;
  publishedAt?: string;
  notes?: string;
  location?: Location;
  shiftInstances?: ShiftInstance[];
}

export interface ShiftInstance {
  id: string;
  scheduleId: string;
  shiftTemplateId: string;
  date: string;
  isOpen: boolean;
  notes?: string;
  shiftTemplate?: ShiftTemplate;
  assignments?: Assignment[];
}

export interface Assignment {
  id: string;
  shiftInstanceId: string;
  userId: string;
  isBackup: boolean;
  isTraining: boolean;
  hours?: number;
  overrideWarning?: string;
  user?: User;
}

export interface AvailabilityEntry {
  id: string;
  userId: string;
  date: string;
  shiftType?: ShiftType;
  status: AvailabilityStatus;
  note?: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  type: LeaveType;
  status: LeaveStatus;
  note?: string;
  approvedById?: string;
  approvedAt?: string;
  hours?: number;
  user?: User;
}

export interface OrtRule {
  id: string;
  name: string;
  description?: string;
  startTime: string;
  endTime: string;
  daysOfWeek: string;
  percentage?: number;
  label?: string;
  isActive: boolean;
}

export interface HolidayAccrualRule {
  id: string;
  name: string;
  contractType?: ContractType;
  hoursPerYear: number;
  accrualMethod: string;
  isActive: boolean;
}

export interface SuggestedAssignment {
  shiftInstanceId: string;
  userId: string;
  hours?: number;
}

export const SHIFT_COLORS: Record<ShiftType, string> = {
  MORNING: 'bg-amber-100 text-amber-800 border-amber-200',
  MIDDAY: 'bg-blue-100 text-blue-800 border-blue-200',
  EVENING: 'bg-indigo-100 text-indigo-800 border-indigo-200',
};

export const SHIFT_BG_COLORS: Record<ShiftType, string> = {
  MORNING: 'bg-amber-400',
  MIDDAY: 'bg-blue-400',
  EVENING: 'bg-indigo-400',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  DOCTOR: 'Doctor',
  NURSE: 'Nurse',
  FRONT_DESK: 'Front Desk',
  OPS_MANAGER: 'Ops Manager',
};

export const CONTRACT_LABELS: Record<ContractType, string> = {
  ZERO_HOURS: 'Zero Hours',
  FREELANCER: 'Freelancer',
  FIXED_FULL_TIME: 'Fixed Full-Time',
  FIXED_PART_TIME: 'Fixed Part-Time',
  FLEXIBLE_PART_TIME: 'Flexible Part-Time',
};

export const AVAILABILITY_COLORS: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'bg-green-100 text-green-800',
  UNAVAILABLE: 'bg-red-100 text-red-800',
  PREFERRED: 'bg-blue-100 text-blue-800',
  ON_LEAVE: 'bg-orange-100 text-orange-800',
};

export const LEAVE_STATUS_COLORS: Record<LeaveStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  ADMIN: 'bg-purple-100 text-purple-800',
  DOCTOR: 'bg-teal-100 text-teal-800',
  NURSE: 'bg-pink-100 text-pink-800',
  FRONT_DESK: 'bg-sky-100 text-sky-800',
  OPS_MANAGER: 'bg-orange-100 text-orange-800',
};
