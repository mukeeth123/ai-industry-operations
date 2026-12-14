import React from 'react';
import { SENSOR_LIMITS } from '../../data/sensorData';
import { Machine, SensorReadings } from '../../types';

interface SensorControlPanelProps {
  machine: Machine;
  onChangeReading: (key: keyof SensorReadings, value: number) => void;
}

export const SensorControlPanel: React.FC<SensorControlPanelProps> = ({
  machine,
  onChangeReading,
}) => {
  const sliders: {
    key: keyof SensorReadings;
    min: number;
    max: number;
    step: number;
    unit: string;
    label: string;
    baselineValue: number;
  }[] = [
    {
      key: 'temperature',
      ...SENSOR_LIMITS.temperature,
      baselineValue: machine.baseline.temperature,
    },
    {
      key: 'vibration',
      ...SENSOR_LIMITS.vibration,
      baselineValue: machine.baseline.vibration,
    },
    {
      key: 'pressure',
      ...SENSOR_LIMITS.pressure,
      baselineValue: machine.baseline.pressure,
    },
    {
      key: 'operatingSpeed',
      ...SENSOR_LIMITS.operatingSpeed,
      baselineValue: machine.baseline.operatingSpeed,
    },
    {
      key: 'runtimeHours',
      ...SENSOR_LIMITS.runtimeHours,
      baselineValue: machine.baseline.runtimeHours,
    },
  ];

  return (
    <div className="space-y-4">
      {sliders.map((slider) => {
        const currentValue = machine.readings[slider.key];
        return (
          <div key={slider.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor={`sim-${slider.key}`}
                className="font-medium text-[#182230]"
              >
                {slider.label}
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#667085]">
                  Baseline: {slider.baselineValue} {slider.unit}
                </span>
                <span className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2 py-0.5 font-semibold text-[#182230] min-w-[78px] text-right">
                  {currentValue} {slider.unit}
                </span>
              </div>
            </div>
            <input
              id={`sim-${slider.key}`}
              type="range"
              min={slider.min}
              max={slider.max}
              step={slider.step}
              value={currentValue}
              onChange={(e) => onChangeReading(slider.key, Number(e.target.value))}
              className="w-full accent-[#16845B] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#667085]">
              <span>
                {slider.min} {slider.unit}
              </span>
              <span>
                {slider.max} {slider.unit}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
