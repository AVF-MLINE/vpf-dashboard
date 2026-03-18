import { KPI_DEFINITIONS } from "../dashboard-constants";
import type { KpiPayload } from "../types";

type KpiGridProps = {
  kpi?: KpiPayload;
};

const numberFormatter = new Intl.NumberFormat("ru-RU");

export default function KpiGrid({ kpi }: KpiGridProps) {
  return (
    <section className="react-card react-kpi-panel">
      <div className="react-kpi-grid">
        {KPI_DEFINITIONS.map((item) => (
          <div key={item.key} className={`react-kpi-card react-kpi-card--${item.tone}`}>
            <div className="react-kpi-value">{typeof kpi?.[item.key] === "number" ? numberFormatter.format(kpi[item.key]) : "–"}</div>
            <div className="react-kpi-label">{item.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
