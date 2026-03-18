import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import type { ReactNode } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";

import { DISPLAY_PROGRAMS, GROUP_COLORS, MONITORING_COLORS } from "../dashboard-constants";
import type {
  DisplayProgramKey,
  DisplayProgramsByDepartmentItem,
  DisplayProgramsOverTime,
  RiskGroupsByDepartmentItem,
  RiskGroupsOverTime,
  TimelineLabel,
  WorkplaceProgramItem,
  WorkersMonitoring
} from "../types";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  ChartDataLabels
);

ChartJS.defaults.font.family = "'Ubuntu', 'Segoe UI', sans-serif";
ChartJS.defaults.font.size = 11;
ChartJS.defaults.color = "#65758a";
ChartJS.defaults.borderColor = "rgba(106, 131, 168, 0.16)";

const numberFormatter = new Intl.NumberFormat("ru-RU");
const defaultTooltipCallbacks = {
  label(context: any) {
    return `${context.dataset.label || context.label}: ${numberFormatter.format(Number(context.raw ?? context.parsed?.y ?? context.parsed?.x ?? context.parsed ?? 0))}`;
  }
};

function formatValue(value: unknown): string {
  const numeric = typeof value === "number" ? value : Number(value);
  return numeric > 0 ? numberFormatter.format(numeric) : "";
}

function compactJobLabel(label: string): string {
  const shortLabel = label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(" ");

  return shortLabel || label;
}

function formatTimelineTick(label: TimelineLabel): string {
  if (typeof label === "number") {
    return String(label);
  }

  const normalized = String(label).trim();
  const match = normalized.match(/^(1П|2П)\s+(\d{4})$/i);

  if (!match) {
    return normalized;
  }

  const [, halfYear, year] = match;
  return halfYear.toUpperCase() === "1П" ? year : `п. ${year}`;
}

const RISK_GROUP_BAR_COLORS: Record<number, string> = {
  1: "#A9B7A2",
  2: "#91AF4B",
  3: "#D6C173",
  4: "#CDA062",
  5: "#B88684"
};

function orderTimelineAscending<T extends { values: number[] }>(
  years: TimelineLabel[] = [],
  series: T[] = []
): { years: TimelineLabel[]; series: T[] } {
  if (years.length <= 1) {
    return { years, series };
  }

  if (!years.every((item) => typeof item === "number")) {
    return { years, series };
  }

  const order = years.map((year, index) => ({ year, index })).sort((left, right) => left.year - right.year);

  if (order.every((item, index) => item.index === index)) {
    return { years, series };
  }

  return {
    years: order.map(({ index }) => years[index]),
    series: series.map((item) => ({
      ...item,
      values: order.map(({ index }) => item.values?.[index] ?? 0)
    }))
  };
}

function buildTightLineYScale(series: Array<{ values: number[] }>) {
  const values = series
    .flatMap((item) => item.values || [])
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));

  if (values.length === 0) {
    return {
      ...baseScale(),
      beginAtZero: true,
      ticks: {
        precision: 0,
        color: "#647a94",
        maxTicksLimit: 5
      }
    };
  }

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = Math.max(maxValue - minValue, 8);
  const padding = Math.max(Math.round(range * 0.14), 4);

  return {
    ...baseScale(),
    min: Math.max(0, minValue - padding),
    max: maxValue + padding,
    ticks: {
      precision: 0,
      color: "#647a94",
      maxTicksLimit: 5
    }
  };
}

function baseScale() {
  return {
    grid: {
      color: "rgba(123, 145, 178, 0.18)",
      drawBorder: false
    },
    border: {
      display: false
    }
  };
}

