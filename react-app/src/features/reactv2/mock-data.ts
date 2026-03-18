import type { DashboardPayload as LegacyDashboardPayload, ProgramKey } from "../../types";
import type { Department, MonitoringRecord, ProgramCode, RiskGroup, Workplace, Year } from "./mock-types";

const YEARS: Year[] = [2021, 2022, 2023, 2024];

export const DEPARTMENTS: Department[] = [
  {
    id: "dep-loco",
    name: "Локомотивный комплекс",
    shortName: "Локомотивный",
    headcountFactor: 1.08,
    riskProfile: { 1: 0.2, 2: 0.23, 3: 0.23, 4: 0.2, 5: 0.14 }
  },
  {
    id: "dep-energy",
    name: "Энергетическая служба",
    shortName: "Энергетика",
    headcountFactor: 0.96,
    riskProfile: { 1: 0.22, 2: 0.24, 3: 0.22, 4: 0.19, 5: 0.13 }
  },
  {
    id: "dep-repair",
    name: "Ремонтно-механический участок",
    shortName: "РМУ",
    headcountFactor: 1.02,
    riskProfile: { 1: 0.21, 2: 0.23, 3: 0.23, 4: 0.2, 5: 0.13 }
  },
  {
    id: "dep-lab",
    name: "Санитарно-промышленная лаборатория",
    shortName: "Лаборатория",
    headcountFactor: 0.84,
    riskProfile: { 1: 0.34, 2: 0.27, 3: 0.18, 4: 0.13, 5: 0.08 }
  },
  {
    id: "dep-logistics",
    name: "Служба инфраструктуры и склада",
    shortName: "Инфраструктура",
    headcountFactor: 0.92,
    riskProfile: { 1: 0.27, 2: 0.25, 3: 0.2, 4: 0.17, 5: 0.11 }
  }
];

export const WORKPLACES: Workplace[] = [
  {
    id: "wp-gas-5",
    departmentId: "dep-loco",
    title: "Машинист газодувных машин 5 разряда",
    shortTitle: "Газодувные машины 5 р.",
    baseHeadcount: 56,
    femaleShare: 0.08,
    severity: 0.8,
    passFactor: 0.97,
    exposure: { nst: 0.68, hobl: 0.34, vb: 0.2 }
  },
  {
    id: "wp-gas-4",
    departmentId: "dep-loco",
    title: "Машинист газодувных машин 4 разряда",
    shortTitle: "Газодувные машины 4 р.",
    baseHeadcount: 48,
    femaleShare: 0.1,
    severity: 0.72,
    passFactor: 0.99,
    exposure: { nst: 0.61, hobl: 0.31, vb: 0.18 }
  },
  {
    id: "wp-pump-4",
    departmentId: "dep-energy",
    title: "Машинист насосных установок 4 разряда",
    shortTitle: "Насосные установки 4 р.",
    baseHeadcount: 44,
    femaleShare: 0.13,
    severity: 0.66,
    passFactor: 1.01,
    exposure: { nst: 0.62, hobl: 0.39, vb: 0.14 }
  },
  {
    id: "wp-pump-3",
    departmentId: "dep-energy",
    title: "Машинист насосных установок 3 разряда",
    shortTitle: "Насосные установки 3 р.",
    baseHeadcount: 42,
    femaleShare: 0.15,
    severity: 0.61,
    passFactor: 1.02,
    exposure: { nst: 0.56, hobl: 0.35, vb: 0.12 }
  },
  {
    id: "wp-grate-3",
    departmentId: "dep-repair",
    title: "Оператор на решетке 3 разряда",
    shortTitle: "Оператор на решетке 3 р.",
    baseHeadcount: 36,
    femaleShare: 0.18,
    severity: 0.68,
    passFactor: 1,
    exposure: { nst: 0.49, hobl: 0.32, vb: 0.23 }
  },
  {
    id: "wp-painter-5",
    departmentId: "dep-repair",
    title: "Маляр строительный 5 разряда",
    shortTitle: "Маляр 5 р.",
    baseHeadcount: 28,
    femaleShare: 0.38,
    severity: 0.5,
    passFactor: 1.05,
    exposure: { nst: 0.33, hobl: 0.28, vb: 0.26 }
  },
  {
    id: "wp-microbiologist",
    departmentId: "dep-lab",
    title: "Инженер-микробиолог",
    shortTitle: "Инженер-микробиолог",
    baseHeadcount: 22,
    femaleShare: 0.74,
    severity: 0.19,
    passFactor: 1.08,
    exposure: { nst: 0.12, hobl: 0.18, vb: 0.22 }
  },
  {
    id: "wp-chemist",
    departmentId: "dep-lab",
    title: "Химик-эксперт производственной среды",
    shortTitle: "Химик-эксперт",
    baseHeadcount: 20,
    femaleShare: 0.71,
    severity: 0.22,
    passFactor: 1.07,
    exposure: { nst: 0.14, hobl: 0.16, vb: 0.24 }
  },
  {
    id: "wp-road-3",
    departmentId: "dep-logistics",
    title: "Дорожный рабочий 3 разряда",
    shortTitle: "Дорожный рабочий 3 р.",
    baseHeadcount: 40,
    femaleShare: 0.14,
    severity: 0.56,
    passFactor: 1,
    exposure: { nst: 0.45, hobl: 0.26, vb: 0.18 }
  },
  {
    id: "wp-road-2",
    departmentId: "dep-logistics",
    title: "Дорожный рабочий 2 разряда",
    shortTitle: "Дорожный рабочий 2 р.",
    baseHeadcount: 38,
    femaleShare: 0.16,
    severity: 0.53,
    passFactor: 1.02,
    exposure: { nst: 0.42, hobl: 0.24, vb: 0.17 }
  }
];

