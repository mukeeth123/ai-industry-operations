import { SimulationScenario } from '../types';
import { clamp } from '../utils/formatters';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'normal',
    name: 'Normal Operation',
    description: 'Restores sensor parameters to each machine’s healthy historical baseline.',
    applyToMachine: (baseline) => ({
      temperature: baseline.temperature,
      vibration: baseline.vibration,
      pressure: baseline.pressure,
      operatingSpeed: baseline.operatingSpeed,
      runtimeHours: baseline.runtimeHours,
    }),
  },
  {
    id: 'gradual_deterioration',
    name: 'Gradual Equipment Deterioration',
    description:
      'Simulates progressive wear where individual limits are not breached, but combined parameters drift from baseline.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(baseline.temperature + 17), 20, 120),
      vibration: clamp(Number((baseline.vibration + 2.8).toFixed(1)), 0, 15),
      pressure: clamp(Number((baseline.pressure + 0.3).toFixed(1)), 0, 20),
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.85), 0, 3000),
      runtimeHours: clamp(Number((baseline.runtimeHours - 1.5).toFixed(1)), 0, 24),
    }),
  },
  {
    id: 'overheating',
    name: 'Equipment Overheating',
    description: 'Simulates thermal overload exceeding upper operating temperature limits.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(Math.max(baseline.temperature + 30, 92)), 20, 120),
      vibration: clamp(Number((baseline.vibration + 1.2).toFixed(1)), 0, 15),
      pressure: baseline.pressure,
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.88), 0, 3000),
      runtimeHours: baseline.runtimeHours,
    }),
  },
  {
    id: 'excessive_vibration',
    name: 'Excessive Vibration',
    description: 'Simulates mechanical imbalance or bearing wear with elevated vibration levels.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(baseline.temperature + 11), 20, 120),
      vibration: clamp(Number(Math.max(baseline.vibration * 2.6, 7.8).toFixed(1)), 0, 15),
      pressure: baseline.pressure,
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.9), 0, 3000),
      runtimeHours: baseline.runtimeHours,
    }),
  },
  {
    id: 'pressure_fluctuation',
    name: 'Pressure Fluctuation',
    description: 'Simulates abnormal hydraulic or pneumatic pressure drop outside stable range.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(baseline.temperature + 6), 20, 120),
      vibration: clamp(Number((baseline.vibration + 0.8).toFixed(1)), 0, 15),
      pressure: clamp(Number((baseline.pressure * 0.52).toFixed(1)), 0, 20),
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.92), 0, 3000),
      runtimeHours: baseline.runtimeHours,
    }),
  },
  {
    id: 'reduced_speed',
    name: 'Reduced Operating Speed',
    description: 'Simulates drive load resistance causing a sustained RPM drop below nominal speed.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(baseline.temperature + 9), 20, 120),
      vibration: clamp(Number((baseline.vibration + 1.4).toFixed(1)), 0, 15),
      pressure: baseline.pressure,
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.62), 0, 3000),
      runtimeHours: baseline.runtimeHours,
    }),
  },
  {
    id: 'unexpected_stoppage',
    name: 'Unexpected Machine Stoppage',
    description: 'Simulates an unplanned equipment trip resulting in zero RPM and halted output.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(baseline.temperature + 28), 20, 120),
      vibration: clamp(Number((baseline.vibration + 2.3).toFixed(1)), 0, 15),
      pressure: clamp(Number((baseline.pressure * 0.85).toFixed(1)), 0, 20),
      operatingSpeed: 0,
      runtimeHours: clamp(Number((baseline.runtimeHours * 0.65).toFixed(1)), 0, 24),
    }),
  },
  {
    id: 'multiple_anomalies',
    name: 'Multiple Simultaneous Anomalies',
    description: 'Simulates concurrent thermal, vibration, pressure, and speed degradation.',
    applyToMachine: (baseline) => ({
      temperature: clamp(Math.round(Math.max(baseline.temperature + 29, 95)), 20, 120),
      vibration: clamp(Number(Math.max(baseline.vibration * 2.8, 8.9).toFixed(1)), 0, 15),
      pressure: clamp(Number((baseline.pressure * 1.45).toFixed(1)), 0, 20),
      operatingSpeed: clamp(Math.round(baseline.operatingSpeed * 0.64), 0, 3000),
      runtimeHours: clamp(Number((baseline.runtimeHours * 0.75).toFixed(1)), 0, 24),
    }),
  },
];

export const SENSOR_LIMITS = {
  temperature: { min: 20, max: 120, step: 1, unit: '°C', label: 'Temperature' },
  vibration: { min: 0, max: 15, step: 0.1, unit: 'mm/s', label: 'Vibration' },
  pressure: { min: 0, max: 20, step: 0.1, unit: 'bar', label: 'Pressure' },
  operatingSpeed: { min: 0, max: 3000, step: 10, unit: 'RPM', label: 'Operating Speed' },
  runtimeHours: { min: 0, max: 24, step: 0.5, unit: 'hrs', label: 'Cycle Runtime' },
};
