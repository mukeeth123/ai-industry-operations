import React from 'react';
import { TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LabourOptimisationSection } from '../components/analytics/LabourOptimisationSection';
import { ROICalculatorPanel } from '../components/analytics/ROICalculatorPanel';
import { KpiCard } from '../components/common/KpiCard';
import { useApplication } from '../context/ApplicationContext';
import { formatNumber, formatPercent, formatUsd } from '../utils/formatters';

export const ProductionAnalytics: React.FC = () => {
  const { simulationState } = useApplication();
  const { production, labour } = simulationState;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Quantifies how equipment abnormalities and unplanned downtime translate into throughput shortfall and USD cost.
        </p>
        <span className="text-[11px] text-[#667085]">
          All improvements and financial impacts are illustrative estimates in USD
        </span>
      </div>

      {/* Primary KPI row (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Target Production"
          value={`${formatNumber(production.targetThroughputPerHour)} units/hr`}
          subtext="Baseline capacity across 6 machines"
        />
        <KpiCard
          label="Actual Production"
          value={`${formatNumber(production.actualThroughputPerHour)} units/hr`}
          subtext={`${formatNumber(production.actualThroughputPerHour * 20)} units / 20h day`}
          tone={
            production.actualThroughputPerHour >= production.targetThroughputPerHour
              ? 'healthy'
              : 'warning'
          }
        />
        <KpiCard
          label="Machine Utilisation"
          value={formatPercent(production.machineUtilisationPercent)}
          subtext={`Efficiency: ${formatPercent(production.productionEfficiencyPercent)}`}
          tooltip="Weighted composite of scheduled machine availability and active throughput efficiency."
        />
        <KpiCard
          label="Estimated Production Loss"
          value={formatUsd(production.estimatedProductionLossUsd)}
          subtext="Current window unplanned impact"
          tone={production.estimatedProductionLossUsd > 1500 ? 'critical' : 'warning'}
        />
      </div>

      {/* Throughput Improvement Scenario Card */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#16845B]" />
            <h2 className="text-sm font-semibold text-[#182230]">
              Illustrative Throughput Improvement Scenario
            </h2>
          </div>
          <span className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] text-[#667085]">
            Illustrative Scenario — Not Guaranteed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Current Throughput</div>
            <div className="mt-1 text-lg font-semibold text-[#182230]">
              {formatNumber(production.actualThroughputPerHour)} units/hr
            </div>
          </div>

          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Potential Throughput</div>
            <div className="mt-1 text-lg font-semibold text-[#16845B]">
              {formatNumber(production.improvedThroughputPerHour)} units/hr
            </div>
          </div>

          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Throughput Gain</div>
            <div className="mt-1 text-lg font-semibold text-[#16845B]">
              +{formatNumber(production.throughputDeltaPerHour)} units/hr
            </div>
          </div>

          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Additional Daily Output</div>
            <div className="mt-1 text-lg font-semibold text-[#182230]">
              +{formatNumber(production.additionalDailyUnits)} units/day
            </div>
            <div className="text-[10px] text-[#667085]">Based on 20 operating hrs/day</div>
          </div>

          <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] p-3">
            <div className="text-[11px] font-medium text-[#16845B]">
              Est. Daily Financial Impact
            </div>
            <div className="mt-1 text-lg font-semibold text-[#16845B]">
              +{formatUsd(production.estimatedDailyGainUsd)} / day
            </div>
            <div className="text-[10px] text-[#16845B]">Illustrative recovered value</div>
          </div>
        </div>
      </section>

      {/* Charts Row 1: Target vs Actual & Downtime vs Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Target vs Actual Production &amp; Hourly Throughput
            </h2>
            <p className="text-xs text-[#667085]">
              Shift hourly unit output compared to nominal 930 units/hr target
            </p>
          </div>
          <div className="h-60 w-full">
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
                  name="Target (units/hr)"
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual (units/hr)"
                  stroke="#16845B"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Downtime Minutes vs Production Output
            </h2>
            <p className="text-xs text-[#667085]">
              Inverse correlation between stoppage minutes and hourly units produced
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={production.hourlySeries}
                margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis yAxisId="left" domain={[600, 1000]} tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 30]}
                  tick={{ fontSize: 12, fill: '#667085' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  yAxisId="right"
                  dataKey="downtimeMinutes"
                  name="Downtime (mins)"
                  fill="#D64545"
                  maxBarSize={24}
                  radius={[3, 3, 0, 0]}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="actual"
                  name="Throughput (units/hr)"
                  stroke="#16845B"
                  strokeWidth={2.5}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Charts Row 2: Machine-wise Contribution & Production Loss by Machine */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Machine-wise Production Contribution
            </h2>
            <p className="text-xs text-[#667085]">
              Baseline vs current hourly output per machine (units/hour)
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={production.machineContributions}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" vertical={false} />
                <XAxis dataKey="machineId" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} units/hr`, undefined]}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="baselineUnits"
                  name="Baseline (units/hr)"
                  fill="#94A3B8"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="actualUnits"
                  name="Current (units/hr)"
                  fill="#16845B"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Estimated Production Loss by Machine (USD)
            </h2>
            <p className="text-xs text-[#667085]">
              Logged incident and active degradation financial exposure
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={production.machineContributions}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" vertical={false} />
                <XAxis dataKey="machineId" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#667085' }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  formatter={(value: number) => [formatUsd(value), 'Est. Loss (USD)']}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="lossUsd"
                  name="Production Loss (USD)"
                  fill="#D64545"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Labour Optimisation */}
      <LabourOptimisationSection labour={labour} />

      {/* ROI Calculator */}
      <ROICalculatorPanel />
    </div>
  );
};