const YEAR_FACTORS: Record<Year, { headcount: number; passRate: number; programs: Record<ProgramCode, number> }> = {
  2021: { headcount: 1, passRate: 0.64, programs: { nst: 1.07, hobl: 0.95, vb: 0.76 } },
  2022: { headcount: 0.88, passRate: 0.7, programs: { nst: 0.72, hobl: 0.68, vb: 0.58 } },
  2023: { headcount: 1.05, passRate: 0.77, programs: { nst: 1.02, hobl: 0.93, vb: 0.83 } },
  2024: { headcount: 1.11, passRate: 0.82, programs: { nst: 0.84, hobl: 0.9, vb: 0.79 } }
};

const RISK_YEAR_SHIFT: Record<Year, Record<RiskGroup, number>> = {
  2021: { 1: 1.08, 2: 1.03, 3: 0.98, 4: 0.92, 5: 0.88 },
  2022: { 1: 0.96, 2: 0.99, 3: 1.03, 4: 1.07, 5: 1.11 },
  2023: { 1: 0.88, 2: 0.93, 3: 1.09, 4: 1.17, 5: 1.22 },
  2024: { 1: 0.92, 2: 0.97, 3: 1.04, 4: 1.1, 5: 1.12 }
};

function normalizeWeights(weights: number[]) {
  const total = weights.reduce((sum, value) => sum + value, 0);
  return total === 0 ? weights.map(() => 0) : weights.map((weight) => weight / total);
}

function distributeCounts(total: number, weights: number[]): number[] {
  const normalized = normalizeWeights(weights);
  const raw = normalized.map((weight) => weight * total);
  const base = raw.map((value) => Math.floor(value));
  let remainder = total - base.reduce((sum, value) => sum + value, 0);

  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((left, right) => right.fraction - left.fraction);

  for (let index = 0; index < order.length && remainder > 0; index += 1) {
    base[order[index].index] += 1;
    remainder -= 1;
  }

  return base;
}

function buildRiskCounts(workplace: Workplace, department: Department, year: Year, employees: number) {
  const severity = workplace.severity;
  const weights = ([1, 2, 3, 4, 5] as RiskGroup[]).map((group) => {
    const base = department.riskProfile[group] * RISK_YEAR_SHIFT[year][group];
    const severityShift = {
      1: 1 - severity * 0.4,
      2: 1 - severity * 0.18,
      3: 1 + severity * 0.08,
      4: 1 + severity * 0.26,
      5: 1 + severity * 0.38
    }[group];
    return base * severityShift;
  });

  const [group1, group2, group3, group4, group5] = distributeCounts(employees, weights);

  return { 1: group1, 2: group2, 3: group3, 4: group4, 5: group5 } as Record<RiskGroup, number>;
}

function round(value: number) {
  return Math.max(0, Math.round(value));
}

function buildProgramCounts(workplace: Workplace, year: Year, sex: "male" | "female", employees: number) {
  const sexFactor = sex === "female" ? 0.92 : 1;
  const vbFactor = sex === "female" ? 1.04 : 0.98;

  return {
    nst: round(employees * workplace.exposure.nst * YEAR_FACTORS[year].programs.nst * sexFactor),
    hobl: round(employees * workplace.exposure.hobl * YEAR_FACTORS[year].programs.hobl * sexFactor),
    vb: round(employees * workplace.exposure.vb * YEAR_FACTORS[year].programs.vb * vbFactor)
  };
}

