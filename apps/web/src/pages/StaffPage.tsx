import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PencilIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useStaff } from '../features/staff/useStaff';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Spinner } from '../components/Spinner';
import type { User, UserRole, ContractType, ShiftType } from '../types';
import { ROLE_COLORS, CONTRACT_LABELS } from '../types';

const USER_ROLES: UserRole[] = ['ADMIN', 'DOCTOR', 'NURSE', 'FRONT_DESK', 'OPS_MANAGER'];
const CONTRACT_TYPES: ContractType[] = [
  'ZERO_HOURS',
  'FREELANCER',
  'FIXED_FULL_TIME',
  'FIXED_PART_TIME',
  'FLEXIBLE_PART_TIME',
];
const SHIFT_TYPES: ShiftType[] = ['MORNING', 'MIDDAY', 'EVENING'];

interface EditState {
  role: UserRole;
  contractType: ContractType;
  maxHoursPerWeek: number;
  startDate: string;
  preferredShifts: ShiftType[];
  notes: string;
  locationId: string;
}

function parsePreferredShifts(raw: string | undefined): ShiftType[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed as ShiftType[];
  } catch {
    // ignore
  }
  return [];
}

function roleVariant(role: UserRole): 'pending' | 'approved' | 'assigned' | 'draft' | 'on_leave' {
  const map: Record<UserRole, 'pending' | 'approved' | 'assigned' | 'draft' | 'on_leave'> = {
    ADMIN: 'draft',
    DOCTOR: 'assigned',
    NURSE: 'on_leave',
    FRONT_DESK: 'approved',
    OPS_MANAGER: 'pending',
  };
  return map[role];
}

