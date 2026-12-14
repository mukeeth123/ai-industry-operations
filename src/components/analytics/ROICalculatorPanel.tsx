import React from 'react';
import { Calculator } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';
import { calculateROI, DEFAULT_ROI_INPUTS } from '../../engine/roiCalculator';
import { formatUsd } from '../../utils/formatters';

export const ROICalculatorPanel: React.FC = () => {
  const { roiInputs, updateRoiInputs } = useApplication();
  const outputs = calculateROI(roiInputs);

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-[#16845B]" />
          <div>
            <h2 className="text-sm font-semibold text-[#182230]">
              Business Value &amp; ROI Calculator (USD)
            </h2>
            <p className="text-xs text-[#667085]">
              Adjust facility parameters to model illustrative downtime cost reduction in US dollars.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => updateRoiInputs(DEFAULT_ROI_INPUTS)}
          className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
        >
          Reset Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inputs */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="roi-machines"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Number of Machines
            </label>
            <input
              id="roi-machines"
              type="number"
              min={1}
              max={500}
              value={roiInputs.numberOfMachines}
              onChange={(e) =>
                updateRoiInputs({ numberOfMachines: Math.max(1, Number(e.target.value) || 1) })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>

          <div>
            <label
              htmlFor="roi-hours-day"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Operating Hours / Day
            </label>
            <input
              id="roi-hours-day"
              type="number"
              min={1}
              max={24}
              value={roiInputs.operatingHoursPerDay}
              onChange={(e) =>
                updateRoiInputs({
                  operatingHoursPerDay: Math.min(24, Math.max(1, Number(e.target.value) || 1)),
                })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>

          <div>
            <label
              htmlFor="roi-days-month"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Operating Days / Month
            </label>
            <input
              id="roi-days-month"
              type="number"
              min={1}
              max={31}
              value={roiInputs.operatingDaysPerMonth}
              onChange={(e) =>
                updateRoiInputs({
                  operatingDaysPerMonth: Math.min(31, Math.max(1, Number(e.target.value) || 1)),
                })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>

          <div>
            <label
              htmlFor="roi-cost-hr"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Cost per Downtime Hour (USD)
            </label>
            <input
              id="roi-cost-hr"
              type="number"
              min={10}
              max={50000}
              step={25}
              value={roiInputs.costPerDowntimeHourUsd}
              onChange={(e) =>
                updateRoiInputs({
                  costPerDowntimeHourUsd: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>

          <div>
            <label
              htmlFor="roi-monthly-dt"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Avg. Monthly Downtime (hrs)
            </label>
            <input
              id="roi-monthly-dt"
              type="number"
              min={1}
              max={1000}
              value={roiInputs.averageMonthlyDowntimeHours}
              onChange={(e) =>
                updateRoiInputs({
                  averageMonthlyDowntimeHours: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>

          <div>
            <label
              htmlFor="roi-reduction"
              className="block text-[11px] font-medium text-[#667085] mb-1"
            >
              Est. Downtime Reduction (%)
            </label>
            <input
              id="roi-reduction"
              type="number"
              min={5}
              max={60}
              value={roiInputs.estimatedReductionPercent}
              onChange={(e) =>
                updateRoiInputs({
                  estimatedReductionPercent: Math.min(
                    60,
                    Math.max(1, Number(e.target.value) || 1)
                  ),
                })
              }
              className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230]"
            />
          </div>
        </div>

        {/* Outputs */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Current Monthly Downtime</div>
            <div className="mt-1 text-base font-semibold text-[#182230]">
              {outputs.currentMonthlyDowntimeHours} hrs
            </div>
            <div className="text-[11px] text-[#D64545]">
              {formatUsd(outputs.currentMonthlyDowntimeCostUsd)} / mo cost
            </div>
          </div>

          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
            <div className="text-[11px] text-[#667085]">Potential Downtime Reduction</div>
            <div className="mt-1 text-base font-semibold text-[#16845B]">
              -{outputs.potentialDowntimeReductionHours} hrs/mo
            </div>
            <div className="text-[11px] text-[#667085]">
              Projected: {outputs.projectedMonthlyDowntimeHours} hrs/mo
            </div>
          </div>

          <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] p-3">
            <div className="text-[11px] font-medium text-[#16845B]">
              Potential Monthly Savings
            </div>
            <div className="mt-1 text-lg font-semibold text-[#16845B]">
              {formatUsd(outputs.potentialMonthlySavingsUsd)}
            </div>
          </div>

          <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] p-3">
            <div className="text-[11px] font-medium text-[#16845B]">
              Potential Annual Savings
            </div>
            <div className="mt-1 text-lg font-semibold text-[#16845B]">
              {formatUsd(outputs.potentialAnnualSavingsUsd)}
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#667085]">
        Disclaimer: All ROI figures, downtime reductions, and USD savings shown above are illustrative estimates for business discussion only and are not guaranteed operational outcomes.
      </p>
    </section>
  );
};