function buildKpis(
  programCounts: Record<ProgramCode, number>,
  riskCounts: Record<RiskGroup, number>,
  employees: number
) {
  const totalPrograms = programCounts.nst + programCounts.hobl + programCounts.vb;
  const highRisk = riskCounts[4] + riskCounts[5];

  return {
    healthResort: round(programCounts.nst * 0.46 + riskCounts[4] * 0.46 + riskCounts[5] * 0.72),
    preventiveTreatment: round(programCounts.hobl * 0.54 + riskCounts[3] * 0.24 + riskCounts[4] * 0.32),
    extraExamination: round(totalPrograms * 0.19 + highRisk * 0.58),
    cppExamination: round(programCounts.vb * 0.26 + highRisk * 0.34 + employees * 0.04),
    conditionsImprovement: round(programCounts.vb * 0.33 + riskCounts[4] * 0.22 + riskCounts[5] * 0.36),
    dynamicObservation: round(totalPrograms * 0.16 + riskCounts[3] * 0.18 + highRisk * 0.42)
  };
}

function buildEmployeeCount(workplace: Workplace, department: Department, year: Year, sex: "male" | "female") {
  const sexShare = sex === "female" ? workplace.femaleShare : 1 - workplace.femaleShare;
  return round(workplace.baseHeadcount * sexShare * department.headcountFactor * YEAR_FACTORS[year].headcount);
}

function buildPassedCount(workplace: Workplace, year: Year, sex: "male" | "female", employees: number) {
  const sexBonus = sex === "female" ? 0.03 : 0;
  return Math.min(
    employees,
    round(employees * Math.min(0.92, YEAR_FACTORS[year].passRate * workplace.passFactor + sexBonus))
  );
}

function createRecord(year: Year, workplace: Workplace, department: Department, sex: "male" | "female"): MonitoringRecord {
  const employees = buildEmployeeCount(workplace, department, year, sex);
  const riskCounts = buildRiskCounts(workplace, department, year, employees);
  const programCounts = buildProgramCounts(workplace, year, sex, employees);

  return {
    year,
    departmentId: department.id,
    workplaceId: workplace.id,
    sex,
    employees,
    passed: buildPassedCount(workplace, year, sex, employees),
    riskCounts,
    programCounts,
    kpis: buildKpis(programCounts, riskCounts, employees)
  };
}

export const MONITORING_RECORDS: MonitoringRecord[] = YEARS.flatMap((year) =>
  WORKPLACES.flatMap((workplace) => {
    const department = DEPARTMENTS.find((item) => item.id === workplace.departmentId)!;
    return [
      createRecord(year, workplace, department, "female"),
      createRecord(year, workplace, department, "male")
    ];
  })
);

export type LegacyDepartmentSeed = {
  department: string;
  riskCounts: Record<RiskGroup, number>;
  workplaces: Array<{
    job_title: string;
    programs: Record<ProgramKey, number>;
  }>;
};

export const LEGACY_PERIOD_LABELS = ["1П 2023", "2П 2023", "1П 2024", "2П 2024", "1П 2025", "2П 2025", "1П 2026", "2П 2026"] as const;

export const LEGACY_PROGRAM_PERIOD_TEMPLATES: Record<ProgramKey, number[]> = {
  nst: [60, 64, 69, 67, 65, 62, 57, 54],
  hobl: [44, 50, 56, 57, 55, 50, 45, 42],
  vbo: [15, 18, 23, 25, 28, 26, 24, 22],
  vbl: [15, 18, 22, 23, 24, 23, 20, 17]
};

export const LEGACY_RISK_GROUP_PERIOD_TEMPLATES: Record<RiskGroup, number[]> = {
  1: [28, 27, 28, 28, 28, 27, 29, 27],
  2: [38, 48, 58, 53, 47, 50, 52, 52],
  3: [40, 45, 47, 56, 64, 55, 43, 38],
  4: [14, 16, 18, 20, 21, 20, 18, 17],
  5: [9, 11, 12, 13, 12, 11, 10, 10]
};

