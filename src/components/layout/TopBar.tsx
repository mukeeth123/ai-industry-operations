import React, { useState } from 'react';
import {
  Bell,
  Building2,
  ChevronDown,
  FlaskConical,
  Menu,
  Plug,
  Settings,
  Sliders,
  User,
} from 'lucide-react';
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
  profile: 'User Profile',
  settings: 'Application Settings',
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
    userProfile,
  } = useApplication();

  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | 'demo' | null>(null);

  const visibleAnomalies = simulationState.anomalies.filter((a) => {
    if (a.detectionMethod === 'Behaviour-Based (Level 2)') {
      return userProfile.receiveBehaviourDriftAlerts;
    }
    return userProfile.receiveCriticalAlerts;
  });

  const criticalAndHighAnomalies = visibleAnomalies.filter(
    (a) => a.severity === 'Critical' || a.severity === 'High'
  );

  const toggleMenu = (menu: 'notifications' | 'profile' | 'demo') => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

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
        {/* Facility selector */}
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

        {/* Clickable Demo Environment Indicator */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => toggleMenu('demo')}
            className="inline-flex items-center gap-1.5 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-1 text-xs font-medium text-[#16845B] hover:bg-[#DCFCE7]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Demo Environment</span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {openMenu === 'demo' && (
            <div className="absolute right-0 mt-2 w-72 rounded-md border border-[#E5E9EF] bg-white p-3.5 shadow-lg z-40 text-xs space-y-2">
              <div className="font-semibold text-[#182230]">
                Static Interactive Demo Environment
              </div>
              <p className="text-[#667085] leading-relaxed">
                Powered by local simulated data for 6 industrial machines. Financial metrics are displayed in USD ($). No live PLC, SCADA, or external APIs are connected.
              </p>
              <div className="flex items-center justify-between border-t border-[#E5E9EF] pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('simulation');
                  }}
                  className="font-medium text-[#16845B] hover:underline"
                >
                  Simulation Centre →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('settings');
                  }}
                  className="font-medium text-[#667085] hover:text-[#182230]"
                >
                  Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notification icon + popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu('notifications')}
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

          {openMenu === 'notifications' && (
            <div className="absolute right-0 mt-2 w-80 rounded-md border border-[#E5E9EF] bg-white shadow-lg z-40">
              <div className="flex items-center justify-between border-b border-[#E5E9EF] px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#182230]">
                  Active Condition Alerts ({visibleAnomalies.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('anomalies');
                  }}
                  className="text-xs font-medium text-[#16845B] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E9EF]">
                {visibleAnomalies.length === 0 ? (
                  <div className="px-3.5 py-4 text-xs text-[#667085]">
                    No active abnormalities matching your notification preferences.
                  </div>
                ) : (
                  visibleAnomalies.slice(0, 5).map((anm) => (
                    <button
                      key={anm.id}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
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

        {/* Clickable User Profile Dropdown */}
        <div className="relative border-l border-[#E5E9EF] pl-3">
          <button
            type="button"
            onClick={() => toggleMenu('profile')}
            aria-label="Open user profile and settings menu"
            className="flex items-center gap-2 rounded px-1.5 py-1 hover:bg-[#F5F7FA] transition-colors text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#17212B] text-white shrink-0">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden xl:block leading-tight">
              <div className="text-xs font-medium text-[#182230]">
                {userProfile.displayName}
              </div>
              <div className="text-[11px] text-[#667085]">
                {userProfile.roleTitle}
              </div>
            </div>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-[#667085]" />
          </button>

          {openMenu === 'profile' && (
            <div className="absolute right-0 mt-2 w-64 rounded-md border border-[#E5E9EF] bg-white shadow-lg z-40 overflow-hidden">
              <div className="border-b border-[#E5E9EF] bg-[#F8FAFC] px-3.5 py-3">
                <div className="text-xs font-semibold text-[#182230]">
                  {userProfile.displayName}
                </div>
                <div className="text-[11px] text-[#667085]">
                  {userProfile.roleTitle} • {userProfile.shift}
                </div>
                <div className="mt-1 text-[10px] text-[#667085] truncate">
                  {selectedFacility}
                </div>
              </div>

              <div className="p-1.5 space-y-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('profile');
                  }}
                  className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[#182230] hover:bg-[#F5F7FA]"
                >
                  <User className="h-3.5 w-3.5 text-[#667085]" />
                  <span>User Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('settings');
                  }}
                  className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[#182230] hover:bg-[#F5F7FA]"
                >
                  <Settings className="h-3.5 w-3.5 text-[#667085]" />
                  <span>Application Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('connectors');
                  }}
                  className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[#182230] hover:bg-[#F5F7FA]"
                >
                  <Plug className="h-3.5 w-3.5 text-[#667085]" />
                  <span>System Connectors</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setActivePage('simulation');
                  }}
                  className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[#182230] hover:bg-[#F5F7FA]"
                >
                  <Sliders className="h-3.5 w-3.5 text-[#667085]" />
                  <span>Simulation Centre</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
