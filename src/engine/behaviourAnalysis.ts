import {
  BehaviourAnalysisResult,
  Machine,
  MachineStatus,
  OperatingThresholds,
} from '../types';
import { clamp } from '../utils/formatters';

export function analyseMachineBehaviour(
  machine: Machine,
  globalThresholds: OperatingThresholds
): BehaviourAnalysisResult {
  const { readings, baseline, thresholds } = machine;

  // Use effective limits combining global configurable rule settings and machine tolerances
  const effectiveMaxTemp = Math.min(thresholds.maxTemperature, globalThresholds.maxTemperature);
  const effectiveMaxVib = Math.min(thresholds.maxVibration, globalThresholds.maxVibration);
  const effectiveMinPressure = Math.max(thresholds.minPressure, globalThresholds.minPressure);
  const effectiveMaxPressure = Math.min(thresholds.maxPressure, globalThresholds.maxPressure);
  const effectiveMinSpeed = Math.max(
    Math.min(thresholds.minOperatingSpeed, globalThresholds.minOperatingSpeed),
    400
  );

  const tempDev =
    baseline.temperature > 0
      ? ((readings.temperature - baseline.temperature) / baseline.temperature) * 100
      : 0;
  const vibDev =
    baseline.vibration > 0
      ? ((readings.vibration - baseline.vibration) / baseline.vibration) * 100
      : 0;
  const pressureDev =
    baseline.pressure > 0
      ? ((readings.pressure - baseline.pressure) / baseline.pressure) * 100
      : 0;
  const speedDev =
    baseline.operatingSpeed > 0
      ? ((readings.operatingSpeed - baseline.operatingSpeed) / baseline.operatingSpeed) * 100
      : 0;

  const isStopped = readings.operatingSpeed <= 10;

  const tempBreached = readings.temperature > effectiveMaxTemp;
  const vibBreached = readings.vibration > effectiveMaxVib;
  const pressureBreached =
    readings.pressure < effectiveMinPressure || readings.pressure > effectiveMaxPressure;
  const speedBreached = !isStopped && readings.operatingSpeed < effectiveMinSpeed;

  const absTemp = Math.abs(tempDev);
  const absVib = Math.abs(vibDev);
  const absPressure = Math.abs(pressureDev);
  const absSpeed = isStopped ? 100 : Math.abs(speedDev);

  // Weighted multi-parameter behaviour deviation
  const overallDeviation = Number(
    (absTemp * 0.28 + absVib * 0.34 + absPressure * 0.14 + Math.min(absSpeed, 60) * 0.24).toFixed(1)
  );

  const driftedCount = [
    absTemp >= 12,
    absVib >= 20,
    absPressure >= 12,
    absSpeed >= 10,
  ].filter(Boolean).length;

  const combinedDeviationDetected =
    !isStopped &&
    (overallDeviation >= globalThresholds.behaviourDeviationThreshold || driftedCount >= 2);

  // Deterministic health score calculation (0 - 100)
  let penalty = 0;
  penalty += Math.min(24, absTemp * 0.45);
  penalty += Math.min(22, absVib * 0.21);
  penalty += Math.min(15, absPressure * 0.4);
  penalty += isStopped ? 40 : Math.min(18, absSpeed * 0.5);
  if (tempBreached) penalty += 10;
  if (vibBreached) penalty += 10;
  if (pressureBreached) penalty += 8;

  const healthScore = Math.round(clamp(98 - penalty, 18, 99));

  let derivedStatus: MachineStatus = 'Operational';
  if (isStopped) {
    derivedStatus = 'Stopped';
  } else if (
    tempBreached ||
    vibBreached ||
    pressureBreached ||
    speedBreached ||
    combinedDeviationDetected ||
    healthScore < 78
  ) {
    derivedStatus = 'At Risk';
  }

  // Generate dynamic interpretation matching domain language
  let interpretation =
    'Operating parameters align closely with the historical baseline. No abnormal equipment behaviour is detected.';

  if (isStopped) {
    if (tempBreached) {
      interpretation =
        'Equipment is currently stopped following elevated thermal readings above configured limits. Cooling and spindle inspection are recommended before restart.';
    } else {
      interpretation =
        'Equipment is currently stopped (0 RPM) during an active production shift. Review pre-stoppage telemetry and interlock logs to identify contributing factors.';
    }
  } else if (vibDev >= 25 && tempDev >= 15 && speedDev <= -10) {
    interpretation =
      'The equipment is showing increased vibration and temperature alongside a reduction in operating speed. These combined deviations may indicate developing mechanical deterioration.';
  } else if (tempBreached && vibBreached) {
    interpretation =
      'Both temperature and vibration exceed configured operating thresholds while cycle stability is degraded. Immediate mechanical and thermal inspection is advised.';
  } else if (tempBreached) {
    interpretation =
      'Operating temperature has exceeded the configured limit relative to historical baseline. Verify cooling capacity, airflow, and lubrication flow.';
  } else if (vibBreached) {
    interpretation =
      'Vibration levels exceed the configured operating threshold. Potential contributing factors include bearing wear, shaft misalignment, or mounting looseness.';
  } else if (pressureBreached) {
    interpretation =
      'Operating pressure is outside the permitted operating range. Inspect hydraulic or pneumatic lines and check pressure regulator stability.';
  } else if (speedBreached || speedDev <= -12) {
    interpretation =
      'Operating speed has declined noticeably below historical baseline under normal cycle demand. Inspect drive mechanisms and motor load.';
  } else if (combinedDeviationDetected) {
    interpretation =
      'Individual parameters remain within hard threshold limits, but multiple readings have shifted concurrently away from historical baseline patterns.';
  }

  return {
    machineId: machine.id,
    overallDeviationPercent: overallDeviation,
    temperatureDeviationPercent: Number(tempDev.toFixed(1)),
    vibrationDeviationPercent: Number(vibDev.toFixed(1)),
    pressureDeviationPercent: Number(pressureDev.toFixed(1)),
    speedDeviationPercent: Number(speedDev.toFixed(1)),
    healthScore,
    derivedStatus,
    combinedDeviationDetected,
    interpretation,
    parameterAssessments: [
      {
        parameter: 'Temperature',
        baseline: baseline.temperature,
        current: readings.temperature,
        unit: '°C',
        deviationPercent: Number(tempDev.toFixed(1)),
        thresholdLabel: `≤ ${effectiveMaxTemp}°C`,
        withinThreshold: !tempBreached,
      },
      {
        parameter: 'Vibration',
        baseline: baseline.vibration,
        current: readings.vibration,
        unit: 'mm/s',
        deviationPercent: Number(vibDev.toFixed(1)),
        thresholdLabel: `≤ ${effectiveMaxVib} mm/s`,
        withinThreshold: !vibBreached,
      },
      {
        parameter: 'Pressure',
        baseline: baseline.pressure,
        current: readings.pressure,
        unit: 'bar',
        deviationPercent: Number(pressureDev.toFixed(1)),
        thresholdLabel: `${effectiveMinPressure}–${effectiveMaxPressure} bar`,
        withinThreshold: !pressureBreached,
      },
      {
        parameter: 'Operating Speed',
        baseline: baseline.operatingSpeed,
        current: readings.operatingSpeed,
        unit: 'RPM',
        deviationPercent: Number(speedDev.toFixed(1)),
        thresholdLabel: `≥ ${effectiveMinSpeed} RPM`,
        withinThreshold: !speedBreached && !isStopped,
      },
    ],
  };
}
