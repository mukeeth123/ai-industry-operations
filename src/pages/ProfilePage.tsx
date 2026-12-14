import React, { useState } from 'react';
import { Bell, CheckCircle2, Clock, Shield, User } from 'lucide-react';
import { useApplication } from '../context/ApplicationContext';

export const ProfilePage: React.FC = () => {
  const {
    userProfile,
    updateUserProfile,
    selectedFacility,
    simulationState,
    setActivePage,
  } = useApplication();

  const [formState, setFormState] = useState(userProfile);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      ...formState,
      displayName: formState.displayName.trim() || 'Operations Lead',
      roleTitle: formState.roleTitle.trim() || 'Plant Engineering',
    });
    setSavedBanner(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Manage local operator role details, shift context, and condition alert preferences for this demonstration session.
        </p>
        <button
          type="button"
          onClick={() => setActivePage('settings')}
          className="rounded border border-[#E5E9EF] bg-white px-3 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
        >
          Open Application Settings →
        </button>
      </div>

      {savedBanner && (
        <div className="flex items-center justify-between gap-2 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2 text-xs text-[#16845B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Profile updated for this local demo session. Top navigation reflects your changes.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSavedBanner(false)}
            className="text-[11px] font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Role Identity Card */}
        <section className="lg:col-span-4 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div className="flex items-center gap-3 border-b border-[#E5E9EF] pb-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#17212B] text-white">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-[#182230]">
                {userProfile.displayName}
              </div>
              <div className="truncate text-xs text-[#667085]">
                {userProfile.roleTitle}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Department</span>
              <span className="font-medium text-[#182230]">{userProfile.department}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Active Facility</span>
              <span className="font-medium text-[#182230] text-right">{selectedFacility}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Shift Window</span>
              <span className="font-medium text-[#182230]">{userProfile.shift}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Monitored Assets</span>
              <span className="font-medium text-[#182230]">
                {simulationState.fleetCounts.total} Machines
              </span>
            </div>
          </div>

          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 text-[11px] text-[#667085] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#182230]">
              <Shield className="h-3.5 w-3.5 text-[#16845B]" />
              <span>Access Scope (Demo)</span>
            </div>
            <p className="leading-relaxed">
              Advisory analytics, downtime investigation, maintenance workflow updates, and local scenario simulation. Read-only OT posture (no machine control).
            </p>
          </div>
        </section>

        {/* Right: Editable Profile & Notification Form */}
        <section className="lg:col-span-8 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="border-b border-[#E5E9EF] pb-3">
              <h2 className="text-sm font-semibold text-[#182230]">
                Operator &amp; Role Details
              </h2>
              <p className="text-xs text-[#667085]">
                Stored in local application state only (no external directory or authentication server)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-[11px] font-medium text-[#667085] mb-1"
                >
                  Display Name / Role Label
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={formState.displayName}
                  onChange={(e) => {
                    setFormState((prev) => ({ ...prev, displayName: e.target.value }));
                    setSavedBanner(false);
                  }}
                  className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs text-[#182230] focus:border-[#16845B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-title"
                  className="block text-[11px] font-medium text-[#667085] mb-1"
                >
                  Functional Title
                </label>
                <input
                  id="prof-title"
                  type="text"
                  value={formState.roleTitle}
                  onChange={(e) => {
                    setFormState((prev) => ({ ...prev, roleTitle: e.target.value }));
                    setSavedBanner(false);
                  }}
                  className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs text-[#182230] focus:border-[#16845B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-dept"
                  className="block text-[11px] font-medium text-[#667085] mb-1"
                >
                  Department
                </label>
                <input
                  id="prof-dept"
                  type="text"
                  value={formState.department}
                  onChange={(e) => {
                    setFormState((prev) => ({ ...prev, department: e.target.value }));
                    setSavedBanner(false);
                  }}
                  className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs text-[#182230] focus:border-[#16845B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-shift"
                  className="block text-[11px] font-medium text-[#667085] mb-1"
                >
                  Assigned Shift
                </label>
                <select
                  id="prof-shift"
                  value={formState.shift}
                  onChange={(e) => {
                    setFormState((prev) => ({ ...prev, shift: e.target.value }));
                    setSavedBanner(false);
                  }}
                  className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs text-[#182230] focus:border-[#16845B] focus:outline-none"
                >
                  <option value="Shift A (06:00 – 14:00)">Shift A (06:00 – 14:00)</option>
                  <option value="Shift B (14:00 – 22:00)">Shift B (14:00 – 22:00)</option>
                  <option value="Shift C (22:00 – 06:00)">Shift C (22:00 – 06:00)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-desk"
                className="block text-[11px] font-medium text-[#667085] mb-1"
              >
                Control Desk / Station Note
              </label>
              <input
                id="prof-desk"
                type="text"
                value={formState.contactNote}
                onChange={(e) => {
                  setFormState((prev) => ({ ...prev, contactNote: e.target.value }));
                  setSavedBanner(false);
                }}
                className="w-full rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs text-[#182230] focus:border-[#16845B] focus:outline-none"
              />
            </div>

            {/* Notification Preferences */}
            <div className="border-t border-[#E5E9EF] pt-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#182230]">
                <Bell className="h-3.5 w-3.5 text-[#16845B]" />
                <span>Condition Alert Preferences</span>
              </div>

              <label className="flex items-start gap-2.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.receiveCriticalAlerts}
                  onChange={(e) => {
                    setFormState((prev) => ({
                      ...prev,
                      receiveCriticalAlerts: e.target.checked,
                    }));
                    setSavedBanner(false);
                  }}
                  className="mt-0.5 accent-[#16845B]"
                />
                <div>
                  <div className="font-medium text-[#182230]">
                    Level 1 Threshold &amp; Stoppage Alerts
                  </div>
                  <div className="text-[11px] text-[#667085]">
                    Highlight critical overheating, excessive vibration, and unexpected machine stoppages in top navigation.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.receiveBehaviourDriftAlerts}
                  onChange={(e) => {
                    setFormState((prev) => ({
                      ...prev,
                      receiveBehaviourDriftAlerts: e.target.checked,
                    }));
                    setSavedBanner(false);
                  }}
                  className="mt-0.5 accent-[#16845B]"
                />
                <div>
                  <div className="font-medium text-[#182230]">
                    Level 2 Combined Behaviour Deviation Notifications
                  </div>
                  <div className="text-[11px] text-[#667085]">
                    Surface early multi-parameter drift warnings prior to hard threshold breaches.
                  </div>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E5E9EF] pt-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#667085]">
                <Clock className="h-3.5 w-3.5" />
                <span>Changes apply immediately to this browser session</span>
              </span>
              <button
                type="submit"
                className="rounded bg-[#16845B] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
              >
                Save Profile
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
