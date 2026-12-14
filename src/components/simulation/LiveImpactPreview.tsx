import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';
import { Machine } from '../../types';
import { formatNumber, formatPercent, formatUsd } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface LiveImpactPreviewProps {
  machine: Machine;
}

export const LiveImpactPreview: React.FC<LiveImpactPreviewProps> = ({ machine }) => {
  const { simulationState, setActivePage, navigateToMachine } = useApplication();
  const analysis = simulationState.analyses[machine.id];
  const machineAnomalies = simulationState.anomalies.filter(
    (a) => a.machineId === machine.id
  );
  const machineRecs = simulationState.recommendations.filter(
    (r) => r.machineId === machine.id && r.priority !== 'Scheduled'
  );

  return (
    <div className="space-y-4">
      {/* Machine Derived Status */}
      <div className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex items-center justify-between gap-2 border-b border-[#E5E9EF] pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#182230]">
              Live Machine Assessment — {machine.name}
            </h3>
            <p className="text-xs text-[#667085]">
              Recalculated automatically across all application modules
            </p>
          </div>
          <StatusBadge label={machine.status} size="md" />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Health Score</div>
            <div className="mt-0.5 text-lg font-semibold text-[#182230]">
              {analysis.healthScore}/100
            </div>
          </div>
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Behaviour Deviation</div>
            <div className="mt-0.5 text-lg font-semibold text-[#182230]">
              {analysis.overallDeviationPercent}%
            </div>
          </div>
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Machine Output</div>
            <div className="mt-0.5 text-lg font-semibold text-[#182230]">
              {machine.currentProductionPerHour} u/hr
            </div>
          </div>
        </div>

        <p className="mt-3 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#182230]">
          {analysis.interpretation}
        </p>

        {/* Active anomalies for this machine */}
        <div className="mt-3">
          <div className="text-xs font-semibold text-[#182230] mb-1.5">
            Triggered Anomalies ({machineAnomalies.length})
          </div>
          {machineAnomalies.length === 0 ? (
            <p className="text-xs text-[#16A36A]">
              No active anomalies for {machine.id} under current thresholds.
            </p>
          ) : (
            <div className="space-y-1.5">
              {machineAnomalies.map((anm) => (
                <div
                  key={anm.id}
                  className="flex items-center justify-between gap-2 rounded border border-[#E5E9EF] px-2.5 py-1.5 text-xs"
                >
                  <div>
                    <span className="font-medium text-[#182230]">{anm.type}</span>
                    <span className="text-[#667085]"> • {anm.detectionMethod}</span>
                  </div>
                  <StatusBadge label={anm.severity} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Generated maintenance action summary */}
        {machineRecs.length > 0 && (
          <div className="mt-3 border-t border-[#E5E9EF] pt-3">
            <div className="text-xs font-semibold text-[#182230] mb-1">
              Generated Maintenance Recommendations ({machineRecs.length})
            </div>
            <ul className="space-y-1 text-xs text-[#667085] list-disc pl-4">
              {machineRecs.map((rec) => (
                <li key={rec.id}>
                  <span className="font-medium text-[#182230]">{rec.identifiedCondition}:</span>{' '}
                  {rec.recommendedActions[0]}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Plant-Wide Impact */}
      <div className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <h3 className="text-sm font-semibold text-[#182230] mb-3">
          Plant-Wide Live Impact Summary
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Availability</div>
            <div className="mt-0.5 text-base font-semibold text-[#182230]">
              {formatPercent(simulationState.production.availabilityPercent)}
            </div>
          </div>
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Throughput</div>
            <div className="mt-0.5 text-base font-semibold text-[#182230]">
              {formatNumber(simulationState.production.actualThroughputPerHour)} u/hr
            </div>
          </div>
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Est. Loss (USD)</div>
            <div className="mt-0.5 text-base font-semibold text-[#D64545]">
              {formatUsd(simulationState.production.estimatedProductionLossUsd)}
            </div>
          </div>
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-2.5">
            <div className="text-[#667085]">Interventions/Wk</div>
            <div className="mt-0.5 text-base font-semibold text-[#182230]">
              {simulationState.labour.manualInterventionsPerWeek}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigateToMachine(machine.id)}
            className="inline-flex items-center gap-1 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
          >
            <span>Equipment Intelligence</span>
            <ArrowRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setActivePage('anomalies')}
            className="inline-flex items-center gap-1 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
          >
            <span>Anomaly Detection</span>
            <ArrowRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setActivePage('overview')}
            className="inline-flex items-center gap-1 rounded bg-[#16845B] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
          >
            <span>View Executive Overview</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
