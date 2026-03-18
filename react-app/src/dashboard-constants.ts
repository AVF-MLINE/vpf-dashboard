import type { DisplayProgramKey, KpiPayload, ProgramKey } from "./types";

export const DISPLAY_PROGRAMS: Array<{
  key: DisplayProgramKey;
  label: string;
  shortLabel: string;
  color: string;
  accent: string;
  sourceKeys: ProgramKey[];
}> = Object.freeze([
  {
    key: "nst",
    label: "Программа НСТ",
    shortLabel: "НСТ",
    color: "#006FB8",
    accent: "linear-gradient(135deg, rgba(0,111,184,0.98), rgba(46,157,224,0.92))",
    sourceKeys: ["nst"]
  },
  {
    key: "hobl",
    label: "Программа ХОБЛ",
    shortLabel: "ХОБЛ",
    color: "#008FDE",
    accent: "linear-gradient(135deg, rgba(0,143,222,0.98), rgba(53,177,242,0.92))",
    sourceKeys: ["hobl"]
  },
  {
    key: "vbo",
    label: "Программа ВБ общая",
    shortLabel: "ВБ общая",
    color: "#00AEE6",
    accent: "linear-gradient(135deg, rgba(0,174,230,0.98), rgba(52,199,242,0.92))",
    sourceKeys: ["vbo"]
  },
  {
    key: "vbl",
    label: "Программа ВБ локальная",
    shortLabel: "ВБ локальная",
    color: "#00CFE8",
    accent: "linear-gradient(135deg, rgba(0,207,232,0.98), rgba(82,235,244,0.92))",
    sourceKeys: ["vbl"]
  }
]);

export const MONITORING_COLORS = Object.freeze({
  passed: "#10E7DC",
  notPassed: "#F79E02"
});

export const GROUP_COLORS: Record<number, string> = {
  1: "#B8C5B3",
  2: "#97B65F",
  3: "#E5D39C",
  4: "#DDBB8A",
  5: "#CDA4A4"
};

export const KPI_DEFINITIONS: Array<{ key: keyof KpiPayload; label: string; tone: string }> = Object.freeze([
  { key: "health_resort", label: "назначений СКЛ", tone: "cobalt" },
  { key: "healing_procedures", label: "назначений профилактического лечения", tone: "azure" },
  { key: "cpp_examination", label: "назначено обследований в ЦПП", tone: "turquoise" },
  { key: "conditions_improvement", label: "назначений улучшения УТ", tone: "indigo" },
  { key: "extra_examination", label: "назначений дополнительного обследования", tone: "sky" },
  { key: "re_examination", label: "назначений динамического наблюдения", tone: "violet" }
]);

export const EMPTY_FILTERS = {
  date_from: "",
  date_to: "",
  sex: "",
  department_ids: [],
  workplace_ids: [],
  group_ids: []
} as const;
