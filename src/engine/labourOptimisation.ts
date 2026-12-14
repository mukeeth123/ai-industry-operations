import { DetectedAnomaly, LabourOptimisationMetrics, Machine } from '../types';
import { DowntimeSummaryMetrics } from './downtimeInvestigation';

export function computeLabourOptimisation(
  machines: Machine[],
  anomalies: DetectedAnomaly[],
  downtimeMetrics: DowntimeSummaryMetrics
): LabourOptimisationMetrics {
  const manualInterventionsPerWeek =
    14 + anomalies.filter((a) => a.severity === 'Critical' || a.severity === 'High').length * 3;
  const repetitiveChecksPerShift = machines.reduce((s, m) => s + m.manualChecksPerShift, 0);

  // 15 minutes per routine check across 14 shifts/week
  const operatorInspectionHoursPerWeek = Number(
    ((repetitiveChecksPerShift * 0.25 * 14) / 2).toFixed(1)
  );
  const maintenanceHoursPerWeek = Number(
    (downtimeMetrics.totalDowntimeHours + 6.5).toFixed(1)
  );

  // Alert-prioritised inspection can typically streamline ~38% of routine walkaround checks
  const estimatedTimeSavedHoursPerWeek = Number(
    (operatorInspectionHoursPerWeek * 0.38).toFixed(1)
  );
  const prioritisedInspectionRatio = 62;
  const loadedTechnicianHourlyRateUsd = 38;
  const estimatedWeeklyLabourReallocationValueUsd = Math.round(
    estimatedTimeSavedHoursPerWeek * loadedTechnicianHourlyRateUsd
  );

  return {
    manualInterventionsPerWeek,
    operatorInspectionHoursPerWeek,
    maintenanceHoursPerWeek,
    repetitiveChecksPerShift,
    estimatedTimeSavedHoursPerWeek,
    prioritisedInspectionRatio,
    estimatedWeeklyLabourReallocationValueUsd,
    opportunities: [
      {
        area: 'Shift Walkaround Inspections',
        currentProcess:
          'Operators manually inspect all six machines several times per shift on fixed intervals.',
        potentialImprovement:
          'Use abnormal-condition alerts to prioritise technician attention toward machines exhibiting rising drift.',
        estimatedWeeklyHoursSaved: Number((estimatedTimeSavedHoursPerWeek * 0.55).toFixed(1)),
      },
      {
        area: 'Pre-Stoppage Diagnostics',
        currentProcess:
          'Maintenance staff spend 35–45 minutes gathering logs after an unexpected stop occurs.',
        potentialImprovement:
          'Pre-correlated evidence timelines surface abnormal parameter trends immediately when an incident opens.',
        estimatedWeeklyHoursSaved: Number((estimatedTimeSavedHoursPerWeek * 0.3).toFixed(1)),
      },
      {
        area: 'Manual Intervention Follow-ups',
        currentProcess:
          'Repeated manual pauses on forming and machining stations require ad-hoc operator verification.',
        potentialImprovement:
          'Automated pressure and speed deviation alerts identify feeder/regulator drift before manual stops.',
        estimatedWeeklyHoursSaved: Number((estimatedTimeSavedHoursPerWeek * 0.15).toFixed(1)),
      },
    ],
  };
}
