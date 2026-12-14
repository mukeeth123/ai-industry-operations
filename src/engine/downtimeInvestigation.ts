import {
  BASELINE_PERIOD_LOSS_USD,
  BASELINE_PERIOD_UNPLANNED_HOURS,
  INITIAL_DOWNTIME_INCIDENTS,
} from '../data/downtimeEvents';
import { INITIAL_MACHINES } from '../data/machines';
import {
  BehaviourAnalysisResult,
  DowntimeIncident,
  Machine,
} from '../types';

export interface DowntimeSummaryMetrics {
  incidents: DowntimeIncident[];
  totalDowntimeHours: number;
  scheduledDowntimeHours: number;
  unplannedDowntimeHours: number;
  incidentCount: number;
  averageDowntimeHours: number;
  mtbfHours: number;
  mttrHours: number;
  estimatedProductionLossUsd: number;
}

export function computeDowntimeInvestigation(
  machines: Machine[],
  analyses: Record<string, BehaviourAnalysisResult>
): DowntimeSummaryMetrics {
  const incidents: DowntimeIncident[] = [...INITIAL_DOWNTIME_INCIDENTS];

  // Check if user simulated any additional stoppage or severe anomaly compared to initial dataset
  let simulatedExtraHours = 0;
  let simulatedExtraLossUsd = 0;
  let recoveredHours = 0;
  let recoveredLossUsd = 0;

  for (const machine of machines) {
    const initialMachine = INITIAL_MACHINES.find((m) => m.id === machine.id);
    const analysis = analyses[machine.id];
    if (!initialMachine || !analysis) continue;

    // If M-01 (initially stopped) was restored to operational in simulation, reflect reduced active impact
    if (initialMachine.status === 'Stopped' && machine.status === 'Operational') {
      recoveredHours += 1.5;
      recoveredLossUsd += 540;
    }

    // If an initially operational machine becomes Stopped via simulation, add a live simulated incident
    if (initialMachine.status !== 'Stopped' && machine.status === 'Stopped') {
      const simHours = 1.25;
      const simLoss = Math.round(machine.hourlyDowntimeCostUsd * simHours);
      simulatedExtraHours += simHours;
      simulatedExtraLossUsd += simLoss;

      incidents.unshift({
        id: `SIM-${machine.id}`,
        machineId: machine.id,
        machineName: machine.name,
        category: 'Equipment condition',
        reason:
          machine.readings.temperature > machine.thresholds.maxTemperature
            ? 'Simulated overheating stoppage'
            : 'Simulated unexpected stoppage',
        durationHours: simHours,
        durationLabel: '1.25 hours',
        severity: 'Critical',
        occurredAt: 'Simulated Live Event',
        productionLossUsd: simLoss,
        unitsLost: Math.round(machine.baselineProductionPerHour * simHours),
        isUnplanned: true,
        isSimulated: true,
        preStoppageConditions: {
          temperature: `${machine.readings.temperature}°C (Baseline: ${machine.baseline.temperature}°C)`,
          vibration: `${machine.readings.vibration} mm/s (Baseline: ${machine.baseline.vibration} mm/s)`,
          pressure: `${machine.readings.pressure} bar (Baseline: ${machine.baseline.pressure} bar)`,
          operatingSpeed: `${machine.readings.operatingSpeed} RPM (Baseline: ${machine.baseline.operatingSpeed} RPM)`,
        },
        historicalTrendSeries: machine.cycleHistory.map((pt, idx) => ({
          time: idx === machine.cycleHistory.length - 1 ? 'Now' : pt.timestamp,
          temperature:
            idx === machine.cycleHistory.length - 1 ? machine.readings.temperature : pt.temperature,
          vibration:
            idx === machine.cycleHistory.length - 1 ? machine.readings.vibration : pt.vibration,
          speed:
            idx === machine.cycleHistory.length - 1
              ? machine.readings.operatingSpeed
              : pt.operatingSpeed,
        })),
        previousAnomalies: [
          `Simulated deviation reached ${analysis.overallDeviationPercent}% from baseline`,
        ],
        similarIncidents: [
          'Correlated against historical plant baseline deviations',
        ],
        observedEvidence: [
          `Temperature at ${machine.readings.temperature}°C (baseline ${machine.baseline.temperature}°C)`,
          `Vibration at ${machine.readings.vibration} mm/s (baseline ${machine.baseline.vibration} mm/s)`,
          `Operating speed dropped to ${machine.readings.operatingSpeed} RPM`,
        ],
        potentialContributingFactors: [
          'Simulated thermal overload or mechanical drive resistance',
          'Sustained multi-parameter drift beyond protective limits',
        ],
        recommendedCorrectiveActions: [
          'Inspect drive assembly, cooling flow, and protective interlocks',
          'Restore sensor parameters in Simulation Centre after verification',
        ],
        preventiveActions: [
          'Configure early behaviour-deviation alert prior to hard trip threshold',
        ],
        timeline: [
          { step: 'Normal operation', timestamp: 'T-4h', detail: 'Operating near baseline', status: 'normal' },
          { step: 'First abnormal reading', timestamp: 'T-2h', detail: 'Parameter drift initiated', status: 'warning' },
          { step: 'Behaviour deviation', timestamp: 'T-1h', detail: `Deviation ${analysis.overallDeviationPercent}% detected`, status: 'warning' },
          { step: 'Alert generated', timestamp: 'T-20m', detail: 'Threshold / behaviour alert active', status: 'critical' },
          { step: 'Machine stoppage', timestamp: 'Now', detail: 'Simulated machine halted (0 RPM)', status: 'critical' },
          { step: 'Investigation initiated', timestamp: 'Now', detail: 'Telemetry correlated in Downtime Investigation', status: 'action' },
          { step: 'Recommended corrective action', timestamp: 'Pending', detail: 'Maintenance action generated', status: 'action' },
        ],
      });
    } else if (machine.status === 'At Risk' && initialMachine.status === 'Operational') {
      // Partial throughput degradation loss in simulation
      const speedRatio =
        machine.baseline.operatingSpeed > 0
          ? 1 - machine.readings.operatingSpeed / machine.baseline.operatingSpeed
          : 0.15;
      const degradationLoss = Math.max(85, Math.round(machine.hourlyDowntimeCostUsd * Math.max(0.25, speedRatio)));
      simulatedExtraLossUsd += degradationLoss;
      simulatedExtraHours += 0.4;
    } else if (
      machine.id === 'M-04' &&
      (machine.readings.temperature !== initialMachine.readings.temperature ||
        machine.readings.vibration !== initialMachine.readings.vibration ||
        machine.readings.operatingSpeed !== initialMachine.readings.operatingSpeed)
    ) {
      // M-04 was modified in simulation
      if (machine.status === 'Operational') {
        recoveredHours += 1.0;
        recoveredLossUsd += 260;
      } else if (machine.status === 'Stopped') {
        simulatedExtraHours += 1.5;
        simulatedExtraLossUsd += 390;
      }
    }
  }

  const incidentUnplannedHours = incidents
    .filter((i) => i.isUnplanned)
    .reduce((sum, i) => sum + i.durationHours, 0);
  const scheduledDowntimeHours = Number(
    incidents
      .filter((i) => !i.isUnplanned)
      .reduce((sum, i) => sum + i.durationHours, 0)
      .toFixed(2)
  );

  // At initial state: BASELINE_PERIOD_UNPLANNED_HOURS (7.75) + incidentUnplannedHours (4.75) = 12.5 hours
  const unplannedDowntimeHours = Math.max(
    0.5,
    Number(
      (
        BASELINE_PERIOD_UNPLANNED_HOURS +
        incidentUnplannedHours -
        recoveredHours +
        (simulatedExtraHours - incidents.filter((i) => i.isSimulated).reduce((s, i) => s + i.durationHours, 0))
      ).toFixed(1)
    )
  );

  const totalDowntimeHours = Number((unplannedDowntimeHours + scheduledDowntimeHours).toFixed(1));
  const incidentCount = incidents.length;
  const averageDowntimeHours = Number(
    (incidents.reduce((s, i) => s + i.durationHours, 0) / incidentCount).toFixed(2)
  );

  const incidentLossSum = incidents
    .filter((i) => i.isUnplanned)
    .reduce((sum, i) => sum + i.productionLossUsd, 0);

  // At initial state: 570 + (650 + 540 + 246) = $2,006
  const estimatedProductionLossUsd = Math.max(
    0,
    Math.round(
      BASELINE_PERIOD_LOSS_USD +
        incidentLossSum -
        recoveredLossUsd +
        (simulatedExtraLossUsd - incidents.filter((i) => i.isSimulated).reduce((s, i) => s + i.productionLossUsd, 0))
    )
  );

  // Reporting period: 6 machines * 24h * 7 days = 1,008 machine-hours? Let's use 115.7h total active run window per incident -> clean realistic MTBF & MTTR
  const totalScheduledOperatingHours = 6 * 20 * 7; // 840 machine-hours in 7-day window
  const activeRunHours = Math.max(100, totalScheduledOperatingHours - totalDowntimeHours);
  const unplannedCount = Math.max(1, incidents.filter((i) => i.isUnplanned).length + 4);
  const mtbfHours = Number((activeRunHours / unplannedCount).toFixed(1));
  const mttrHours = Number((unplannedDowntimeHours / unplannedCount).toFixed(2));

  return {
    incidents,
    totalDowntimeHours,
    scheduledDowntimeHours,
    unplannedDowntimeHours,
    incidentCount,
    averageDowntimeHours,
    mtbfHours,
    mttrHours,
    estimatedProductionLossUsd,
  };
}
