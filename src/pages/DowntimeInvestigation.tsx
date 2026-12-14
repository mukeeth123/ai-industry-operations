import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { IncidentTimeline } from '../components/downtime/IncidentTimeline';
import { RootCauseInvestigationPanel } from '../components/downtime/RootCauseInvestigationPanel';
import { useApplication } from '../context/ApplicationContext';
import { formatNumber, formatUsd } from '../utils/formatters';

export const DowntimeInvestigation: React.FC = () => {
  const {
    simulationState,
    selectedIncidentId,
    setSelectedIncidentId,
    navigateToMachine,
    setActivePage,
  } = useApplication();
  const { downtime } = simulationState;

  const selectedIncident =
    downtime.incidents.find((inc) => inc.id === selectedIncidentId) ??
    downtime.incidents[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Investigate stoppage incidents, correlate pre-stoppage telemetry, and review potential contributing factors.
        </p>
        <button
          type="button"
          onClick={() => setActivePage('assistant')}
          className="rounded bg-[#1E3A5F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#162B47]"
        >
          Open Investigation Assistant →
        </button>
      </div>

      {/* Downtime Overview KPIs: 2 clean rows of 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Downtime"
          value={`${downtime.totalDowntimeHours} hrs`}
          subtext="Scheduled + unplanned window"
        />
        <KpiCard
          label="Scheduled Downtime"
          value={`${downtime.scheduledDowntimeHours} hrs`}
          subtext="Planned preventive windows"
        />
        <KpiCard
          label="Unplanned Downtime"
          value={`${downtime.unplannedDowntimeHours} hrs`}
          subtext="Interruptions & micro-stops"
          tone={downtime.unplannedDowntimeHours > 10 ? 'critical' : 'warning'}
        />
        <KpiCard
          label="Estimated Production Loss"
          value={formatUsd(downtime.estimatedProductionLossUsd)}
          subtext="Cumulative USD impact"
          tone="critical"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Incident Count"
          value={downtime.incidentCount}
          subtext="Logged primary events"
        />
        <KpiCard
          label="Average Downtime"
          value={`${downtime.averageDowntimeHours} hrs`}
          subtext="Mean duration per incident"
        />
        <KpiCard
          label="MTBF"
          value={`${downtime.mtbfHours} hrs`}
          subtext="Mean Time Between Failures"
          tooltip="Mean Time Between Failures: average operating time elapsed between unplanned downtime events across the fleet."
        />
        <KpiCard
          label="MTTR"
          value={`${downtime.mttrHours} hrs`}
          subtext="Mean Time To Repair"
          tooltip="Mean Time To Repair: average time required to investigate, resolve, and restore equipment after an unplanned stop."
        />
      </div>

      {/* Incident List & Selected Incident Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#182230]">
              Downtime Events
            </h2>
            <p className="text-xs text-[#667085]">
              Select an incident to inspect pre-stoppage telemetry and timeline
            </p>
          </div>
          <div className="space-y-2">
            {downtime.incidents.map((inc) => {
              const isSelected = inc.id === selectedIncident.id;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => setSelectedIncidentId(inc.id)}
                  className={`w-full rounded border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#16845B] bg-[#ECFDF3]/50 ring-1 ring-[#16845B]'
                      : 'border-[#E5E9EF] bg-[#F8FAFC] hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#182230]">
                      {inc.id}: {inc.machineName}
                    </span>
                    <StatusBadge label={inc.severity} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
                    <span>
                      {inc.category} • {inc.reason}
                    </span>
                    <span className="font-medium text-[#182230]">
                      {inc.durationLabel} ({formatUsd(inc.productionLossUsd)})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Incident Overview + Pre-stoppage Conditions */}
        <section className="lg:col-span-7 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[#182230]">
                  {selectedIncident.id} — {selectedIncident.machineName}
                </h2>
                <StatusBadge label={selectedIncident.severity} />
              </div>
              <p className="mt-0.5 text-xs text-[#667085]">
                {selectedIncident.category} • {selectedIncident.reason} • Occurred:{' '}
                {selectedIncident.occurredAt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToMachine(selectedIncident.machineId)}
              className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
            >
              Inspect Machine Profile
            </button>
          </div>

          {/* Impact metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Duration</div>
              <div className="text-sm font-semibold text-[#182230]">
                {selectedIncident.durationLabel}
              </div>
            </div>
            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Estimated Loss (USD)</div>
              <div className="text-sm font-semibold text-[#D64545]">
                {formatUsd(selectedIncident.productionLossUsd)}
              </div>
            </div>
            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Output Shortfall</div>
              <div className="text-sm font-semibold text-[#182230]">
                {formatNumber(selectedIncident.unitsLost)} units
              </div>
            </div>
          </div>

          {/* Operating conditions before stoppage */}
          <div>
            <h3 className="text-xs font-semibold text-[#182230] mb-2">
              Machine Operating Conditions Before Stoppage
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="rounded border border-[#E5E9EF] px-3 py-2">
                <span className="text-[#667085]">Temperature: </span>
                <span className="font-medium text-[#182230]">
                  {selectedIncident.preStoppageConditions.temperature}
                </span>
              </div>
              <div className="rounded border border-[#E5E9EF] px-3 py-2">
                <span className="text-[#667085]">Vibration: </span>
                <span className="font-medium text-[#182230]">
                  {selectedIncident.preStoppageConditions.vibration}
                </span>
              </div>
              <div className="rounded border border-[#E5E9EF] px-3 py-2">
                <span className="text-[#667085]">Pressure: </span>
                <span className="font-medium text-[#182230]">
                  {selectedIncident.preStoppageConditions.pressure}
                </span>
              </div>
              <div className="rounded border border-[#E5E9EF] px-3 py-2">
                <span className="text-[#667085]">Operating Speed: </span>
                <span className="font-medium text-[#182230]">
                  {selectedIncident.preStoppageConditions.operatingSpeed}
                </span>
              </div>
            </div>
          </div>

          {/* Previous anomalies & Similar historical incidents */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <h3 className="text-xs font-semibold text-[#182230] mb-1.5">
                Previous Anomalies
              </h3>
              {selectedIncident.previousAnomalies.length === 0 ? (
                <p className="text-xs text-[#667085]">None prior to scheduled event.</p>
              ) : (
                <ul className="space-y-1 text-xs text-[#667085] list-disc pl-4">
                  {selectedIncident.previousAnomalies.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[#182230] mb-1.5">
                Similar Historical Incidents
              </h3>
              <ul className="space-y-1 text-xs text-[#667085] list-disc pl-4">
                {selectedIncident.similarIncidents.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Pre-stoppage Trend Chart & Incident Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#182230]">
              Pre-Stoppage Telemetry Progression ({selectedIncident.id})
            </h3>
            <p className="text-xs text-[#667085]">
              Temperature, operating speed, and vibration trends leading into stoppage
            </p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={selectedIncident.historicalTrendSeries}
                margin={{ top: 6, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#667085' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#667085' }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#667085' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature (°C)"
                  stroke="#D64545"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="speed"
                  name="Operating Speed (RPM)"
                  stroke="#182230"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="h-32 w-full border-t border-[#E5E9EF] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={selectedIncident.historicalTrendSeries}
                margin={{ top: 4, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9EF" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#667085' }} />
                <YAxis domain={[0, 'auto']} tick={{ fontSize: 11, fill: '#667085' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} mm/s`, 'Vibration']}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E5E9EF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="vibration"
                  name="Vibration (mm/s)"
                  stroke="#E5A000"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="lg:col-span-5">
          <IncidentTimeline steps={selectedIncident.timeline} />
        </div>
      </div>

      {/* Root Cause Investigation */}
      <RootCauseInvestigationPanel incident={selectedIncident} />
    </div>
  );
};
