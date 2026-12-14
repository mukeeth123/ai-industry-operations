import React from 'react';
import { CheckCircle2, Eye, HelpCircle, ShieldCheck } from 'lucide-react';
import { SimulationStateOutput } from '../../engine/simulationEngine';
import { DowntimeIncident, Machine } from '../../types';
import { formatUsd } from '../../utils/formatters';

interface StructuredInvestigationFlowProps {
  machine: Machine;
  incident: DowntimeIncident;
  simulationState: SimulationStateOutput;
}

export const StructuredInvestigationFlow: React.FC<StructuredInvestigationFlowProps> = ({
  machine,
  incident,
  simulationState,
}) => {
  const analysis = simulationState.analyses[machine.id];
  const machineAnomalies = simulationState.anomalies.filter(
    (a) => a.machineId === machine.id
  );
  const machineRecs = simulationState.recommendations.filter(
    (r) => r.machineId === machine.id
  );

  const steps = [
    {
      step: 'STEP 1',
      title: 'Incident Identification',
      evidenceType: 'Observed Record',
      summary: `${incident.id} on ${incident.machineName} (${incident.category}: ${incident.reason}, duration ${incident.durationLabel}, severity ${incident.severity}).`,
      evidence: [
        `Current machine status: ${machine.status} (Health score: ${machine.healthScore}/100)`,
        `Logged timestamp: ${incident.occurredAt}`,
      ],
    },
    {
      step: 'STEP 2',
      title: 'Historical Data Review',
      evidenceType: 'Observed Telemetry',
      summary: `Pre-event telemetry shows progressive movement away from ${machine.name} historical norms.`,
      evidence: [
        `Baseline: ${machine.baseline.temperature}°C, ${machine.baseline.vibration} mm/s, ${machine.baseline.pressure} bar, ${machine.baseline.operatingSpeed} RPM`,
        `Similar historical record: ${incident.similarIncidents[0] ?? 'No matching prior fault record'}`,
      ],
    },
    {
      step: 'STEP 3',
      title: 'Equipment Behaviour Comparison',
      evidenceType: 'Observed Readings',
      summary: analysis.interpretation,
      evidence: [
        `Current readings: ${machine.readings.temperature}°C (${analysis.temperatureDeviationPercent > 0 ? '+' : ''}${analysis.temperatureDeviationPercent}%), ${machine.readings.vibration} mm/s (${analysis.vibrationDeviationPercent > 0 ? '+' : ''}${analysis.vibrationDeviationPercent}%), ${machine.readings.operatingSpeed} RPM`,
        `Overall multi-parameter deviation: ${analysis.overallDeviationPercent}%`,
      ],
    },
    {
      step: 'STEP 4',
      title: 'Anomaly Correlation',
      evidenceType: 'Rule & Behaviour Engine',
      summary:
        machineAnomalies.length > 0
          ? `${machineAnomalies.length} active anomaly flag(s) correlated for ${machine.id}.`
          : `No active threshold or behaviour anomalies currently open for ${machine.id}.`,
      evidence:
        machineAnomalies.length > 0
          ? machineAnomalies.map(
              (a) => `${a.type} [${a.detectionMethod}] — ${a.currentReading}`
            )
          : ['All parameters currently inside active detection thresholds'],
    },
    {
      step: 'STEP 5',
      title: 'Potential Contributing Factors',
      evidenceType: 'Potential Causes (Unconfirmed)',
      summary:
        'Listed factors represent plausible mechanical or operational contributors requiring physical verification, not confirmed engineering diagnoses.',
      evidence: incident.potentialContributingFactors,
    },
    {
      step: 'STEP 6',
      title: 'Production Impact',
      evidenceType: 'Financial & Output Impact (USD)',
      summary: `Estimated incident loss of ${formatUsd(incident.productionLossUsd)} (${incident.unitsLost} units lost).`,
      evidence: [
        `Plant-wide estimated production loss: ${formatUsd(simulationState.production.estimatedProductionLossUsd)}`,
        `Current plant throughput: ${simulationState.production.actualThroughputPerHour} units/hr vs ${simulationState.production.targetThroughputPerHour} units/hr target`,
      ],
    },
    {
      step: 'STEP 7',
      title: 'Corrective Recommendations',
      evidenceType: 'Recommended Actions',
      summary:
        machineRecs.length > 0
          ? `Prioritised inspection tasks aligned with ${machineRecs[0].identifiedCondition}.`
          : 'Routine preventive monitoring remains active.',
      evidence: incident.recommendedCorrectiveActions,
    },
    {
      step: 'STEP 8',
      title: 'Prevention Strategy',
      evidenceType: 'Preventive Controls',
      summary:
        'Use Level 2 multi-parameter alerts to schedule inspections before unplanned trips occur.',
      evidence: incident.preventiveActions,
    },
  ];

  const badgeIcon = (type: string) => {
    if (type.includes('Potential')) return <HelpCircle className="h-3.5 w-3.5 text-[#B57D00]" />;
    if (type.includes('Recommended')) return <CheckCircle2 className="h-3.5 w-3.5 text-[#1E3A5F]" />;
    if (type.includes('Preventive')) return <ShieldCheck className="h-3.5 w-3.5 text-[#1E3A5F]" />;
    return <Eye className="h-3.5 w-3.5 text-[#182230]" />;
  };

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            8-Step Structured Investigation Workflow
          </h2>
          <p className="text-xs text-[#667085]">
            Deterministic investigation trace built from live simulated telemetry and incident logs
          </p>
        </div>
        <span className="text-[11px] font-medium text-[#667085]">
          Target: {machine.name} • {incident.id}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {steps.map((item) => (
          <div
            key={item.step}
            className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold text-[#1E3A5F]">
                  {item.step}: {item.title}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-[#E5E9EF] bg-white px-2 py-0.5 text-[10px] font-medium text-[#667085]">
                  {badgeIcon(item.evidenceType)}
                  <span>{item.evidenceType}</span>
                </span>
              </div>
              <p className="text-xs font-medium text-[#182230] leading-relaxed">
                {item.summary}
              </p>
            </div>

            <ul className="mt-2 space-y-1 border-t border-[#E5E9EF] pt-2 text-[11px] text-[#667085] list-disc pl-4">
              {item.evidence.map((ev, idx) => (
                <li key={idx}>{ev}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
