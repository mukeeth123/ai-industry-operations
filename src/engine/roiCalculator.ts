import { ROIInputs, ROIOutputs } from '../types';

export const DEFAULT_ROI_INPUTS: ROIInputs = {
  numberOfMachines: 6,
  operatingHoursPerDay: 20,
  operatingDaysPerMonth: 25,
  costPerDowntimeHourUsd: 275,
  averageMonthlyDowntimeHours: 48,
  estimatedReductionPercent: 25,
};

export function calculateROI(inputs: ROIInputs): ROIOutputs {
  const currentMonthlyDowntimeHours = Math.max(0, inputs.averageMonthlyDowntimeHours);
  const currentMonthlyDowntimeCostUsd =
    currentMonthlyDowntimeHours * Math.max(0, inputs.costPerDowntimeHourUsd);
  const reductionRatio = Math.max(0, Math.min(100, inputs.estimatedReductionPercent)) / 100;
  const potentialDowntimeReductionHours = Number(
    (currentMonthlyDowntimeHours * reductionRatio).toFixed(1)
  );
  const projectedMonthlyDowntimeHours = Number(
    (currentMonthlyDowntimeHours - potentialDowntimeReductionHours).toFixed(1)
  );
  const potentialMonthlySavingsUsd = Math.round(currentMonthlyDowntimeCostUsd * reductionRatio);
  const potentialAnnualSavingsUsd = potentialMonthlySavingsUsd * 12;

  return {
    currentMonthlyDowntimeHours,
    currentMonthlyDowntimeCostUsd,
    potentialDowntimeReductionHours,
    projectedMonthlyDowntimeHours,
    potentialMonthlySavingsUsd,
    potentialAnnualSavingsUsd,
  };
}
