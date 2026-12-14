export type PageId =
  | 'overview'
  | 'equipment'
  | 'anomalies'
  | 'downtime'
  | 'maintenance'
  | 'production'
  | 'simulation'
  | 'assistant'
  | 'connectors'
  | 'architecture'
  | 'profile'
  | 'settings';

export interface UserProfile {
  displayName: string;
  roleTitle: string;
  department: string;
  shift: string;
  contactNote: string;
  receiveCriticalAlerts: boolean;
  receiveBehaviourDriftAlerts: boolean;
}

export interface AppPreferences {
  showTechnicalTooltips: boolean;
  showAlertCountBadges: boolean;
  autoSyncAssistantContext: boolean;
}

export type MachineStatus = 'Operational' | 'At Risk' | 'Stopped';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Scheduled';

export interface SensorReadings {
  temperature: number; // °C (20 - 120)
  vibration: number; // mm/s (0 - 15)
  pressure: number; // bar (0 - 20)
  operatingSpeed: number; // RPM (0 - 3000)
  runtimeHours: number; // Current cycle hours (0 - 24)
}

export interface OperatingThresholds {
  maxTemperature: number;
  maxVibration: number;
  minPressure: number;
  maxPressure: number;
  minOperatingSpeed: number;
  behaviourDeviationThreshold: number; // % threshold for Level 2 combined behaviour deviation
}

export interface MaintenanceHistoryItem {
  id: string;
  date: string;
  type: 'Preventive' | 'Corrective' | 'Inspection';
  description: string;
  durationHours: number;
  technicianRole: string;
  outcome: string;
}

export interface OperatingCyclePoint {
  timestamp: string;
  temperature: number;
  vibration: number;
  pressure: number;
  operatingSpeed: number;
  healthScore: number;
}

export interface Machine {
  id: string;
  name: string;
  category: string;
  location: string;
  status: MachineStatus;
  readings: SensorReadings;
  baseline: SensorReadings;
  thresholds: {
    maxTemperature: number;
    maxVibration: number;
    minPressure: number;
    maxPressure: number;
    minOperatingSpeed: number;
  };
  totalRuntimeHours: number;
  healthScore: number; // 0 - 100
  baselineProductionPerHour: number; // units/hr at normal operation
  currentProductionPerHour: number; // units/hr under current condition
  hourlyDowntimeCostUsd: number; // USD/hr loss when stopped
  unitValueUsd: number; // USD value per unit
  previousAbnormalities: string[];
  maintenanceHistory: MaintenanceHistoryItem[];
  cycleHistory: OperatingCyclePoint[];
  lastInspectionDate: string;
  nextScheduledMaintenance: string;
  manualChecksPerShift: number;
}

export type AnomalyType =
  | 'Overheating'
  | 'Excessive Vibration'
  | 'Pressure Fluctuation'
  | 'Operating Speed Reduction'
  | 'Unexpected Machine Stoppage'
  | 'Combined Equipment Abnormality'
  | 'Unusual Operating Behaviour';

export type DetectionMethod = 'Threshold-Based (Level 1)' | 'Behaviour-Based (Level 2)';

export interface DetectedAnomaly {
  id: string;
  machineId: string;
  machineName: string;
  type: AnomalyType;
  detectionMethod: DetectionMethod;
  affectedParameter: string;
  historicalBaseline: string;
  currentReading: string;
  deviationPercent: number;
  severity: 'Critical' | 'High' | 'Medium';
  detectionTime: string;
  potentialImpact: string;
  description: string;
}

export interface TimelineStep {
  step: string;
  timestamp: string;
  detail: string;
  status: 'normal' | 'warning' | 'critical' | 'action';
}

