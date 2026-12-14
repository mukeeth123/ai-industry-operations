import { SimulationStateOutput } from './simulationEngine';
import { DowntimeIncident, Machine, PageId } from '../types';
import { formatNumber, formatPercent, formatUsd } from '../utils/formatters';

export interface AssistantAnswer {
  question: string;
  summary: string;
  observedReadings: string[];
  potentialCauses: string[];
  recommendedActions: string[];
}

export const PAGE_SUGGESTED_QUESTIONS: Record<PageId, string[]> = {
  overview: [
    'Which machines require attention?',
    'What is driving current production loss?',
    'How can production throughput improve?',
    'What can reduce downtime?',
  ],
  equipment: [
    'What is happening on the selected machine?',
    'How do current readings compare to baseline?',
    'Which abnormal patterns were identified?',
    'Which maintenance actions should be prioritised?',
  ],
  anomalies: [
    'Which abnormal patterns were identified?',
    'Why does Level 2 behaviour detection flag combined drift?',
    'Which machines require attention?',
    'What can reduce downtime?',
  ],
  downtime: [
    'Why did this machine stop?',
    'What changed before the stoppage?',
    'Have similar incidents happened previously?',
    'What can reduce downtime?',
  ],
  maintenance: [
    'Which maintenance actions should be prioritised?',
    'Which machines require attention?',
    'What can reduce downtime?',
    'How can production throughput improve?',
  ],
  production: [
    'How can production throughput improve?',
    'What is driving current production loss?',
    'How can operator inspection time be optimised?',
    'What can reduce downtime?',
  ],
  simulation: [
    'What is happening on the selected machine?',
    'Which abnormal patterns were identified?',
    'What is driving current production loss?',
    'Which maintenance actions should be prioritised?',
  ],
  assistant: [
    'Why did this machine stop?',
    'What changed before the stoppage?',
    'Which abnormal patterns were identified?',
    'Have similar incidents happened previously?',
    'Which machines require attention?',
    'What can reduce downtime?',
    'How can production throughput improve?',
    'Which maintenance actions should be prioritised?',
  ],
  architecture: [
    'What proposed connectors link existing systems?',
    'How does this layer onto an existing data platform?',
    'Does the system control PLCs or SCADA directly?',
    'What deployment options are supported?',
  ],
  connectors: [
    'What proposed connectors link existing systems?',
    'Does the system control PLCs or SCADA directly?',
    'How does this layer onto an existing data platform?',
    'What deployment options are supported?',
  ],
  profile: [
    'Which machines require attention?',
    'Which maintenance actions should be prioritised?',
    'What can reduce downtime?',
    'How can production throughput improve?',
  ],
  settings: [
    'Why does Level 2 behaviour detection flag combined drift?',
    'Which abnormal patterns were identified?',
    'What can reduce downtime?',
    'What proposed connectors link existing systems?',
  ],
};

export const PAGE_CONTEXT_LABELS: Record<PageId, string> = {
  overview: 'Operations Overview',
  equipment: 'Equipment Intelligence',
  anomalies: 'Anomaly Detection',
  downtime: 'Downtime Investigation',
  maintenance: 'Maintenance Intelligence',
  production: 'Production Analytics',
  simulation: 'Simulation Centre',
  assistant: 'Investigation Assistant',
  connectors: 'System Connectors',
  architecture: 'Integration Architecture',
  profile: 'User Profile',
  settings: 'Application Settings',
};

