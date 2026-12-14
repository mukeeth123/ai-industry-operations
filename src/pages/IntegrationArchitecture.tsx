import React, { useState } from 'react';
import { Cloud, Cpu, Database, Info, Layers, Server } from 'lucide-react';
import { ArchitectureFlowDiagram } from '../components/architecture/ArchitectureFlowDiagram';
import { ConnectorsPanel } from '../components/architecture/ConnectorsPanel';

const ILLUSTRATIVE_INPUTS = [
  'Equipment telemetry',
  'Sensor values',
  'Historical trends',
  'Machine operating status',
  'Equipment events',
  'Alarm records',
  'Production records',
  'Downtime history',
  'Maintenance records',
];

const DEPLOYMENT_OPTIONS = [
  {
    name: 'REST API Integration',
    category: 'Data Consumption',
    detail: 'Periodic read-only polling of normalised plant records from an existing data platform.',
    icon: <Server className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'MQTT Data Consumption',
    category: 'Telemetry Ingestion',
    detail: 'Lightweight publish/subscribe ingestion for near-real-time equipment status and sensor streams.',
    icon: <Layers className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'Python-Based Analytics',
    category: 'Analytical Runtime',
    detail: 'Modular statistical baseline comparison, rule evaluation, and downtime correlation services.',
    icon: <Cpu className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'Containerised Application',
    category: 'Packaging',
    detail: 'Standardised container deployment for consistent operation across plant or enterprise hosts.',
    icon: <Database className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'Edge Deployment',
    category: 'On-Premises',
    detail: 'Runs within the local plant network for facilities requiring strict on-site data residency.',
    icon: <Server className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'Cloud Deployment',
    category: 'Centralised SaaS',
    detail: 'Enables multi-plant benchmarking, centralised downtime analytics, and remote visibility.',
    icon: <Cloud className="h-4 w-4 text-[#16845B]" />,
  },
  {
    name: 'Hybrid Edge & Cloud Architecture',
    category: 'Enterprise Scale',
    detail: 'Edge collection and local anomaly detection paired with cloud-hosted cross-site reporting.',
    icon: <Layers className="h-4 w-4 text-[#16845B]" />,
  },
];

type ArchTab = 'all' | 'connectors' | 'layered' | 'deployment';

export const IntegrationArchitecture: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ArchTab>('all');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 rounded-md border border-[#E5E9EF] bg-white px-4 py-2.5 text-xs text-[#667085] flex-1 min-w-[280px]">
          <Info className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#182230]">Proposed Reference Architecture Only:</strong>{' '}
            Illustrates how Industrial Intelligence layers onto an existing industrial data platform. No live PLC, SCADA, or external API connections are active in this static frontend demo.
          </span>
        </div>

        {/* Section switcher tabs so Connectors are immediately reachable above the fold */}
        <div className="inline-flex flex-wrap rounded-md border border-[#E5E9EF] bg-white p-1 text-xs shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          {(
            [
              { id: 'all', label: 'All Views' },
              { id: 'connectors', label: 'System Connectors (5)' },
              { id: 'layered', label: 'Layered Flow' },
              { id: 'deployment', label: 'Inputs & Deployment' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#16845B] text-white'
                  : 'text-[#667085] hover:text-[#182230] hover:bg-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* System Connectors (shown in 'all' or 'connectors') */}
      {(activeTab === 'all' || activeTab === 'connectors') && <ConnectorsPanel />}

      {/* Layered flow (shown in 'all' or 'layered') */}
      {(activeTab === 'all' || activeTab === 'layered') && <ArchitectureFlowDiagram />}

      {/* Illustrative Input Data + Proposed Deployment Options */}
      {(activeTab === 'all' || activeTab === 'deployment') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-4 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-[#182230] mb-1">
              Illustrative Input Data
            </h2>
            <p className="text-xs text-[#667085] mb-3">
              Read-only operational datasets consumed from the existing data platform
            </p>
            <ul className="space-y-2">
              {ILLUSTRATIVE_INPUTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#182230]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16845B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-8 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-[#182230] mb-1">
              Proposed Deployment &amp; Integration Options
            </h2>
            <p className="text-xs text-[#667085] mb-3">
              Flexible deployment patterns supporting on-premises, cloud, and hybrid manufacturing environments
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEPLOYMENT_OPTIONS.map((opt) => (
                <div
                  key={opt.name}
                  className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {opt.icon}
                      <span className="text-xs font-semibold text-[#182230]">
                        {opt.name}
                      </span>
                    </div>
                    <span className="rounded border border-[#E5E9EF] bg-white px-2 py-0.5 text-[10px] font-medium text-[#667085]">
                      {opt.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#667085] leading-relaxed">
                    {opt.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
