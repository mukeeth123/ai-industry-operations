import React, { useState } from 'react';
import { CheckCircle2, DollarSign, RotateCcw, Settings, Sliders } from 'lucide-react';
import { RuleConfigurationPanel } from '../components/anomalies/RuleConfigurationPanel';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useApplication } from '../context/ApplicationContext';
import { FACILITY_OPTIONS } from '../data/productionData';

export const SettingsPage: React.FC = () => {
  const {
    selectedFacility,
    setSelectedFacility,
    appPreferences,
    updateAppPreferences,
    resetAllSimulations,
    lastSimulationTimestamp,
  } = useApplication();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleConfirmReset = () => {
    resetAllSimulations();
    setConfirmResetOpen(false);
    setNotice('All simulated telemetry, rules, and maintenance states have been reset to baseline.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Configure demonstration environment settings, facility defaults, UI behaviour, and global anomaly detection thresholds.
        </p>
        <span className="text-[11px] text-[#667085]">
          Last simulation update: <strong className="text-[#182230]">{lastSimulationTimestamp}</strong>
        </span>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-2 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2 text-xs text-[#16845B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Facility, Currency & Interface Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E9EF] pb-3">
            <Settings className="h-4 w-4 text-[#16845B]" />
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Facility &amp; Regional Standards
              </h2>
              <p className="text-xs text-[#667085]">
                Active plant selection and financial reporting format
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label
                htmlFor="set-facility"
                className="block text-[11px] font-medium text-[#667085] mb-1"
              >
                Active Facility
              </label>
              <select
                id="set-facility"
                value={selectedFacility}
                onChange={(e) => setSelectedFacility(e.target.value)}
                className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#182230]"
              >
                {FACILITY_OPTIONS.map((fac) => (
                  <option key={fac} value={fac}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-[#16845B]" />
                <div>
                  <div className="font-medium text-[#182230]">Reporting Currency</div>
                  <div className="text-[11px] text-[#667085]">
                    Standardised across KPIs, charts, and ROI calculator
                  </div>
                </div>
              </div>
              <span className="rounded border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-1 text-[11px] font-semibold text-[#16845B]">
                USD ($)
              </span>
            </div>

            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-[#182230]">Environment Mode</div>
                <div className="text-[11px] text-[#667085]">
                  Static interactive demo using local simulated telemetry
                </div>
              </div>
              <span className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#182230]">
                Demo Environment
              </span>
            </div>
          </div>
        </section>

        {/* Interface Preferences */}
        <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E9EF] pb-3">
            <Sliders className="h-4 w-4 text-[#16845B]" />
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Workspace &amp; Display Preferences
              </h2>
              <p className="text-xs text-[#667085]">
                Control sidebar counters, tooltips, and assistant context behaviour
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-start gap-2.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={appPreferences.showAlertCountBadges}
                onChange={(e) =>
                  updateAppPreferences({ showAlertCountBadges: e.target.checked })
                }
                className="mt-0.5 accent-[#16845B]"
              />
              <div>
                <div className="font-medium text-[#182230]">
                  Show Sidebar Alert &amp; Incident Badges
                </div>
                <div className="text-[11px] text-[#667085]">
                  Display live counts next to Anomaly Detection, Downtime Investigation, and Maintenance Intelligence.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={appPreferences.showTechnicalTooltips}
                onChange={(e) =>
                  updateAppPreferences({ showTechnicalTooltips: e.target.checked })
                }
                className="mt-0.5 accent-[#16845B]"
              />
              <div>
                <div className="font-medium text-[#182230]">
                  Enable Metric Explanation Tooltips
                </div>
                <div className="text-[11px] text-[#667085]">
                  Show inline definitions for MTBF, MTTR, Machine Availability, and Behaviour Deviation.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={appPreferences.autoSyncAssistantContext}
                onChange={(e) =>
                  updateAppPreferences({ autoSyncAssistantContext: e.target.checked })
                }
                className="mt-0.5 accent-[#16845B]"
              />
              <div>
                <div className="font-medium text-[#182230]">
                  Auto-Sync Bottom-Right AI Assistant with Active Page
                </div>
                <div className="text-[11px] text-[#667085]">
                  Automatically update suggested diagnostic prompts when navigating across modules.
                </div>
              </div>
            </label>
          </div>
        </section>
      </div>

      {/* Global Anomaly Threshold Settings */}
      <RuleConfigurationPanel />

      {/* Demo Data Reset Control */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            Reset Demo Environment State
          </h2>
          <p className="text-xs text-[#667085]">
            Restore all six machines, sensor sliders, detection rules, and maintenance workflow statuses back to the initial demonstration baseline.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#D64545] hover:bg-[#FEE2E2]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Entire Demo Simulation</span>
        </button>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Entire Demo Simulation"
        description="This restores all six machines, sensor readings, configurable detection rules, and recommendation statuses to the initial baseline."
        confirmLabel="Reset Simulation"
        variant="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
