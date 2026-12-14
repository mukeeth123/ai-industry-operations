import React from 'react';
import { MachineStatus, RecommendationStatus, SeverityLevel } from '../../types';

interface StatusBadgeProps {
  label: MachineStatus | SeverityLevel | RecommendationStatus | string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, size = 'sm' }) => {
  const getStyles = () => {
    switch (label) {
      case 'Operational':
      case 'Resolved':
      case 'Low':
        return {
          wrapper: 'bg-[#ECFDF3] text-[#16A36A] border-[#ABEFC6]',
          dot: 'bg-[#16A36A]',
        };
      case 'At Risk':
      case 'High':
      case 'Medium':
      case 'Warning':
      case 'Reviewed':
      case 'Immediate':
        return {
          wrapper:
            label === 'High' || label === 'Immediate'
              ? 'bg-[#FFF6ED] text-[#C4320A] border-[#FED7AA]'
              : 'bg-[#FFFAEB] text-[#B57D00] border-[#FDE68A]',
          dot:
            label === 'High' || label === 'Immediate'
              ? 'bg-[#E5A000]'
              : 'bg-[#E5A000]',
        };
      case 'Stopped':
      case 'Critical':
        return {
          wrapper: 'bg-[#FEF2F2] text-[#D64545] border-[#FECACA]',
          dot: 'bg-[#D64545]',
        };
      case 'Scheduled':
      case 'Open':
      default:
        return {
          wrapper: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
          dot: 'bg-[#64748B]',
        };
    }
  };

  const styles = getStyles();
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-medium whitespace-nowrap ${padding} ${styles.wrapper}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
