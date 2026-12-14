import { INITIAL_MACHINES } from '../data/machines';
import {
  BehaviourAnalysisResult,
  DetectedAnomaly,
  LabourOptimisationMetrics,
  Machine,
  MaintenanceRecommendation,
  OperatingThresholds,
  ProductionMetrics,
  RecommendationStatus,
} from '../types';
import { detectAnomalies } from './anomalyDetection';
import { analyseMachineBehaviour } from './behaviourAnalysis';
import { computeDowntimeInvestigation, DowntimeSummaryMetrics } from './downtimeInvestigation';
import { computeLabourOptimisation } from './labourOptimisation';
import { generateMaintenanceRecommendations } from './maintenanceRecommendations';
import { computeProductionImpact } from './productionImpact';

export interface SimulationStateOutput {
  machines: Machine[];
  analyses: Record<string, BehaviourAnalysisResult>;
  anomalies: DetectedAnomaly[];
  downtime: DowntimeSummaryMetrics;
  recommendations: MaintenanceRecommendation[];
  production: ProductionMetrics;
  labour: LabourOptimisationMetrics;
  fleetCounts: {
    total: number;
    operational: number;
    atRisk: number;
    stopped: number;
  };
  operationalIntelligenceSummary: string;
}

export function runCentralSimulationEngine(
  rawMachines: Machine[],
  globalThresholds: OperatingThresholds,
  recommendationOverrides: Record<
    string,
    { status: RecommendationStatus; scheduledDate?: string }
  >
): SimulationStateOutput {
  const analyses: Record<string, BehaviourAnalysisResult> = {};

  // Evaluate each machine's health score, status, and production output dynamically
  const evaluatedMachines: Machine[] = rawMachines.map((machine) => {
    const analysis = analyseMachineBehaviour(machine, globalThresholds);
    analyses[machine.id] = analysis;

    const initialMachine = INITIAL_MACHINES.find((m) => m.id === machine.id);
    const isUnmodifiedInitial =
      initialMachine &&
      machine.readings.temperature === initialMachine.readings.temperature &&
      machine.readings.vibration === initialMachine.readings.vibration &&
      machine.readings.pressure === initialMachine.readings.pressure &&
      machine.readings.operatingSpeed === initialMachine.readings.operatingSpeed;

    // Preserve exact calibrated initial demo throughput (850 units/hr) when unmodified,
    // and compute dynamic throughput proportionally whenever readings change
    let currentProductionPerHour = machine.currentProductionPerHour;
    if (!isUnmodifiedInitial) {
      if (analysis.derivedStatus === 'Stopped' || machine.readings.operatingSpeed <= 10) {
        currentProductionPerHour = 0;
      } else {
        const speedRatio =
          machine.baseline.operatingSpeed > 0
            ? Math.min(1, machine.readings.operatingSpeed / machine.baseline.operatingSpeed)
            : 1;
        const healthFactor =
          analysis.derivedStatus === 'Operational'
            ? 1
            : Math.max(0.65, Math.min(0.95, speedRatio * 0.98));
        currentProductionPerHour = Math.round(machine.baselineProductionPerHour * healthFactor);
      }
    }

    // Update last cycle point so charts reflect live simulated state
    const updatedCycle = machine.cycleHistory.map((pt, idx) =>
      idx === machine.cycleHistory.length - 1
        ? {
            ...pt,
            temperature: machine.readings.temperature,
            vibration: machine.readings.vibration,
            pressure: machine.readings.pressure,
            operatingSpeed: machine.readings.operatingSpeed,
            healthScore: analysis.healthScore,
          }
        : pt
    );

    return {
      ...machine,
      status: analysis.derivedStatus,
      healthScore: analysis.healthScore,
      currentProductionPerHour,
      cycleHistory: updatedCycle,
    };
  });

  const anomalies = detectAnomalies(evaluatedMachines, analyses, globalThresholds);
  const downtime = computeDowntimeInvestigation(evaluatedMachines, analyses);
  const recommendations = generateMaintenanceRecommendations(
    evaluatedMachines,
    analyses,
    anomalies,
    recommendationOverrides
  );
  const production = computeProductionImpact(evaluatedMachines, downtime);
  const labour = computeLabourOptimisation(evaluatedMachines, anomalies, downtime);

  const fleetCounts = {
    total: evaluatedMachines.length,
    operational: evaluatedMachines.filter((m) => m.status === 'Operational').length,
    atRisk: evaluatedMachines.filter((m) => m.status === 'At Risk').length,
    stopped: evaluatedMachines.filter((m) => m.status === 'Stopped').length,
  };

  // Dynamic operational intelligence summary
  const motor04 = evaluatedMachines.find((m) => m.id === 'M-04');
  const stoppedMachines = evaluatedMachines.filter((m) => m.status === 'Stopped');
  const atRiskMachines = evaluatedMachines.filter((m) => m.status === 'At Risk');

  let operationalIntelligenceSummary =
    'All six monitored machines are operating close to historical baselines with no elevated risk flags.';

  if (motor04 && motor04.status === 'At Risk' && analyses['M-04']?.vibrationDeviationPercent > 20) {
    operationalIntelligenceSummary =
      'Industrial Motor M-04 is showing increasing vibration and temperature. Operating speed has also declined from its historical baseline. An inspection is recommended to prevent further operational disruption.';
    if (stoppedMachines.length > 0) {
      operationalIntelligenceSummary += ` Additionally, ${stoppedMachines.map((m) => m.name).join(', ')} is currently stopped and impacting shift throughput.`;
    }
  } else if (stoppedMachines.length > 0) {
    const primary = stoppedMachines[0];
    operationalIntelligenceSummary = `${primary.name} is currently stopped (${primary.readings.temperature}°C, ${primary.readings.operatingSpeed} RPM), reducing plant throughput by ${primary.baselineProductionPerHour} units/hr. Review Downtime Investigation for contributing factors and corrective actions.`;
  } else if (atRiskMachines.length > 0) {
    const primary = atRiskMachines[0];
    operationalIntelligenceSummary = `${primary.name} is exhibiting ${analyses[primary.id].overallDeviationPercent}% multi-parameter deviation from historical baseline. An early inspection is recommended to prevent unplanned stoppage.`;
  }

  return {
    machines: evaluatedMachines,
    analyses,
    anomalies,
    downtime,
    recommendations,
    production,
    labour,
    fleetCounts,
    operationalIntelligenceSummary,
  };
}
