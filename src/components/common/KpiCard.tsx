import React from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { MetricTooltip } from './MetricTooltip';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  tooltip?: string;
  tone?: 'default' | 'healthy' | 'warning' | 'critical';
  icon?: React.ReactNode;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtext,
  tooltip,
  tone = 'default',
  icon,
}) => {
  const { appPreferences } = useApplication();
  const accentColor =
    tone === 'healthy'
      ? 'text-[#16A36A]'
      : tone === 'warning'
        ? 'text-[#B57D00]'
        : tone === 'critical'
          ? 'text-[#D64545]'
          : 'text-[#182230]';

  return (
    <div className="flex flex-col justify-between rounded-md border border-[#E5E9EF] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] h-full">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#667085] flex items-center">
          {label}
          {tooltip && appPreferences.showTechnicalTooltips && (
            <MetricTooltip text={tooltip} />
          )}
        </span>
        {icon && <span className="text-[#667085]">{icon}</span>}
      </div>
      <div className="mt-2">
        <div className={`text-2xl font-semibold tracking-tight ${accentColor}`}>{value}</div>
        {subtext && <p className="mt-1 text-xs text-[#667085]">{subtext}</p>}
      </div>
    </div>
  );
};
