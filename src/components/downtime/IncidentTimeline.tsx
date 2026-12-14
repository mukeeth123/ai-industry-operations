import React from 'react';
import { TimelineStep } from '../../types';

interface IncidentTimelineProps {
  steps: TimelineStep[];
}

export const IncidentTimeline: React.FC<IncidentTimelineProps> = ({ steps }) => {
  const getDotColor = (status: TimelineStep['status']) => {
    switch (status) {
      case 'normal':
        return 'bg-[#16A36A] border-[#ABEFC6]';
      case 'warning':
        return 'bg-[#E5A000] border-[#FDE68A]';
      case 'critical':
        return 'bg-[#D64545] border-[#FECACA]';
      case 'action':
      default:
        return 'bg-[#16845B] border-[#ABEFC6]';
    }
  };

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-[#182230]">
          Incident Progression Timeline
        </h3>
        <p className="text-xs text-[#667085]">
          Chronological sequence from baseline operation through investigation
        </p>
      </div>

      <ol className="relative border-l border-[#E5E9EF] ml-2.5 space-y-3.5">
        {steps.map((item, idx) => (
          <li key={`${item.step}-${idx}`} className="pl-5 relative">
            <span
              className={`absolute -left-[6px] top-1 h-2.5 w-2.5 rounded-full border-2 ${getDotColor(
                item.status
              )}`}
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#182230]">{item.step}</span>
              <span className="text-[11px] font-medium text-[#667085]">
                {item.timestamp}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#667085]">{item.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};
