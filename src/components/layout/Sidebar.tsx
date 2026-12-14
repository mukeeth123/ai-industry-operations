import React from 'react';
import {
  Activity,
  AlertOctagon,
  BarChart3,
  Cpu,
  LayoutDashboard,
  MessageSquareText,
  Network,
  Plug,
  Settings,
  Sliders,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';
import { PageId } from '../../types';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activePage, setActivePage, simulationState, appPreferences } = useApplication();

  const openRecommendationsCount = simulationState.recommendations.filter(
    (r) => r.status === 'Open' && r.priority !== 'Scheduled'
  ).length;

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Operations Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'equipment',
      label: 'Equipment Intelligence',
      icon: <Cpu className="h-4 w-4" />,
    },
    {
      id: 'anomalies',
      label: 'Anomaly Detection',
      icon: <Activity className="h-4 w-4" />,
      badge: simulationState.anomalies.length,
    },
    {
      id: 'downtime',
      label: 'Downtime Investigation',
      icon: <AlertOctagon className="h-4 w-4" />,
      badge: simulationState.downtime.incidentCount,
    },
    {
      id: 'maintenance',
      label: 'Maintenance Intelligence',
      icon: <Wrench className="h-4 w-4" />,
      badge: openRecommendationsCount > 0 ? openRecommendationsCount : undefined,
    },
    {
      id: 'production',
      label: 'Production Analytics',
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: 'simulation',
      label: 'Simulation Centre',
      icon: <Sliders className="h-4 w-4" />,
    },
    {
      id: 'assistant',
      label: 'Investigation Assistant',
      icon: <MessageSquareText className="h-4 w-4" />,
    },
    {
      id: 'connectors',
      label: 'System Connectors',
      icon: <Plug className="h-4 w-4" />,
    },
    {
      id: 'architecture',
      label: 'Integration Architecture',
      icon: <Network className="h-4 w-4" />,
    },
  ];

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#182230]/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#17212B] text-white border-r border-[#23303E] transition-transform duration-150 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#23303E] px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#16845B] text-white font-semibold text-sm">
              II
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-white">
                Industrial Intelligence
              </div>
              <div className="truncate text-[10px] text-[#94A3B8]">
                Operations &amp; Downtime SaaS
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="text-[#94A3B8] hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5"
          aria-label="Primary Navigation"
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            const isAssistant = item.id === 'assistant';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                  isAssistant
                    ? isActive
                      ? 'bg-[#1E3A5F] text-white border border-[#3B6998]/60'
                      : 'bg-[#1B2B3F] text-[#DBEAFE] border border-[#2B4C7E]/40 hover:bg-[#1E3A5F]/80 hover:text-white'
                    : isActive
                      ? 'bg-[#16845B] text-white'
                      : 'text-[#CBD5E1] hover:bg-[#1F2C39] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className={
                      isAssistant
                        ? isActive
                          ? 'text-[#BFDBFE]'
                          : 'text-[#93C5FD]'
                        : isActive
                          ? 'text-white'
                          : 'text-[#94A3B8]'
                    }
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {appPreferences.showAlertCountBadges &&
                  item.badge !== undefined &&
                  item.badge > 0 && (
                    <span
                      className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#23303E] text-[#CBD5E1]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#23303E] space-y-0.5">
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Workspace
            </div>
            {(
              [
                { id: 'profile', label: 'User Profile', icon: <User className="h-4 w-4" /> },
                { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
              ] as const
            ).map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#16845B] text-white'
                      : 'text-[#CBD5E1] hover:bg-[#1F2C39] hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-[#94A3B8]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-[#23303E] px-4 py-3 text-[11px] text-[#94A3B8]">
          <div className="flex items-center gap-1.5 font-medium text-[#CBD5E1]">
            <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
            Simulated Telemetry Active
          </div>
          <p className="mt-1 text-[10px] leading-snug text-[#64748B]">
            Static interactive demo. Illustrative figures in USD. No live PLC/SCADA connection.
          </p>
        </div>
      </aside>
    </>
  );
};
