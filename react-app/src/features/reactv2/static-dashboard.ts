import type { DashboardFilters, DashboardPayload } from "../../types";
import { LEGACY_STATIC_SEED } from "./mock-data";
import { queryLegacyStaticDashboard } from "./mock-dashboard-query";

function hasActiveFilters(filters: DashboardFilters) {
  return Boolean(
    filters.date_from ||
      filters.date_to ||
      filters.sex ||
      filters.department_ids.length ||
      filters.workplace_ids.length ||
      filters.group_ids.length
  );
}

function createAbortError() {
  try {
    return new DOMException("Request aborted", "AbortError");
  } catch {
    const error = new Error("Request aborted");
    error.name = "AbortError";
    return error;
  }
}

async function waitForStaticResponse(signal?: AbortSignal) {
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", handleAbort);
      resolve();
    }, 120);

    function handleAbort() {
      window.clearTimeout(timer);
      reject(createAbortError());
    }

    if (!signal) return;

    if (signal.aborted) {
      window.clearTimeout(timer);
      reject(createAbortError());
      return;
    }

    signal.addEventListener("abort", handleAbort, { once: true });
  });
}

export async function fetchStaticDashboard(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardPayload> {
  await waitForStaticResponse(signal);
  const payload = queryLegacyStaticDashboard(filters);

  if (!hasActiveFilters(filters)) {
    return {
      ...payload,
      kpi: structuredClone(LEGACY_STATIC_SEED.kpi),
      charts: structuredClone(LEGACY_STATIC_SEED.charts)
    };
  }

  return payload;
}
