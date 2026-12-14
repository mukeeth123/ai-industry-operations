import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Gauge,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { FleetStatusStrip } from '../components/dashboard/FleetStatusStrip';
import { useApplication } from '../context/ApplicationContext';
import { HISTORICAL_DOWNTIME_TREND } from '../data/historicalData';
import { formatNumber, formatPercent, formatUsd } from '../utils/formatters';

export const OperationsOverview: React.FC = () => {
  const {
    simulationState,
    navigateToMachine,
    navigateToIncident,
    setActivePage,
  } = useApplication();
  const { machines, production, downtime, analyses, operationalIntelligenceSummary } =
    simulationState;

  const healthChartData = machines.map((m) => ({
    id: m.id,
    shortName: m.id,
    name: m.name,
    healthScore: m.healthScore,
    status: m.status,
  }));

  const priorityMachines = machines.filter((m) => m.status !== 'Operational');

  return (
    <div className="space-y-5">
      {/* Contextual header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-[#667085]">
            Executive summary of equipment availability, active abnormalities, and shift production impact.
          </p>
        </div>
        <span className="text-[11px] text-[#667085]">
          All figures illustrative demo data • Currency in USD
        </span>
      </div>

      {/* Compact fleet status bar */}
      <FleetStatusStrip />

      {/* TOP SECTION: Four compact KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Machine Availability"
          value={formatPercent(production.availabilityPercent)}
          subtext="Across 6 monitored assets"
          tooltip="Percentage of scheduled plant machine-hours available for production after subtracting unplanned downtime."
          tone={production.availabilityPercent >= 92 ? 'healthy' : 'warning'}
          icon={<Activity className="h-4 w-4" />}
        />
        <KpiCard
          label="Unplanned Downtime"
          value={`${downtime.unplannedDowntimeHours} hours`}
          subtext={`${downtime.scheduledDowntimeHours} hrs scheduled maintenance`}
          tooltip="Cumulative unplanned stoppage hours in the current reporting window."
          tone={downtime.unplannedDowntimeHours > 10 ? 'critical' : 'warning'}
          icon={<Clock className="h-4 w-4" />}
        />
        <KpiCard
          label="Production Throughput"
          value={`${formatNumber(production.actualThroughputPerHour)} units/hour`}
          subtext={`Target: ${formatNumber(production.targetThroughputPerHour)} units/hour`}
          tooltip="Combined hourly unit output across active manufacturing equipment."
          tone={
            production.actualThroughputPerHour >= production.targetThroughputPerHour
              ? 'healthy'
              : 'default'
          }
          icon={<Gauge className="h-4 w-4" />}
        />
        <KpiCard
          label="Estimated Production Loss"
          value={formatUsd(production.estimatedProductionLossUsd)}
          subtext="Illustrative unplanned stoppage impact"
          tooltip="Estimated revenue/production loss in USD attributed to unplanned downtime and speed degradation."
          tone={production.estimatedProductionLossUsd > 1500 ? 'critical' : 'warning'}
          icon={<DollarSign className="h-4 w-4" />}
        />
      </div>

      {/* SECOND SECTION: A. Machine Health Distribution & B. Production Output Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Machine Health Distribution
              </h2>
              <p className="text-xs text-[#667085]">
                Composite condition score (0–100); click a machine in the table below to inspect
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" vertical={false} />
                <XAxis dataKey="shortName" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} / 100`, 'Health Score']}
                  labelFormatter={(label) => {
                    const m = machines.find((item) => item.id === label);
                    return m ? m.name : String(label);
                  }}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="healthScore" name="Health Score" radius={[3, 3, 0, 0]} maxBarSize={42}>
                  {healthChartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.status === 'Stopped'
                          ? '#D64545'
                          : entry.status === 'At Risk'
                            ? '#E5A000'
                            : '#16A36A'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Production Output Trend
              </h2>
              <p className="text-xs text-[#667085]">
                Target vs actual shift throughput (units/hour)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('production')}
              className="text-xs font-medium text-[#16845B] hover:underline"
            >
              Analytics →
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={production.hourlySeries}
                margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis domain={[600, 1000]} tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} units/hr`, undefined]}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target Output"
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual Output"
                  stroke="#16845B"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* THIRD SECTION: A. Downtime Trend & B. Equipment Behaviour Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">Downtime Trend</h2>
              <p className="text-xs text-[#667085]">
                7-day unplanned vs scheduled downtime hours
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('downtime')}
              className="text-xs font-medium text-[#16845B] hover:underline"
            >
              Investigate →
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={HISTORICAL_DOWNTIME_TREND}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `${value} hrs`,
                    name,
                  ]}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="unplannedHours"
                  name="Unplanned (hrs)"
                  fill="#D64545"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="scheduledHours"
                  name="Scheduled (hrs)"
                  fill="#64748B"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Equipment Behaviour Overview
              </h2>
              <p className="text-xs text-[#667085]">
                Click any machine row to view baseline deviations and cycle trends
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('equipment')}
              className="text-xs font-medium text-[#16845B] hover:underline"
            >
              Full comparison →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9EF] text-[#667085]">
                  <th className="py-2 pr-3 font-medium">Machine</th>
                  <th className="py-2 px-2 font-medium">Status</th>
                  <th className="py-2 px-2 font-medium">Health</th>
                  <th className="py-2 px-2 font-medium">Temp</th>
                  <th className="py-2 px-2 font-medium">Vibration</th>
                  <th className="py-2 pl-2 font-medium text-right">Deviation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {machines.map((m) => {
                  const dev = analyses[m.id]?.overallDeviationPercent ?? 0;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => navigateToMachine(m.id)}
                      className="cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-[#182230]">{m.name}</div>
                        <div className="text-[11px] text-[#667085]">{m.category}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusBadge label={m.status} />
                      </td>
                      <td className="py-2.5 px-2 font-medium text-[#182230]">
                        {m.healthScore}/100
                      </td>
                      <td className="py-2.5 px-2 text-[#182230]">
                        {m.readings.temperature}°C
                      </td>
                      <td className="py-2.5 px-2 text-[#182230]">
                        {m.readings.vibration} mm/s
                      </td>
                      <td className="py-2.5 pl-2 text-right font-medium text-[#182230]">
                        {dev}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* BOTTOM SECTION: A. Priority Attention List & B. Operational Intelligence Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#182230]">
              Priority Attention List
            </h2>
            <span className="text-xs text-[#667085]">
              {priorityMachines.length} machine(s) requiring action
            </span>
          </div>

          {priorityMachines.length === 0 ? (
            <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-3 text-xs text-[#16A36A]">
              All monitored equipment is currently operating within normal baselines.
            </div>
          ) : (
            <div className="space-y-2.5">
              {priorityMachines.map((m) => {
                const analysis = analyses[m.id];
                const relatedIncident = downtime.incidents.find(
                  (inc) => inc.machineId === m.id && inc.isUnplanned
                );
                return (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#182230]">
                          {m.name}
                        </span>
                        <StatusBadge label={m.status} />
                      </div>
                      <p className="mt-1 text-xs text-[#667085]">
                        {analysis?.interpretation}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigateToMachine(m.id)}
                        className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
                      >
                        Inspect Behaviour
                      </button>
                      {relatedIncident && (
                        <button
                          type="button"
                          onClick={() => navigateToIncident(relatedIncident.id)}
                          className="rounded bg-[#16845B] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#126E4B]"
                        >
                          Open Incident
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between">
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#ECFDF3] text-[#16845B]">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#182230]">
                  Operational Intelligence Summary
                </h2>
                <p className="text-[11px] text-[#667085]">
                  Dynamically generated from simulated telemetry
                </p>
              </div>
            </div>
            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#182230]">
              {operationalIntelligenceSummary}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E9EF] pt-3">
            <button
              type="button"
              onClick={() => navigateToMachine('M-04')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#16845B] hover:underline"
            >
              <span>Inspect Industrial Motor M-04</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActivePage('assistant')}
              className="text-xs font-medium text-[#667085] hover:text-[#182230]"
            >
              Open Investigation Assistant →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