export interface DowntimeIncident {
  id: string;
  machineId: string;
  machineName: string;
  category: 'Mechanical' | 'Equipment condition' | 'Operational' | 'Planned maintenance';
  reason: string;
  durationHours: number;
  durationLabel: string;
  severity: SeverityLevel;
  occurredAt: string;
  productionLossUsd: number;
  unitsLost: number;
  isUnplanned: boolean;
  isSimulated?: boolean;
  preStoppageConditions: {
    temperature: string;
    vibration: string;
    pressure: string;
    operatingSpeed: string;
  };
  historicalTrendSeries: {
    time: string;
    temperature: number;
    vibration: number;
    speed: number;
  }[];
  previousAnomalies: string[];
  similarIncidents: string[];
  observedEvidence: string[];
  potentialContributingFactors: string[];
  recommendedCorrectiveActions: string[];
  preventiveActions: string[];
  timeline: TimelineStep[];
}

export type RecommendationStatus = 'Open' | 'Reviewed' | 'Scheduled' | 'Resolved';

export interface MaintenanceRecommendation {
  id: string;
  machineId: string;
  machineName: string;
  identifiedCondition: string;
  supportingEvidence: string[];
  potentialContributingFactor: string;
  recommendedActions: string[];
  priority: 'Immediate' | 'High' | 'Medium' | 'Scheduled';
  suggestedWindow: string;
  potentialOperationalImpact: string;
  estimatedSavingsUsd: number;
  status: RecommendationStatus;
  scheduledDate?: string;
}

export type SimulationScenarioId =
  | 'normal'
  | 'gradual_deterioration'
  | 'overheating'
  | 'excessive_vibration'
  | 'pressure_fluctuation'
  | 'reduced_speed'
  | 'unexpected_stoppage'
  | 'multiple_anomalies';

export interface SimulationScenario {
  id: SimulationScenarioId;
  name: string;
  description: string;
  applyToMachine: (baseline: SensorReadings) => SensorReadings;
}

export interface BehaviourAnalysisResult {
  machineId: string;
  overallDeviationPercent: number;
  temperatureDeviationPercent: number;
  vibrationDeviationPercent: number;
  pressureDeviationPercent: number;
  speedDeviationPercent: number;
  healthScore: number;
  derivedStatus: MachineStatus;
  combinedDeviationDetected: boolean;
  interpretation: string;
  parameterAssessments: {
    parameter: string;
    baseline: number;
    current: number;
    unit: string;
    deviationPercent: number;
    thresholdLabel: string;
    withinThreshold: boolean;
  }[];
}

export interface ProductionMetrics {
  targetThroughputPerHour: number;
  actualThroughputPerHour: number;
  improvedThroughputPerHour: number;
  throughputDeltaPerHour: number;
  additionalDailyUnits: number;
  estimatedDailyGainUsd: number;
  machineUtilisationPercent: number;
  productionEfficiencyPercent: number;
  availabilityPercent: number;
  totalDowntimeHours: number;
  scheduledDowntimeHours: number;
  unplannedDowntimeHours: number;
  estimatedProductionLossUsd: number;
  hourlySeries: {
    hour: string;
    target: number;
    actual: number;
    downtimeMinutes: number;
  }[];
  machineContributions: {
    machineId: string;
    machineName: string;
    baselineUnits: number;
    actualUnits: number;
    lossUsd: number;
    utilisationPercent: number;
  }[];
}

export interface LabourOptimisationMetrics {
  manualInterventionsPerWeek: number;
  operatorInspectionHoursPerWeek: number;
  maintenanceHoursPerWeek: number;
  repetitiveChecksPerShift: number;
  estimatedTimeSavedHoursPerWeek: number;
  prioritisedInspectionRatio: number;
  estimatedWeeklyLabourReallocationValueUsd: number;
  opportunities: {
    area: string;
    currentProcess: string;
    potentialImprovement: string;
    estimatedWeeklyHoursSaved: number;
  }[];
}

export interface ROIInputs {
  numberOfMachines: number;
  operatingHoursPerDay: number;
  operatingDaysPerMonth: number;
  costPerDowntimeHourUsd: number;
  averageMonthlyDowntimeHours: number;
  estimatedReductionPercent: number;
}

export interface ROIOutputs {
  currentMonthlyDowntimeHours: number;
  currentMonthlyDowntimeCostUsd: number;
  potentialDowntimeReductionHours: number;
  projectedMonthlyDowntimeHours: number;
  potentialMonthlySavingsUsd: number;
  potentialAnnualSavingsUsd: number;
}
