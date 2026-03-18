export type ProgramKey = "nst" | "hobl" | "vbo" | "vbl";
export type DisplayProgramKey = "nst" | "hobl" | "vbo" | "vbl";
export type TimelineLabel = number | string;

export type DashboardFilters = {
  date_from: string;
  date_to: string;
  sex: "" | "true" | "false";
  department_ids: string[];
  workplace_ids: string[];
  group_ids: string[];
};

export type FilterOption = {
  id: number;
  name: string;
};

export type FilterOptions = {
  years: number[];
  sexes: Array<{ code: boolean; label: string }>;
  departments: FilterOption[];
  workplaces: FilterOption[];
  groups: number[];
};

export type KpiPayload = {
  health_resort: number;
  healing_procedures: number;
  cpp_examination: number;
  conditions_improvement: number;
  extra_examination: number;
  re_examination: number;
};

export type WorkersMonitoring = {
  total: number;
  passed: number;
  not_passed: number;
};

export type ProgramsOverTime = {
  years: TimelineLabel[];
  programs: Array<{
    key: ProgramKey;
    name: string;
    values: number[];
  }>;
};

export type RiskGroupsOverTime = {
  years: TimelineLabel[];
  groups: Array<{
    group: number;
    values: number[];
  }>;
};

export type ProgramsByDepartmentItem = {
  department: string;
  programs: Partial<Record<ProgramKey, number>>;
};

export type WorkplaceProgramItem = {
  job_title: string;
  count: number;
};

export type ProgramsByJob = Partial<Record<ProgramKey, WorkplaceProgramItem[]>>;

export type DisplayProgramsOverTime = {
  years: TimelineLabel[];
  programs: Array<{
    key: DisplayProgramKey;
    name: string;
    values: number[];
  }>;
};

export type DisplayProgramsByDepartmentItem = {
  department: string;
  programs: Partial<Record<DisplayProgramKey, number>>;
};

export type DisplayProgramsByJob = Partial<Record<DisplayProgramKey, WorkplaceProgramItem[]>>;

export type RiskGroupsByDepartmentItem = {
  department: string;
  groups: Record<string, number>;
};

export type ChartsPayload = {
  workers_monitoring: WorkersMonitoring;
  programs_over_time: ProgramsOverTime;
  programs_by_department: ProgramsByDepartmentItem[];
  programs_by_job: ProgramsByJob;
  programs_by_job_full?: ProgramsByJob;
  risk_groups_over_time: RiskGroupsOverTime;
  risk_groups_by_department: RiskGroupsByDepartmentItem[];
};

export type DashboardPayload = {
  filter_options: FilterOptions;
  kpi: KpiPayload;
  charts: ChartsPayload;
};
