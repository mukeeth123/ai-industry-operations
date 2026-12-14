import React, { useState } from 'react';
import { ArrowRight, Info, Lock, Plug, ShieldCheck, Sliders } from 'lucide-react';
import { ConnectorsPanel } from '../components/architecture/ConnectorsPanel';
import {
  ConnectSystemWizard,
  SimulatedConnectionRecord,
} from '../components/architecture/ConnectSystemWizard';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { useApplication } from '../context/ApplicationContext';

const INITIAL_CONNECTOR_MAPPINGS: Record<string, SimulatedConnectionRecord> = {
  'M-01': {
    machineId: 'M-01',
    connector: 'OPC UA Read-Only Connector',
    sourceLayer: 'Machining Cell Telemetry Gateway',
    signals: 'Temperature (°C), Vibration (mm/s), Pressure (bar), Operating Speed (RPM)',
    cadence: '1s polling (Simulated)',
  },
  'M-02': {
    machineId: 'M-02',
    connector: 'OPC UA Read-Only Connector',
    sourceLayer: 'Forming Line Telemetry Gateway',
    signals: 'Temperature (°C), Vibration (mm/s), Pressure (bar), Operating Speed (RPM)',
    cadence: '2s polling (Simulated)',
  },
  'M-03': {
    machineId: 'M-03',
    connector: 'MQTT Telemetry Broker Connector',
    sourceLayer: 'Shop-Floor Telemetry Broker',
    signals: 'Temperature (°C), Vibration (mm/s), Operating Speed (RPM)',
    cadence: 'Event stream (Simulated)',
  },
  'M-04': {
    machineId: 'M-04',
    connector: 'MQTT Telemetry Broker Connector',
    sourceLayer: 'Primary Drive Telemetry Broker',
    signals: 'Temperature (°C), Vibration (mm/s), Pressure (bar), Operating Speed (RPM)',
    cadence: '1s stream (Simulated)',
  },
  'M-05': {
    machineId: 'M-05',
    connector: 'REST API Platform Connector',
    sourceLayer: 'Existing Production Data Platform',
    signals: 'Operating Speed (RPM), Pressure (bar), Stoppage & Alarm State',
    cadence: '5m sync (Simulated)',
  },
  'M-06': {
    machineId: 'M-06',
    connector: 'Historian & Time-Series Connector',
    sourceLayer: 'Plant Utility Historian View',
    signals: 'Temperature (°C), Pressure (bar), Maintenance Windows',
    cadence: '5m batch (Simulated)',
  },
};

