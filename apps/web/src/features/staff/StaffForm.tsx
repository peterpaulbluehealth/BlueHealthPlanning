import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { XMarkIcon } from '@heroicons/react/24/outline';
import type { User, UserRole, StaffProfile, ShiftType, ContractType } from '../../types';
import { Button } from '../../components/Button';

interface StaffFormProps {
  user: User;
  onSave: (
    roleData: { role: UserRole },
    profileData: Partial<StaffProfile>,
  ) => Promise<void>;
  onClose: () => void;
}

const ROLES: UserRole[] = ['ADMIN', 'DOCTOR', 'NURSE', 'FRONT_DESK', 'OPS_MANAGER'];
const CONTRACT_TYPES: ContractType[] = [
  'ZERO_HOURS',
  'FREELANCER',
  'FIXED_FULL_TIME',
  'FIXED_PART_TIME',
  'FLEXIBLE_PART_TIME',
];
const SHIFT_TYPES: ShiftType[] = ['MORNING', 'MIDDAY', 'EVENING'];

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

export function StaffForm({ user, onSave, onClose }: StaffFormProps) {
  const { t } = useTranslation();

  const [role, setRole] = useState<UserRole>(user.role);
  const [contractType, setContractType] = useState<ContractType>(
    user.staffProfile?.contractType ?? 'FIXED_FULL_TIME',
  );
  const [maxHours, setMaxHours] = useState<number>(
    user.staffProfile?.maxHoursPerWeek ?? 40,
  );
  const [startDate, setStartDate] = useState<string>(
    user.staffProfile?.startDate ?? '',
  );
  const [preferredShifts, setPreferredShifts] = useState<ShiftType[]>(
    parsePreferredShifts(user.staffProfile?.preferredShifts),
  );
  const [notes, setNotes] = useState<string>(user.staffProfile?.notes ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleShift(shift: ShiftType) {
    setPreferredShifts((prev) =>
      prev.includes(shift) ? prev.filter((s) => s !== shift) : [...prev, shift],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await onSave(
        { role },
        {
          contractType,
          maxHoursPerWeek: maxHours,
          preferredShifts: JSON.stringify(preferredShifts),
          startDate: startDate || undefined,
          notes: notes || undefined,
        },
      );
      onClose();
    } catch {
      setError(t('errors.save_failed'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <aside className="w-80 shrink-0 flex flex-col bg-white border-l border-brand-border h-full shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
        <div>
          <h2 className="text-sm font-semibold text-brand-fg">{t('staff.edit_profile')}</h2>
          <p className="text-xs text-brand-muted-fg mt-0.5">{user.name}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
          aria-label={t('common.close')}
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Form body */}
      <form id="staff-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {/* Error */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        {/* Role */}
        <div>
          <label htmlFor="sf-role" className="block text-xs font-semibold text-brand-fg mb-1">
            {t('staff.role_assignment')}
          </label>
          <select
            id="sf-role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            required
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Contract type */}
        <div>
          <label htmlFor="sf-contract" className="block text-xs font-semibold text-brand-fg mb-1">
            {t('staff.contract_type')}
          </label>
          <select
            id="sf-contract"
            value={contractType}
            onChange={(e) => setContractType(e.target.value as ContractType)}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            required
          >
            {CONTRACT_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {t(`contract_types.${ct}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Max hours per week */}
        <div>
          <label htmlFor="sf-maxhours" className="block text-xs font-semibold text-brand-fg mb-1">
            {t('staff.max_hours_week')}
          </label>
          <input
            id="sf-maxhours"
            type="number"
            min={1}
            max={60}
            value={maxHours}
            onChange={(e) => setMaxHours(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            required
          />
        </div>

        {/* Start date */}
        <div>
          <label htmlFor="sf-startdate" className="block text-xs font-semibold text-brand-fg mb-1">
            {t('staff.start_date')}
            <span className="ml-1 text-brand-muted-fg font-normal">
              ({t('common.optional')})
            </span>
          </label>
          <input
            id="sf-startdate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Preferred shifts */}
        <fieldset>
          <legend className="block text-xs font-semibold text-brand-fg mb-1.5">
            {t('staff.preferred_shifts')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {SHIFT_TYPES.map((shift) => {
              const checked = preferredShifts.includes(shift);
              return (
                <label
                  key={shift}
                  className={[
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border cursor-pointer text-xs font-medium transition-colors select-none',
                    checked
                      ? 'bg-brand-teal/10 border-brand-teal text-brand-teal'
                      : 'bg-white border-brand-border text-brand-muted-fg hover:border-brand-teal/50',
                  ].join(' ')}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleShift(shift)}
                    className="sr-only"
                  />
                  {t(`shift_types.${shift}`)}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Notes */}
        <div>
          <label htmlFor="sf-notes" className="block text-xs font-semibold text-brand-fg mb-1">
            {t('staff.notes')}
            <span className="ml-1 text-brand-muted-fg font-normal">
              ({t('common.optional')})
            </span>
          </label>
          <textarea
            id="sf-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none"
            placeholder={t('staff.notes')}
          />
        </div>
      </form>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-brand-border flex items-center justify-end gap-3 bg-brand-muted/30">
        <Button variant="secondary" size="sm" onClick={onClose} disabled={isSaving}>
          {t('common.cancel')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          loading={isSaving}
          type="submit"
          form="staff-form"
        >
          {t('common.save')}
        </Button>
      </div>
    </aside>
  );
}
