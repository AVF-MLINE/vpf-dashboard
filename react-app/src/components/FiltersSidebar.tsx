import type { DashboardFilters, FilterOptions } from "../types";

type FiltersSidebarProps = {
  filters: DashboardFilters;
  options?: FilterOptions;
  loading: boolean;
  activeFilters: number;
  expanded: boolean;
  onChange: (patch: Partial<DashboardFilters>) => void;
  onToggleExpanded: () => void;
  onReset: () => void;
};

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function SelectionPillList({
  items,
  selectedValues,
  disabled,
  tall = false,
  onToggle
}: {
  items: Array<{ value: string; label: string }>;
  selectedValues: string[];
  disabled: boolean;
  tall?: boolean;
  onToggle: (value: string) => void;
}) {
  return (
    <div className={`react-filter-pill-list${tall ? " react-filter-pill-list--tall" : ""}`}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className={`react-filter-pill${selectedValues.includes(item.value) ? " is-selected" : ""}`}
          disabled={disabled}
          onClick={() => onToggle(item.value)}
        >
          <span className="react-filter-pill__label">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function FiltersSidebar({
  filters,
  options,
  loading,
  activeFilters,
  expanded,
  onChange,
  onToggleExpanded,
  onReset
}: FiltersSidebarProps) {
  const selectedSummary = [
    filters.date_from || filters.date_to
      ? `Период: ${filters.date_from || "..."} - ${filters.date_to || "..."}`
      : null,
    filters.sex === "false" ? "Пол: ж" : filters.sex === "true" ? "Пол: м" : null,
    filters.department_ids.length ? `Подразделения: ${filters.department_ids.length}` : null,
    filters.workplace_ids.length ? `Рабочие места: ${filters.workplace_ids.length}` : null,
    filters.group_ids.length ? `Риск-группы: ${filters.group_ids.length}` : null
  ].filter(Boolean) as string[];
  const collapsedSummary = activeFilters ? `${activeFilters} фильтров выбрано` : "Без дополнительных ограничений";

  return (
    <section className={`react-card react-filters${expanded ? "" : " is-collapsed"}`}>
      <div className="react-filters-shell">
        <div className="react-filters-shell__bar">
          <div className="react-filters-shell__identity">
            <div className="react-filters-shell__title-row">
              <h2 className="react-filters-shell__title">Фильтры</h2>
              <div className="react-filters-shell__meta">{activeFilters} активных</div>
              {!expanded ? (
                <span className={`react-filters-shell__micro-summary${activeFilters ? "" : " is-empty"}`}>
                  {collapsedSummary}
                </span>
              ) : null}
            </div>
          </div>

          <div className="react-filters-shell__controls">
            <button className="react-button react-button--ghost" type="button" onClick={onToggleExpanded}>
              {expanded ? "Скрыть фильтры" : "Показать фильтры"}
            </button>
            <button className="react-button react-button--secondary" type="button" onClick={onReset}>
              Сбросить
            </button>
          </div>
        </div>

        {expanded ? (
          <>
            <div className="react-filters-shell__summary">
              {(selectedSummary.length ? selectedSummary : ["Без дополнительных ограничений"]).map((item) => (
                <span key={item} className={`react-filters-shell__summary-chip${selectedSummary.length ? "" : " is-empty"}`}>
                  {item}
                </span>
              ))}
            </div>

            <div className="react-filters-grid">
              <div className="react-card react-filter-card react-filter-card--period">
                <div className="react-filter-group-title">Период мониторинга</div>
                <div className="react-filter-date-grid">
                  <div>
                    <label className="react-filter-label" htmlFor="react-filter-date-from">
                      Дата начала
                    </label>
                    <input
                      id="react-filter-date-from"
                      className="react-filter-input"
                      type="date"
                      value={filters.date_from}
                      onChange={(event) => onChange({ date_from: event.target.value })}
                    />
                  </div>
                  <div>
                    <label className="react-filter-label" htmlFor="react-filter-date-to">
                      Дата окончания
                    </label>
                    <input
                      id="react-filter-date-to"
                      className="react-filter-input"
                      type="date"
                      value={filters.date_to}
                      onChange={(event) => onChange({ date_to: event.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="react-card react-filter-card react-filter-card--basic">
                <div className="react-filter-group-title">Базовые параметры</div>
                <div className="react-filter-label">Пол</div>
                <div className="react-filter-toggle-row">
                  <button
                    type="button"
                    className={`react-filter-toggle${filters.sex === "false" ? " is-selected" : ""}`}
                    onClick={() => onChange({ sex: filters.sex === "false" ? "" : "false" })}
                  >
                    ж
                  </button>
                  <button
                    type="button"
                    className={`react-filter-toggle${filters.sex === "true" ? " is-selected" : ""}`}
                    onClick={() => onChange({ sex: filters.sex === "true" ? "" : "true" })}
                  >
                    м
                  </button>
                </div>
              </div>

              <div className="react-card react-filter-card react-filter-card--structure">
                <div className="react-filter-group-title">Оргструктура</div>
                <div className="react-filter-card__columns">
                  <div>
                    <div className="react-filter-label">Подразделение</div>
                    <SelectionPillList
                      items={(options?.departments || []).map((department) => ({
                        value: String(department.id),
                        label: department.name
                      }))}
                      selectedValues={filters.department_ids}
                      disabled={loading}
                      onToggle={(value) => onChange({ department_ids: toggleValue(filters.department_ids, value) })}
                    />
                  </div>

                  <div>
                    <div className="react-filter-label">Рабочее место</div>
                    <SelectionPillList
                      items={(options?.workplaces || []).map((workplace) => ({
                        value: String(workplace.id),
                        label: workplace.name
                      }))}
                      selectedValues={filters.workplace_ids}
                      disabled={loading}
                      tall
                      onToggle={(value) => onChange({ workplace_ids: toggleValue(filters.workplace_ids, value) })}
                    />
                  </div>
                </div>
              </div>

              <div className="react-card react-filter-card react-filter-card--risk">
                <div className="react-filter-group-title">Риск</div>
                <div className="react-filter-label">Итоговая группа риска</div>
                <SelectionPillList
                  items={(options?.groups || []).map((group) => ({
                    value: String(group),
                    label: String(group)
                  }))}
                  selectedValues={filters.group_ids}
                  disabled={loading}
                  onToggle={(value) => onChange({ group_ids: toggleValue(filters.group_ids, value) })}
                />
              </div>
            </div>
          </>
        ) : null}

        {expanded ? (
          <div className="react-filters-shell__actions">
            <div className="react-filters-shell__hint">Изменения применяются сразу. Для множественного выбора достаточно нажимать на нужные плитки.</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
