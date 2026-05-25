import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../features/auth/useAuth';
import { useLeave } from '../features/leave/useLeave';
import { LeaveForm } from '../features/leave/LeaveForm';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Spinner } from '../components/Spinner';
import type { LeaveRequest, LeaveStatus, LeaveType } from '../types';
import { LEAVE_STATUS_COLORS } from '../types';
import { formatDate, parseIso } from '../lib/dates';
import { differenceInCalendarDays, parseISO } from 'date-fns';

function leaveDays(req: LeaveRequest): number {
  try {
    return Math.max(
      1,
      differenceInCalendarDays(parseISO(req.endDate), parseISO(req.startDate)) + 1,
    );
  } catch {
    return 1;
  }
}

export function LeavePage() {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();

  const [statusFilter, setStatusFilter] = useState<LeaveStatus | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'approve' | 'reject' | 'cancel';
    id: string;
  } | null>(null);
  const [isActioning, setIsActioning] = useState(false);

  const { requests, isLoading, submitLeave, approveLeave, rejectLeave, cancelLeave } =
    useLeave({
      userId: isAdmin ? undefined : user?.id,
      status: statusFilter || undefined,
    });

  async function handleAction() {
    if (!confirmAction) return;
    setIsActioning(true);
    try {
      if (confirmAction.type === 'approve') await approveLeave(confirmAction.id);
      else if (confirmAction.type === 'reject') await rejectLeave(confirmAction.id);
      else await cancelLeave(confirmAction.id);
      setConfirmAction(null);
    } finally {
      setIsActioning(false);
    }
  }

  const statusVariantMap: Record<LeaveStatus, 'pending' | 'approved' | 'rejected'> = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-brand-fg">{t('leave.title')}</h1>
        <Button onClick={() => setShowForm(true)}>
          <PlusIcon className="w-4 h-4" />
          {t('leave.request_leave')}
        </Button>
      </div>

      {/* Holiday balance card (if user has staff profile) */}
      {user?.staffProfile && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: t('leave.accrued'), value: user.staffProfile.holidayAccrued },
            {
              label: t('leave.used'),
              value:
                user.staffProfile.holidayAccrued - user.staffProfile.holidayBalance,
            },
            { label: t('leave.remaining'), value: user.staffProfile.holidayBalance },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-brand-border p-4 text-center"
            >
              <p className="text-xs text-brand-muted-fg">{label}</p>
              <p className="text-2xl font-bold text-brand-fg mt-1">{value}h</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
        <div className="px-5 py-4 border-b border-brand-border flex items-center gap-4">
          <h2 className="font-semibold text-brand-fg">
            {isAdmin ? t('leave.all_requests') : t('leave.my_requests')}
          </h2>
          <div className="flex-1" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LeaveStatus | '')}
            className="px-3 py-1.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
          >
            <option value="">{t('leave.filter_status')}: {t('common.all')}</option>
            <option value="PENDING">{t('leave_statuses.PENDING')}</option>
            <option value="APPROVED">{t('leave_statuses.APPROVED')}</option>
            <option value="REJECTED">{t('leave_statuses.REJECTED')}</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-12 text-brand-muted-fg text-sm">
            {t('leave.no_requests')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-muted/50 border-b border-brand-border">
                <tr>
                  {isAdmin && (
                    <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                      {t('leave.staff_member')}
                    </th>
                  )}
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                    {t('common.type')}
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                    {t('common.date')}
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                    {t('common.hours')}
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                    {t('common.status')}
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-brand-muted/20">
                    {isAdmin && (
                      <td className="px-5 py-3 font-medium text-brand-fg">
                        {req.user?.name ?? req.userId}
                      </td>
                    )}
                    <td className="px-5 py-3">
                      {t(`leave_types.${req.type}`)}
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      {formatDate(req.startDate, 'd MMM yyyy')} –{' '}
                      {formatDate(req.endDate, 'd MMM yyyy')}
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      {req.hours ?? leaveDays(req) * 8}h
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={statusVariantMap[req.status]}
                        label={t(`leave_statuses.${req.status}`)}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {isAdmin && req.status === 'PENDING' && (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                setConfirmAction({ type: 'approve', id: req.id })
                              }
                            >
                              {t('common.approve')}
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                setConfirmAction({ type: 'reject', id: req.id })
                              }
                            >
                              {t('common.reject')}
                            </Button>
                          </>
                        )}
                        {!isAdmin && req.status === 'PENDING' && req.userId === user?.id && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              setConfirmAction({ type: 'cancel', id: req.id })
                            }
                          >
                            {t('common.cancel')}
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

      {/* Leave request form */}
      <LeaveForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={async (data) => {
          await submitLeave(data as { startDate: string; endDate: string; type: LeaveType; note?: string });
        }}
      />

      {/* Confirm dialog */}
      <ConfirmDialog
        isOpen={!!confirmAction}
        onConfirm={handleAction}
        onCancel={() => setConfirmAction(null)}
        title={
          confirmAction?.type === 'approve'
            ? t('common.approve')
            : confirmAction?.type === 'reject'
            ? t('common.reject')
            : t('common.cancel')
        }
        message={
          confirmAction?.type === 'approve'
            ? t('leave.approve_confirm')
            : confirmAction?.type === 'reject'
            ? t('leave.reject_confirm')
            : t('leave.cancel_confirm')
        }
        confirmVariant={
          confirmAction?.type === 'approve' ? 'primary' : 'danger'
        }
        isLoading={isActioning}
      />
    </div>
  );
}
