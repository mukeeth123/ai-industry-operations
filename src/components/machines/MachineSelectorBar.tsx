import React from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { StatusBadge } from '../common/StatusBadge';

export const MachineSelectorBar: React.FC = () => {
  const { simulationState, selectedMachineId, setSelectedMachineId } = useApplication();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
      {simulationState.machines.map((m) => {
        const isSelected = m.id === selectedMachineId;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMachineId(m.id)}
            className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors ${
              isSelected
                ? 'border-[#16845B] bg-[#ECFDF3]/60 ring-1 ring-[#16845B]'
                : 'border-[#E5E9EF] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold text-[#667085]">{m.id}</span>
              <StatusBadge label={m.status} />
            </div>
            <div className="mt-1.5 truncate text-xs font-semibold text-[#182230]">
              {m.name.replace(` ${m.id}`, '')}
            </div>
            <div className="mt-1 text-[11px] text-[#667085]">
              Health: <span className="font-medium text-[#182230]">{m.healthScore}/100</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
