import React from 'react';
import { Clock, Users } from 'lucide-react';
import { LabourOptimisationMetrics } from '../../types';
import { formatUsd } from '../../utils/formatters';

interface LabourOptimisationSectionProps {
  labour: LabourOptimisationMetrics;
}

export const LabourOptimisationSection: React.FC<LabourOptimisationSectionProps> = ({
  labour,
}) => {
  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#16845B]" />
          <div>
            <h2 className="text-sm font-semibold text-[#182230]">
              Labour &amp; Inspection Workflow Optimisation
            </h2>
            <p className="text-xs text-[#667085]">
              Prioritising operator and maintenance time using abnormal-condition alerts
            </p>
          </div>
        </div>
        <span className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#667085]">
          Decision Support Only — Does not replace workers or control machinery
        </span>
      </div>

      {/* 4 compact metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
          <div className="text-[11px] font-medium text-[#667085]">
            Manual Interventions / Week
          </div>
          <div className="mt-1 text-lg font-semibold text-[#182230]">
            {labour.manualInterventionsPerWeek} events
          </div>
          <div className="text-[11px] text-[#667085]">
            Unplanned operator adjustments &amp; checks
          </div>
        </div>

        <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
          <div className="text-[11px] font-medium text-[#667085]">
            Operator Inspection Time
          </div>
          <div className="mt-1 text-lg font-semibold text-[#182230]">
            {labour.operatorInspectionHoursPerWeek} hrs/week
          </div>
          <div className="text-[11px] text-[#667085]">
            {labour.repetitiveChecksPerShift} repetitive checks per shift
          </div>
        </div>

        <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
          <div className="text-[11px] font-medium text-[#667085]">
            Maintenance Hours / Week
          </div>
          <div className="mt-1 text-lg font-semibold text-[#182230]">
            {labour.maintenanceHoursPerWeek} hrs/week
          </div>
          <div className="text-[11px] text-[#667085]">
            Includes reactive diagnostics &amp; planned work
          </div>
        </div>

        <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3] p-3">
          <div className="text-[11px] font-medium text-[#16845B] flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>Potential Time Reclaimed</span>
          </div>
          <div className="mt-1 text-lg font-semibold text-[#16845B]">
            {labour.estimatedTimeSavedHoursPerWeek} hrs/week
          </div>
          <div className="text-[11px] text-[#16845B]">
            ~{formatUsd(labour.estimatedWeeklyLabourReallocationValueUsd)}/wk capacity value (illustrative)
          </div>
        </div>
      </div>

      {/* Opportunities table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E5E9EF] text-[#667085]">
              <th className="py-2 pr-3 font-medium">Workflow Area</th>
              <th className="py-2 px-3 font-medium">Current Process</th>
              <th className="py-2 px-3 font-medium">Potential Improvement with Alerts</th>
              <th className="py-2 pl-3 font-medium text-right">Est. Weekly Savings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9EF]">
            {labour.opportunities.map((opp) => (
              <tr key={opp.area}>
                <td className="py-2.5 pr-3 font-medium text-[#182230] whitespace-nowrap">
                  {opp.area}
                </td>
                <td className="py-2.5 px-3 text-[#667085]">{opp.currentProcess}</td>
                <td className="py-2.5 px-3 text-[#182230]">{opp.potentialImprovement}</td>
                <td className="py-2.5 pl-3 text-right font-semibold text-[#16845B] whitespace-nowrap">
                  {opp.estimatedWeeklyHoursSaved} hrs/wk
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
