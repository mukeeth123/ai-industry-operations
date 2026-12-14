import React from 'react';
import { useApplication } from '../../context/ApplicationContext';

export const FleetStatusStrip: React.FC = () => {
  const { simulationState, setActivePage } = useApplication();
  const { fleetCounts } = simulationState;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E9EF] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex flex-wrap items-center gap-5 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#667085] font-medium">Total Machines:</span>
          <span className="font-semibold text-[#182230]">{fleetCounts.total}</span>
        </div>
        <div className="h-3.5 w-px bg-[#E5E9EF]" aria-hidden="true" />
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#16A36A]" aria-hidden="true" />
          <span className="text-[#667085]">Operational:</span>
          <span className="font-semibold text-[#16A36A]">{fleetCounts.operational}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#E5A000]" aria-hidden="true" />
          <span className="text-[#667085]">At Risk:</span>
          <span className="font-semibold text-[#B57D00]">{fleetCounts.atRisk}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D64545]" aria-hidden="true" />
          <span className="text-[#667085]">Stopped:</span>
          <span className="font-semibold text-[#D64545]">{fleetCounts.stopped}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setActivePage('simulation')}
        className="text-xs font-medium text-[#16845B] hover:underline"
      >
        Open Simulation Centre →
      </button>
    </div>
  );
};
