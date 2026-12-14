import React, { useState } from 'react';
import { Bell, Building2, ChevronDown, FlaskConical, Menu, User } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';
import { FACILITY_OPTIONS } from '../../data/productionData';
import { PageId } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

const PAGE_TITLES: Record<PageId, string> = {
  overview: 'Operations Overview',
  equipment: 'Equipment Intelligence',
  anomalies: 'Anomaly Detection',
  downtime: 'Downtime Investigation',
  maintenance: 'Maintenance Intelligence',
  production: 'Production Analytics',
  simulation: 'Simulation Centre',
  assistant: 'AI Downtime Investigation Assistant',
  connectors: 'System Connectors',
  architecture: 'Integration Architecture',
};

interface TopBarProps {
  onOpenMobileNav: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileNav }) => {
  const {
    activePage,
    selectedFacility,
    setSelectedFacility,
    simulationState,
    navigateToMachine,
    setActivePage,
  } = useApplication();
  const [notifOpen, setNotifOpen] = useState(false);

  const criticalAndHighAnomalies = simulationState.anomalies.filter(
    (a) => a.severity === 'Critical' || a.severity === 'High'
  );

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E5E9EF] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="flex h-8 w-8 items-center justify-center rounded border border-[#E5E9EF] text-[#182230] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="truncate text-base font-semibold text-[#182230]">
          {PAGE_TITLES[activePage]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden sm:flex items-center">
          <Building2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#667085]" />
          <select
            aria-label="Facility Selector"
            value={selectedFacility}
            onChange={(e) => setSelectedFacility(e.target.value)}
            className="appearance-none rounded border border-[#E5E9EF] bg-[#F8FAFC] pl-8 pr-7 py-1.5 text-xs font-medium text-[#182230] hover:border-[#CBD5E1] focus:border-[#16845B] focus:outline-none"
          >
            {FACILITY_OPTIONS.map((fac) => (
              <option key={fac} value={fac}>
                {fac}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]" />
        </div>

        <div className="hidden md:inline-flex items-center gap-1.5 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-1 text-xs font-medium text-[#16845B]">
          <FlaskConical className="h-3.5 w-3.5" />
          <span>Demo Environment</span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Active equipment alerts"
            className="relative flex h-8 w-8 items-center justify-center rounded border border-[#E5E9EF] bg-white text-[#667085] hover:bg-[#F5F7FA] hover:text-[#182230]"
          >
            <Bell className="h-4 w-4" />
            {criticalAndHighAnomalies.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D64545] px-1 text-[10px] font-semibold text-white">
                {criticalAndHighAnomalies.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-md border border-[#E5E9EF] bg-white shadow-lg z-40">
              <div className="flex items-center justify-between border-b border-[#E5E9EF] px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#182230]">
                  Active Condition Alerts ({simulationState.anomalies.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setActivePage('anomalies');
                  }}
                  className="text-xs font-medium text-[#16845B] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E9EF]">
                {simulationState.anomalies.length === 0 ? (
                  <div className="px-3.5 py-4 text-xs text-[#667085]">
                    No active abnormalities detected across monitored equipment.
                  </div>
                ) : (
                  simulationState.anomalies.slice(0, 5).map((anm) => (
                    <button
                      key={anm.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigateToMachine(anm.machineId);
                      }}
                      className="flex w-full flex-col gap-1 px-3.5 py-2.5 text-left hover:bg-[#F8FAFC]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#182230]">
                          {anm.machineName}
                        </span>
                        <StatusBadge label={anm.severity} />
                      </div>
                      <span className="text-xs text-[#667085]">
                        {anm.type} — {anm.currentReading}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-l border-[#E5E9EF] pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#17212B] text-white">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden xl:block leading-tight">
            <div className="text-xs font-medium text-[#182230]">Operations Lead</div>
            <div className="text-[11px] text-[#667085]">Plant Engineering</div>
          </div>
        </div>
      </div>
    </header>
  );
};
