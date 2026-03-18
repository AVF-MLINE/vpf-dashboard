import { startTransition, useEffect, useMemo, useState } from "react";

import { EMPTY_FILTERS } from "../dashboard-constants";
import {
  countActiveFilters,
  presentProgramsByDepartment,
  presentProgramsByJob,
  presentProgramsOverTime
} from "../dashboard-presenters";
import type { DashboardFilters, DashboardPayload } from "../types";

type DashboardLoader = (filters: DashboardFilters, signal?: AbortSignal) => Promise<DashboardPayload>;

export function useDashboardData(loader: DashboardLoader) {
  const [filters, setFilters] = useState<DashboardFilters>({ ...EMPTY_FILTERS });
  const [payload, setPayload] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    loader(filters, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setPayload(response);
      })
      .catch((requestError: Error) => {
        if (controller.signal.aborted || requestError.name === "AbortError") return;
        setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [filters, loader]);

  const options = payload?.filter_options;
  const activeFilters = useMemo(() => countActiveFilters(filters), [filters]);

  const programsOverTime = useMemo(() => presentProgramsOverTime(payload?.charts.programs_over_time), [payload]);
  const programsByDepartment = useMemo(
    () => presentProgramsByDepartment(payload?.charts.programs_by_department || []),
    [payload]
  );
  const workplacePrograms = useMemo(
    () => presentProgramsByJob(payload?.charts.programs_by_job_full || payload?.charts.programs_by_job || {}),
    [payload]
  );

  function applyFilterPatch(patch: Partial<DashboardFilters>) {
    startTransition(() => {
      setFilters((current) => ({ ...current, ...patch }));
    });
  }

  function resetFilters() {
    startTransition(() => {
      setFilters({ ...EMPTY_FILTERS });
    });
  }

  return {
    filters,
    payload,
    loading,
    error,
    options,
    activeFilters,
    programsOverTime,
    programsByDepartment,
    workplacePrograms,
    applyFilterPatch,
    resetFilters
  };
}
