import { useEffect, useState } from "react";

import { DISPLAY_PROGRAMS } from "../../dashboard-constants";
import {
  ProgramsByDepartmentChart,
  ProgramsOverTimeChart,
  RiskGroupsByDepartmentChart,
  RiskGroupsOverTimeChart,
  WorkersMonitoringChart,
  WorkplaceProgramsChart
} from "../../components/DashboardCharts";
import FiltersSidebar from "../../components/FiltersSidebar";
import KpiGrid from "../../components/KpiGrid";
import { useDashboardData } from "../../lib/use-dashboard-data";
import { fetchStaticDashboard } from "./static-dashboard";

const ROLE_OPTIONS = Object.freeze([
  "Администратор",
  "Оператор",
  "Врач-специалист",
  "Врач ФД",
  "Врач профпатолог",
  "Организатор здравоохранения",
  "Администратор пр. предприятия"
]);

export default function DashboardPage() {
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [fontScale, setFontScale] = useState(100);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const {
    filters,
    payload,
    loading,
    error,
    options,
    activeFilters,
    programsOverTime,
    programsByDepartment,
    workplacePrograms,
    applyFilterPatch,
    resetFilters
  } = useDashboardData(fetchStaticDashboard);

  useEffect(() => {
    document.title = "Дашборд ВПФ React V2 - PMT Online";
  }, []);

  useEffect(() => {
    function syncLogoWidth() {
      const navbar = document.getElementById("navbar");
      const logo = document.getElementById("logo");
      if (!navbar || !logo) return;

      if (window.innerWidth < 768) {
        logo.style.width = "";
        return;
      }

      logo.style.width = `${navbar.offsetWidth}px`;
    }

    const initialFrame = window.requestAnimationFrame(syncLogoWidth);
    const delayedSync = window.setTimeout(syncLogoWidth, 60);
    syncLogoWidth();
    window.addEventListener("resize", syncLogoWidth);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.clearTimeout(delayedSync);
      window.removeEventListener("resize", syncLogoWidth);
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [fontScale]);

  function adjustFontScale(step: number) {
    setFontScale((current) => Math.max(85, Math.min(115, current + step * 5)));
  }

  return (
    <div className="reactv2-shell">
      <header className="navbar navbar-default hidden-print" role="header">
        <div className="navbar-wrapper">
          <div className="navbar-brand hidden-xs" id="logo">
            <a title="На Главную" href="/reactv2">
              <img alt="Логотип" src="/assets/logo-original.svg" />
            </a>
          </div>
          <div className="navbar-user">
            <a title="На Главную" href="/reactv2">
              <div className="header-title">Личный кабинет администратора</div>
              <div className="small">Фонин Андрей Владимирович</div>
            </a>
          </div>
          <nav className={`collapse navbar-collapse${mobileNavOpen ? " in" : ""}`} id="navbar" role="navigation">
            <ul className="nav navbar-nav navbar-right navbar-control">
              <li className="hidden-xs">
                <div id="change-font">
                  <div className="change-font">
                    <div className="change-font-controls">
                      <span onClick={() => adjustFontScale(-1)}>-</span>
                      <span onClick={() => adjustFontScale(1)}>+</span>
                    </div>
                    <div className="change-font-label">A</div>
                  </div>
                </div>
              </li>
              <li>
                <button
                  data-target="#changeRole"
                  data-toggle="modal"
                  title="Сменить кабинет"
                  type="button"
                  onClick={() => setRoleModalOpen(true)}
                >
                  <span className="icon icon-user" />
                  <div className="title">Сменить кабинет</div>
                </button>
              </li>
              <li>
                <a title="Настройки" href="#" onClick={(event) => event.preventDefault()}>
                  <span className="icon icon-settings" />
                  <div className="title">Настройки</div>
                </a>
              </li>
              <li>
                <div id="sign-out-button">
                  <a className="dashboard-controls-shell" href="#" onClick={(event) => event.preventDefault()}>
                    <span className="icon icon-logout" />
                    <div className="title">Выход</div>
                  </a>
                </div>
              </li>
            </ul>
          </nav>
          <button
            aria-controls="navbar"
            className="navbar-toggle"
            data-target="#navbar"
            data-toggle="collapse"
            type="button"
            onClick={() => setMobileNavOpen((current) => !current)}
          >
            <span className="sr-only">Toggle navigation</span>
            <span className="icon-bar" />
            <span className="icon-bar" />
            <span className="icon-bar" />
          </button>
        </div>
      </header>

      <main className="reactv2-dashboard">
        {error ? <div className="react-alert">Ошибка загрузки дашборда: {error}</div> : null}

        <FiltersSidebar
          filters={filters}
          options={options}
          loading={loading}
          activeFilters={activeFilters}
          expanded={filtersExpanded}
          onChange={applyFilterPatch}
          onToggleExpanded={() => setFiltersExpanded((current) => !current)}
          onReset={resetFilters}
        />

        {loading && !payload ? (
          <section className="reactv2-loading" aria-busy="true">
            <div className="reactv2-loading__row reactv2-loading__row--overview">
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
            </div>
            <div className="reactv2-loading__row reactv2-loading__row--workplaces">
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
            </div>
            <div className="reactv2-loading__row">
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
              <div className="reactv2-loading__block" />
            </div>
          </section>
        ) : (
          <section className={`reactv2-main${filtersExpanded ? " is-filters-expanded" : ""}`}>
            <section className="reactv2-row reactv2-row--overview">
              <div className="reactv2-row__item">
                <WorkersMonitoringChart data={payload?.charts.workers_monitoring} />
              </div>

              <div className="reactv2-row__item reactv2-row__item--kpis">
                <KpiGrid kpi={payload?.kpi} />
              </div>

              <div className="reactv2-row__item">
                <ProgramsByDepartmentChart items={programsByDepartment} />
              </div>
            </section>

            <section className="reactv2-row reactv2-row--analytics">
              <div className="reactv2-row__item">
                <ProgramsOverTimeChart data={programsOverTime} />
              </div>

              <div className="reactv2-row__item">
                <RiskGroupsOverTimeChart data={payload?.charts.risk_groups_over_time} />
              </div>

              <div className="reactv2-row__item">
                <RiskGroupsByDepartmentChart items={payload?.charts.risk_groups_by_department || []} />
              </div>
            </section>

            <section className="reactv2-row reactv2-row--workplaces">
              {DISPLAY_PROGRAMS.map((program) => (
                <div key={program.key} className="reactv2-row__item">
                  <WorkplaceProgramsChart
                    title={`Количество программ ${program.shortLabel}`}
                    programKey={program.key}
                    items={workplacePrograms[program.key] || []}
                  />
                </div>
              ))}
            </section>
          </section>
        )}
      </main>

      {roleModalOpen ? (
        <div className="react-modal-backdrop" onClick={() => setRoleModalOpen(false)}>
          <div className="react-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="react-modal-card__header">
              <img src="/assets/user-original.png" alt="Пользователь" className="react-modal-card__avatar" />
              <div>
                <div className="react-modal-card__eyebrow">Активный кабинет</div>
                <div className="react-modal-card__title">Администратор</div>
              </div>
            </div>

            <div className="react-modal-card__body">
              {ROLE_OPTIONS.map((role, index) => (
                <button
                  key={role}
                  type="button"
                  className={`react-role-option${index === 0 ? " is-active" : ""}`}
                  onClick={() => setRoleModalOpen(false)}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
