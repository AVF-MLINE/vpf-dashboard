import type { DashboardFilters, DashboardPayload, KpiPayload, ProgramKey } from "../../types";
import {
  LEGACY_DEPARTMENT_SPECS,
  LEGACY_PERIOD_LABELS,
  LEGACY_PROGRAM_PERIOD_TEMPLATES,
  LEGACY_RISK_GROUP_PERIOD_TEMPLATES
} from "./mock-data";

type LegacyDepartment = {
  id: number;
  department_name: string;
};

type LegacyWorkplace = {
  id: number;
  department_id: number;
  name_area: string;
};

type RecommendationKey = keyof KpiPayload;

type LegacyWorker = {
  id: number;
  male: boolean;
  department_id: number;
  workplace_id: number;
  passed_monitoring: boolean;
};

type LegacyMedProgram = {
  id: number;
  patient_id: number;
  begin_date: Date;
  group_final: number;
  program_key: ProgramKey;
  recommendations: RecommendationKey[];
};

type LegacyStore = {
  departments: LegacyDepartment[];
  workplaces: LegacyWorkplace[];
  workers: LegacyWorker[];
  medPrograms: LegacyMedProgram[];
};

const PROGRAM_KEYS: ProgramKey[] = ["nst", "hobl", "vbo", "vbl"];
const GROUPS = [1, 2, 3, 4, 5] as const;
type LegacyPeriodLabel = (typeof LEGACY_PERIOD_LABELS)[number];

const RECOMMENDATION_LABELS: RecommendationKey[] = [
  "health_resort",
  "healing_procedures",
  "cpp_examination",
  "conditions_improvement",
  "extra_examination",
  "re_examination"
];

const WORKER_DENSITY = 0.8;
const PASSED_MONITORING_CYCLE = 11;
const PASSED_MONITORING_THRESHOLD = 7;

function expandCountsRoundRobin<T extends string | number>(keys: T[], counts: Record<T, number>) {
  const remaining = { ...counts };
  const items: T[] = [];

  while (true) {
    let progressed = false;

    for (const key of keys) {
      if ((remaining[key] || 0) <= 0) continue;
      items.push(key);
      remaining[key] -= 1;
      progressed = true;
    }

    if (!progressed) break;
  }

  return items;
}

