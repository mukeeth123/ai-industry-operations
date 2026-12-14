import {
  BehaviourAnalysisResult,
  DetectedAnomaly,
  Machine,
  OperatingThresholds,
} from '../types';

export function detectAnomalies(
  machines: Machine[],
  analyses: Record<string, BehaviourAnalysisResult>,
  globalThresholds: OperatingThresholds
): DetectedAnomaly[] {
  const anomalies: DetectedAnomaly[] = [];
  const detectionTimestamp = '2026-12-14 14:10';

  for (const machine of machines) {
    const analysis = analyses[machine.id];
    if (!analysis) continue;

    const { readings, baseline, thresholds } = machine;
    const maxTemp = Math.min(thresholds.maxTemperature, globalThresholds.maxTemperature);
    const maxVib = Math.min(thresholds.maxVibration, globalThresholds.maxVibration);
    const minPress = Math.max(thresholds.minPressure, globalThresholds.minPressure);
    const maxPress = Math.min(thresholds.maxPressure, globalThresholds.maxPressure);
    const minSpeed = Math.max(
      Math.min(thresholds.minOperatingSpeed, globalThresholds.minOperatingSpeed),
      400
    );

    const isStopped = readings.operatingSpeed <= 10;
    let level1Count = 0;

    // 1. Unexpected Machine Stoppage
    if (isStopped) {
      level1Count++;
      anomalies.push({
        id: `ANM-${machine.id}-STOP`,
        machineId: machine.id,
        machineName: machine.name,
        type: 'Unexpected Machine Stoppage',
        detectionMethod: 'Threshold-Based (Level 1)',
        affectedParameter: 'Operating Speed',
        historicalBaseline: `${baseline.operatingSpeed.toLocaleString('en-US')} RPM`,
        currentReading: `${readings.operatingSpeed} RPM`,
        deviationPercent: -100,
        severity: 'Critical',
        detectionTime: detectionTimestamp,
        potentialImpact: `Immediate loss of ${machine.baselineProductionPerHour} units/hr output`,
        description: `${machine.name} has halted operation (0 RPM) during scheduled production.`,
      });
    }

    // 2. Overheating
    if (readings.temperature > maxTemp) {
      level1Count++;
      anomalies.push({
        id: `ANM-${machine.id}-TEMP`,
        machineId: machine.id,
        machineName: machine.name,
        type: 'Overheating',
        detectionMethod: 'Threshold-Based (Level 1)',
        affectedParameter: 'Temperature',
        historicalBaseline: `${baseline.temperature}°C`,
        currentReading: `${readings.temperature}°C`,
        deviationPercent: analysis.temperatureDeviationPercent,
        severity: readings.temperature >= maxTemp + 8 ? 'Critical' : 'High',
        detectionTime: detectionTimestamp,
        potentialImpact: 'Thermal trip risk and accelerated component wear',
        description: `Temperature (${readings.temperature}°C) exceeds configured limit (${maxTemp}°C).`,
      });
    }

    // 3. Excessive Vibration
    if (readings.vibration > maxVib) {
      level1Count++;
      anomalies.push({
        id: `ANM-${machine.id}-VIB`,
        machineId: machine.id,
        machineName: machine.name,
        type: 'Excessive Vibration',
        detectionMethod: 'Threshold-Based (Level 1)',
        affectedParameter: 'Vibration',
        historicalBaseline: `${baseline.vibration} mm/s`,
        currentReading: `${readings.vibration} mm/s`,
        deviationPercent: analysis.vibrationDeviationPercent,
        severity: readings.vibration >= maxVib + 2 ? 'Critical' : 'High',
        detectionTime: detectionTimestamp,
        potentialImpact: 'Potential bearing fatigue, shaft imbalance, or structural stress',
        description: `Vibration (${readings.vibration} mm/s) exceeds configured limit (${maxVib} mm/s).`,
      });
    }

    // 4. Pressure Fluctuation
    if (readings.pressure < minPress || readings.pressure > maxPress) {
      level1Count++;
      anomalies.push({
        id: `ANM-${machine.id}-PRESS`,
        machineId: machine.id,
        machineName: machine.name,
        type: 'Pressure Fluctuation',
        detectionMethod: 'Threshold-Based (Level 1)',
        affectedParameter: 'Pressure',
        historicalBaseline: `${baseline.pressure} bar`,
        currentReading: `${readings.pressure} bar`,
        deviationPercent: analysis.pressureDeviationPercent,
        severity: 'High',
        detectionTime: detectionTimestamp,
        potentialImpact: 'Inconsistent cycle force and potential line pressure instability',
        description: `Pressure (${readings.pressure} bar) is outside permitted range (${minPress}–${maxPress} bar).`,
      });
    }

    // 5. Operating Speed Reduction (when running below minimum speed limit)
    if (!isStopped && readings.operatingSpeed < minSpeed) {
      level1Count++;
      anomalies.push({
        id: `ANM-${machine.id}-SPD`,
        machineId: machine.id,
        machineName: machine.name,
        type: 'Operating Speed Reduction',
        detectionMethod: 'Threshold-Based (Level 1)',
        affectedParameter: 'Operating Speed',
        historicalBaseline: `${baseline.operatingSpeed.toLocaleString('en-US')} RPM`,
        currentReading: `${readings.operatingSpeed.toLocaleString('en-US')} RPM`,
        deviationPercent: analysis.speedDeviationPercent,
        severity: 'Medium',
        detectionTime: detectionTimestamp,
        potentialImpact: 'Reduced line throughput and increased cycle latency',
        description: `Speed (${readings.operatingSpeed} RPM) fell below minimum threshold (${minSpeed} RPM).`,
      });
    }

    // 6. Level 2 Behaviour-Based: Combined Equipment Abnormality / Unusual Operating Behaviour
    if (analysis.combinedDeviationDetected) {
      const isMultipleLevel1 = level1Count >= 2;
      anomalies.push({
        id: `ANM-${machine.id}-BEHAV`,
        machineId: machine.id,
        machineName: machine.name,
        type: isMultipleLevel1
          ? 'Combined Equipment Abnormality'
          : level1Count === 0
            ? 'Combined Equipment Abnormality'
            : 'Unusual Operating Behaviour',
        detectionMethod: 'Behaviour-Based (Level 2)',
        affectedParameter: 'Temp + Vibration + Speed',
        historicalBaseline: `${baseline.temperature}°C / ${baseline.vibration} mm/s / ${baseline.operatingSpeed} RPM`,
        currentReading: `${readings.temperature}°C / ${readings.vibration} mm/s / ${readings.operatingSpeed} RPM`,
        deviationPercent: analysis.overallDeviationPercent,
        severity: analysis.overallDeviationPercent >= 25 ? 'High' : 'Medium',
        detectionTime: detectionTimestamp,
        potentialImpact:
          level1Count === 0
            ? 'Early-stage mechanical deterioration prior to hard threshold breach'
            : 'Compounded multi-parameter stress increasing unplanned stoppage risk',
        description:
          level1Count === 0
            ? 'Individual parameters remain below critical thresholds, but combined readings shifted away from historical baseline.'
            : 'Multi-parameter correlation confirms sustained divergence from normal operating profile.',
      });
    }
  }

  // Sort Critical -> High -> Medium
  const rank = { Critical: 0, High: 1, Medium: 2 };
  return anomalies.sort((a, b) => rank[a.severity] - rank[b.severity]);
}
