import { DISPLAY_PROGRAMS } from "./dashboard-constants";
import type {
  DashboardFilters,
  DisplayProgramKey,
  DisplayProgramsByDepartmentItem,
  DisplayProgramsByJob,
  DisplayProgramsOverTime,
  FilterOptions,
  ProgramsByDepartmentItem,
  ProgramsByJob,
  ProgramsOverTime,
  RiskGroupsByDepartmentItem,
  WorkplaceProgramItem
} from "./types";

function mergeNumberArrays(left: number[] = [], right: number[] = []): number[] {
  const length = Math.max(left.length, right.length);
  return Array.from({ length }, (_, index) => (left[index] || 0) + (right[index] || 0));
}

export function presentProgramsOverTime(data?: ProgramsOverTime): DisplayProgramsOverTime {
  const programs = data?.programs || [];
  const valuesByKey = programs.reduce<Record<string, number[]>>((acc, program) => {
    acc[program.key] = program.values || [];
    return acc;
  }, {});

  return {
    years: data?.years || [],
    programs: DISPLAY_PROGRAMS.map((program) => {
      const values = program.sourceKeys.reduce<number[]>((acc, key) => mergeNumberArrays(acc, valuesByKey[key]), []);
      return {
        key: program.key,
        name: program.label,
        values
      };
    })
  };
}

export function presentProgramsByDepartment(items: ProgramsByDepartmentItem[]): DisplayProgramsByDepartmentItem[] {
  return items.map((item) => ({
    department: item.department,
    programs: DISPLAY_PROGRAMS.reduce<Partial<Record<DisplayProgramKey, number>>>((acc, program) => {
      acc[program.key] = program.sourceKeys.reduce((sum, key) => sum + (item.programs[key] || 0), 0);
      return acc;
    }, {})
  }));
}

function mergeWorkplaceCollections(keys: string[], source: ProgramsByJob): WorkplaceProgramItem[] {
  const counts = keys.reduce<Record<string, number>>((acc, key) => {
    (source[key as keyof ProgramsByJob] || []).forEach((item) => {
      acc[item.job_title] = (acc[item.job_title] || 0) + item.count;
    });
    return acc;
  }, {});

  return Object.entries(counts)
    .map(([job_title, count]) => ({ job_title, count }))
    .sort((left, right) => right.count - left.count);
}

export function presentProgramsByJob(source: ProgramsByJob): DisplayProgramsByJob {
  return DISPLAY_PROGRAMS.reduce<DisplayProgramsByJob>((acc, program) => {
    acc[program.key] = mergeWorkplaceCollections(program.sourceKeys, source);
    return acc;
  }, {});
}

export function countActiveFilters(filters: DashboardFilters): number {
  return [
    filters.date_from,
    filters.date_to,
    filters.sex,
    ...filters.department_ids,
    ...filters.workplace_ids,
    ...filters.group_ids
  ].filter(Boolean).length;
}

function lookupNames<T extends { id: number; name: string }>(items: T[], ids: string[]): string[] {
  const idSet = new Set(ids.map(String));
  return items.filter((item) => idSet.has(String(item.id))).map((item) => item.name);
}

export function buildFilterChips(filters: DashboardFilters, options?: FilterOptions): string[] {
  const chips: string[] = [];

  if (filters.date_from || filters.date_to) {
    chips.push(`Период: ${filters.date_from || "с начала"} - ${filters.date_to || "по текущую дату"}`);
  }

  if (filters.sex) {
    chips.push(`Пол: ${filters.sex === "true" ? "м" : "ж"}`);
  }

  const departments = lookupNames(options?.departments || [], filters.department_ids);
  if (departments.length > 0) {
    chips.push(`Подразделения: ${departments.slice(0, 2).join(", ")}${departments.length > 2 ? ` +${departments.length - 2}` : ""}`);
  }

  const workplaces = lookupNames(options?.workplaces || [], filters.workplace_ids);
  if (workplaces.length > 0) {
    chips.push(`Рабочие места: ${workplaces.slice(0, 2).join(", ")}${workplaces.length > 2 ? ` +${workplaces.length - 2}` : ""}`);
  }

  if (filters.group_ids.length > 0) {
    chips.push(`Группы риска: ${filters.group_ids.join(", ")}`);
  }

  return chips;
}

export function getProgramTotals(items: DisplayProgramsByDepartmentItem[]): Record<DisplayProgramKey, number> {
  return items.reduce<Record<DisplayProgramKey, number>>(
    (acc, item) => {
      DISPLAY_PROGRAMS.forEach((program) => {
        acc[program.key] += item.programs[program.key] || 0;
      });
      return acc;
    },
    { nst: 0, hobl: 0, vbo: 0, vbl: 0 }
  );
}

export function getTopRiskDepartment(items: RiskGroupsByDepartmentItem[]): string | null {
  if (items.length === 0) return null;

  const top = [...items].sort((left, right) => {
    const leftScore = Number(left.groups["4"] || 0) + Number(left.groups["5"] || 0);
    const rightScore = Number(right.groups["4"] || 0) + Number(right.groups["5"] || 0);
    return rightScore - leftScore;
  })[0];

  return top?.department || null;
}
