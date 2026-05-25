import { useState, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import type { User, UserRole, ContractType } from '../../types';

interface ProfileData {
  contractType?: ContractType;
  maxHoursPerWeek?: number;
  preferredShifts?: string;
  locationId?: string;
  notes?: string;
  startDate?: string;
}

export function useStaff() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<User[]>('/users');
      setUsers(data);
    } catch {
      setError('Failed to load staff');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateRole = useCallback(async (userId: string, role: UserRole) => {
    const updated = await api.patch<User>(`/users/${userId}/role`, { role });
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  }, []);

  const updateProfile = useCallback(async (userId: string, profileData: ProfileData) => {
    const updated = await api.patch<User>(`/users/${userId}/profile`, profileData);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  }, []);

  const deactivateUser = useCallback(async (userId: string) => {
    await api.delete(`/users/${userId}`);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: false } : u)),
    );
  }, []);

  return {
    users,
    isLoading,
    error,
    updateRole,
    updateProfile,
    deactivateUser,
    reload: load,
  };
}