export const LEGACY_DEPARTMENT_SPECS: LegacyDepartmentSeed[] = [
  {
    department: "ДСФО",
    riskCounts: { 1: 58, 2: 106, 3: 140, 4: 58, 5: 32 },
    workplaces: [
      { job_title: "Машинист мельниц ДСФО", programs: { nst: 22, hobl: 22, vbo: 1, vbl: 2 } },
      { job_title: "Дробильщик участка ДСФО", programs: { nst: 21, hobl: 20, vbo: 2, vbl: 2 } },
      { job_title: "Оператор линии ДСФО", programs: { nst: 18, hobl: 19, vbo: 1, vbl: 2 } },
      { job_title: "Слесарь-ремонтник ДСФО", programs: { nst: 17, hobl: 16, vbo: 2, vbl: 6 } },
      { job_title: "Машинист насосных установок ДСФО", programs: { nst: 16, hobl: 14, vbo: 2, vbl: 4 } },
      { job_title: "Аппаратчик обогащения ДСФО", programs: { nst: 14, hobl: 14, vbo: 3, vbl: 4 } },
      { job_title: "Флотатор ДСФО", programs: { nst: 12, hobl: 15, vbo: 2, vbl: 4 } },
      { job_title: "Машинист конвейера ДСФО", programs: { nst: 12, hobl: 11, vbo: 2, vbl: 3 } },
      { job_title: "Дозировщик реагентов ДСФО", programs: { nst: 10, hobl: 10, vbo: 1, vbl: 3 } },
      { job_title: "Лаборант ДСФО", programs: { nst: 8, hobl: 8, vbo: 1, vbl: 1 } },
      { job_title: "Грохотовщик ДСФО", programs: { nst: 11, hobl: 10, vbo: 2, vbl: 2 } },
      { job_title: "Электрослесарь ДСФО", programs: { nst: 9, hobl: 8, vbo: 2, vbl: 3 } }
    ]
  },
  {
    department: "ФО",
    riskCounts: { 1: 120, 2: 200, 3: 145, 4: 15, 5: 7 },
    workplaces: [
      { job_title: "Машинист крана", programs: { nst: 27, hobl: 27, vbo: 0, vbl: 0 } },
      { job_title: "Дробильщик 6 разряда", programs: { nst: 26, hobl: 16, vbo: 0, vbl: 6 } },
      { job_title: "Машинист мельниц 5", programs: { nst: 22, hobl: 22, vbo: 0, vbl: 0 } },
      { job_title: "Машинист мельниц 3", programs: { nst: 21, hobl: 21, vbo: 0, vbl: 0 } },
      { job_title: "Дробильщик 5 разряда", programs: { nst: 16, hobl: 26, vbo: 0, vbl: 5 } },
      { job_title: "Машинист конвейера", programs: { nst: 15, hobl: 15, vbo: 0, vbl: 1 } },
      { job_title: "Аппаратчик обогащения", programs: { nst: 15, hobl: 15, vbo: 0, vbl: 0 } },
      { job_title: "Флотатор", programs: { nst: 15, hobl: 15, vbo: 0, vbl: 0 } },
      { job_title: "Грохотовщик", programs: { nst: 15, hobl: 15, vbo: 0, vbl: 0 } },
      { job_title: "Слесарь-ремонтник", programs: { nst: 15, hobl: 10, vbo: 0, vbl: 3 } },
      { job_title: "Оператор пульта", programs: { nst: 15, hobl: 0, vbo: 0, vbl: 0 } },
      { job_title: "Машинист насосных установок", programs: { nst: 15, hobl: 0, vbo: 0, vbl: 0 } },
      { job_title: "Дозировщик реагентов", programs: { nst: 15, hobl: 0, vbo: 0, vbl: 0 } },
      { job_title: "Лаборант спектрального анализа", programs: { nst: 15, hobl: 0, vbo: 0, vbl: 0 } },
      { job_title: "Машинист экскаватора", programs: { nst: 15, hobl: 0, vbo: 4, vbl: 0 } },
      { job_title: "Электрослесарь", programs: { nst: 14, hobl: 0, vbo: 0, vbl: 2 } },
      { job_title: "Машинист автосамосвала", programs: { nst: 0, hobl: 0, vbo: 4, vbl: 0 } },
      { job_title: "Водитель погрузчика", programs: { nst: 0, hobl: 0, vbo: 2, vbl: 0 } },
      { job_title: "Машинист бульдозера участка", programs: { nst: 0, hobl: 0, vbo: 2, vbl: 0 } }
    ]
  },
  {
    department: "АТУ",
    riskCounts: { 1: 44, 2: 92, 3: 103, 4: 71, 5: 49 },
    workplaces: [
      { job_title: "Машинист автогрейдера", programs: { nst: 4, hobl: 4, vbo: 18, vbl: 10 } },
      { job_title: "Машинист бульдозера", programs: { nst: 4, hobl: 4, vbo: 16, vbl: 11 } },
      { job_title: "Водитель спецтехники", programs: { nst: 3, hobl: 4, vbo: 12, vbl: 9 } },
      { job_title: "Водитель карьерного самосвала", programs: { nst: 6, hobl: 6, vbo: 18, vbl: 12 } },
      { job_title: "Машинист буровой установки", programs: { nst: 5, hobl: 5, vbo: 15, vbl: 12 } },
      { job_title: "Машинист экскаватора АТУ", programs: { nst: 5, hobl: 4, vbo: 15, vbl: 11 } },
      { job_title: "Слесарь-ремонтник АТУ", programs: { nst: 4, hobl: 4, vbo: 8, vbl: 7 } },
      { job_title: "Оператор спецтехники АТУ", programs: { nst: 4, hobl: 3, vbo: 10, vbl: 8 } },
      { job_title: "Машинист погрузчика АТУ", programs: { nst: 5, hobl: 5, vbo: 12, vbl: 10 } },
      { job_title: "Механик участка АТУ", programs: { nst: 4, hobl: 4, vbo: 8, vbl: 6 } },
      { job_title: "Диспетчер спецтехники АТУ", programs: { nst: 3, hobl: 3, vbo: 6, vbl: 5 } },
      { job_title: "Машинист крана АТУ", programs: { nst: 5, hobl: 4, vbo: 10, vbl: 8 } }
    ]
  }
];

