export type Year = 2021 | 2022 | 2023 | 2024;
export type RiskGroup = 1 | 2 | 3 | 4 | 5;
export type ProgramCode = "nst" | "hobl" | "vb";

export type Department = {
  id: string;
  name: string;
  shortName: string;
  headcountFactor: number;
  riskProfile: Record<RiskGroup, number>;
};

export type Workplace = {
  id: string;
  departmentId: string;
  title: string;
  shortTitle: string;
  baseHeadcount: number;
  femaleShare: number;
  severity: number;
  passFactor: number;
  exposure: Record<ProgramCode, number>;
};

export type MonitoringRecord = {
  year: Year;
  departmentId: string;
  workplaceId: string;
  sex: "male" | "female";
  employees: number;
  passed: number;
  riskCounts: Record<RiskGroup, number>;
  programCounts: Record<ProgramCode, number>;
  kpis: {
    healthResort: number;
    preventiveTreatment: number;
    extraExamination: number;
    cppExamination: number;
    conditionsImprovement: number;
    dynamicObservation: number;
  };
};
