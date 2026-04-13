import { useState } from "react";
import {
  CalendarDaysIcon as CalendarDaysOutline,
  PencilSquareIcon as PencilSquareOutline,
  ChartBarIcon as ChartBarOutline,
} from "@heroicons/react/24/outline";
import {
  CalendarDaysIcon as CalendarDaysSolid,
  PencilSquareIcon as PencilSquareSolid,
  ChartBarIcon as ChartBarSolid,
} from "@heroicons/react/24/solid";
import { useMetrics } from "./features/metrics/useMetrics";
import { useEntries } from "./features/entries/useEntries";
import { useTrend } from "./features/trends/useTrend";
import { MetricForm } from "./features/metrics/MetricForm";
import { MetricList } from "./features/metrics/MetricList";
import { EntryForm } from "./features/entries/EntryForm";
import { DailyView } from "./features/entries/DailyView";

const enum Tab {
  Daily = "daily",
  Log = "log",
  Metrics = "metrics",
}

interface TabConfig {
  id: Tab;
  label: string;
  outlineIcon: typeof CalendarDaysOutline;
  solidIcon: typeof CalendarDaysSolid;
}

const tabs: TabConfig[] = [
  {
    id: Tab.Daily,
    label: "Daily View",
    outlineIcon: CalendarDaysOutline,
    solidIcon: CalendarDaysSolid,
  },
  {
    id: Tab.Log,
    label: "Log Entry",
    outlineIcon: PencilSquareOutline,
    solidIcon: PencilSquareSolid,
  },
  {
    id: Tab.Metrics,
    label: "Metrics",
    outlineIcon: ChartBarOutline,
    solidIcon: ChartBarSolid,
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Daily);
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );

  const { metrics, createMetric, deleteMetric } = useMetrics();
  const { entries, loading, error, logEntry, deleteEntry } = useEntries(date);
  const { trends } = useTrend(date);

  async function handleLog(metricId: string, value: number, loggedAt: Date) {
    await logEntry({ metricId, value, loggedAt });
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-brand-bg overflow-hidden">
      {/* Mobile header */}
      <header className="md:hidden bg-brand-muted rounded-2xl m-3 p-2 flex items-center gap-2">
        <h1 className="font-(--font-display) text-2xl font-semibold leading-none">
          blue
        </h1>
        <nav className="flex gap-1 flex-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`font-(--font-mono) text-sm px-4 py-3 rounded-full transition-colors ${
                activeTab === tab.id
                  ? "font-bold text-brand-fg bg-brand-sage"
                  : "text-brand-fg hover:bg-brand-sage"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[200px] shrink-0 bg-brand-muted rounded-2xl m-3 p-6 flex-col">
        <h1 className="font-(--font-display) text-5xl font-semibold leading-none tracking-wide mb-8">
          blue
        </h1>

        <nav className="space-y-1 flex-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = isActive ? tab.solidIcon : tab.outlineIcon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 w-full font-(--font-mono) text-sm px-4 py-3 rounded-full transition-colors ${
                  isActive
                    ? "font-bold text-brand-fg bg-brand-sage"
                    : "text-brand-fg hover:bg-brand-sage"
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Content */}
      <main className="flex-1 md:flex-2 overflow-y-auto p-4 sm:p-6 md:p-8 md:pt-12">
        <div className="max-w-2xl mx-auto md:mx-0">
          {activeTab === Tab.Daily && (
            <DailyView
              date={date}
              onDateChange={setDate}
              entries={entries}
              loading={loading}
              error={error}
              metrics={metrics}
              trends={trends}
              onDelete={deleteEntry}
            />
          )}

          {activeTab === Tab.Log && (
            <EntryForm metrics={metrics} onLog={handleLog} />
          )}

          {activeTab === Tab.Metrics && (
            <>
              <MetricForm onCreateMetric={createMetric} />
              <div className="mt-8">
                <MetricList
                  metrics={metrics}
                  onDelete={deleteMetric}
                  date={date}
                />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Background image — desktop only */}
      <div
        className="hidden md:block md:flex-1 bg-cover bg-center"
        style={{ backgroundImage: "url('/background.webp')" }}
        aria-hidden="true"
      />
    </div>
  );
}

export default App;
