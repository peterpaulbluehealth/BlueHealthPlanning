import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useSettings } from './useSettings';
import type { OrtRule, HolidayAccrualRule, ShiftTemplate, Location, ContractType, ShiftType } from '../../types';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Spinner } from '../../components/Spinner';

interface SettingsPanelProps {
  activeTab: string;
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const CONTRACT_TYPES: ContractType[] = [
  'ZERO_HOURS',
  'FREELANCER',
  'FIXED_FULL_TIME',
  'FIXED_PART_TIME',
  'FLEXIBLE_PART_TIME',
];

const DAY_KEYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'] as const;
type DayKey = (typeof DAY_KEYS)[number];

// ---------------------------------------------------------------------------
// Shift Times tab
// ---------------------------------------------------------------------------

interface InlineTimeEditorProps {
  template: ShiftTemplate;
  onSave: (id: string, data: Partial<ShiftTemplate>) => Promise<ShiftTemplate>;
}

function InlineTimeEditor({ template, onSave }: InlineTimeEditorProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [startTime, setStartTime] = useState(template.startTime);
  const [endTime, setEndTime] = useState(template.endTime);
  const [minDoctors, setMinDoctors] = useState(template.minDoctors);
  const [minNurses, setMinNurses] = useState(template.minNurses);
  const [minFrontDesk, setMinFrontDesk] = useState(template.minFrontDesk);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);
    try {
      await onSave(template.id, { startTime, endTime, minDoctors, minNurses, minFrontDesk });
      setEditing(false);
    } finally {
      setIsSaving(false);
    }
  }

  const shiftColors: Record<ShiftType, string> = {
    MORNING: 'bg-amber-100 text-amber-800',
    MIDDAY: 'bg-blue-100 text-blue-800',
    EVENING: 'bg-indigo-100 text-indigo-800',
  };

  return (
    <div className="flex items-center gap-4 py-3 px-4 bg-white rounded-xl border border-brand-border">
      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${shiftColors[template.shiftType]} shrink-0`}>
        {t(`shift_types.${template.shiftType}`)}
      </span>

      {editing ? (
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-2 py-1 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal w-28"
              aria-label={t('settings.shift_start')}
            />
            <span className="text-brand-muted-fg text-xs">–</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-2 py-1 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal w-28"
              aria-label={t('settings.shift_end')}
            />
          </div>
          <div className="flex items-center gap-3 text-xs">
            <label className="flex items-center gap-1">
              <span className="text-brand-muted-fg">{t('settings.min_doctors')}</span>
              <input
                type="number"
                min={0}
                max={10}
                value={minDoctors}
                onChange={(e) => setMinDoctors(Number(e.target.value))}
                className="w-12 px-1.5 py-1 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="text-brand-muted-fg">{t('settings.min_nurses')}</span>
              <input
                type="number"
                min={0}
                max={10}
                value={minNurses}
                onChange={(e) => setMinNurses(Number(e.target.value))}
                className="w-12 px-1.5 py-1 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="text-brand-muted-fg">{t('settings.min_front_desk')}</span>
              <input
                type="number"
                min={0}
                max={10}
                value={minFrontDesk}
                onChange={(e) => setMinFrontDesk(Number(e.target.value))}
                className="w-12 px-1.5 py-1 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </label>
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="p-1.5 rounded-lg bg-brand-teal text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
              aria-label={t('common.save')}
            >
              {isSaving ? <Spinner size="sm" /> : <CheckIcon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="p-1.5 rounded-lg text-brand-muted-fg hover:bg-brand-muted transition-colors"
              aria-label={t('common.cancel')}
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4 flex-1 text-sm text-brand-fg">
          <span className="tabular-nums font-medium">
            {template.startTime}–{template.endTime}
          </span>
          <span className="text-xs text-brand-muted-fg">
            {template.minDoctors}D / {template.minNurses}N / {template.minFrontDesk}R
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="ml-auto p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
            aria-label={t('common.edit')}
          >
            <PencilSquareIcon className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function ShiftTimesTab() {
  const { t } = useTranslation();
  const { shiftTemplates, updateShiftTemplate, isLoading } = useSettings();

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-brand-fg">{t('settings.shift_times')}</h3>
      {shiftTemplates.length === 0 && (
        <p className="text-sm text-brand-muted-fg">{t('common.no_data')}</p>
      )}
      {shiftTemplates.map((tpl) => (
        <InlineTimeEditor
          key={tpl.id}
          template={tpl}
          onSave={updateShiftTemplate}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Locations tab
// ---------------------------------------------------------------------------

interface LocationRowProps {
  location: Location;
  onSave: (id: string, data: Partial<Location>) => Promise<void>;
}

function LocationRow({ location, onSave }: LocationRowProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(location.name);
  const [address, setAddress] = useState(location.address ?? '');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);
    try {
      await onSave(location.id, { name, address: address || undefined });
      setEditing(false);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-3 py-3 px-4 bg-white rounded-xl border border-brand-border">
      {editing ? (
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('settings.location_name')}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t('settings.location_address')}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="p-1.5 rounded-lg bg-brand-teal text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
              aria-label={t('common.save')}
            >
              {isSaving ? <Spinner size="sm" /> : <CheckIcon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="p-1.5 rounded-lg text-brand-muted-fg hover:bg-brand-muted transition-colors"
              aria-label={t('common.cancel')}
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-brand-fg">{location.name}</p>
            {location.address && (
              <p className="text-xs text-brand-muted-fg truncate">{location.address}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors shrink-0"
            aria-label={t('common.edit')}
          >
            <PencilSquareIcon className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
}

function LocationsTab() {
  const { t } = useTranslation();
  const { locations, createLocation, updateLocation, isLoading } = useSettings();
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreate() {
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      await createLocation({ name: newName.trim(), address: newAddress.trim() || undefined });
      setNewName('');
      setNewAddress('');
      setAddingNew(false);
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-brand-fg">{t('settings.locations')}</h3>
        <Button size="sm" variant="secondary" onClick={() => setAddingNew(true)}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_location')}
        </Button>
      </div>

      {locations.map((loc) => (
        <LocationRow key={loc.id} location={loc} onSave={updateLocation} />
      ))}

      {locations.length === 0 && !addingNew && (
        <p className="text-sm text-brand-muted-fg">{t('common.no_data')}</p>
      )}

      {addingNew && (
        <div className="flex items-center gap-3 py-3 px-4 bg-brand-muted/30 rounded-xl border-2 border-dashed border-brand-border flex-wrap">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t('settings.location_name')}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            autoFocus
          />
          <input
            type="text"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder={`${t('settings.location_address')} (${t('common.optional')})`}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <div className="flex items-center gap-1.5">
            <Button size="sm" onClick={handleCreate} loading={isCreating} disabled={!newName.trim()}>
              {t('common.add')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAddingNew(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ORT Rules tab
// ---------------------------------------------------------------------------

interface OrtFormData {
  name: string;
  description: string;
  startTime: string;
  endTime: string;
  daysOfWeek: Record<DayKey, boolean>;
  percentage: number;
  label: string;
  isActive: boolean;
}

const EMPTY_ORT_FORM: OrtFormData = {
  name: '',
  description: '',
  startTime: '18:00',
  endTime: '23:00',
  daysOfWeek: { ma: false, di: false, wo: false, do: false, vr: false, za: true, zo: true },
  percentage: 25,
  label: '',
  isActive: true,
};

function daysOfWeekToString(days: Record<DayKey, boolean>): string {
  return JSON.stringify(days);
}

function parseDaysOfWeek(raw: string): Record<DayKey, boolean> {
  try {
    const parsed = JSON.parse(raw) as Record<DayKey, boolean>;
    return parsed;
  } catch {
    return { ma: false, di: false, wo: false, do: false, vr: false, za: false, zo: false };
  }
}

interface OrtModalProps {
  rule: OrtRule | null;
  onClose: () => void;
  onSave: (data: Omit<OrtRule, 'id'> | Partial<OrtRule>, id?: string) => Promise<void>;
}

function OrtModal({ rule, onClose, onSave }: OrtModalProps) {
  const { t } = useTranslation();
  const isEdit = !!rule;

  const [form, setForm] = useState<OrtFormData>(() => {
    if (!rule) return EMPTY_ORT_FORM;
    return {
      name: rule.name,
      description: rule.description ?? '',
      startTime: rule.startTime,
      endTime: rule.endTime,
      daysOfWeek: parseDaysOfWeek(rule.daysOfWeek),
      percentage: rule.percentage ?? 0,
      label: rule.label ?? '',
      isActive: rule.isActive,
    };
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField<K extends keyof OrtFormData>(key: K, value: OrtFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleDay(day: DayKey) {
    setForm((f) => ({
      ...f,
      daysOfWeek: { ...f.daysOfWeek, [day]: !f.daysOfWeek[day] },
    }));
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setError(null);
    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description || undefined,
        startTime: form.startTime,
        endTime: form.endTime,
        daysOfWeek: daysOfWeekToString(form.daysOfWeek),
        percentage: form.percentage,
        label: form.label || undefined,
        isActive: form.isActive,
      };
      await onSave(payload, rule?.id);
      onClose();
    } catch {
      setError(t('errors.save_failed'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? t('settings.ort_rules') : t('settings.add_ort_rule')}
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave} loading={isSaving} disabled={!form.name.trim()}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_name')} *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
              required
            />
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_description')}
              <span className="ml-1 text-brand-muted-fg font-normal">({t('common.optional')})</span>
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_start')}
            </label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => setField('startTime', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_end')}
            </label>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => setField('endTime', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_percentage')} (%)
            </label>
            <input
              type="number"
              min={0}
              max={200}
              step={5}
              value={form.percentage}
              onChange={(e) => setField('percentage', Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.ort_label')}
              <span className="ml-1 text-brand-muted-fg font-normal">({t('common.optional')})</span>
            </label>
            <input
              type="text"
              value={form.label}
              onChange={(e) => setField('label', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>
        </div>

        {/* Days of week */}
        <fieldset>
          <legend className="text-xs font-semibold text-brand-fg mb-2">
            {t('settings.ort_days')}
          </legend>
          <div className="flex gap-1.5 flex-wrap">
            {DAY_KEYS.map((day) => (
              <label
                key={day}
                className={[
                  'w-10 h-10 rounded-xl border-2 flex items-center justify-center text-xs font-bold cursor-pointer transition-colors select-none uppercase',
                  form.daysOfWeek[day]
                    ? 'bg-brand-teal border-brand-teal text-white'
                    : 'bg-white border-brand-border text-brand-muted-fg hover:border-brand-teal/50',
                ].join(' ')}
              >
                <input
                  type="checkbox"
                  checked={form.daysOfWeek[day]}
                  onChange={() => toggleDay(day)}
                  className="sr-only"
                />
                {day}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Active toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setField('isActive', e.target.checked)}
            className="w-4 h-4 rounded border-brand-border text-brand-teal focus:ring-brand-teal"
          />
          <span className="text-sm text-brand-fg">{t('common.active')}</span>
        </label>
      </div>
    </Modal>
  );
}

function OrtRulesTab() {
  const { t } = useTranslation();
  const { ortRules, createOrtRule, updateOrtRule, deleteOrtRule, isLoading } = useSettings();
  // null = closed, OrtRule with id = edit, OrtRule without id = new
  const [modalRule, setModalRule] = useState<OrtRule | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleSave(data: Omit<OrtRule, 'id'> | Partial<OrtRule>, id?: string) {
    if (id) {
      await updateOrtRule(id, data as Partial<OrtRule>);
    } else {
      await createOrtRule(data as Omit<OrtRule, 'id'>);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteOrtRule(deleteId);
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-brand-fg">{t('settings.ort_rules')}</h3>
        <Button size="sm" variant="secondary" onClick={() => { setModalRule(null); setShowModal(true); }}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_ort_rule')}
        </Button>
      </div>

      {ortRules.length === 0 && (
        <p className="text-sm text-brand-muted-fg">{t('common.no_data')}</p>
      )}

      <div className="overflow-x-auto rounded-xl border border-brand-border">
        <table className="min-w-full divide-y divide-brand-border">
          <thead className="bg-brand-muted/40">
            <tr>
              {[
                t('settings.ort_name'),
                t('settings.ort_start'),
                t('settings.ort_end'),
                t('settings.ort_days'),
                t('settings.ort_percentage'),
                t('settings.ort_label'),
                t('common.status'),
                '',
              ].map((h, i) => (
                <th
                  key={i}
                  className="px-3 py-2.5 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-brand-border">
            {ortRules.map((rule) => {
              const days = parseDaysOfWeek(rule.daysOfWeek);
              const activeDays = DAY_KEYS.filter((d) => days[d]).join(', ');
              return (
                <tr key={rule.id} className="hover:bg-brand-muted/20 transition-colors">
                  <td className="px-3 py-2.5 text-sm font-medium text-brand-fg whitespace-nowrap">
                    {rule.name}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-brand-fg tabular-nums">{rule.startTime}</td>
                  <td className="px-3 py-2.5 text-sm text-brand-fg tabular-nums">{rule.endTime}</td>
                  <td className="px-3 py-2.5 text-xs text-brand-muted-fg uppercase">{activeDays || '—'}</td>
                  <td className="px-3 py-2.5 text-sm text-brand-fg">{rule.percentage ?? '—'}%</td>
                  <td className="px-3 py-2.5 text-sm text-brand-fg">{rule.label ?? '—'}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        rule.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {rule.isActive ? t('common.active') : t('common.inactive')}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => { setModalRule(rule); setShowModal(true); }}
                        className="p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
                        aria-label={t('common.edit')}
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(rule.id)}
                        className="p-1.5 rounded-lg text-brand-muted-fg hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label={t('common.delete')}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <OrtModal
          rule={modalRule}
          onClose={() => { setShowModal(false); setModalRule(null); }}
          onSave={handleSave}
        />
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title={t('common.delete')}
        message={t('common.this_action_cannot_be_undone')}
        confirmLabel={t('common.delete')}
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Holiday Accrual tab
// ---------------------------------------------------------------------------

interface AccrualFormData {
  name: string;
  contractType: ContractType | '';
  hoursPerYear: number;
  accrualMethod: string;
  isActive: boolean;
}

const EMPTY_ACCRUAL_FORM: AccrualFormData = {
  name: '',
  contractType: '',
  hoursPerYear: 200,
  accrualMethod: 'monthly',
  isActive: true,
};

interface AccrualModalProps {
  rule: HolidayAccrualRule | null;
  onClose: () => void;
  onSave: (data: Omit<HolidayAccrualRule, 'id'> | Partial<HolidayAccrualRule>, id?: string) => Promise<void>;
}

function AccrualModal({ rule, onClose, onSave }: AccrualModalProps) {
  const { t } = useTranslation();
  const isEdit = !!rule;

  const [form, setForm] = useState<AccrualFormData>(() => {
    if (!rule) return EMPTY_ACCRUAL_FORM;
    return {
      name: rule.name,
      contractType: rule.contractType ?? '',
      hoursPerYear: rule.hoursPerYear,
      accrualMethod: rule.accrualMethod,
      isActive: rule.isActive,
    };
  });
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof AccrualFormData>(key: K, value: AccrualFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        contractType: form.contractType || undefined,
        hoursPerYear: form.hoursPerYear,
        accrualMethod: form.accrualMethod,
        isActive: form.isActive,
      };
      await onSave(payload, rule?.id);
      onClose();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? t('settings.holiday_accrual') : t('settings.add_accrual_rule')}
      size="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave} loading={isSaving} disabled={!form.name.trim()}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-brand-fg mb-1">
            {t('settings.accrual_name')} *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-fg mb-1">
            {t('settings.accrual_contract')}
            <span className="ml-1 text-brand-muted-fg font-normal">({t('common.optional')})</span>
          </label>
          <select
            value={form.contractType}
            onChange={(e) => setField('contractType', e.target.value as ContractType | '')}
            className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
          >
            <option value="">{t('common.all')}</option>
            {CONTRACT_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {t(`contract_types.${ct}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.accrual_hours')}
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              value={form.hoursPerYear}
              onChange={(e) => setField('hoursPerYear', Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-fg mb-1">
              {t('settings.accrual_method')}
            </label>
            <select
              value={form.accrualMethod}
              onChange={(e) => setField('accrualMethod', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            >
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="daily">Daily</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setField('isActive', e.target.checked)}
            className="w-4 h-4 rounded border-brand-border text-brand-teal focus:ring-brand-teal"
          />
          <span className="text-sm text-brand-fg">{t('common.active')}</span>
        </label>
      </div>
    </Modal>
  );
}

function HolidayAccrualTab() {
  const { t } = useTranslation();
  const { accrualRules, createAccrualRule, updateAccrualRule, deleteAccrualRule, isLoading } =
    useSettings();
  const [modalRule, setModalRule] = useState<HolidayAccrualRule | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleSave(
    data: Omit<HolidayAccrualRule, 'id'> | Partial<HolidayAccrualRule>,
    id?: string,
  ) {
    if (id) {
      await updateAccrualRule(id, data as Partial<HolidayAccrualRule>);
    } else {
      await createAccrualRule(data as Omit<HolidayAccrualRule, 'id'>);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteAccrualRule(deleteId);
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-brand-fg">{t('settings.holiday_accrual')}</h3>
        <Button size="sm" variant="secondary" onClick={() => { setModalRule(null); setShowModal(true); }}>
          <PlusIcon className="w-4 h-4" />
          {t('settings.add_accrual_rule')}
        </Button>
      </div>

      {accrualRules.length === 0 && (
        <p className="text-sm text-brand-muted-fg">{t('common.no_data')}</p>
      )}

      <div className="overflow-x-auto rounded-xl border border-brand-border">
        <table className="min-w-full divide-y divide-brand-border">
          <thead className="bg-brand-muted/40">
            <tr>
              {[
                t('settings.accrual_name'),
                t('settings.accrual_contract'),
                t('settings.accrual_hours'),
                t('settings.accrual_method'),
                t('common.status'),
                '',
              ].map((h, i) => (
                <th
                  key={i}
                  className="px-3 py-2.5 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-brand-border">
            {accrualRules.map((rule) => (
              <tr key={rule.id} className="hover:bg-brand-muted/20 transition-colors">
                <td className="px-3 py-2.5 text-sm font-medium text-brand-fg whitespace-nowrap">
                  {rule.name}
                </td>
                <td className="px-3 py-2.5 text-sm text-brand-fg">
                  {rule.contractType ? t(`contract_types.${rule.contractType}`) : t('common.all')}
                </td>
                <td className="px-3 py-2.5 text-sm text-brand-fg tabular-nums">
                  {rule.hoursPerYear}h
                </td>
                <td className="px-3 py-2.5 text-sm text-brand-fg capitalize">
                  {rule.accrualMethod}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      rule.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {rule.isActive ? t('common.active') : t('common.inactive')}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => { setModalRule(rule); setShowModal(true); }}
                      className="p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
                      aria-label={t('common.edit')}
                    >
                      <PencilSquareIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(rule.id)}
                      className="p-1.5 rounded-lg text-brand-muted-fg hover:text-red-600 hover:bg-red-50 transition-colors"
                      aria-label={t('common.delete')}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <AccrualModal
          rule={modalRule}
          onClose={() => { setShowModal(false); setModalRule(null); }}
          onSave={handleSave}
        />
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title={t('common.delete')}
        message={t('common.this_action_cannot_be_undone')}
        confirmLabel={t('common.delete')}
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// General settings tab
// ---------------------------------------------------------------------------

function GeneralTab() {
  const { t } = useTranslation();
  const { settings, updateSetting, isLoading } = useSettings();
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const merged = { ...settings, ...localSettings };

  async function handleSave(key: string) {
    setSavingKey(key);
    try {
      await updateSetting(key, merged[key] ?? '');
      setSavedKeys((prev) => new Set([...prev, key]));
      setTimeout(() => {
        setSavedKeys((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }, 2000);
    } finally {
      setSavingKey(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  const settingEntries = Object.entries(merged);

  return (
    <div className="space-y-3 max-w-lg">
      <h3 className="text-sm font-semibold text-brand-fg">{t('settings.general')}</h3>
      {settingEntries.length === 0 && (
        <p className="text-sm text-brand-muted-fg">{t('common.no_data')}</p>
      )}
      {settingEntries.map(([key, value]) => (
        <div key={key} className="flex items-center gap-3 bg-white rounded-xl border border-brand-border px-4 py-3">
          <label htmlFor={`setting-${key}`} className="text-sm font-medium text-brand-fg w-40 shrink-0">
            {key}
          </label>
          <input
            id={`setting-${key}`}
            type="text"
            value={localSettings[key] ?? value}
            onChange={(e) =>
              setLocalSettings((prev) => ({ ...prev, [key]: e.target.value }))
            }
            className="flex-1 px-3 py-1.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <button
            type="button"
            onClick={() => handleSave(key)}
            disabled={savingKey === key}
            className={[
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0',
              savedKeys.has(key)
                ? 'bg-green-100 text-green-700'
                : 'bg-brand-teal text-white hover:bg-teal-700',
            ].join(' ')}
          >
            {savingKey === key ? (
              <Spinner size="sm" />
            ) : savedKeys.has(key) ? (
              <CheckIcon className="w-4 h-4" />
            ) : (
              t('common.save')
            )}
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main SettingsPanel
// ---------------------------------------------------------------------------

export function SettingsPanel({ activeTab }: SettingsPanelProps) {
  switch (activeTab) {
    case 'shiftTimes':
      return <ShiftTimesTab />;
    case 'locations':
      return <LocationsTab />;
    case 'ortRules':
      return <OrtRulesTab />;
    case 'holidayAccrual':
      return <HolidayAccrualTab />;
    case 'general':
    default:
      return <GeneralTab />;
  }
}