export function buildStructuredAnswer(
  question: string,
  machine: Machine,
  incident: DowntimeIncident,
  state: SimulationStateOutput
): AssistantAnswer {
  const q = question.toLowerCase();
  const analysis = state.analyses[machine.id];
  const machineAnomalies = state.anomalies.filter((a) => a.machineId === machine.id);
  const machineRecs = state.recommendations.filter((r) => r.machineId === machine.id);

  if (q.includes('connector') || q.includes('link existing')) {
    return {
      question,
      summary:
        'Five proposed read-only connectors allow Industrial Intelligence to ingest telemetry, historical baselines, production counts, and maintenance logs without modifying control systems.',
      observedReadings: [
        'OPC UA Read-Only Connector & MQTT Broker Connector for shop-floor telemetry',
        'Historian SQL Connector, REST API Platform Connector, and Maintenance/CSV Sync for historical and shift data',
      ],
      potentialCauses: [
        'Plants often store telemetry, production schedules, and maintenance logs in separate systems.',
      ],
      recommendedActions: [
        'Click any connector in the Proposed System Connectors panel to inspect its 4-step connection flow and mapped outputs',
      ],
    };
  }

  if (q.includes('layer') || q.includes('data platform')) {
    return {
      question,
      summary:
        'Industrial Intelligence connects via a read-only data interface on top of your existing plant historian or industrial data platform, normalising tags before running behaviour and downtime analytics.',
      observedReadings: [
        'Consumes equipment telemetry, sensor values, alarm records, downtime history, and maintenance logs',
        'Standardises engineering units (°C, mm/s, bar, RPM) and timestamps',
      ],
      potentialCauses: [
        'Disparate PLC/historian naming conventions often delay cross-machine downtime correlation.',
      ],
      recommendedActions: [
        'Start with read-only REST API or MQTT ingestion from an existing data store',
        'Map core telemetry tags for critical drive and machining assets first',
      ],
    };
  }

  if (q.includes('plc') || q.includes('scada') || q.includes('control')) {
    return {
      question,
      summary:
        'No. The proposed architecture is strictly read-only and decision-support only—it never writes control commands back to PLCs, SCADA, or machine interlocks.',
      observedReadings: [
        'Read-only interface separates analytical workloads from operational control networks',
        'All diagnostic outputs are advisory and require human technician verification',
      ],
      potentialCauses: [
        'Industrial safety and OT cybersecurity standards require strict isolation of control loops.',
      ],
      recommendedActions: [
        'Deploy with one-way read-only credentials or an edge data diode/broker',
      ],
    };
  }

  if (q.includes('deployment')) {
    return {
      question,
      summary:
        'The proposed architecture supports edge, cloud, or hybrid edge-and-cloud deployment using containerised services and Python-based analytics.',
      observedReadings: [
        'Supports REST API integration and MQTT stream consumption',
        'Containerised runtime adapts to plant-floor servers or cloud environments',
      ],
      potentialCauses: [
        'Sites with strict data residency prefer edge deployment, while multi-plant teams favour hybrid visibility.',
      ],
      recommendedActions: [
        'Select edge deployment for single-plant local latency or hybrid for enterprise benchmarking',
      ],
    };
  }

  if (q.includes('selected machine') || q.includes('happening') || q.includes('compare to baseline')) {
    return {
      question,
      summary: `${machine.name} is currently ${machine.status} (Health ${analysis.healthScore}/100, ${analysis.overallDeviationPercent}% multi-parameter deviation). ${analysis.interpretation}`,
      observedReadings: [
        `Temperature: ${machine.readings.temperature}°C vs ${machine.baseline.temperature}°C baseline (${analysis.temperatureDeviationPercent > 0 ? '+' : ''}${analysis.temperatureDeviationPercent}%)`,
        `Vibration: ${machine.readings.vibration} mm/s vs ${machine.baseline.vibration} mm/s baseline (${analysis.vibrationDeviationPercent > 0 ? '+' : ''}${analysis.vibrationDeviationPercent}%)`,
        `Operating Speed: ${formatNumber(machine.readings.operatingSpeed)} RPM vs ${formatNumber(machine.baseline.operatingSpeed)} RPM baseline`,
      ],
      potentialCauses:
        machine.status === 'Operational'
          ? ['No active fault indicators; parameters align with historical operating norms.']
          : incident.machineId === machine.id
            ? incident.potentialContributingFactors
            : [
                'Developing mechanical wear, thermal load buildup, or drive resistance relative to baseline.',
              ],
      recommendedActions:
        machineRecs.length > 0
          ? machineRecs[0].recommendedActions
          : ['Continue automated condition monitoring on scheduled cycle intervals.'],
    };
  }

  if (q.includes('level 2') || q.includes('combined drift')) {
    return {
      question,
      summary:
        'Level 2 Behaviour-Based Detection flags concurrent multi-parameter drift away from historical baselines even before any single parameter breaches a hard threshold.',
      observedReadings: [
        `Current behaviour deviation rule threshold: ${state.analyses['M-04'] ? `M-04 at ${state.analyses['M-04'].overallDeviationPercent}%` : 'Active'}`,
        'Example: Temperature (82°C < 85°C), Vibration (5.8 < 6.5 mm/s), and Speed (1,280 > 1,150 RPM) all remain inside hard limits yet shifted together',
      ],
      potentialCauses: [
        'Early-stage bearing wear, misalignment, or lubrication degradation frequently surfaces as small simultaneous shifts across multiple sensors.',
      ],
      recommendedActions: [
        'Schedule preventive inspection during the next planned window before a Level 1 trip occurs',
      ],
    };
  }

  if (q.includes('production loss') || q.includes('driving')) {
    const impacted = state.production.machineContributions
      .filter((c) => c.lossUsd > 0)
      .sort((a, b) => b.lossUsd - a.lossUsd);
    return {
      question,
      summary: `Estimated production loss is ${formatUsd(state.production.estimatedProductionLossUsd)} across ${state.downtime.unplannedDowntimeHours} hours of unplanned downtime, with fleet availability at ${formatPercent(state.production.availabilityPercent)}.`,
      observedReadings:
        impacted.length > 0
          ? impacted.map(
              (c) =>
                `${c.machineName}: ${formatUsd(c.lossUsd)} est. loss (${c.actualUnits}/${c.baselineUnits} units/hr)`
            )
          : ['No active machine loss flags in the current period.'],
      potentialCauses: [
        'Unplanned thermal stoppages and speed degradation reduce both shift hours and hourly unit output.',
      ],
      recommendedActions: [
        'Prioritise immediate thermal/vibration inspections on stopped and at-risk equipment',
        'Use the USD ROI Calculator in Production Analytics to quantify downtime reduction targets',
      ],
    };
  }

  if (q.includes('operator') || q.includes('inspection time') || q.includes('labour')) {
    return {
      question,
      summary: `Alert-prioritised inspections could save an estimated ${state.labour.estimatedTimeSavedHoursPerWeek} hours/week of repetitive walkaround checks (illustrative ${formatUsd(state.labour.estimatedWeeklyLabourReallocationValueUsd)}/wk capacity value).`,
      observedReadings: [
        `Current operator inspection time: ${state.labour.operatorInspectionHoursPerWeek} hrs/week (${state.labour.repetitiveChecksPerShift} checks/shift)`,
        `Manual interventions: ${state.labour.manualInterventionsPerWeek} events/week`,
      ],
      potentialCauses: [
        'Fixed-interval manual walkarounds spend equal time on healthy and degrading machines.',
      ],
      recommendedActions: [
        'Direct technician walkarounds toward machines flagged with Level 2 behaviour drift first',
        'Use pre-correlated incident timelines to cut post-stoppage log gathering',
      ],
    };
  }

  if (q.includes('why') || q.includes('stop')) {
    return {
      question,
      summary: `${incident.machineName} logged incident ${incident.id} (${incident.reason}) lasting ${incident.durationLabel} with an estimated production impact of ${formatUsd(incident.productionLossUsd)}.`,
      observedReadings: [
        ...incident.observedEvidence,
        `Current live telemetry: ${machine.readings.temperature}°C, ${machine.readings.vibration} mm/s, ${machine.readings.operatingSpeed} RPM`,
      ],
      potentialCauses: incident.potentialContributingFactors,
      recommendedActions: incident.recommendedCorrectiveActions,
    };
  }

  if (q.includes('changed') || q.includes('before')) {
    return {
      question,
      summary: `Prior to ${incident.id}, ${incident.machineName} showed multi-parameter drift away from its historical baseline.`,
      observedReadings: [
        `Temperature: ${incident.preStoppageConditions.temperature}`,
        `Vibration: ${incident.preStoppageConditions.vibration}`,
        `Pressure: ${incident.preStoppageConditions.pressure}`,
        `Operating speed: ${incident.preStoppageConditions.operatingSpeed}`,
      ],
      potentialCauses: incident.potentialContributingFactors,
      recommendedActions: [
        'Compare pre-stoppage progression in Downtime Investigation',
        ...incident.recommendedCorrectiveActions.slice(0, 2),
      ],
    };
  }

  if (q.includes('abnormal') || q.includes('pattern')) {
    return {
      question,
      summary: `Across the plant, ${state.anomalies.length} active abnormal pattern(s) are flagged (${machineAnomalies.length} on ${machine.id}).`,
      observedReadings:
        state.anomalies.length > 0
          ? state.anomalies.map(
              (a) => `${a.machineName}: ${a.type} (${a.detectionMethod}) — ${a.currentReading}`
            )
          : ['All six machines are currently operating within configured thresholds.'],
      potentialCauses: [
        'Level 2 behaviour deviations often precede hard threshold trips due to gradual mechanical or thermal wear.',
      ],
      recommendedActions: [
        'Review Level 2 combined behaviour alerts in Anomaly Detection',
        'Inspect Industrial Motor M-04 bearings and alignment if vibration drift persists',
      ],
    };
  }

  if (q.includes('similar') || q.includes('previous')) {
    return {
      question,
      summary: `Historical maintenance and downtime logs for ${incident.machineName} include matching prior patterns.`,
      observedReadings: [
        ...incident.similarIncidents,
        ...machine.previousAbnormalities,
      ],
      potentialCauses: incident.potentialContributingFactors,
      recommendedActions: incident.preventiveActions,
    };
  }

  if (q.includes('require attention') || q.includes('which machines')) {
    const attention = state.machines.filter((m) => m.status !== 'Operational');
    return {
      question,
      summary:
        attention.length > 0
          ? `${attention.length} machine(s) currently require attention: ${attention.map((m) => `${m.name} (${m.status})`).join(', ')}.`
          : 'All six monitored machines are currently Operational.',
      observedReadings: attention.map(
        (m) =>
          `${m.name}: Health ${m.healthScore}/100, Temp ${m.readings.temperature}°C, Vibration ${m.readings.vibration} mm/s, Speed ${m.readings.operatingSpeed} RPM`
      ),
      potentialCauses: [
        'Combined thermal, vibration, and speed divergence from historical baselines.',
      ],
      recommendedActions: state.recommendations
        .filter((r) => r.priority !== 'Scheduled')
        .slice(0, 4)
        .map((r) => `${r.machineName}: ${r.recommendedActions[0]}`),
    };
  }

  if (q.includes('throughput') || q.includes('improve')) {
    return {
      question,
      summary: `Restoring degraded and stopped assets from ${formatNumber(state.production.actualThroughputPerHour)} units/hr toward the ${formatNumber(state.production.improvedThroughputPerHour)} units/hr baseline represents an illustrative gain of +${formatNumber(state.production.throughputDeltaPerHour)} units/hr (+${formatNumber(state.production.additionalDailyUnits)} units/day, est. +${formatUsd(state.production.estimatedDailyGainUsd)}/day).`,
      observedReadings: [
        `Current throughput: ${formatNumber(state.production.actualThroughputPerHour)} units/hr`,
        `Target capacity: ${formatNumber(state.production.targetThroughputPerHour)} units/hr`,
        `Machine availability: ${state.production.availabilityPercent}%`,
      ],
      potentialCauses: [
        'Current output shortfall is driven by stopped CNC capacity and speed degradation on Industrial Motor M-04.',
      ],
      recommendedActions: [
        'Resolve immediate cooling/thermal stoppages before restart',
        'Prioritise bearing and alignment inspection on M-04 to restore 1,500 RPM nominal speed',
      ],
    };
  }

  if (q.includes('maintenance') || q.includes('prioritised') || q.includes('prioritized')) {
    const openRecs = state.recommendations.filter((r) => r.status !== 'Resolved');
    return {
      question,
      summary: `${openRecs.filter((r) => r.priority === 'Immediate' || r.priority === 'High').length} immediate/high-priority maintenance items are active.`,
      observedReadings: openRecs
        .slice(0, 5)
        .map((r) => `[${r.priority}] ${r.machineName}: ${r.identifiedCondition}`),
      potentialCauses: [
        'Active anomalies and elevated deviation scores determine maintenance urgency.',
      ],
      recommendedActions: openRecs
        .slice(0, 4)
        .map((r) => `${r.machineName}: ${r.recommendedActions[0]} (${r.suggestedWindow})`),
    };
  }

  // Default / "What can reduce downtime?"
  return {
    question,
    summary: `Addressing Level 2 early behaviour deviations and thermal limits on ${machine.name} and fleet-wide assets could reduce unplanned downtime (currently ${state.downtime.unplannedDowntimeHours} hrs / ${formatUsd(state.production.estimatedProductionLossUsd)}).`,
    observedReadings: [
      `Current unplanned downtime: ${state.downtime.unplannedDowntimeHours} hours`,
      `MTBF: ${state.downtime.mtbfHours} hrs • MTTR: ${state.downtime.mttrHours} hrs`,
      `${machine.name} deviation: ${analysis.overallDeviationPercent}%`,
    ],
    potentialCauses: [
      'Unaddressed gradual vibration/thermal drift leading to mid-shift trips',
      'Reactive diagnostics consuming 35–45 minutes per stoppage',
    ],
    recommendedActions: [
      `Use alert-prioritised shift inspections (est. ${state.labour.estimatedTimeSavedHoursPerWeek} hrs/wk reclaimed)`,
      'Act on Level 2 combined behaviour alerts before hard trip limits are breached',
    ],
  };
}
