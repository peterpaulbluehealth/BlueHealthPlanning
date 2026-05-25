import { useState, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import type { LeaveRequest, LeaveStatus } from '../../types';

interface LeaveFilters {
  userId?: string;
  status?: LeaveStatus | '';
}

export function useLeave(filters?: LeaveFilters) {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.userId) params.set('userId', filters.userId);
      if (filters?.status) params.set('status', filters.status);
      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await api.get<LeaveRequest[]>(`/leave${query}`);
      setRequests(data);
    } catch {
      setError('Failed to load leave requests');
    } finally {
      setIsLoading(false);
    }
  }, [filters?.userId, filters?.status]);

  useEffect(() => {
    load();
  }, [load]);

  const submitLeave = useCallback(
    async (data: {
      startDate: string;
      endDate: string;
      type: string;
      note?: string;
    }) => {
      const created = await api.post<LeaveRequest>('/leave', data);
      setRequests((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const approveLeave = useCallback(async (id: string) => {
    const updated = await api.patch<LeaveRequest>(`/leave/${id}/approve`);
    setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }, []);

  const rejectLeave = useCallback(async (id: string) => {
    const updated = await api.patch<LeaveRequest>(`/leave/${id}/reject`);
    setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }, []);

  const cancelLeave = useCallback(async (id: string) => {
    await api.delete(`/leave/${id}`);
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return {
    requests,
    isLoading,
    error,
    submitLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
    reload: load,
  };
}
