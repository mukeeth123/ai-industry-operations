import React, { useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Machine, OperatingThresholds } from '../../types';

interface BehaviourComparisonChartProps {
  machine: Machine;
  globalThresholds: OperatingThresholds;
}

type MetricTab = 'temperature' | 'vibration' | 'operatingSpeed';

export const BehaviourComparisonChart: React.FC<BehaviourComparisonChartProps> = ({
  machine,
  globalThresholds,
}) => {
  const [metric, setMetric] = useState<MetricTab>('temperature');

  const maxTemp = Math.min(machine.thresholds.maxTemperature, globalThresholds.maxTemperature);
  const maxVib = Math.min(machine.thresholds.maxVibration, globalThresholds.maxVibration);
  const minSpeed = Math.max(
    Math.min(machine.thresholds.minOperatingSpeed, globalThresholds.minOperatingSpeed),
    400
  );

  const chartData = machine.cycleHistory.map((pt) => ({
    timestamp: pt.timestamp,
    currentReading:
      metric === 'temperature'
        ? pt.temperature
        : metric === 'vibration'
          ? pt.vibration
          : pt.operatingSpeed,
    historicalBaseline:
      metric === 'temperature'
        ? machine.baseline.temperature
        : metric === 'vibration'
          ? machine.baseline.vibration
          : machine.baseline.operatingSpeed,
    configuredThreshold:
      metric === 'temperature' ? maxTemp : metric === 'vibration' ? maxVib : minSpeed,
  }));

  const unitLabel =
    metric === 'temperature' ? '°C' : metric === 'vibration' ? 'mm/s' : 'RPM';

  const thresholdName =
    metric === 'operatingSpeed' ? 'Min Speed Threshold' : 'Max Operating Threshold';

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            Baseline vs Current Readings &amp; Configured Threshold
          </h2>
          <p className="text-xs text-[#667085]">
            Cycle trajectory compared against historical baseline and operating limits
          </p>
        </div>
        <div className="inline-flex rounded border border-[#E5E9EF] bg-[#F8FAFC] p-0.5 text-xs">
          {(
            [
              { id: 'temperature', label: 'Temperature (°C)' },
              { id: 'vibration', label: 'Vibration (mm/s)' },
              { id: 'operatingSpeed', label: 'Speed (RPM)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMetric(tab.id)}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                metric === tab.id
                  ? 'bg-white text-[#182230] shadow-xs border border-[#E5E9EF]'
                  : 'text-[#667085] hover:text-[#182230]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
            <XAxis dataKey="timestamp" tick={{ fontSize: 12, fill: '#667085' }} />
            <YAxis
              tick={{ fontSize: 12, fill: '#667085' }}
              unit={` ${unitLabel}`}
              width={72}
            />
            <Tooltip
              formatter={(value: number, name: string) => [`${value} ${unitLabel}`, name]}
              contentStyle={{
                borderRadius: '6px',
                border: '1px solid #E5E9EF',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="historicalBaseline"
              name="Historical Baseline"
              stroke="#16A36A"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="currentReading"
              name="Current Readings"
              stroke="#182230"
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="configuredThreshold"
              name={thresholdName}
              stroke="#D64545"
              strokeDasharray="3 3"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
