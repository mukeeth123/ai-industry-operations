import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface MetricTooltipProps {
  text: string;
}

export const MetricTooltip: React.FC<MetricTooltipProps> = ({ text }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-label="Metric explanation"
        className="text-[#667085] hover:text-[#182230] focus:outline-none ml-1"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-60 rounded border border-[#E5E9EF] bg-[#17212B] px-2.5 py-2 text-[11px] leading-snug text-white shadow-md z-50 pointer-events-none font-normal"
        >
          {text}
        </span>
      )}
    </span>
  );
};
