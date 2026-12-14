import React from 'react';
import { Sliders, Wrench } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { BehaviourComparisonChart } from '../components/machines/BehaviourComparisonChart';
import { MachineSelectorBar } from '../components/machines/MachineSelectorBar';
import { useApplication } from '../context/ApplicationContext';
import { formatNumber } from '../utils/formatters';

export const EquipmentIntelligence: React.FC = () => {
  const {
    simulationState,
    selectedMachineId,
    globalThresholds,
    setActivePage,
  } = useApplication();

  const machine =
    simulationState.machines.find((m) => m.id === selectedMachineId) ??
    simulationState.machines[0];
  const analysis = simulationState.analyses[machine.id];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Compare live operating conditions against historical baselines to detect early equipment drift.
        </p>
        <button
          type="button"
          onClick={() => setActivePage('simulation')}
          className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Simulate {machine.id} Conditions</span>
        </button>
      </div>

      {/* Six-machine selector */}
      <MachineSelectorBar />

      {/* Machine Summary KPIs (max 4 per row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Selected Machine"
          value={machine.id}
          subtext={`${machine.name} • ${machine.category}`}
        />
        <KpiCard
          label="Health Score"
          value={`${analysis.healthScore} / 100`}
          subtext={`Status: ${machine.status}`}
          tooltip="Composite score derived from multi-parameter baseline deviations and active limit breaches."
          tone={
            machine.status === 'Stopped'
              ? 'critical'
              : machine.status === 'At Risk'
                ? 'warning'
                : 'healthy'
          }
        />
        <KpiCard
          label="Overall Behaviour Deviation"
          value={`${analysis.overallDeviationPercent}%`}
          subtext={`Rule threshold: ${globalThresholds.behaviourDeviationThreshold}%`}
          tooltip="Weighted deviation across temperature, vibration, pressure, and operating speed relative to baseline."
          tone={
            analysis.overallDeviationPercent >= globalThresholds.behaviourDeviationThreshold
              ? 'warning'
              : 'default'
          }
        />
        <KpiCard
          label="Total Runtime Hours"
          value={`${formatNumber(machine.totalRuntimeHours)} hrs`}
          subtext={`Location: ${machine.location}`}
        />
      </div>

      {/* Behaviour Interpretation Banner */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[#182230]">
              Equipment Behaviour Analysis — {machine.name}
            </h2>
            <StatusBadge label={machine.status} />
          </div>
          <span className="text-xs text-[#667085]">
            Next Scheduled Maintenance: {machine.nextScheduledMaintenance}
          </span>
        </div>
        <p className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed text-[#182230]">
          {analysis.interpretation}
        </p>

        {/* Parameter Comparison Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E9EF] text-[#667085]">
                <th className="py-2 pr-3 font-medium">Operating Parameter</th>
                <th className="py-2 px-3 font-medium">Historical Baseline</th>
                <th className="py-2 px-3 font-medium">Current Reading</th>
                <th className="py-2 px-3 font-medium">Deviation</th>
                <th className="py-2 px-3 font-medium">Configured Limit</th>
                <th className="py-2 pl-3 font-medium">Limit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9EF]">
              {analysis.parameterAssessments.map((row) => {
                const sign = row.deviationPercent > 0 ? '+' : '';
                return (
                  <tr key={row.parameter}>
                    <td className="py-2.5 pr-3 font-medium text-[#182230]">
                      {row.parameter}
                    </td>
                    <td className="py-2.5 px-3 text-[#667085]">
                      {formatNumber(row.baseline, row.unit === 'mm/s' || row.unit === 'bar' ? 1 : 0)}{' '}
                      {row.unit}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#182230]">
                      {formatNumber(row.current, row.unit === 'mm/s' || row.unit === 'bar' ? 1 : 0)}{' '}
                      {row.unit}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-medium ${
                        Math.abs(row.deviationPercent) >= 15
                          ? 'text-[#B57D00]'
                          : 'text-[#182230]'
                      }`}
                    >
                      {sign}
                      {row.deviationPercent}%
                    </td>
                    <td className="py-2.5 px-3 text-[#667085]">{row.thresholdLabel}</td>
                    <td className="py-2.5 pl-3">
                      <StatusBadge
                        label={row.withinThreshold ? 'Operational' : 'Critical'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comparison Chart & Health Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <BehaviourComparisonChart
            machine={machine}
            globalThresholds={globalThresholds}
          />
        </div>

        <section className="lg:col-span-5 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Machine Health Trend
            </h2>
            <p className="text-xs text-[#667085]">
              Operating cycle health trajectory (0–100)
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={machine.cycleHistory}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                <XAxis dataKey="timestamp" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} / 100`, 'Health Score']}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="healthScore"
                  name="Health Score"
                  stroke="#16845B"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Operating Cycle History, Previous Abnormalities & Maintenance History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <h2 className="text-sm font-semibold text-[#182230] mb-1">
            Operating Cycle History &amp; Previous Abnormalities
          </h2>
          <p className="text-xs text-[#667085] mb-3">
            Recorded telemetry checkpoints and earlier pattern flags
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9EF] text-[#667085]">
                  <th className="py-1.5 pr-2 font-medium">Time</th>
                  <th className="py-1.5 px-2 font-medium">Temp</th>
                  <th className="py-1.5 px-2 font-medium">Vibration</th>
                  <th className="py-1.5 px-2 font-medium">Pressure</th>
                  <th className="py-1.5 pl-2 font-medium text-right">Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {machine.cycleHistory.map((pt) => (
                  <tr key={pt.timestamp}>
                    <td className="py-2 pr-2 font-medium text-[#182230]">{pt.timestamp}</td>
                    <td className="py-2 px-2 text-[#182230]">{pt.temperature}°C</td>
                    <td className="py-2 px-2 text-[#182230]">{pt.vibration} mm/s</td>
                    <td className="py-2 px-2 text-[#182230]">{pt.pressure} bar</td>
                    <td className="py-2 pl-2 text-right text-[#182230]">
                      {formatNumber(pt.operatingSpeed)} RPM
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 border-t border-[#E5E9EF] pt-3">
            <h3 className="text-xs font-semibold text-[#182230] mb-2">
              Previous Abnormalities
            </h3>
            {machine.previousAbnormalities.length === 0 ? (
              <p className="text-xs text-[#667085]">
                No prior abnormalities logged for this asset in the current period.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-[#667085] list-disc pl-4">
                {machine.previousAbnormalities.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Maintenance History
              </h2>
              <p className="text-xs text-[#667085]">
                Last inspection: {machine.lastInspectionDate}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('maintenance')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#16845B] hover:underline"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Maintenance Centre</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {machine.maintenanceHistory.map((mh) => (
              <div
                key={mh.id}
                className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#182230]">
                    {mh.type} — {mh.date}
                  </span>
                  <span className="text-[11px] text-[#667085]">
                    {mh.durationHours} hrs • {mh.technicianRole}
                  </span>
                </div>
                <p className="mt-1 text-[#182230]">{mh.description}</p>
                <p className="mt-1 text-[11px] text-[#667085]">Outcome: {mh.outcome}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
