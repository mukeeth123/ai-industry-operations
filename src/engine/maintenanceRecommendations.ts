import {
  BehaviourAnalysisResult,
  DetectedAnomaly,
  Machine,
  MaintenanceRecommendation,
  RecommendationStatus,
} from '../types';

export function generateMaintenanceRecommendations(
  machines: Machine[],
  analyses: Record<string, BehaviourAnalysisResult>,
  anomalies: DetectedAnomaly[],
  overrides: Record<
    string,
    { status: RecommendationStatus; scheduledDate?: string }
  >
): MaintenanceRecommendation[] {
  const recommendations: MaintenanceRecommendation[] = [];

  for (const machine of machines) {
    const machineAnomalies = anomalies.filter((a) => a.machineId === machine.id);
    const analysis = analyses[machine.id];
    if (!analysis) continue;

    const hasOverheating = machineAnomalies.some((a) => a.type === 'Overheating');
    const hasVibration = machineAnomalies.some((a) => a.type === 'Excessive Vibration');
    const hasPressure = machineAnomalies.some((a) => a.type === 'Pressure Fluctuation');
    const hasSpeedDrop =
      machineAnomalies.some((a) => a.type === 'Operating Speed Reduction') ||
      analysis.speedDeviationPercent <= -10;
    const hasStoppage = machineAnomalies.some((a) => a.type === 'Unexpected Machine Stoppage');
    const hasCombined = machineAnomalies.some(
      (a) =>
        a.type === 'Combined Equipment Abnormality' ||
        a.type === 'Unusual Operating Behaviour'
    );

    if (hasOverheating || hasStoppage) {
      const id = `REC-${machine.id}-THERMAL`;
      const override = overrides[id];
      recommendations.push({
        id,
        machineId: machine.id,
        machineName: machine.name,
        identifiedCondition: hasStoppage
          ? 'Unplanned stoppage with thermal overload'
          : 'Equipment overheating above operating limit',
        supportingEvidence: [
          `Temperature at ${machine.readings.temperature}°C vs ${machine.baseline.temperature}°C baseline`,
          `Operating speed currently ${machine.readings.operatingSpeed.toLocaleString('en-US')} RPM`,
        ],
        potentialContributingFactor:
          'Restricted cooling flow, cabinet airflow obstruction, or degraded lubrication film',
        recommendedActions: [
          'Inspect cooling system and coolant circulation flow',
          'Check airflow vents, fans, and heat-exchanger surfaces',
          'Review lubrication condition and delivery pressure',
        ],
        priority: machine.status === 'Stopped' ? 'Immediate' : 'High',
        suggestedWindow:
          machine.status === 'Stopped' ? 'Immediate (machine halted)' : 'Next shift change (within 4 hrs)',
        potentialOperationalImpact: `Restores up to ${machine.baselineProductionPerHour} units/hr and avoids $${machine.hourlyDowntimeCostUsd}/hr stoppage exposure`,
        estimatedSavingsUsd: Math.round(machine.hourlyDowntimeCostUsd * 2.5),
        status: override?.status ?? 'Open',
        scheduledDate: override?.scheduledDate,
      });
    }

    if (hasVibration || (hasCombined && analysis.vibrationDeviationPercent >= 25)) {
      const id = `REC-${machine.id}-VIB`;
      const override = overrides[id];
      recommendations.push({
        id,
        machineId: machine.id,
        machineName: machine.name,
        identifiedCondition: hasVibration
          ? 'Excessive mechanical vibration'
          : 'Elevated vibration & combined behaviour deviation',
        supportingEvidence: [
          `Vibration at ${machine.readings.vibration} mm/s vs ${machine.baseline.vibration} mm/s baseline (+${analysis.vibrationDeviationPercent}%)`,
          `Temperature at ${machine.readings.temperature}°C; speed at ${machine.readings.operatingSpeed.toLocaleString('en-US')} RPM`,
        ],
        potentialContributingFactor:
          'Potential bearing wear, shaft/coupling misalignment, or loosened mounting fasteners',
        recommendedActions: [
          'Inspect bearings for wear or lubrication starvation',
          'Check shaft and coupling alignment',
          'Inspect base mounting components and fastener torque',
        ],
        priority: hasVibration ? 'Immediate' : 'High',
        suggestedWindow: 'Within 24 hours (planned inspection slot)',
        potentialOperationalImpact: `Prevents unplanned mechanical stoppage (~$${Math.round(machine.hourlyDowntimeCostUsd * 2.5)} loss per incident)`,
        estimatedSavingsUsd: Math.round(machine.hourlyDowntimeCostUsd * 2.5),
        status: override?.status ?? 'Open',
        scheduledDate: override?.scheduledDate,
      });
    }

    if (hasPressure) {
      const id = `REC-${machine.id}-PRESS`;
      const override = overrides[id];
      recommendations.push({
        id,
        machineId: machine.id,
        machineName: machine.name,
        identifiedCondition: 'Pressure fluctuations outside permitted range',
        supportingEvidence: [
          `Pressure reading ${machine.readings.pressure} bar vs ${machine.baseline.pressure} bar baseline`,
        ],
        potentialContributingFactor:
          'Hydraulic/pneumatic line restriction, seal weepage, or regulator response lag',
        recommendedActions: [
          'Inspect hydraulic or pneumatic supply lines and fittings',
          'Check pressure regulators and relief valve calibration',
        ],
        priority: 'High',
        suggestedWindow: 'Next scheduled break window',
        potentialOperationalImpact: 'Stabilises forming/actuation quality and prevents manual interventions',
        estimatedSavingsUsd: Math.round(machine.hourlyDowntimeCostUsd * 1.2),
        status: override?.status ?? 'Open',
        scheduledDate: override?.scheduledDate,
      });
    }

    if (hasSpeedDrop && !hasStoppage && !hasVibration) {
      const id = `REC-${machine.id}-SPEED`;
      const override = overrides[id];
      recommendations.push({
        id,
        machineId: machine.id,
        machineName: machine.name,
        identifiedCondition: 'Reduced operating speed below baseline',
        supportingEvidence: [
          `Operating speed at ${machine.readings.operatingSpeed.toLocaleString('en-US')} RPM vs ${machine.baseline.operatingSpeed.toLocaleString('en-US')} RPM baseline`,
        ],
        potentialContributingFactor:
          'Increased drive belt slip, mechanical drag, or motor load imbalance',
        recommendedActions: [
          'Inspect drive mechanisms, belts, and gearboxes',
          'Review motor load current and VFD speed command',
        ],
        priority: 'Medium',
        suggestedWindow: 'Within 48 hours',
        potentialOperationalImpact: `Recovers ~${Math.max(10, machine.baselineProductionPerHour - machine.currentProductionPerHour)} units/hr throughput`,
        estimatedSavingsUsd: Math.round(machine.hourlyDowntimeCostUsd * 1.5),
        status: override?.status ?? 'Open',
        scheduledDate: override?.scheduledDate,
      });
    }

    // Add scheduled preventive entry for healthy machines with upcoming dates
    if (machineAnomalies.length === 0 && machine.status === 'Operational') {
      const id = `REC-${machine.id}-PREV`;
      const override = overrides[id];
      recommendations.push({
        id,
        machineId: machine.id,
        machineName: machine.name,
        identifiedCondition: 'Routine preventive inspection & monitoring',
        supportingEvidence: [
          `Health score ${analysis.healthScore}/100; operating within ${analysis.overallDeviationPercent}% of baseline`,
        ],
        potentialContributingFactor: 'Scheduled interval maintenance (no active fault indicators)',
        recommendedActions: [
          'Continue automated condition monitoring',
          `Perform standard preventive inspection on ${machine.nextScheduledMaintenance}`,
        ],
        priority: 'Scheduled',
        suggestedWindow: machine.nextScheduledMaintenance,
        potentialOperationalImpact: 'Sustains >92% availability and prevents unscheduled drift',
        estimatedSavingsUsd: 180,
        status: override?.status ?? 'Scheduled',
        scheduledDate: override?.scheduledDate ?? machine.nextScheduledMaintenance,
      });
    }
  }

  const priorityOrder = { Immediate: 0, High: 1, Medium: 2, Scheduled: 3 };
  return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}
