import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon, TrashIcon, PencilIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useSettings } from '../features/settings/useSettings';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Spinner } from '../components/Spinner';
import type {
  OrtRule,
  HolidayAccrualRule,
  Location,
  ShiftTemplate,
  ContractType,
  ShiftType,
} from '../types';

// ─── Types ────────────────────────────────────────────────────────────────────

type TabKey = 'shift_times' | 'locations' | 'ort_rules' | 'holiday_accrual' | 'general';

const CONTRACT_TYPES: ContractType[] = [
  'ZERO_HOURS',
  'FREELANCER',
  'FIXED_FULL_TIME',
  'FIXED_PART_TIME',
  'FLEXIBLE_PART_TIME',
];

const SHIFT_TYPE_OPTIONS: ShiftType[] = ['MORNING', 'MIDDAY', 'EVENING'];
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FieldProps {
  label: string;
  children: React.ReactNode;
}
function Field({ label, children }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-brand-muted-fg mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal';

// ─── Shift Times Tab ──────────────────────────────────────────────────────────

interface ShiftTimesTabProps {
  shiftTemplates: ShiftTemplate[];
  updateShiftTemplate: (id: string, data: Partial<ShiftTemplate>) => Promise<ShiftTemplate | void>;
  createShiftTemplate: (data: Omit<ShiftTemplate, 'id' | 'isActive'>) => Promise<ShiftTemplate>;
}

function ShiftTimesTab({ shiftTemplates, updateShiftTemplate, createShiftTemplate }: ShiftTimesTabProps) {
  const { t } = useTranslation();
  const [editId, setEditId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<ShiftTemplate>>({});
  const [saving, setSaving] = useState(false);

  function startEdit(tmpl: ShiftTemplate) {
    setEditId(tmpl.id);
    setEditData({
      startTime: tmpl.startTime,
      endTime: tmpl.endTime,
      minDoctors: tmpl.minDoctors,
      minNurses: tmpl.minNurses,
      minFrontDesk: tmpl.minFrontDesk,
    });
  }

  async function saveEdit() {
    if (!editId) return;
    setSaving(true);
    try {
      await updateShiftTemplate(editId, editData);
      setEditId(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      {shiftTemplates.map((tmpl) => {
        const isEditing = editId === tmpl.id;
        return (
          <div key={tmpl.id} className="bg-white rounded-2xl border border-brand-border p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    tmpl.shiftType === 'MORNING'
                      ? 'bg-amber-100 text-amber-800'
                      : tmpl.shiftType === 'MIDDAY'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {t(`shift_types.${tmpl.shiftType}`)}
                </span>
              </div>
              {!isEditing ? (
                <Button size="sm" variant="ghost" onClick={() => startEdit(tmpl)}>
                  <PencilIcon className="w-3.5 h-3.5" />
                  {t('common.edit')}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveEdit} loading={saving}>
                    <CheckIcon className="w-3.5 h-3.5" />
                    {t('common.save')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
                    <XMarkIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>

            {isEditing ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Field label={t('settings.shift_start')}>
                  <input
                    type="time"
                    value={editData.startTime ?? ''}
                    onChange={(e) => setEditData((d) => ({ ...d, startTime: e.target.value }))}
                    className={inputCls}
                  />
                </Field>
                <Field label={t('settings.shift_end')}>
                  <input
                    type="time"
                    value={editData.endTime ?? ''}
                    onChange={(e) => setEditData((d) => ({ ...d, endTime: e.target.value }))}
                    className={inputCls}
                  />
                </Field>
                <Field label={t('settings.min_doctors')}>
                  <input
                    type="number"
                    min={0}
                    value={editData.minDoctors ?? 0}
                    onChange={(e) =>
                      setEditData((d) => ({ ...d, minDoctors: parseInt(e.target.value, 10) || 0 }))
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label={t('settings.min_nurses')}>
                  <input
                    type="number"
                    min={0}
                    value={editData.minNurses ?? 0}
                    onChange={(e) =>
                      setEditData((d) => ({ ...d, minNurses: parseInt(e.target.value, 10) || 0 }))
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label={t('settings.min_front_desk')}>
                  <input
                    type="number"
                    min={0}
                    value={editData.minFrontDesk ?? 0}
                    onChange={(e) =>
                      setEditData((d) => ({ ...d, minFrontDesk: parseInt(e.target.value, 10) || 0 }))
                    }
                    className={inputCls}
                  />
                </Field>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4 text-sm text-brand-muted-fg">
                <span>{tmpl.startTime} – {tmpl.endTime}</span>
                <span>{t('settings.min_doctors')}: {tmpl.minDoctors}</span>
                <span>{t('settings.min_nurses')}: {tmpl.minNurses}</span>
                <span>{t('settings.min_front_desk')}: {tmpl.minFrontDesk}</span>
              </div>
            )}
          </div>
        );
      })}

      {shiftTemplates.length === 0 && (
        <p className="text-sm text-brand-muted-fg text-center py-8">{t('common.no_data')}</p>
      )}
    </div>
  );
}

// ─── Locations Tab ────────────────────────────────────────────────────────────

interface LocationsTabProps {
  locations: Location[];
  createLocation: (data: { name: string; address?: string }) => Promise<Location>;
  updateLocation: (id: string, data: Partial<Location>) => Promise<void>;
}

function LocationsTab({ locations, createLocation, updateLocation }: LocationsTabProps) {
  const { t } = useTranslation();
  const [editId, setEditId] = useState<string | 'new' | null>(null);
  const [editData, setEditData] = useState({ name: '', address: '' });
  const [saving, setSaving] = useState(false);

  function startNew() {
    setEditId('new');
    setEditData({ name: '', address: '' });
  }

  function startEdit(loc: Location) {
    setEditId(loc.id);
    setEditData({ name: loc.name, address: loc.address ?? '' });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editId === 'new') {
        await createLocation({ name: editData.name, address: editData.address || undefined });
      } else if (editId) {
        await updateLocation(editId, { name: editData.name, address: editData.address || undefined });
      }
      setEditId(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_location')}
        </Button>
      </div>

      {editId === 'new' && (
        <div className="bg-white rounded-2xl border border-brand-teal p-4 space-y-3">
          <p className="text-sm font-medium text-brand-fg">{t('settings.add_location')}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('settings.location_name')}>
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData((d) => ({ ...d, name: e.target.value }))}
                className={inputCls}
              />
            </Field>
            <Field label={t('settings.location_address')}>
              <input
                type="text"
                value={editData.address}
                onChange={(e) => setEditData((d) => ({ ...d, address: e.target.value }))}
                className={inputCls}
              />
            </Field>
          </div>
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
              {t('common.cancel')}
            </Button>
            <Button size="sm" onClick={handleSave} loading={saving} disabled={!editData.name}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      )}

      {locations.map((loc) => {
        const isEditing = editId === loc.id;
        return (
          <div key={loc.id} className="bg-white rounded-2xl border border-brand-border p-4">
            {isEditing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t('settings.location_name')}>
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData((d) => ({ ...d, name: e.target.value }))}
                      className={inputCls}
                    />
                  </Field>
                  <Field label={t('settings.location_address')}>
                    <input
                      type="text"
                      value={editData.address}
                      onChange={(e) => setEditData((d) => ({ ...d, address: e.target.value }))}
                      className={inputCls}
                    />
                  </Field>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
                    {t('common.cancel')}
                  </Button>
                  <Button size="sm" onClick={handleSave} loading={saving}>
                    {t('common.save')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-brand-fg">{loc.name}</p>
                  {loc.address && (
                    <p className="text-xs text-brand-muted-fg">{loc.address}</p>
                  )}
                </div>
                <Button size="sm" variant="ghost" onClick={() => startEdit(loc)}>
                  <PencilIcon className="w-3.5 h-3.5" />
                  {t('common.edit')}
                </Button>
              </div>
            )}
          </div>
        );
      })}

      {locations.length === 0 && editId !== 'new' && (
        <p className="text-sm text-brand-muted-fg text-center py-8">{t('common.no_data')}</p>
      )}
    </div>
  );
}

// ─── ORT Rules Tab ────────────────────────────────────────────────────────────

interface OrtRulesTabProps {
  ortRules: OrtRule[];
  createOrtRule: (data: Omit<OrtRule, 'id'>) => Promise<OrtRule>;
  updateOrtRule: (id: string, data: Partial<OrtRule>) => Promise<void>;
  deleteOrtRule: (id: string) => Promise<void>;
}

type OrtFormData = Omit<OrtRule, 'id'>;

function defaultOrtForm(): OrtFormData {
  return {
    name: '',
    description: '',
    startTime: '18:00',
    endTime: '23:00',
    daysOfWeek: '[]',
    percentage: 30,
    label: '',
    isActive: true,
  };
}

function parseDays(raw: string): number[] {
  try {
    const p = JSON.parse(raw) as unknown;
    if (Array.isArray(p)) return p as number[];
  } catch {
    // ignore
  }
  return [];
}

function OrtRulesTab({ ortRules, createOrtRule, updateOrtRule, deleteOrtRule }: OrtRulesTabProps) {
  const { t } = useTranslation();
  const [editId, setEditId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<OrtFormData>(defaultOrtForm());
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startNew() {
    setEditId('new');
    setForm(defaultOrtForm());
  }

  function startEdit(rule: OrtRule) {
    setEditId(rule.id);
    setForm({
      name: rule.name,
      description: rule.description ?? '',
      startTime: rule.startTime,
      endTime: rule.endTime,
      daysOfWeek: rule.daysOfWeek,
      percentage: rule.percentage,
      label: rule.label ?? '',
      isActive: rule.isActive,
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editId === 'new') {
        await createOrtRule(form);
      } else if (editId) {
        await updateOrtRule(editId, form);
      }
      setEditId(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteOrtRule(deleteId);
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  }

  function toggleDay(dayIdx: number) {
    const current = parseDays(form.daysOfWeek);
    const next = current.includes(dayIdx)
      ? current.filter((d) => d !== dayIdx)
      : [...current, dayIdx].sort();
    setForm((f) => ({ ...f, daysOfWeek: JSON.stringify(next) }));
  }

  const selectedDays = parseDays(form.daysOfWeek);

  const FormSection = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('settings.ort_name')}>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label={t('settings.ort_label')}>
          <input
            type="text"
            value={form.label ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label={t('settings.ort_start')}>
          <input
            type="time"
            value={form.startTime}
            onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label={t('settings.ort_end')}>
          <input
            type="time"
            value={form.endTime}
            onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label={`${t('common.percentage')} (%)`}>
          <input
            type="number"
            min={0}
            max={200}
            value={form.percentage ?? ''}
            onChange={(e) =>
              setForm((f) => ({ ...f, percentage: parseFloat(e.target.value) || 0 }))
            }
            className={inputCls}
          />
        </Field>
      </div>

      <Field label={t('settings.ort_days')}>
        <div className="flex flex-wrap gap-2 mt-1">
          {DAYS_OF_WEEK.map((day, idx) => (
            <button
              key={day}
              type="button"
              onClick={() => toggleDay(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                selectedDays.includes(idx)
                  ? 'bg-brand-teal text-white border-brand-teal'
                  : 'bg-white text-brand-muted-fg border-brand-border hover:border-brand-teal'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </Field>

      <Field label={t('settings.ort_description')}>
        <input
          type="text"
          value={form.description ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className={inputCls}
        />
      </Field>

      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
          {t('common.cancel')}
        </Button>
        <Button size="sm" onClick={handleSave} loading={saving} disabled={!form.name}>
          {t('common.save')}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_ort_rule')}
        </Button>
      </div>

      {editId === 'new' && (
        <div className="bg-white rounded-2xl border border-brand-teal p-4">
          <p className="text-sm font-medium text-brand-fg mb-3">{t('settings.add_ort_rule')}</p>
          {FormSection}
        </div>
      )}

      {ortRules.map((rule) => {
        const isEditing = editId === rule.id;
        const days = parseDays(rule.daysOfWeek)
          .map((d) => DAYS_OF_WEEK[d])
          .join(', ');

        return (
          <div key={rule.id} className="bg-white rounded-2xl border border-brand-border p-4">
            {isEditing ? (
              FormSection
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-brand-fg">{rule.name}</p>
                    {rule.label && (
                      <span className="px-1.5 py-0.5 bg-brand-muted text-brand-muted-fg rounded text-xs">
                        {rule.label}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-muted-fg">
                    {rule.startTime} – {rule.endTime}
                    {rule.percentage !== undefined ? ` · ${rule.percentage}%` : ''}
                    {days ? ` · ${days}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => startEdit(rule)}>
                    <PencilIcon className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteId(rule.id)}>
                    <TrashIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {ortRules.length === 0 && editId !== 'new' && (
        <p className="text-sm text-brand-muted-fg text-center py-8">{t('common.no_data')}</p>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title={t('common.delete')}
        message={t('common.this_action_cannot_be_undone')}
        confirmLabel={t('common.delete')}
        confirmVariant="danger"
        isLoading={deleting}
      />
    </div>
  );
}

// ─── Holiday Accrual Tab ──────────────────────────────────────────────────────

interface AccrualTabProps {
  accrualRules: HolidayAccrualRule[];
  createAccrualRule: (data: Omit<HolidayAccrualRule, 'id'>) => Promise<HolidayAccrualRule>;
  updateAccrualRule: (id: string, data: Partial<HolidayAccrualRule>) => Promise<void>;
  deleteAccrualRule: (id: string) => Promise<void>;
}

type AccrualFormData = Omit<HolidayAccrualRule, 'id'>;

function defaultAccrualForm(): AccrualFormData {
  return {
    name: '',
    contractType: undefined,
    hoursPerYear: 200,
    accrualMethod: 'LINEAR',
    isActive: true,
  };
}

function AccrualTab({ accrualRules, createAccrualRule, updateAccrualRule, deleteAccrualRule }: AccrualTabProps) {
  const { t } = useTranslation();
  const [editId, setEditId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<AccrualFormData>(defaultAccrualForm());
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startNew() {
    setEditId('new');
    setForm(defaultAccrualForm());
  }

  function startEdit(rule: HolidayAccrualRule) {
    setEditId(rule.id);
    setForm({
      name: rule.name,
      contractType: rule.contractType,
      hoursPerYear: rule.hoursPerYear,
      accrualMethod: rule.accrualMethod,
      isActive: rule.isActive,
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editId === 'new') {
        await createAccrualRule(form);
      } else if (editId) {
        await updateAccrualRule(editId, form);
      }
      setEditId(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteAccrualRule(deleteId);
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  }

  const FormSection = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('settings.accrual_name')}>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label={t('settings.accrual_contract')}>
          <select
            value={form.contractType ?? ''}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                contractType: (e.target.value as ContractType) || undefined,
              }))
            }
            className={inputCls}
          >
            <option value="">{t('common.all')}</option>
            {CONTRACT_TYPES.map((c) => (
              <option key={c} value={c}>
                {t(`contract_types.${c}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('settings.accrual_hours')}>
          <input
            type="number"
            min={0}
            value={form.hoursPerYear}
            onChange={(e) =>
              setForm((f) => ({ ...f, hoursPerYear: parseFloat(e.target.value) || 0 }))
            }
            className={inputCls}
          />
        </Field>
        <Field label={t('settings.accrual_method')}>
          <select
            value={form.accrualMethod}
            onChange={(e) => setForm((f) => ({ ...f, accrualMethod: e.target.value }))}
            className={inputCls}
          >
            {['LINEAR', 'MONTHLY', 'ANNUAL'].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
          {t('common.cancel')}
        </Button>
        <Button size="sm" onClick={handleSave} loading={saving} disabled={!form.name}>
          {t('common.save')}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_accrual_rule')}
        </Button>
      </div>

      {editId === 'new' && (
        <div className="bg-white rounded-2xl border border-brand-teal p-4">
          <p className="text-sm font-medium text-brand-fg mb-3">{t('settings.add_accrual_rule')}</p>
          {FormSection}
        </div>
      )}

      {accrualRules.map((rule) => {
        const isEditing = editId === rule.id;
        return (
          <div key={rule.id} className="bg-white rounded-2xl border border-brand-border p-4">
            {isEditing ? (
              FormSection
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-brand-fg">{rule.name}</p>
                  <p className="text-xs text-brand-muted-fg">
                    {rule.hoursPerYear}h/yr · {rule.accrualMethod}
                    {rule.contractType ? ` · ${t(`contract_types.${rule.contractType}`)}` : ` · ${t('common.all')}`}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => startEdit(rule)}>
                    <PencilIcon className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteId(rule.id)}>
                    <TrashIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {accrualRules.length === 0 && editId !== 'new' && (
        <p className="text-sm text-brand-muted-fg text-center py-8">{t('common.no_data')}</p>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title={t('common.delete')}
        message={t('common.this_action_cannot_be_undone')}
        confirmLabel={t('common.delete')}
        confirmVariant="danger"
        isLoading={deleting}
      />
    </div>
  );
}

// ─── General Tab ──────────────────────────────────────────────────────────────

interface GeneralTabProps {
  settings: Record<string, string>;
  updateSetting: (key: string, value: string) => Promise<void>;
}

function GeneralTab({ settings, updateSetting }: GeneralTabProps) {
  const { t } = useTranslation();
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  async function handleSave(key: string) {
    setSaving(true);
    try {
      await updateSetting(key, editValue);
      setSavedKey(key);
      setTimeout(() => setSavedKey(null), 2000);
      setEditKey(null);
    } finally {
      setSaving(false);
    }
  }

  const entries = Object.entries(settings);

  return (
    <div className="space-y-3">
      {entries.length === 0 && (
        <p className="text-sm text-brand-muted-fg text-center py-8">{t('common.no_data')}</p>
      )}
      {entries.map(([key, value]) => {
        const isEditing = editKey === key;
        return (
          <div key={key} className="bg-white rounded-2xl border border-brand-border p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-brand-muted-fg uppercase tracking-wide mb-0.5">
                {key}
              </p>
              {isEditing ? (
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  autoFocus
                />
              ) : (
                <p className="text-sm text-brand-fg font-medium">{value}</p>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              {isEditing ? (
                <>
                  <Button size="sm" onClick={() => handleSave(key)} loading={saving}>
                    <CheckIcon className="w-3.5 h-3.5" />
                    {t('common.save')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditKey(null)}>
                    <XMarkIcon className="w-3.5 h-3.5" />
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditKey(key);
                    setEditValue(value);
                  }}
                >
                  <PencilIcon className="w-3.5 h-3.5" />
                  {t('common.edit')}
                </Button>
              )}
              {savedKey === key && (
                <span className="text-xs text-green-600 font-medium">{t('settings.saved')}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TABS: { key: TabKey; labelKey: string }[] = [
  { key: 'shift_times', labelKey: 'settings.shift_times' },
  { key: 'locations', labelKey: 'settings.locations' },
  { key: 'ort_rules', labelKey: 'settings.ort_rules' },
  { key: 'holiday_accrual', labelKey: 'settings.holiday_accrual' },
  { key: 'general', labelKey: 'settings.general' },
];

export function SettingsPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabKey>('shift_times');

  const {
    settings,
    ortRules,
    accrualRules,
    locations,
    shiftTemplates,
    isLoading,
    updateSetting,
    createOrtRule,
    updateOrtRule,
    deleteOrtRule,
    createAccrualRule,
    updateAccrualRule,
    deleteAccrualRule,
    createLocation,
    updateLocation,
    updateShiftTemplate,
    createShiftTemplate,
  } = useSettings();

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-brand-fg">{t('settings.title')}</h1>

      {/* Tab bar */}
      <div className="flex gap-0.5 bg-brand-muted rounded-2xl p-1 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-brand-fg shadow-sm'
                : 'text-brand-muted-fg hover:text-brand-fg'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : (
        <div>
          {activeTab === 'shift_times' && (
            <ShiftTimesTab
              shiftTemplates={shiftTemplates}
              updateShiftTemplate={updateShiftTemplate}
              createShiftTemplate={createShiftTemplate}
            />
          )}
          {activeTab === 'locations' && (
            <LocationsTab
              locations={locations}
              createLocation={createLocation}
              updateLocation={updateLocation}
            />
          )}
          {activeTab === 'ort_rules' && (
            <OrtRulesTab
              ortRules={ortRules}
              createOrtRule={createOrtRule}
              updateOrtRule={updateOrtRule}
              deleteOrtRule={deleteOrtRule}
            />
          )}
          {activeTab === 'holiday_accrual' && (
            <AccrualTab
              accrualRules={accrualRules}
              createAccrualRule={createAccrualRule}
              updateAccrualRule={updateAccrualRule}
              deleteAccrualRule={deleteAccrualRule}
            />
          )}
          {activeTab === 'general' && (
            <GeneralTab settings={settings} updateSetting={updateSetting} />
          )}
        </div>
      )}
    </div>
  );
}
