import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Lock,
  Radio,
  RefreshCw,
  Server,
  Workflow,
} from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';

interface ConnectorSpec {
  id: string;
  name: string;
  protocol: string;
  sourceSystem: string;
  accessMode: string;
  syncCadence: string;
  defaultActive: boolean;
  dataCollected: string[];
  mappedOutputs: string[];
  connectionSteps: string[];
  securityNote: string;
}

const PROPOSED_CONNECTORS: ConnectorSpec[] = [
  {
    id: 'opc-ua',
    name: 'OPC UA Read-Only Connector',
    protocol: 'OPC UA (Read-Only Subscription)',
    sourceSystem: 'Plant Floor Data Server / Machine Gateway',
    accessMode: 'Read-Only (Zero Write-Back)',
    syncCadence: '1–5 second polling (Simulated)',
    defaultActive: true,
    dataCollected: [
      'Temperature (°C)',
      'Vibration (mm/s)',
      'Pressure (bar)',
      'Operating Speed (RPM)',
    ],
    mappedOutputs: [
      'Equipment Intelligence baselines',
      'Level 1 & Level 2 anomaly detection',
    ],
    connectionSteps: [
      'Bind read-only client to plant telemetry gateway',
      'Select sensor tags for M-01 through M-06',
      'Normalise units (°C, mm/s, bar, RPM)',
      'Stream into Industrial Intelligence engine',
    ],
    securityNote:
      'Strictly read-only node browsing; cannot modify PLC setpoints, interlocks, or machine logic.',
  },
  {
    id: 'mqtt',
    name: 'MQTT Telemetry Broker Connector',
    protocol: 'MQTT Pub/Sub Consumer',
    sourceSystem: 'Shop-Floor Telemetry Broker / Edge Gateway',
    accessMode: 'Subscribe-Only Consumer',
    syncCadence: 'Event-driven stream (Simulated)',
    defaultActive: true,
    dataCollected: [
      'High-frequency vibration & thermal readings',
      'Equipment alarm & fault payloads',
      'Cycle state transitions',
    ],
    mappedOutputs: [
      'Pre-stoppage behaviour drift tracking',
      'Real-time alert triggers & timeline events',
    ],
    connectionSteps: [
      'Subscribe to read-only facility telemetry topics',
      'Validate sensor payload schema & timestamps',
      'Normalise equipment IDs and engineering units',
      'Route events to behaviour & anomaly engines',
    ],
    securityNote:
      'Broker ACL restricts the connector to topic subscription only with TLS transport support.',
  },
  {
    id: 'historian-sql',
    name: 'Historian & Time-Series Connector',
    protocol: 'Read-Only SQL / Time-Series Query Adapter',
    sourceSystem: 'Existing Plant Historian / Industrial Data Store',
    accessMode: 'Read-Only Database View',
    syncCadence: '1–15 minute intervals (Simulated)',
    defaultActive: true,
    dataCollected: [
      'Multi-month historical sensor baselines',
      'Past stoppage durations & event logs',
      'Shift operating hour totals',
    ],
    mappedOutputs: [
      'Historical operating baseline calculation',
      'Similar historical incident matching',
    ],
    connectionSteps: [
      'Provision read-only database view on historian',
      'Extract historical rolling baselines per asset',
      'Sync historical downtime & alarm logs',
      'Correlate against active machine behaviour',
    ],
    securityNote:
      'Uses dedicated read-only views to avoid load impact on primary historian ingestion.',
  },
  {
    id: 'rest-api',
    name: 'REST API Platform Connector',
    protocol: 'HTTPS REST Consumer (Read-Only)',
    sourceSystem: 'Existing Industrial Data Platform / Production System',
    accessMode: 'Read-Only GET Sync',
    syncCadence: '5–30 minute sync (Simulated)',
    defaultActive: true,
    dataCollected: [
      'Hourly production counts & target schedules',
      'Machine availability & shift calendars',
      'Asset metadata & location hierarchy',
    ],
    mappedOutputs: [
      'Production Analytics throughput & USD loss',
      'Executive Operations Overview KPIs',
    ],
    connectionSteps: [
      'Authenticate via scoped read-only service token',
      'Fetch asset registry and shift production records',
      'Normalise throughput rates and downtime windows',
      'Update plant utilisation and loss metrics',
    ],
    securityNote:
      'Scoped read-only permissions ensure no write operations back to production planning systems.',
  },
  {
    id: 'cmms-batch',
    name: 'Maintenance & Batch Record Connector',
    protocol: 'CMMS Adapter / Structured CSV Sync',
    sourceSystem: 'Maintenance Management System / Shift Logs',
    accessMode: 'Read-Only Import / Local Workflow Sync',
    syncCadence: 'Shift-end batch sync (Simulated)',
    defaultActive: false,
    dataCollected: [
      'Completed preventive & corrective work orders',
      'Inspection notes & technician hours',
      'Scheduled maintenance windows',
    ],
    mappedOutputs: [
      'Equipment maintenance history',
      'Maintenance Intelligence priority windows',
    ],
    connectionSteps: [
      'Ingest maintenance log exports or read-only feed',
      'Match work order records to asset IDs',
      'Suppress duplicate alerts during scheduled windows',
      'Surface inspection history in incident investigations',
    ],
    securityNote:
      'Supports offline CSV/batch ingestion for facilities without direct CMMS network connectivity.',
  },
];