function buildLegacyProgramsByJobItems(programKey: ProgramKey) {
  return LEGACY_DEPARTMENT_SPECS.flatMap((department) =>
    department.workplaces.map((workplace) => ({
      job_title: workplace.job_title,
      count: workplace.programs[programKey]
    }))
  )
    .filter((item) => item.count > 0)
    .sort((left, right) => right.count - left.count);
}

function sumLegacyDepartmentPrograms(programKey: ProgramKey, department: LegacyDepartmentSeed) {
  return department.workplaces.reduce((sum, workplace) => sum + workplace.programs[programKey], 0);
}

export const LEGACY_STATIC_SEED: Pick<LegacyDashboardPayload, "kpi" | "charts"> = {
  kpi: {
    health_resort: 518,
    healing_procedures: 531,
    cpp_examination: 523,
    conditions_improvement: 553,
    extra_examination: 355,
    re_examination: 340
  },
  charts: {
    workers_monitoring: {
      total: 1006,
      passed: 639,
      not_passed: 367
    },
    programs_over_time: {
      years: [...LEGACY_PERIOD_LABELS],
      programs: (["nst", "hobl", "vbo", "vbl"] as ProgramKey[]).map((programKey) => ({
        key: programKey,
        name:
          programKey === "nst"
            ? "Программа НСТ"
            : programKey === "hobl"
              ? "Программа ХОБЛ"
              : programKey === "vbo"
                ? "Программа ВБ общая"
                : "Программа ВБ локальная",
        values: [...LEGACY_PROGRAM_PERIOD_TEMPLATES[programKey]]
      }))
    },
    programs_by_department: LEGACY_DEPARTMENT_SPECS.map((department) => ({
      department: department.department,
      programs: {
        nst: sumLegacyDepartmentPrograms("nst", department),
        hobl: sumLegacyDepartmentPrograms("hobl", department),
        vbo: sumLegacyDepartmentPrograms("vbo", department),
        vbl: sumLegacyDepartmentPrograms("vbl", department)
      }
    })),
    programs_by_job: {
      nst: buildLegacyProgramsByJobItems("nst").slice(0, 5),
      hobl: buildLegacyProgramsByJobItems("hobl").slice(0, 5),
      vbo: buildLegacyProgramsByJobItems("vbo").slice(0, 5),
      vbl: buildLegacyProgramsByJobItems("vbl").slice(0, 5)
    },
    programs_by_job_full: {
      nst: buildLegacyProgramsByJobItems("nst"),
      hobl: buildLegacyProgramsByJobItems("hobl"),
      vbo: buildLegacyProgramsByJobItems("vbo"),
      vbl: buildLegacyProgramsByJobItems("vbl")
    },
    risk_groups_over_time: {
      years: [...LEGACY_PERIOD_LABELS],
      groups: ([1, 2, 3, 4, 5] as RiskGroup[]).map((group) => ({
        group,
        values: [...LEGACY_RISK_GROUP_PERIOD_TEMPLATES[group]]
      }))
    },
    risk_groups_by_department: LEGACY_DEPARTMENT_SPECS.map((department) => ({
      department: department.department,
      groups: {
        "1": department.riskCounts[1],
        "2": department.riskCounts[2],
        "3": department.riskCounts[3],
        "4": department.riskCounts[4],
        "5": department.riskCounts[5]
      }
    }))
  }
};