function buildBaseOptions<TType extends "bar" | "line" | "doughnut">(
  overrides: ChartOptions<TType>
): ChartOptions<TType> {
  const pluginOverrides = (overrides.plugins || {}) as Record<string, any>;
  const legendOverrides = (pluginOverrides.legend || {}) as Record<string, any>;
  const tooltipOverrides = (pluginOverrides.tooltip || {}) as Record<string, any>;
  const tooltipCallbackOverrides = (tooltipOverrides.callbacks || {}) as Record<string, any>;

  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: {
      mode: "nearest",
      intersect: false
    },
    ...overrides,
    plugins: {
      ...pluginOverrides,
      legend: {
        display: false,
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          boxHeight: 10,
          padding: 14
        },
        ...legendOverrides
      },
      tooltip: {
        backgroundColor: "#20324a",
        titleColor: "#f4f8ff",
        bodyColor: "#f4f8ff",
        padding: 12,
        cornerRadius: 12,
        ...tooltipOverrides,
        callbacks: {
          ...defaultTooltipCallbacks,
          ...tooltipCallbackOverrides
        }
      }
    }
  };
}

type ChartLegendItem = {
  label: string;
  color: string;
  detail?: string;
};

export function ChartCard({
  title,
  subtitle,
  legendItems,
  children,
  className,
  tall = false,
  timeline = false,
  scrollable = false,
  accent = "neutral"
}: {
  title: string;
  subtitle?: string;
  legendItems?: ChartLegendItem[];
  children: ReactNode;
  className?: string;
  tall?: boolean;
  timeline?: boolean;
  scrollable?: boolean;
  accent?: "neutral" | "sea" | "amber" | "mint";
}) {
  return (
    <section
      className={`react-card react-chart-card react-chart-card--${accent}${tall ? " react-chart-card--tall" : ""}${timeline ? " react-chart-card--timeline" : ""}${scrollable ? " react-chart-card--scroll" : ""}${className ? ` ${className}` : ""}`}
    >
      <div className="react-chart-card__header">
        <h2 className="react-chart-card__title">{title}</h2>
        {subtitle ? <div className="react-chart-card__subtitle">{subtitle}</div> : null}
      </div>
      <div className="react-chart-card__body">{children}</div>
      {legendItems?.length ? (
        <div className="react-chart-card__legend" aria-label={`${title}: легенда`}>
          {legendItems.map((item) => (
            <div key={item.label} className="react-chart-card__legend-item">
              <span className="react-chart-card__legend-swatch" style={{ backgroundColor: item.color }} aria-hidden="true" />
              <span className="react-chart-card__legend-text">{item.label}</span>
              {item.detail ? <span className="react-chart-card__legend-detail">{item.detail}</span> : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function EmptyChart({ message }: { message: string }) {
  return <div className="react-chart-empty">{message}</div>;
}

function formatPercent(value: number, total: number): string {
  if (!total) return "0%";
  return `${Math.round((value * 100) / total)}%`;
}

export function WorkersMonitoringChart({ data }: { data?: WorkersMonitoring }) {
  if (!data || data.total === 0) {
    return (
      <ChartCard title="Работники ПП" accent="neutral">
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const chartData: ChartData<"doughnut"> = {
    labels: ["прошли мониторинг", "не прошли мониторинг"],
    datasets: [
      {
        label: "Мониторинг",
        data: [data.passed, data.not_passed],
        backgroundColor: [MONITORING_COLORS.passed, MONITORING_COLORS.notPassed],
        hoverBackgroundColor: [MONITORING_COLORS.passed, MONITORING_COLORS.notPassed],
        borderColor: "rgba(255,255,255,0.92)",
        borderWidth: 6,
        spacing: 2,
        hoverOffset: 2
      }
    ]
  };

  const options = buildBaseOptions<"doughnut">({
    cutout: "62%",
    layout: {
      padding: { top: 2, right: 6, bottom: 2, left: 6 }
    },
    plugins: {
      datalabels: {
        display(context) {
          return Number(context.dataset.data[context.dataIndex] || 0) > 0;
        },
        anchor: "center",
        align: "center",
        clamp: true,
        clip: false,
        color: "#183554",
        font: { weight: 700, size: 11 },
        textStrokeColor: "rgba(255,255,255,0.72)",
        textStrokeWidth: 2,
        formatter: (value: unknown) => formatPercent(Number(value || 0), data.total)
      } as never,
      tooltip: {
        enabled: false
      }
    }
  });

  return (
    <ChartCard
      title="Работники ПП"
      accent="neutral"
      legendItems={[
        {
          label: "прошли мониторинг",
          color: MONITORING_COLORS.passed,
          detail: `${numberFormatter.format(data.passed)} • ${formatPercent(data.passed, data.total)}`
        },
        {
          label: "не прошли мониторинг",
          color: MONITORING_COLORS.notPassed,
          detail: `${numberFormatter.format(data.not_passed)} • ${formatPercent(data.not_passed, data.total)}`
        }
      ]}
    >
      <div className="react-donut-shell">
        <Doughnut data={chartData} options={options} />
        <div className="react-donut-center" aria-hidden="true">
          <span className="react-donut-center__value">{numberFormatter.format(data.total)}</span>
          <span className="react-donut-center__label">работников</span>
        </div>
      </div>
    </ChartCard>
  );
}

export function ProgramsOverTimeChart({ data }: { data?: DisplayProgramsOverTime }) {
  const programs = data?.programs || [];
  const timeline = orderTimelineAscending(data?.years || [], programs);
  const chartLabels = timeline.years.map((label) => formatTimelineTick(label));

  if (programs.length === 0) {
    return (
      <ChartCard title="Количество программ на ПП в динамике" accent="neutral" timeline>
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const chartData: ChartData<"line"> = {
    labels: chartLabels,
    datasets: timeline.series.map((program) => {
      const meta = DISPLAY_PROGRAMS.find((item) => item.key === program.key);
      return {
        label: program.name,
        data: program.values,
        borderColor: meta?.color,
        backgroundColor: meta?.color,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: meta?.color,
        pointBorderWidth: 2,
        pointRadius: 2.5,
        pointHoverRadius: 4,
        borderWidth: 2.15,
        tension: 0.22
      };
    })
  };

  const legendItems = timeline.series.map((program) => {
    const meta = DISPLAY_PROGRAMS.find((item) => item.key === program.key);
    return {
      label: program.name,
      color: meta?.color || "#365b82"
    };
  });

  const options = buildBaseOptions<"line">({
    layout: {
      padding: { top: 4, right: 6, bottom: 0, left: 0 }
    },
    scales: {
      x: {
        ...baseScale(),
        ticks: {
          color: "#647a94",
          autoSkip: false,
          maxRotation: 0,
          minRotation: 0,
          font: { size: 10 }
        }
      },
      y: buildTightLineYScale(timeline.series)
    },
    plugins: {
      tooltip: {
        callbacks: {
          title(items) {
            return items[0]?.label || "";
          }
        }
      },
      datalabels: {
        display(context) {
          const values = (context.dataset.data || []) as number[];
          const value = Number(values[context.dataIndex] || 0);
          return context.dataIndex === values.length - 1 && value > 0;
        },
        align: "top",
        anchor: "end",
        clamp: true,
        clip: false,
        offset: 4,
        color(context) {
          return (context.dataset.borderColor as string) || "#516479";
        },
        font: { weight: 700, size: 10 },
        textStrokeColor: "rgba(255,255,255,0.92)",
        textStrokeWidth: 3,
        formatter: (value: unknown) => formatValue(value)
      } as never
    }
  });

  return (
    <ChartCard
      title="Количество программ на ПП в динамике"
      accent="neutral"
      timeline
      legendItems={legendItems}
    >
      <Line data={chartData} options={options} />
    </ChartCard>
  );
}

export function RiskGroupsOverTimeChart({ data }: { data?: RiskGroupsOverTime }) {
  const groups = data?.groups || [];
  const timeline = orderTimelineAscending(data?.years || [], groups);
  const chartLabels = timeline.years.map((label) => formatTimelineTick(label));

  if (groups.length === 0) {
    return (
      <ChartCard title="Итоговые группы риска на ПП в динамике" accent="neutral" timeline>
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const chartData: ChartData<"line"> = {
    labels: chartLabels,
    datasets: timeline.series.map((group) => ({
      label: `${group.group} группа`,
      data: group.values,
      borderColor: GROUP_COLORS[group.group],
      backgroundColor: GROUP_COLORS[group.group],
      pointBackgroundColor: "#ffffff",
      pointBorderColor: GROUP_COLORS[group.group],
      pointBorderWidth: 2,
      pointRadius: 2.5,
      pointHoverRadius: 4,
      borderWidth: 2.1,
      tension: 0.2
    }))
  };

  const legendItems = timeline.series.map((group) => ({
    label: `${group.group} группа`,
    color: GROUP_COLORS[group.group]
  }));

  const options = buildBaseOptions<"line">({
    layout: {
      padding: { top: 4, right: 6, bottom: 0, left: 0 }
    },
    scales: {
      x: {
        ...baseScale(),
        ticks: {
          color: "#647a94",
          autoSkip: false,
          maxRotation: 0,
          minRotation: 0,
          font: { size: 10 }
        }
      },
      y: buildTightLineYScale(timeline.series)
    },
    plugins: {
      tooltip: {
        callbacks: {
          title(items) {
            return items[0]?.label || "";
          }
        }
      },
      datalabels: {
        display(context) {
          const values = (context.dataset.data || []) as number[];
          const value = Number(values[context.dataIndex] || 0);
          return context.dataIndex === values.length - 1 && value > 0;
        },
        align: "top",
        anchor: "end",
        clamp: true,
        clip: false,
        offset: 4,
        color(context) {
          return (context.dataset.borderColor as string) || "#55697f";
        },
        font: { weight: 700, size: 10 },
        textStrokeColor: "rgba(255,255,255,0.92)",
        textStrokeWidth: 3,
        formatter: (value: unknown) => formatValue(value)
      } as never
    }
  });

  return (
    <ChartCard
      title="Итоговые группы риска на ПП в динамике"
      accent="neutral"
      timeline
      legendItems={legendItems}
    >
      <Line data={chartData} options={options} />
    </ChartCard>
  );
}

export function ProgramsByDepartmentChart({ items }: { items: DisplayProgramsByDepartmentItem[] }) {
  if (items.length === 0) {
    return (
      <ChartCard title="Количество назначенных программ в подразделениях ПП" tall accent="neutral">
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const chartData: ChartData<"bar"> = {
    labels: items.map((item) => item.department),
    datasets: DISPLAY_PROGRAMS.map((program) => ({
      label: program.label,
      data: items.map((item) => item.programs[program.key] || null),
      backgroundColor: program.color,
      borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 },
      borderSkipped: false,
      maxBarThickness: 10,
      barPercentage: 0.58,
      categoryPercentage: 0.52,
      stack: "programs"
    }))
  };

  const options = buildBaseOptions<"bar">({
    indexAxis: "y",
    layout: {
      padding: { right: 18, top: 4, bottom: 0, left: 0 }
    },
    scales: {
      x: {
        ...baseScale(),
        beginAtZero: true,
        stacked: true,
        ticks: { precision: 0, color: "#647a94" }
      },
      y: {
        ...baseScale(),
        stacked: true,
        ticks: { color: "#4c627d" }
      }
    },
    plugins: {
      datalabels: {
        display(context) {
          return Number(context.dataset.data[context.dataIndex] || 0) > 0;
        },
        anchor: "center",
        align: "center",
        clamp: true,
        clip: false,
        color: "#ffffff",
        font: { weight: 700, size: 10 },
        formatter: (value: unknown) => formatValue(value)
      } as never
    }
  });

  return (
    <ChartCard
      title="Количество назначенных программ в подразделениях ПП"
      tall
      accent="neutral"
      legendItems={DISPLAY_PROGRAMS.map((program) => ({ label: program.label, color: program.color }))}
    >
      <Bar data={chartData} options={options} />
    </ChartCard>
  );
}

export function RiskGroupsByDepartmentChart({ items }: { items: RiskGroupsByDepartmentItem[] }) {
  if (items.length === 0) {
    return (
      <ChartCard title="Итоговые группы риска в подразделениях" accent="neutral">
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const chartData: ChartData<"bar"> = {
    labels: items.map((item) => item.department),
    datasets: [1, 2, 3, 4, 5].map((group) => ({
      label: `${group} группа`,
      data: items.map((item) => item.groups[String(group)] || null),
      backgroundColor: RISK_GROUP_BAR_COLORS[group],
      borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 },
      borderSkipped: false,
      maxBarThickness: 11,
      barPercentage: 0.56,
      categoryPercentage: 0.5
    }))
  };

  const options = buildBaseOptions<"bar">({
    layout: {
      padding: { top: 18, right: 10, bottom: 0, left: 0 }
    },
    scales: {
      x: {
        ...baseScale(),
        ticks: { color: "#647a94" }
      },
      y: {
        ...baseScale(),
        beginAtZero: true,
        grace: "24%",
        ticks: { precision: 0, color: "#647a94" }
      }
    },
    plugins: {
      datalabels: {
        display(context) {
          return Number(context.dataset.data[context.dataIndex] || 0) > 0;
        },
        anchor: "end",
        align: "top",
        offset: 3,
        clamp: false,
        clip: false,
        color: "#49617d",
        font: { weight: 700, size: 9 },
        textStrokeColor: "rgba(255,255,255,0.88)",
        textStrokeWidth: 3,
        formatter: (value: unknown) => formatValue(value)
      } as never
    }
  });

  return (
    <ChartCard
      title="Итоговые группы риска в подразделениях"
      accent="neutral"
      legendItems={[1, 2, 3, 4, 5].map((group) => ({
        label: `${group} группа риска`,
        color: RISK_GROUP_BAR_COLORS[group]
      }))}
    >
      <Bar data={chartData} options={options} />
    </ChartCard>
  );
}

export function WorkplaceProgramsChart({
  title,
  programKey,
  items
}: {
  title: string;
  programKey: DisplayProgramKey;
  items: WorkplaceProgramItem[];
}) {
  const sortedItems = [...items].sort((left, right) => right.count - left.count);

  if (sortedItems.length === 0) {
    return (
      <ChartCard title={title} scrollable accent="neutral">
        <EmptyChart message="Нет данных для отображения." />
      </ChartCard>
    );
  }

  const maxCount = Math.max(...sortedItems.map((item) => item.count), 1);

  return (
    <ChartCard
      title={title}
      scrollable
      accent="neutral"
      className={`react-chart-card--workplace react-chart-card--workplace-${programKey}`}
    >
      <div className="react-workplace-list">
        <div className="react-workplace-list__viewport">
          {sortedItems.map((item) => {
            const width = Math.max(10, (item.count / maxCount) * 100);

            return (
              <div
                key={`${programKey}-${item.job_title}`}
                className="react-workplace-row"
                tabIndex={0}
                aria-label={`${item.job_title}: ${numberFormatter.format(item.count)}`}
              >
                <div className="react-workplace-row__label-wrap">
                  <div className="react-workplace-row__label">{compactJobLabel(item.job_title)}</div>
                  <div className="react-workplace-row__tooltip" role="tooltip">
                    {item.job_title}
                  </div>
                </div>
                <div
                  className="react-workplace-row__meter"
                  aria-label={`${item.job_title}: ${numberFormatter.format(item.count)}`}
                >
                  <div className="react-workplace-row__grid" aria-hidden="true" />
                  <div
                    className="react-workplace-row__fill"
                    style={{
                      width: `${width}%`
                    }}
                    aria-hidden="true"
                  />
                  <span className="react-workplace-row__value">{numberFormatter.format(item.count)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
}
