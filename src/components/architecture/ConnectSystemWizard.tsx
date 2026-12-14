import React, { useState } from 'react';
import { CheckCircle2, Lock, Plus, ShieldCheck } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';

export interface SimulatedConnectionRecord {
  machineId: string;
  connector: string;
  sourceLayer: string;
  signals: string;
  cadence: string;
  isCustomDemo?: boolean;
}

interface ConnectSystemWizardProps {
  onConnectSimulated: (record: SimulatedConnectionRecord) => void;
}

const CONNECTOR_TYPES = [
  {
    name: 'OPC UA Read-Only Connector',
    defaultSource: 'Shop-Floor Telemetry Gateway',
    cadence: '1s polling (Simulated)',
  },
  {
    name: 'MQTT Telemetry Broker Connector',
    defaultSource: 'Plant Telemetry Broker',
    cadence: 'Event stream (Simulated)',
  },
  {
    name: 'Historian & Time-Series Connector',
    defaultSource: 'Existing Plant Historian View',
    cadence: '5m batch (Simulated)',
  },
  {
    name: 'REST API Platform Connector',
    defaultSource: 'Existing Manufacturing Data Platform',
    cadence: '5m sync (Simulated)',
  },
  {
    name: 'Maintenance & Batch Record Connector',
    defaultSource: 'Shift Maintenance Log / CSV Export',
    cadence: 'Shift batch (Simulated)',
  },
];

const AVAILABLE_SIGNALS = [
  'Temperature (°C)',
  'Vibration (mm/s)',
  'Pressure (bar)',
  'Operating Speed (RPM)',
  'Stoppage & Alarm State',
];

export const ConnectSystemWizard: React.FC<ConnectSystemWizardProps> = ({
  onConnectSimulated,
}) => {
  const { simulationState } = useApplication();
  const [selectedConnectorIdx, setSelectedConnectorIdx] = useState(0);
  const [selectedMachineId, setSelectedMachineId] = useState('M-04');
  const [sourceLabel, setSourceLabel] = useState(CONNECTOR_TYPES[0].defaultSource);
  const [selectedSignals, setSelectedSignals] = useState<string[]>([
    'Temperature (°C)',
    'Vibration (mm/s)',
    'Pressure (bar)',
    'Operating Speed (RPM)',
  ]);
  const [verifiedMessage, setVerifiedMessage] = useState<string | null>(null);

  const connectorSpec = CONNECTOR_TYPES[selectedConnectorIdx];

  const handleConnectorChange = (idx: number) => {
    setSelectedConnectorIdx(idx);
    setSourceLabel(CONNECTOR_TYPES[idx].defaultSource);
    setVerifiedMessage(null);
  };

  const toggleSignal = (sig: string) => {
    setSelectedSignals((prev) =>
      prev.includes(sig) ? prev.filter((s) => s !== sig) : [...prev, sig]
    );
    setVerifiedMessage(null);
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSignals.length === 0) return;

    const machine = simulationState.machines.find((m) => m.id === selectedMachineId);
    onConnectSimulated({
      machineId: selectedMachineId,
      connector: connectorSpec.name,
      sourceLayer: sourceLabel.trim() || connectorSpec.defaultSource,
      signals: selectedSignals.join(', '),
      cadence: connectorSpec.cadence,
      isCustomDemo: true,
    });

    setVerifiedMessage(
      `Simulated read-only connection verified for ${machine?.name ?? selectedMachineId} via ${connectorSpec.name}. Tag mapping updated below.`
    );
  };

  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E9EF] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#182230]">
            How to Connect a Plant System (Interactive Static Walkthrough)
          </h2>
          <p className="text-xs text-[#667085]">
            Walk through the 4-step read-only onboarding flow to map sensors into Industrial Intelligence (local static simulation only).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#667085]">
          <Lock className="h-3 w-3 text-[#16845B]" />
          <span>Read-Only Onboarding Demo</span>
        </span>
      </div>

      <form onSubmit={handleConnect} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Choose Connector */}
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 space-y-2">
            <div className="text-[11px] font-semibold text-[#16845B]">
              STEP 1 — SELECT CONNECTOR TYPE
            </div>
            <label
              htmlFor="wiz-connector"
              className="block text-xs font-medium text-[#182230]"
            >
              Read-Only Protocol Adapter
            </label>
            <select
              id="wiz-connector"
              value={selectedConnectorIdx}
              onChange={(e) => handleConnectorChange(Number(e.target.value))}
              className="w-full rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs text-[#182230]"
            >
              {CONNECTOR_TYPES.map((c, idx) => (
                <option key={c.name} value={idx}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#667085]">
              Sync cadence: {connectorSpec.cadence}
            </p>
          </div>

          {/* Step 2: Target Asset & Source */}
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 space-y-2">
            <div className="text-[11px] font-semibold text-[#16845B]">
              STEP 2 — SELECT ASSET &amp; SOURCE
            </div>
            <div>
              <label
                htmlFor="wiz-machine"
                className="block text-xs font-medium text-[#182230] mb-1"
              >
                Target Equipment
              </label>
              <select
                id="wiz-machine"
                value={selectedMachineId}
                onChange={(e) => {
                  setSelectedMachineId(e.target.value);
                  setVerifiedMessage(null);
                }}
                className="w-full rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs text-[#182230]"
              >
                {simulationState.machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="wiz-source"
                className="block text-xs font-medium text-[#182230] mb-1"
              >
                Plant Data Source Label
              </label>
              <input
                id="wiz-source"
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                className="w-full rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs text-[#182230]"
              />
            </div>
          </div>

          {/* Step 3: Map Sensor Tags */}
          <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3 space-y-2">
            <div className="text-[11px] font-semibold text-[#16845B]">
              STEP 3 — MAP SENSOR TAGS (READ-ONLY)
            </div>
            <div className="space-y-1.5">
              {AVAILABLE_SIGNALS.map((sig) => {
                const checked = selectedSignals.includes(sig);
                return (
                  <label
                    key={sig}
                    className="flex items-center gap-2 text-xs text-[#182230] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSignal(sig)}
                      className="accent-[#16845B]"
                    />
                    <span>{sig}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 4: Verify & Apply */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs text-[#667085]">
            <ShieldCheck className="h-4 w-4 text-[#16845B] shrink-0" />
            <span>
              <strong className="text-[#182230]">Step 4 — Verify &amp; Map:</strong>{' '}
              Validates read-only schema and updates the asset mapping table below (zero live equipment changes).
            </span>
          </div>
          <button
            type="submit"
            disabled={selectedSignals.length === 0}
            className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Simulate Read-Only Connection</span>
          </button>
        </div>

        {verifiedMessage && (
          <div className="flex items-center gap-2 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2 text-xs text-[#16845B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{verifiedMessage}</span>
          </div>
        )}
      </form>
    </section>
  );
};