export const SystemConnectors: React.FC = () => {
  const { simulationState, navigateToMachine, setActivePage } = useApplication();
  const [mappings, setMappings] = useState<Record<string, SimulatedConnectionRecord>>(
    INITIAL_CONNECTOR_MAPPINGS
  );

  const handleConnectSimulated = (record: SimulatedConnectionRecord) => {
    setMappings((prev) => ({
      ...prev,
      [record.machineId]: record,
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-md border border-[#E5E9EF] bg-white px-4 py-3 text-xs text-[#667085]">
        <Info className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#182230]">Static Connector Demonstration Only:</strong>{' '}
          Shows how existing plant sensors, historians, and maintenance logs connect read-only into Industrial Intelligence. No live PLC, SCADA, or external endpoints are connected in this static frontend demo.
        </span>
      </div>

      {/* End-to-End Sensor-to-Connector Path */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#182230]">
              How Sensors &amp; Plant Systems Connect (5-Step Read-Only Path)
            </h2>
            <p className="text-xs text-[#667085]">
              Physical sensors wire into plant-floor PLCs/gateways; a read-only connector bridges them into the intelligence engine.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('simulation')}
            className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Simulate Sensor Inputs</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 items-stretch">
          {[
            {
              step: '1. Physical Sensors',
              detail: 'Temp, Vibration, Pressure, RPM probes on M-01 to M-06',
              mode: 'Shop Floor Hardware',
            },
            {
              step: '2. PLC / Edge Gateway',
              detail: 'Collects I/O signals and exposes read-only OPC UA / MQTT',
              mode: 'OT Network',
            },
            {
              step: '3. Data Platform / Historian',
              detail: 'Stores time-series trends, alarms, and shift logs',
              mode: 'Existing Infrastructure',
            },
            {
              step: '4. Read-Only Connector',
              detail: 'Backend ingestion adapter pulls normalised tags (zero write-back)',
              mode: 'Proposed Service Layer',
            },
            {
              step: '5. Industrial Intelligence',
              detail: 'Evaluates behaviour drift, downtime, and USD impact',
              mode: 'This SaaS Interface',
            },
          ].map((node, idx, arr) => (
            <div key={node.step} className="flex items-center gap-2">
              <div className="flex-1 h-full rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
                <div className="text-[11px] font-semibold text-[#16845B]">{node.mode}</div>
                <div className="mt-0.5 text-xs font-semibold text-[#182230]">{node.step}</div>
                <div className="mt-1 text-[11px] leading-snug text-[#667085]">{node.detail}</div>
              </div>
              {idx < arr.length - 1 && (
                <ArrowRight className="hidden lg:block h-4 w-4 shrink-0 text-[#667085]" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4 compact KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Simulated Connector Types"
          value={5}
          subtext="OPC UA, MQTT, Historian, REST, CMMS"
          icon={<Plug className="h-4 w-4" />}
        />
        <KpiCard
          label="Simulated Assets Mapped"
          value={`${simulationState.machines.length} / 6`}
          subtext="Unified sensor schema active"
          tone="healthy"
        />
        <KpiCard
          label="Data Access Mode"
          value="Read-Only"
          subtext="Zero control write-back to PLCs"
          icon={<Lock className="h-4 w-4" />}
        />
        <KpiCard
          label="OT Control Isolation"
          value="Enforced"
          subtext="Advisory analytics layer only"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
      </div>

      {/* Interactive Static Connection Walkthrough */}
      <ConnectSystemWizard onConnectSimulated={handleConnectSimulated} />

      {/* Interactive 5-connector explorer */}
      <ConnectorsPanel />

      {/* Asset-to-Connector Mapping Table */}
      <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#182230]">
            Illustrative Asset-to-Connector Mapping
          </h2>
          <p className="text-xs text-[#667085]">
            Shows each machine&apos;s simulated connector mapping (updates dynamically when you run the onboarding walkthrough above; click any row to inspect equipment telemetry)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E9EF] text-[#667085]">
                <th className="py-2 pr-3 font-medium">Machine</th>
                <th className="py-2 px-3 font-medium">Connector</th>
                <th className="py-2 px-3 font-medium">Source System Category</th>
                <th className="py-2 px-3 font-medium">Signals Mapped</th>
                <th className="py-2 px-3 font-medium">Sync Mode</th>
                <th className="py-2 pl-3 font-medium">Current Demo State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9EF]">
              {simulationState.machines.map((m) => {
                const map = mappings[m.id];
                return (
                  <tr
                    key={m.id}
                    onClick={() => navigateToMachine(m.id)}
                    className="cursor-pointer hover:bg-[#F8FAFC]"
                  >
                    <td className="py-2.5 pr-3 font-medium text-[#182230] whitespace-nowrap">
                      {m.name}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#16845B] whitespace-nowrap">
                      {map?.connector}
                      {map?.isCustomDemo && (
                        <span className="ml-1.5 rounded bg-[#ECFDF3] px-1.5 py-0.5 text-[10px] text-[#16845B] border border-[#ABEFC6]">
                          Updated
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#667085]">{map?.sourceLayer}</td>
                    <td className="py-2.5 px-3 text-[#182230]">{map?.signals}</td>
                    <td className="py-2.5 px-3 text-[#667085] whitespace-nowrap">
                      {map?.cadence}
                    </td>
                    <td className="py-2.5 pl-3">
                      <StatusBadge label={m.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
