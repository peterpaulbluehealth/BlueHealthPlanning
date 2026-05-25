import { useState, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import type { OrtRule, HolidayAccrualRule, Location, ShiftTemplate } from '../../types';

export function useSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [ortRules, setOrtRules] = useState<OrtRule[]>([]);
  const [accrualRules, setAccrualRules] = useState<HolidayAccrualRule[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [shiftTemplates, setShiftTemplates] = useState<ShiftTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [settingsData, ortData, accrualData, locationsData, templatesData] =
        await Promise.all([
          api.get<Record<string, string>>('/settings'),
          api.get<OrtRule[]>('/settings/ort-rules'),
          api.get<HolidayAccrualRule[]>('/settings/holiday-accrual-rules'),
          api.get<Location[]>('/locations'),
          api.get<ShiftTemplate[]>('/shift-templates'),
        ]);
      setSettings(settingsData);
      setOrtRules(ortData);
      setAccrualRules(accrualData);
      setLocations(locationsData);
      setShiftTemplates(templatesData);
    } catch {
      setError('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateSetting = useCallback(async (key: string, value: string) => {
    await api.patch('/settings', { key, value });
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  // ORT Rules
  const createOrtRule = useCallback(async (data: Omit<OrtRule, 'id'>) => {
    const created = await api.post<OrtRule>('/settings/ort-rules', data);
    setOrtRules((prev) => [...prev, created]);
    return created;
  }, []);

  const updateOrtRule = useCallback(async (id: string, data: Partial<OrtRule>) => {
    const updated = await api.patch<OrtRule>(`/settings/ort-rules/${id}`, data);
    setOrtRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }, []);

  const deleteOrtRule = useCallback(async (id: string) => {
    await api.delete(`/settings/ort-rules/${id}`);
    setOrtRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Holiday Accrual Rules
  const createAccrualRule = useCallback(
    async (data: Omit<HolidayAccrualRule, 'id'>) => {
      const created = await api.post<HolidayAccrualRule>(
        '/settings/holiday-accrual-rules',
        data,
      );
      setAccrualRules((prev) => [...prev, created]);
      return created;
    },
    [],
  );

  const updateAccrualRule = useCallback(
    async (id: string, data: Partial<HolidayAccrualRule>) => {
      const updated = await api.patch<HolidayAccrualRule>(
        `/settings/holiday-accrual-rules/${id}`,
        data,
      );
      setAccrualRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },
    [],
  );

  const deleteAccrualRule = useCallback(async (id: string) => {
    await api.delete(`/settings/holiday-accrual-rules/${id}`);
    setAccrualRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Locations
  const createLocation = useCallback(
    async (data: { name: string; address?: string }) => {
      const created = await api.post<Location>('/locations', data);
      setLocations((prev) => [...prev, created]);
      return created;
    },
    [],
  );

  const updateLocation = useCallback(
    async (id: string, data: Partial<Location>) => {
      const updated = await api.patch<Location>(`/locations/${id}`, data);
      setLocations((prev) => prev.map((l) => (l.id === id ? updated : l)));
    },
    [],
  );

  // Shift Templates
  const createShiftTemplate = useCallback(
    async (data: Omit<ShiftTemplate, 'id' | 'isActive'>) => {
      const created = await api.post<ShiftTemplate>('/shift-templates', data);
      setShiftTemplates((prev) => [...prev, created]);
      return created;
    },
    [],
  );

  const updateShiftTemplate = useCallback(
    async (id: string, data: Partial<ShiftTemplate>): Promise<ShiftTemplate> => {
      const updated = await api.patch<ShiftTemplate>(`/shift-templates/${id}`, data);
      setShiftTemplates((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return updated;
    },
    [],
  );

  const deleteShiftTemplate = useCallback(async (id: string) => {
    await api.delete(`/shift-templates/${id}`);
    setShiftTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    settings,
    ortRules,
    accrualRules,
    locations,
    shiftTemplates,
    isLoading,
    error,
    updateSetting,
    createOrtRule,
    updateOrtRule,
    deleteOrtRule,
    createAccrualRule,
    updateAccrualRule,
    deleteAccrualRule,
    createLocation,
    updateLocation,
    createShiftTemplate,
    updateShiftTemplate,
    deleteShiftTemplate,
    reload: load,
  };
}