function buildDateFromPeriod(periodLabel: LegacyPeriodLabel, sequence: number) {
  const [halfYear, yearLabel] = periodLabel.split(" ");
  const year = Number(yearLabel);
  const halfYearOffset = halfYear === "2П" ? 6 : 0;
  const month = halfYearOffset + (((sequence - 1) % 6) + 1);
  const day = ((sequence - 1) % 27) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function recommendationsFor(programKey: ProgramKey, group: number, sequence: number): RecommendationKey[] {
  const recommendations: RecommendationKey[] =
    programKey === "nst"
      ? ["health_resort"]
      : programKey === "hobl"
        ? ["healing_procedures"]
        : programKey === "vbo"
          ? ["cpp_examination", "conditions_improvement"]
          : ["cpp_examination", "extra_examination"];

  if (group >= 2 && sequence % 2 === 0) recommendations.push("conditions_improvement");
  if (group >= 3 && sequence % 2 === 0) recommendations.push("cpp_examination");
  if (group >= 3 && sequence % 2 === 1) recommendations.push("extra_examination");
  if (group >= 2 && programKey !== "hobl" && sequence % 5 === 0) recommendations.push("healing_procedures");
  if (group <= 2 && programKey !== "nst" && sequence % 7 === 0) recommendations.push("health_resort");
  if (group >= 4 || (group >= 2 && sequence % 5 === 0)) recommendations.push("re_examination");

  return Array.from(new Set(recommendations));
}

function scaleTemplateToTotal(template: number[], total: number) {
  if (total <= 0) {
    return template.map(() => 0);
  }

  const templateSum = template.reduce((sum, value) => sum + value, 0);
  if (templateSum <= 0) {
    return template.map(() => 0);
  }

  const raw = template.map((value) => (value / templateSum) * total);
  const base = raw.map((value) => Math.floor(value));
  let remainder = total - base.reduce((sum, value) => sum + value, 0);

  const fractions = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((left, right) => right.fraction - left.fraction);

  for (let index = 0; index < fractions.length && remainder > 0; index += 1) {
    base[fractions[index].index] += 1;
    remainder -= 1;
  }

  return base;
}

function createLegacyStore(): LegacyStore {
  let departmentSequence = 1;
  let workplaceSequence = 1;
  let workerSequence = 1;
  let medProgramSequence = 1;

  const departments: LegacyDepartment[] = [];
  const workplaces: LegacyWorkplace[] = [];
  const workers: LegacyWorker[] = [];
  const workplaceIdByComposite = new Map<string, number>();
  const workersByWorkplace = new Map<number, LegacyWorker[]>();

  for (const departmentSpec of LEGACY_DEPARTMENT_SPECS) {
    const department: LegacyDepartment = {
      id: departmentSequence,
      department_name: departmentSpec.department
    };
    departmentSequence += 1;
    departments.push(department);

    for (const workplaceSpec of departmentSpec.workplaces) {
      const workplace: LegacyWorkplace = {
        id: workplaceSequence,
        department_id: department.id,
        name_area: workplaceSpec.job_title
      };
      workplaceSequence += 1;
      workplaces.push(workplace);
      workplaceIdByComposite.set(`${department.department_name}::${workplace.name_area}`, workplace.id);

      const totalPrograms = PROGRAM_KEYS.reduce((sum, key) => sum + workplaceSpec.programs[key], 0);
      const workerCount = Math.max(2, Math.ceil(totalPrograms * WORKER_DENSITY));
      const workplaceWorkers: LegacyWorker[] = [];

      for (let offset = 0; offset < workerCount; offset += 1) {
        const worker: LegacyWorker = {
          id: workerSequence + offset,
          male: ((offset + workplace.id) % 3) !== 0,
          department_id: workplace.department_id,
          workplace_id: workplace.id,
          passed_monitoring: ((offset + workplace.id + workplace.name_area.length) % PASSED_MONITORING_CYCLE) < PASSED_MONITORING_THRESHOLD
        };

        workplaceWorkers.push(worker);
        workers.push(worker);
      }

      workersByWorkplace.set(workplace.id, workplaceWorkers);
      workerSequence += workerCount;
    }
  }

  const periodPools = Object.fromEntries(
    PROGRAM_KEYS.map((programKey) => [
      programKey,
      expandCountsRoundRobin<LegacyPeriodLabel>(
        [...LEGACY_PERIOD_LABELS],
        Object.fromEntries(
          LEGACY_PERIOD_LABELS.map((label, index) => [label, LEGACY_PROGRAM_PERIOD_TEMPLATES[programKey][index] || 0])
        ) as Record<LegacyPeriodLabel, number>
      )
    ])
  ) as Record<ProgramKey, LegacyPeriodLabel[]>;

  const medPrograms: LegacyMedProgram[] = [];
  const workerOffsets = new Map<number, number>();

  for (const departmentSpec of LEGACY_DEPARTMENT_SPECS) {
    const groups = expandCountsRoundRobin([...GROUPS], departmentSpec.riskCounts);
    const slots = departmentSpec.workplaces.flatMap((workplaceSpec) => {
      const workplaceId = workplaceIdByComposite.get(`${departmentSpec.department}::${workplaceSpec.job_title}`);
      if (!workplaceId) return [];

      return PROGRAM_KEYS.flatMap((programKey) =>
        Array.from({ length: workplaceSpec.programs[programKey] }, () => ({ workplaceId, programKey }))
      );
    });

    for (let index = 0; index < slots.length; index += 1) {
      const slot = slots[index];
      const workerPool = workersByWorkplace.get(slot.workplaceId) || [];
      if (workerPool.length === 0) continue;

      const offset = workerOffsets.get(slot.workplaceId) || 0;
      const worker = workerPool[offset % workerPool.length];
      workerOffsets.set(slot.workplaceId, offset + 1);

      const periodLabel = periodPools[slot.programKey].shift();
      if (!periodLabel) continue;

      medPrograms.push({
        id: medProgramSequence,
        patient_id: worker.id,
        begin_date: buildDateFromPeriod(periodLabel, medProgramSequence),
        group_final: groups[index],
        program_key: slot.programKey,
        recommendations: recommendationsFor(slot.programKey, groups[index], medProgramSequence)
      });

      medProgramSequence += 1;
    }
  }

  return { departments, workplaces, workers, medPrograms };
}

const LEGACY_STORE = createLegacyStore();

function parseFilters(filters: DashboardFilters) {
  return {
    dateFrom: filters.date_from ? new Date(`${filters.date_from}T00:00:00Z`) : null,
    dateTo: filters.date_to ? new Date(`${filters.date_to}T23:59:59Z`) : null,
    sex: filters.sex === "" ? null : filters.sex === "true",
    departmentIds: new Set(filters.department_ids.map(Number)),
    workplaceIds: new Set(filters.workplace_ids.map(Number)),
    groupIds: new Set(filters.group_ids.map(Number))
  };
}

export function queryLegacyStaticDashboard(filters: DashboardFilters): DashboardPayload {
  const parsed = parseFilters(filters);

  let workers = [...LEGACY_STORE.workers];
  let medPrograms = [...LEGACY_STORE.medPrograms];
  let departments = [...LEGACY_STORE.departments];
  let workplaces = [...LEGACY_STORE.workplaces];

  if (parsed.sex !== null) {
    workers = workers.filter((worker) => worker.male === parsed.sex);
  }

  if (parsed.departmentIds.size > 0) {
    workers = workers.filter((worker) => parsed.departmentIds.has(worker.department_id));
  }

  if (parsed.workplaceIds.size > 0) {
    workers = workers.filter((worker) => parsed.workplaceIds.has(worker.workplace_id));
  }

  const visibleWorkerIds = new Set(workers.map((worker) => worker.id));
  medPrograms = medPrograms.filter((medProgram) => visibleWorkerIds.has(medProgram.patient_id));

  if (parsed.dateFrom) {
    medPrograms = medPrograms.filter((medProgram) => medProgram.begin_date >= parsed.dateFrom!);
  }

  if (parsed.dateTo) {
    medPrograms = medPrograms.filter((medProgram) => medProgram.begin_date <= parsed.dateTo!);
  }

  if (parsed.groupIds.size > 0) {
    medPrograms = medPrograms.filter((medProgram) => parsed.groupIds.has(medProgram.group_final));
  }

  const visibleProgramWorkerIds = new Set(medPrograms.map((medProgram) => medProgram.patient_id));
  if (visibleProgramWorkerIds.size > 0) {
    workers = workers.filter((worker) => visibleProgramWorkerIds.has(worker.id));
  }

  const visibleDepartmentIds = new Set(workers.map((worker) => worker.department_id));
  const visibleWorkplaceIds = new Set(workers.map((worker) => worker.workplace_id));
  departments = departments.filter((department) => visibleDepartmentIds.has(department.id));
  workplaces = workplaces.filter((workplace) => visibleWorkplaceIds.has(workplace.id));

  const workerById = new Map(workers.map((worker) => [worker.id, worker]));
  const workplaceById = new Map(workplaces.map((workplace) => [workplace.id, workplace]));
  const workerIdsByDepartment = workers.reduce<Map<number, number[]>>((acc, worker) => {
    const bucket = acc.get(worker.department_id) || [];
    bucket.push(worker.id);
    acc.set(worker.department_id, bucket);
    return acc;
  }, new Map());

  const programTotals = PROGRAM_KEYS.reduce<Record<ProgramKey, number>>((acc, programKey) => {
    acc[programKey] = medPrograms.filter((medProgram) => medProgram.program_key === programKey).length;
    return acc;
  }, { nst: 0, hobl: 0, vbo: 0, vbl: 0 });

  const riskTotals = GROUPS.reduce<Record<(typeof GROUPS)[number], number>>((acc, group) => {
    acc[group] = medPrograms.filter((medProgram) => medProgram.group_final === group).length;
    return acc;
  }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });

  return {
    filter_options: {
      years: [2026, 2025, 2024, 2023],
      sexes: [
        { code: false, label: "ж" },
        { code: true, label: "м" }
      ],
      departments: departments.sort((a, b) => a.id - b.id).map((department) => ({ id: department.id, name: department.department_name })),
      workplaces: workplaces.sort((a, b) => a.id - b.id).map((workplace) => ({ id: workplace.id, name: workplace.name_area })),
      groups: [...GROUPS]
    },
    kpi: RECOMMENDATION_LABELS.reduce<KpiPayload>((acc, key) => {
      acc[key] = new Set(
        medPrograms.filter((medProgram) => medProgram.recommendations.includes(key)).map((medProgram) => medProgram.patient_id)
      ).size;
      return acc;
    }, {
      health_resort: 0,
      healing_procedures: 0,
      cpp_examination: 0,
      conditions_improvement: 0,
      extra_examination: 0,
      re_examination: 0
    }),
    charts: {
      workers_monitoring: {
        total: workers.length,
        passed: workers.filter((worker) => worker.passed_monitoring).length,
        not_passed: workers.filter((worker) => !worker.passed_monitoring).length
      },
      programs_over_time: {
        years: [...LEGACY_PERIOD_LABELS],
        programs: PROGRAM_KEYS.map((programKey) => ({
          key: programKey,
          name:
            programKey === "nst"
              ? "Программа НСТ"
              : programKey === "hobl"
                ? "Программа ХОБЛ"
                : programKey === "vbo"
                  ? "Программа ВБ общая"
                  : "Программа ВБ локальная",
          values: scaleTemplateToTotal(LEGACY_PROGRAM_PERIOD_TEMPLATES[programKey], programTotals[programKey])
        }))
      },
      programs_by_department: departments
        .map((department) => ({
          department: department.department_name,
          programs: Object.fromEntries(
            PROGRAM_KEYS.map((programKey) => [
              programKey,
              medPrograms.filter(
                (medProgram) =>
                  (workerIdsByDepartment.get(department.id) || []).includes(medProgram.patient_id) && medProgram.program_key === programKey
              ).length
            ])
          ) as Record<ProgramKey, number>
        }))
        .filter((item) => Object.values(item.programs).some((value) => value > 0)),
      programs_by_job: Object.fromEntries(
        PROGRAM_KEYS.map((programKey) => [programKey, buildProgramsByJob(medPrograms, workerById, workplaceById, programKey, 5)])
      ) as DashboardPayload["charts"]["programs_by_job"],
      programs_by_job_full: Object.fromEntries(
        PROGRAM_KEYS.map((programKey) => [programKey, buildProgramsByJob(medPrograms, workerById, workplaceById, programKey, null)])
      ) as DashboardPayload["charts"]["programs_by_job_full"],
      risk_groups_over_time: {
        years: [...LEGACY_PERIOD_LABELS],
        groups: GROUPS.map((group) => ({
          group,
          values: scaleTemplateToTotal(LEGACY_RISK_GROUP_PERIOD_TEMPLATES[group], riskTotals[group])
        }))
      },
      risk_groups_by_department: departments
        .map((department) => ({
          department: department.department_name,
          groups: Object.fromEntries(
            GROUPS.map((group) => [
              String(group),
              medPrograms.filter(
                (medProgram) =>
                  (workerIdsByDepartment.get(department.id) || []).includes(medProgram.patient_id) && medProgram.group_final === group
              ).length
            ])
          )
        }))
        .filter((item) => Object.values(item.groups).some((value) => value > 0))
    }
  };
}

function buildProgramsByJob(
  medPrograms: LegacyMedProgram[],
  workerById: Map<number, LegacyWorker>,
  workplaceById: Map<number, LegacyWorkplace>,
  programKey: ProgramKey,
  limit: number | null
) {
  const counts = new Map<number, number>();

  for (const medProgram of medPrograms) {
    if (medProgram.program_key !== programKey) continue;
    const worker = workerById.get(medProgram.patient_id);
    if (!worker) continue;
    counts.set(worker.workplace_id, (counts.get(worker.workplace_id) || 0) + 1);
  }

  const items = Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit ?? undefined)
    .map(([workplaceId, count]) => ({
      job_title: workplaceById.get(workplaceId)?.name_area || "Не указано",
      count
    }));

  return items;
}
