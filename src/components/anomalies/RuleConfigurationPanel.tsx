import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';

export const RuleConfigurationPanel: React.FC = () => {
  const { globalThresholds, updateGlobalThresholds, resetGlobalThresholds } =
    useApplication();

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            Configurable Detection Rules
          </h2>
          <p className="text-xs text-[#667085]">
            Adjust rule thresholds below; anomaly detection and equipment status recalculate immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={resetGlobalThresholds}
          className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Default Rules</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div>
          <label
            htmlFor="rule-max-temp"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Max Temperature (°C)
          </label>
          <input
            id="rule-max-temp"
            type="number"
            min={50}
            max={120}
            value={globalThresholds.maxTemperature}
            onChange={(e) =>
              updateGlobalThresholds({ maxTemperature: Number(e.target.value) || 85 })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rule-max-vib"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Max Vibration (mm/s)
          </label>
          <input
            id="rule-max-vib"
            type="number"
            min={2}
            max={15}
            step={0.1}
            value={globalThresholds.maxVibration}
            onChange={(e) =>
              updateGlobalThresholds({ maxVibration: Number(e.target.value) || 6.5 })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rule-min-press"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Min Pressure (bar)
          </label>
          <input
            id="rule-min-press"
            type="number"
            min={0}
            max={15}
            step={0.5}
            value={globalThresholds.minPressure}
            onChange={(e) =>
              updateGlobalThresholds({ minPressure: Number(e.target.value) || 0 })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rule-max-press"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Max Pressure (bar)
          </label>
          <input
            id="rule-max-press"
            type="number"
            min={5}
            max={25}
            step={0.5}
            value={globalThresholds.maxPressure}
            onChange={(e) =>
              updateGlobalThresholds({ maxPressure: Number(e.target.value) || 17.5 })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rule-min-speed"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Min Speed (RPM)
          </label>
          <input
            id="rule-min-speed"
            type="number"
            min={100}
            max={2500}
            step={50}
            value={globalThresholds.minOperatingSpeed}
            onChange={(e) =>
              updateGlobalThresholds({
                minOperatingSpeed: Number(e.target.value) || 600,
              })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rule-behav-dev"
            className="block text-[11px] font-medium text-[#667085] mb-1"
          >
            Behaviour Deviation (%)
          </label>
          <input
            id="rule-behav-dev"
            type="number"
            min={5}
            max={50}
            step={1}
            value={globalThresholds.behaviourDeviationThreshold}
            onChange={(e) =>
              updateGlobalThresholds({
                behaviourDeviationThreshold: Number(e.target.value) || 15,
              })
            }
            className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] focus:border-[#16845B] focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
};