export function StaffPage() {
  const { t } = useTranslation();
  const { users, isLoading, updateRole, updateProfile, deactivateUser } = useStaff();

  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  function openEdit(u: User) {
    setEditUser(u);
    setEditState({
      role: u.role,
      contractType: u.staffProfile?.contractType ?? 'FIXED_FULL_TIME',
      maxHoursPerWeek: u.staffProfile?.maxHoursPerWeek ?? 40,
      startDate: u.staffProfile?.startDate ?? '',
      preferredShifts: parsePreferredShifts(u.staffProfile?.preferredShifts),
      notes: u.staffProfile?.notes ?? '',
      locationId: u.staffProfile?.locationId ?? '',
    });
    setSaveError(null);
  }

  function closeEdit() {
    setEditUser(null);
    setEditState(null);
    setSaveError(null);
  }

  async function handleSave() {
    if (!editUser || !editState) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      if (editState.role !== editUser.role) {
        await updateRole(editUser.id, editState.role);
      }
      await updateProfile(editUser.id, {
        contractType: editState.contractType,
        maxHoursPerWeek: editState.maxHoursPerWeek,
        startDate: editState.startDate || undefined,
        preferredShifts: JSON.stringify(editState.preferredShifts),
        notes: editState.notes || undefined,
        locationId: editState.locationId || undefined,
      });
      closeEdit();
    } catch {
      setSaveError(t('errors.save_failed'));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;
    setIsDeactivating(true);
    try {
      await deactivateUser(deactivateTarget.id);
      setDeactivateTarget(null);
    } finally {
      setIsDeactivating(false);
    }
  }

  function togglePreferredShift(shift: ShiftType) {
    if (!editState) return;
    const current = editState.preferredShifts;
    const next = current.includes(shift)
      ? current.filter((s) => s !== shift)
      : [...current, shift];
    setEditState((s) => (s ? { ...s, preferredShifts: next } : s));
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesActive = showInactive ? true : u.isActive;
    return matchesSearch && matchesActive;
  });

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-brand-fg">{t('staff.title')}</h1>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted-fg" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('common.search')}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-brand-fg cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="rounded"
          />
          {t('staff.show_inactive')}
        </label>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-brand-muted-fg text-sm">
            {t('staff.no_staff')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-brand-muted/30 border-b border-brand-border">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('common.name')}</th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('staff.role')}</th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('staff.contract_type')}</th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('staff.max_hours_week')}</th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('common.status')}</th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className={`hover:bg-brand-muted/20 ${!u.isActive ? 'opacity-50' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
                          <span className="text-white text-xs font-semibold">
                            {u.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-brand-fg">{u.name}</p>
                          <p className="text-xs text-brand-muted-fg">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[u.role]}`}>
                        {t(`roles.${u.role}`)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      {u.staffProfile ? t(`contract_types.${u.staffProfile.contractType}`) : '—'}
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      {u.staffProfile ? `${u.staffProfile.maxHoursPerWeek}h` : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={u.isActive ? 'approved' : 'rejected'}
                        label={u.isActive ? t('common.active') : t('common.inactive')}
                        size="sm"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openEdit(u)}
                        >
                          <PencilIcon className="w-3.5 h-3.5" />
                          {t('common.edit')}
                        </Button>
                        {u.isActive && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeactivateTarget(u)}
                          >
                            {t('common.deactivate')}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit modal */}
      <Modal
        isOpen={!!editUser && !!editState}
        onClose={closeEdit}
        title={t('staff.edit_profile')}
        size="lg"
        footer={
          <div className="flex justify-between items-center">
            <div>
              {saveError && <p className="text-sm text-red-600">{saveError}</p>}
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={closeEdit} disabled={isSaving}>
                {t('common.cancel')}
              </Button>
              <Button onClick={handleSave} loading={isSaving}>
                {t('common.save')}
              </Button>
            </div>
          </div>
        }
      >
        {editUser && editState && (
          <div className="space-y-5">
            {/* User identity */}
            <div className="flex items-center gap-3 pb-3 border-b border-brand-border">
              <div className="w-10 h-10 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
                <span className="text-white font-semibold">
                  {editUser.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-brand-fg">{editUser.name}</p>
                <p className="text-sm text-brand-muted-fg">{editUser.email}</p>
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-1">
                {t('staff.role_assignment')}
              </label>
              <select
                value={editState.role}
                onChange={(e) =>
                  setEditState((s) => s ? { ...s, role: e.target.value as UserRole } : s)
                }
                className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>{t(`roles.${r}`)}</option>
                ))}
              </select>
            </div>

            {/* Contract type */}
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-1">
                {t('staff.contract_type')}
              </label>
              <select
                value={editState.contractType}
                onChange={(e) =>
                  setEditState((s) => s ? { ...s, contractType: e.target.value as ContractType } : s)
                }
                className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
              >
                {CONTRACT_TYPES.map((c) => (
                  <option key={c} value={c}>{t(`contract_types.${c}`)}</option>
                ))}
              </select>
            </div>

            {/* Max hours + start date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-brand-fg mb-1">
                  {t('staff.max_hours_week')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={editState.maxHoursPerWeek}
                  onChange={(e) =>
                    setEditState((s) =>
                      s ? { ...s, maxHoursPerWeek: parseInt(e.target.value, 10) || 0 } : s,
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-fg mb-1">
                  {t('staff.start_date')}
                </label>
                <input
                  type="date"
                  value={editState.startDate}
                  onChange={(e) =>
                    setEditState((s) => s ? { ...s, startDate: e.target.value } : s)
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>
            </div>

            {/* Preferred shifts */}
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-2">
                {t('staff.preferred_shifts')}
              </label>
              <div className="flex gap-3">
                {SHIFT_TYPES.map((st) => (
                  <label
                    key={st}
                    className="flex items-center gap-2 text-sm cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={editState.preferredShifts.includes(st)}
                      onChange={() => togglePreferredShift(st)}
                      className="rounded"
                    />
                    {t(`shift_types.${st}`)}
                  </label>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-1">
                {t('staff.notes')} <span className="font-normal text-brand-muted-fg">({t('common.optional')})</span>
              </label>
              <textarea
                value={editState.notes}
                onChange={(e) =>
                  setEditState((s) => s ? { ...s, notes: e.target.value } : s)
                }
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none"
              />
            </div>

            {/* Holiday info (read-only) */}
            {editUser.staffProfile && (
              <div className="p-4 bg-brand-muted/30 rounded-xl grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-brand-muted-fg text-xs">{t('staff.holiday_balance')}</p>
                  <p className="font-semibold text-brand-fg">{editUser.staffProfile.holidayBalance}h</p>
                </div>
                <div>
                  <p className="text-brand-muted-fg text-xs">{t('staff.accrued')}</p>
                  <p className="font-semibold text-brand-fg">{editUser.staffProfile.holidayAccrued}h</p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Deactivate confirm */}
      <ConfirmDialog
        isOpen={!!deactivateTarget}
        onConfirm={handleDeactivate}
        onCancel={() => setDeactivateTarget(null)}
        title={t('common.deactivate')}
        message={t('staff.deactivate_confirm')}
        confirmLabel={t('common.deactivate')}
        confirmVariant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
}
