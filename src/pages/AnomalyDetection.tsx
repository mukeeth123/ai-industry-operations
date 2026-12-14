import React, { useMemo, useState } from 'react';
import { Info, ShieldAlert } from 'lucide-react';
import { RuleConfigurationPanel } from '../components/anomalies/RuleConfigurationPanel';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { useApplication } from '../context/ApplicationContext';

export const AnomalyDetection: React.FC = () => {
  const { simulationState, navigateToMachine } = useApplication();
  const [machineFilter, setMachineFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');

  const anomalies = simulationState.anomalies;

  const filteredAnomalies = useMemo(() => {
    return anomalies.filter((item) => {
      if (machineFilter !== 'ALL' && item.machineId !== machineFilter) return false;
      if (severityFilter !== 'ALL' && item.severity !== severityFilter) return false;
      if (methodFilter !== 'ALL' && item.detectionMethod !== methodFilter) return false;
      return true;
    });
  }, [anomalies, machineFilter, severityFilter, methodFilter]);

  const level1Count = anomalies.filter(
    (a) => a.detectionMethod === 'Threshold-Based (Level 1)'
  ).length;
  const level2Count = anomalies.filter(
    (a) => a.detectionMethod === 'Behaviour-Based (Level 2)'
  ).length;
  const criticalCount = anomalies.filter((a) => a.severity === 'Critical').length;

  return (
    <div className="space-y-5">
      {/* Methodology disclaimer */}
      <div className="flex items-start gap-2.5 rounded-md border border-[#E5E9EF] bg-white px-4 py-3 text-xs text-[#667085]">
        <Info className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#182230]">Detection Logic Notice:</strong> Results below are
          generated using <strong className="text-[#182230]">simulated rule-based and statistical baseline comparison logic</strong>, not a validated predictive AI model.
        </span>
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Active Anomalies"
          value={anomalies.length}
          subtext="Across 6 monitored machines"
          tone={anomalies.length > 0 ? 'warning' : 'healthy'}
        />
        <KpiCard
          label="Level 1: Threshold Breaches"
          value={level1Count}
          subtext="Parameters outside configured limits"
          tooltip="Hard upper/lower threshold checks on temperature, vibration, pressure, and speed."
          tone={level1Count > 0 ? 'critical' : 'healthy'}
        />
        <KpiCard
          label="Level 2: Behaviour Deviations"
          value={level2Count}
          subtext="Multi-parameter drift vs baseline"
          tooltip="Detects combined multi-parameter drift away from historical baseline even when individual thresholds are not yet breached."
          tone={level2Count > 0 ? 'warning' : 'healthy'}
        />
        <KpiCard
          label="Critical Severity Alerts"
          value={criticalCount}
          subtext="Immediate inspection advised"
          tone={criticalCount > 0 ? 'critical' : 'healthy'}
        />
      </div>

      {/* Two-tier detection explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-md border border-[#E5E9EF] bg-white p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="rounded bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#D64545]">
              LEVEL 1
            </span>
            <h2 className="text-sm font-semibold text-[#182230]">
              Threshold-Based Detection
            </h2>
          </div>
          <p className="text-xs text-[#667085] leading-relaxed">
            Identifies parameters that exceed configured operating limits (overheating, excessive vibration, out-of-range pressure, low operating speed, or unexpected machine stoppage).
          </p>
        </div>

        <div className="rounded-md border border-[#E5E9EF] bg-white p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="rounded bg-[#FFFAEB] px-2 py-0.5 text-[11px] font-semibold text-[#B57D00]">
              LEVEL 2
            </span>
            <h2 className="text-sm font-semibold text-[#182230]">
              Behaviour-Based Detection
            </h2>
          </div>
          <p className="text-xs text-[#667085] leading-relaxed">
            Compares current conditions against historical baselines. Even when temperature, vibration, and speed remain inside hard limits, concurrent drift across multiple parameters triggers a{' '}
            <strong className="text-[#182230]">Combined Equipment Abnormality</strong> alert.
          </p>
        </div>
      </div>

      {/* Configurable rules */}
      <RuleConfigurationPanel />

      {/* Anomaly Table */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#16845B]" />
            <h2 className="text-sm font-semibold text-[#182230]">
              Detected Anomalies ({filteredAnomalies.length})
            </h2>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by machine"
              value={machineFilter}
              onChange={(e) => setMachineFilter(e.target.value)}
              className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#182230]"
            >
              <option value="ALL">All Machines</option>
              {simulationState.machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by detection method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#182230]"
            >
              <option value="ALL">All Methods</option>
              <option value="Threshold-Based (Level 1)">Level 1: Threshold</option>
              <option value="Behaviour-Based (Level 2)">Level 2: Behaviour</option>
            </select>

            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#182230]"
            >
              <option value="ALL">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
            </select>
          </div>
        </div>

        {filteredAnomalies.length === 0 ? (
          <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] p-4 text-xs text-[#16A36A]">
            No anomalies match the selected filters under the current operating rules.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9EF] text-[#667085]">
                  <th className="py-2 pr-3 font-medium">Machine</th>
                  <th className="py-2 px-2.5 font-medium">Anomaly &amp; Method</th>
                  <th className="py-2 px-2.5 font-medium">Affected Parameter</th>
                  <th className="py-2 px-2.5 font-medium">Historical Baseline</th>
                  <th className="py-2 px-2.5 font-medium">Current Reading</th>
                  <th className="py-2 px-2.5 font-medium">Deviation</th>
                  <th className="py-2 px-2.5 font-medium">Severity</th>
                  <th className="py-2 px-2.5 font-medium">Detection Time</th>
                  <th className="py-2 pl-2.5 font-medium">Potential Equipment Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {filteredAnomalies.map((anm) => (
                  <tr
                    key={anm.id}
                    onClick={() => navigateToMachine(anm.machineId)}
                    className="cursor-pointer hover:bg-[#F8FAFC]"
                  >
                    <td className="py-2.5 pr-3 font-medium text-[#182230] whitespace-nowrap">
                      {anm.machineName}
                    </td>
                    <td className="py-2.5 px-2.5">
                      <div className="font-medium text-[#182230]">{anm.type}</div>
                      <div className="text-[11px] text-[#667085]">{anm.detectionMethod}</div>
                    </td>
                    <td className="py-2.5 px-2.5 text-[#182230]">{anm.affectedParameter}</td>
                    <td className="py-2.5 px-2.5 text-[#667085]">{anm.historicalBaseline}</td>
                    <td className="py-2.5 px-2.5 font-semibold text-[#182230]">
                      {anm.currentReading}
                    </td>
                    <td className="py-2.5 px-2.5 font-medium text-[#B57D00]">
                      {anm.deviationPercent > 0 ? `+${anm.deviationPercent}%` : `${anm.deviationPercent}%`}
                    </td>
                    <td className="py-2.5 px-2.5">
                      <StatusBadge label={anm.severity} />
                    </td>
                    <td className="py-2.5 px-2.5 text-[#667085] whitespace-nowrap">
                      {anm.detectionTime}
                    </td>
                    <td className="py-2.5 pl-2.5 text-[#667085] max-w-xs">
                      {anm.potentialImpact}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
