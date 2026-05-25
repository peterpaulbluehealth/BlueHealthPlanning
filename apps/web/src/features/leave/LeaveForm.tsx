import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/Button';
import type { LeaveType } from '../../types';
import { differenceInBusinessDays, parseISO } from 'date-fns';

interface LeaveFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    startDate: string;
    endDate: string;
    type: LeaveType;
    note?: string;
  }) => Promise<void>;
}

const LEAVE_TYPES: LeaveType[] = ['HOLIDAY', 'SICK', 'SPECIAL', 'UNPAID'];

export function LeaveForm({ isOpen, onClose, onSubmit }: LeaveFormProps) {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [type, setType] = useState<LeaveType>('HOLIDAY');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function estimatedDays(): number {
    if (!startDate || !endDate) return 0;
    try {
      return Math.max(0, differenceInBusinessDays(parseISO(endDate), parseISO(startDate)) + 1);
    } catch {
      return 0;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!startDate || !endDate) return;
    setIsLoading(true);
    setError(null);
    try {
      await onSubmit({ startDate, endDate, type, note: note || undefined });
      setStartDate('');
      setEndDate('');
      setNote('');
      setType('HOLIDAY');
      onClose();
    } catch {
      setError(t('errors.save_failed'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('leave.request_leave')}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form="leave-form"
            loading={isLoading}
          >
            {t('common.submit')}
          </Button>
        </div>
      }
    >
      <form id="leave-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-brand-fg mb-1">
            {t('leave.leave_type')}
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as LeaveType)}
            className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            required
          >
            {LEAVE_TYPES.map((lt) => (
              <option key={lt} value={lt}>
                {t(`leave_types.${lt}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-brand-fg mb-1">
              {t('leave.start_date')}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-fg mb-1">
              {t('leave.end_date')}
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
              required
            />
          </div>
        </div>

        {startDate && endDate && (
          <div className="px-3 py-2 bg-brand-muted rounded-xl text-sm text-brand-muted-fg">
            {t('leave.estimated_hours')}:{' '}
            <span className="font-medium text-brand-fg">
              {estimatedDays()} {t('common.days').toLowerCase()} (~
              {estimatedDays() * 8}h)
            </span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-brand-fg mb-1">
            {t('leave.note')}{' '}
            <span className="text-brand-muted-fg font-normal">
              ({t('common.optional')})
            </span>
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none"
            placeholder={t('leave.note')}
          />
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </form>
    </Modal>
  );
}