export const ConnectorsPanel: React.FC = () => {
  const { simulationState, selectedMachineId, setSelectedMachineId } = useApplication();
  const [selectedId, setSelectedId] = useState<string>(PROPOSED_CONNECTORS[0].id);
  const [simulatedActiveMap, setSimulatedActiveMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PROPOSED_CONNECTORS.map((c) => [c.id, c.defaultActive]))
  );
  const [handshakeNotice, setHandshakeNotice] = useState<string | null>(null);

  const selected =
    PROPOSED_CONNECTORS.find((c) => c.id === selectedId) ?? PROPOSED_CONNECTORS[0];
  const isConnectorActive = simulatedActiveMap[selected.id] ?? true;

  const previewMachine =
    simulationState.machines.find((m) => m.id === selectedMachineId) ??
    simulationState.machines[0];

  const getIcon = (id: string) => {
    switch (id) {
      case 'opc-ua':
        return <Workflow className="h-4 w-4 text-[#16845B]" />;
      case 'mqtt':
        return <Radio className="h-4 w-4 text-[#16845B]" />;
      case 'historian-sql':
        return <Database className="h-4 w-4 text-[#16845B]" />;
      case 'rest-api':
        return <Server className="h-4 w-4 text-[#16845B]" />;
      case 'cmms-batch':
      default:
        return <FileSpreadsheet className="h-4 w-4 text-[#16845B]" />;
    }
  };

  const handleToggleSimulatedFeed = (id: string) => {
    const nextState = !simulatedActiveMap[id];
    setSimulatedActiveMap((prev) => ({ ...prev, [id]: nextState }));
    const conn = PROPOSED_CONNECTORS.find((c) => c.id === id);
    setHandshakeNotice(
      `${conn?.name}: switched to ${nextState ? 'Simulated Active' : 'Standby'} (static demo state).`
    );
  };

  const handleSimulateTest = () => {
    setSimulatedActiveMap((prev) => ({ ...prev, [selected.id]: true }));
    setHandshakeNotice(
      `Static connection check passed for ${selected.name} — reading simulated tags for ${previewMachine.name}.`
    );
  };

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            Static Connector &amp; Sensor Stream Demo
          </h2>
          <p className="text-xs text-[#667085]">
            Select any connector to preview static read-only sensor payloads and toggle simulated connector states
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-1 text-[11px] font-medium text-[#16845B]">
          <Lock className="h-3 w-3" />
          <span>Static Simulated Connectors Only</span>
        </span>
      </div>

      {handshakeNotice && (
        <div className="flex items-center justify-between gap-2 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-2 text-xs text-[#16845B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{handshakeNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setHandshakeNotice(null)}
            className="text-[11px] font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Connector selector list */}
        <div className="lg:col-span-5 space-y-2">
          {PROPOSED_CONNECTORS.map((conn) => {
            const isSelected = conn.id === selected.id;
            const active = simulatedActiveMap[conn.id] ?? true;
            return (
              <button
                key={conn.id}
                type="button"
                onClick={() => setSelectedId(conn.id)}
                className={`w-full rounded border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#16845B] bg-[#ECFDF3]/50 ring-1 ring-[#16845B]'
                    : 'border-[#E5E9EF] bg-[#F8FAFC] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {getIcon(conn.id)}
                    <span className="truncate text-xs font-semibold text-[#182230]">
                      {conn.name}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                      active
                        ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#16A36A]'
                        : 'border-[#CBD5E1] bg-white text-[#64748B]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-[#16A36A]' : 'bg-[#64748B]'
                      }`}
                    />
                    {active ? 'Simulated Active' : 'Standby'}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[#667085]">
                  {conn.sourceSystem}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected connector details + static sensor payload preview */}
        <div className="lg:col-span-7 rounded border border-[#E5E9EF] bg-[#F8FAFC] p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
            <div>
              <div className="flex items-center gap-2">
                {getIcon(selected.id)}
                <h3 className="text-sm font-semibold text-[#182230]">{selected.name}</h3>
              </div>
              <p className="mt-0.5 text-xs text-[#667085]">
                {selected.protocol} • {selected.accessMode}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSimulateTest}
                className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Test Demo Feed</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleSimulatedFeed(selected.id)}
                className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
              >
                {isConnectorActive ? 'Set Standby' : 'Enable Demo Feed'}
              </button>
            </div>
          </div>

          {/* Static Simulated Sensor Payload Preview */}
          <div className="rounded border border-[#E5E9EF] bg-white p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#182230]">
                Static Simulated Sensor Tag Preview
              </span>
              <select
                aria-label="Preview machine tags"
                value={previewMachine.id}
                onChange={(e) => setSelectedMachineId(e.target.value)}
                className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#182230]"
              >
                {simulationState.machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5">
                <div className="text-[#667085]">Temp Tag</div>
                <div className="font-semibold text-[#182230]">
                  {previewMachine.readings.temperature}°C
                </div>
              </div>
              <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5">
                <div className="text-[#667085]">Vibration Tag</div>
                <div className="font-semibold text-[#182230]">
                  {previewMachine.readings.vibration} mm/s
                </div>
              </div>
              <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5">
                <div className="text-[#667085]">Pressure Tag</div>
                <div className="font-semibold text-[#182230]">
                  {previewMachine.readings.pressure} bar
                </div>
              </div>
              <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5">
                <div className="text-[#667085]">Speed Tag</div>
                <div className="font-semibold text-[#182230]">
                  {previewMachine.readings.operatingSpeed} RPM
                </div>
              </div>
            </div>
          </div>

          {/* 4-step connection flow */}
          <div>
            <div className="text-xs font-semibold text-[#182230] mb-2">
              How Existing Systems Connect
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selected.connectionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded border border-[#E5E9EF] bg-white px-3 py-2 text-xs"
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#16845B] text-[10px] font-semibold text-white mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-[#182230]">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Data collected -> Mapped outputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded border border-[#E5E9EF] bg-white p-3">
              <div className="font-semibold text-[#182230] mb-1.5">
                Inputs Consumed ({selected.syncCadence})
              </div>
              <ul className="space-y-1 text-[#667085] list-disc pl-4">
                {selected.dataCollected.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-[#ABEFC6] bg-[#ECFDF3]/60 p-3">
              <div className="font-semibold text-[#16845B] mb-1.5 flex items-center gap-1">
                <span>Feeds Intelligence Modules</span>
                <ArrowRight className="h-3 w-3" />
              </div>
              <ul className="space-y-1 text-[#182230] list-disc pl-4">
                {selected.mappedOutputs.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded border border-[#E5E9EF] bg-white px-3 py-2 text-[11px] text-[#667085]">
            <Lock className="h-3.5 w-3.5 text-[#16845B] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#182230]">OT Safety Boundary:</strong>{' '}
              {selected.securityNote}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
