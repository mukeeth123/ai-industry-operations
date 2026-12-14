import React from 'react';
import { Calendar, Check, CheckCircle2, Eye } from 'lucide-react';
import { MaintenanceRecommendation } from '../../types';
import { formatUsd } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface RecommendationCardProps {
  recommendation: MaintenanceRecommendation;
  onMarkReviewed: (rec: MaintenanceRecommendation) => void;
  onSchedule: (rec: MaintenanceRecommendation) => void;
  onResolve: (rec: MaintenanceRecommendation) => void;
  onViewMachine: (machineId: string) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onMarkReviewed,
  onSchedule,
  onResolve,
  onViewMachine,
}) => {
  const isResolved = recommendation.status === 'Resolved';

  return (
    <article
      className={`rounded-md border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${
        isResolved ? 'border-[#E5E9EF] opacity-75' : 'border-[#E5E9EF]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#182230]">
              {recommendation.machineName}
            </h3>
            <StatusBadge label={recommendation.priority} />
            <StatusBadge label={recommendation.status} />
          </div>
          <p className="mt-1 text-xs font-medium text-[#182230]">
            {recommendation.identifiedCondition}
          </p>
        </div>
        <div className="text-right text-xs">
          <div className="text-[#667085]">Suggested Window</div>
          <div className="font-medium text-[#182230]">
            {recommendation.scheduledDate
              ? `Scheduled: ${recommendation.scheduledDate}`
              : recommendation.suggestedWindow}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <div className="font-semibold text-[#182230] mb-1">Supporting Evidence</div>
          <ul className="space-y-1 text-[#667085] list-disc pl-4">
            {recommendation.supportingEvidence.map((ev, idx) => (
              <li key={idx}>{ev}</li>
            ))}
          </ul>
        </div>

        <div>
          <div className="font-semibold text-[#182230] mb-1">
            Potential Contributing Factor
          </div>
          <p className="text-[#667085] leading-relaxed">
            {recommendation.potentialContributingFactor}
          </p>
          <div className="mt-2 font-semibold text-[#182230]">
            Potential Operational Impact
          </div>
          <p className="text-[#667085]">
            {recommendation.potentialOperationalImpact} (Est. {formatUsd(recommendation.estimatedSavingsUsd)} exposure avoided)
          </p>
        </div>

        <div>
          <div className="font-semibold text-[#182230] mb-1">Recommended Actions</div>
          <ul className="space-y-1 text-[#182230] list-disc pl-4">
            {recommendation.recommendedActions.map((act, idx) => (
              <li key={idx}>{act}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E9EF] pt-3">
        <button
          type="button"
          onClick={() => onViewMachine(recommendation.machineId)}
          className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Machine</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {recommendation.status === 'Open' && (
            <button
              type="button"
              onClick={() => onMarkReviewed(recommendation)}
              className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F1F5F9]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Mark Reviewed</span>
            </button>
          )}
          {recommendation.status !== 'Resolved' &&
            recommendation.status !== 'Scheduled' && (
              <button
                type="button"
                onClick={() => onSchedule(recommendation)}
                className="inline-flex items-center gap-1.5 rounded border border-[#16845B] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16845B] hover:bg-[#ECFDF3]"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Schedule Maintenance</span>
              </button>
            )}
          {recommendation.status !== 'Resolved' && (
            <button
              type="button"
              onClick={() => onResolve(recommendation)}
              className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Resolve Recommendation</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
