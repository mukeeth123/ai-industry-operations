import React from 'react';
import { CheckCircle2, Eye, HelpCircle, ShieldCheck } from 'lucide-react';
import { DowntimeIncident } from '../../types';

interface RootCauseInvestigationPanelProps {
  incident: DowntimeIncident;
}

export const RootCauseInvestigationPanel: React.FC<RootCauseInvestigationPanelProps> = ({
  incident,
}) => {
  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#182230]">
            Structured Root Cause Investigation
          </h3>
          <p className="text-xs text-[#667085]">
            Observed telemetry is separated from potential contributing factors and recommended inspections.
          </p>
        </div>
        <span className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#667085]">
          Diagnostic Hypothesis — Requires Technician Verification
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Observed Evidence */}
        <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#182230] mb-2">
            <Eye className="h-3.5 w-3.5 text-[#182230]" />
            <span>Observed Evidence</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#182230] list-disc pl-4">
            {incident.observedEvidence.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Potential Contributing Factors */}
        <div className="rounded border border-[#FDE68A] bg-[#FFFAEB]/60 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B57D00] mb-2">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Potential Contributing Factors</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#182230] list-disc pl-4">
            {incident.potentialContributingFactors.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Recommended Inspection / Corrective Actions */}
        <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3]/60 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16845B] mb-2">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Recommended Inspection</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#182230] list-disc pl-4">
            {incident.recommendedCorrectiveActions.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Preventive Actions */}
        <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#182230] mb-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16845B]" />
            <span>Preventive Actions</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#667085] list-disc pl-4">
            {incident.preventiveActions.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
