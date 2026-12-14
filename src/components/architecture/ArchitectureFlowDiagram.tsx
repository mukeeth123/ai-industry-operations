import React from 'react';
import { ArrowDown } from 'lucide-react';

const FLOW_LAYERS = [
  {
    title: 'EXISTING INDUSTRIAL DATA PLATFORM',
    subtitle: 'Existing plant historian, SCADA data store, or manufacturing data platform',
    tone: 'neutral',
  },
  {
    title: 'READ-ONLY DATA INTERFACE',
    subtitle: 'Non-intrusive, read-only ingestion layer (zero write-back to PLC/SCADA controls)',
    tone: 'neutral',
  },
  {
    title: 'DATA MAPPING AND NORMALISATION',
    subtitle: 'Tag standardisation, unit alignment (°C, mm/s, bar, RPM), and timestamp synchronisation',
    tone: 'neutral',
  },
  {
    title: 'INDUSTRIAL INTELLIGENCE ENGINE',
    subtitle: 'Centralised analytical layer built on top of normalised operational records',
    tone: 'accent',
  },
];

const INTELLIGENCE_OUTPUTS = [
  {
    title: 'BEHAVIOUR ANALYSIS',
    description: 'Compares current multi-parameter conditions against historical operating baselines',
  },
  {
    title: 'ANOMALY DETECTION',
    description: 'Combines Level 1 threshold limits with Level 2 multi-parameter behaviour drift rules',
  },
  {
    title: 'DOWNTIME INVESTIGATION',
    description: 'Correlates pre-stoppage telemetry, timelines, and potential contributing factors',
  },
  {
    title: 'MAINTENANCE & PRODUCTION INTELLIGENCE',
    description: 'Generates prioritised inspection guidance, USD impact metrics, and shift insights',
  },
];

export const ArchitectureFlowDiagram: React.FC = () => {
  return (
    <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-[#182230]">
          Proposed Layered Intelligence Architecture
        </h2>
        <p className="text-xs text-[#667085]">
          Demonstrates how Industrial Intelligence layers on top of an existing industrial data platform without modifying control systems
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-1">
        {FLOW_LAYERS.map((layer) => (
          <React.Fragment key={layer.title}>
            <div
              className={`rounded border px-3.5 py-2 text-center ${
                layer.tone === 'accent'
                  ? 'border-[#16845B] bg-[#ECFDF3]'
                  : 'border-[#E5E9EF] bg-[#F8FAFC]'
              }`}
            >
              <div
                className={`text-xs font-semibold tracking-wide ${
                  layer.tone === 'accent' ? 'text-[#16845B]' : 'text-[#182230]'
                }`}
              >
                {layer.title}
              </div>
              <div className="text-[11px] text-[#667085]">{layer.subtitle}</div>
            </div>
            <div className="flex justify-center text-[#667085]">
              <ArrowDown className="h-3.5 w-3.5" />
            </div>
          </React.Fragment>
        ))}

        {/* Downstream Intelligence Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-0.5">
          {INTELLIGENCE_OUTPUTS.map((mod) => (
            <div
              key={mod.title}
              className="rounded border border-[#E5E9EF] bg-white p-2.5 text-left shadow-xs"
            >
              <div className="text-[11px] font-semibold text-[#16845B]">{mod.title}</div>
              <p className="mt-1 text-[11px] leading-snug text-[#667085]">
                {mod.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
