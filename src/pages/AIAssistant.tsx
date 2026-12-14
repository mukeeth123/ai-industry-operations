import React, { useState } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import { StructuredInvestigationFlow } from '../components/assistant/StructuredInvestigationFlow';
import { useApplication } from '../context/ApplicationContext';
import {
  buildStructuredAnswer,
  PAGE_SUGGESTED_QUESTIONS,
} from '../engine/assistantLogic';

export const AIAssistant: React.FC = () => {
  const {
    simulationState,
    selectedMachineId,
    setSelectedMachineId,
    selectedIncidentId,
    setSelectedIncidentId,
  } = useApplication();

  const suggestedQuestions = PAGE_SUGGESTED_QUESTIONS.assistant;
  const [customQuery, setCustomQuery] = useState('');
  const [activeQuestion, setActiveQuestion] = useState(suggestedQuestions[0]);

  const machine =
    simulationState.machines.find((m) => m.id === selectedMachineId) ??
    simulationState.machines[0];
  const incident =
    simulationState.downtime.incidents.find((i) => i.id === selectedIncidentId) ??
    simulationState.downtime.incidents[0];

  const answer = buildStructuredAnswer(
    activeQuestion,
    machine,
    incident,
    simulationState
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    setActiveQuestion(customQuery.trim());
    setCustomQuery('');
  };

  const handleMachineSelect = (nextMachineId: string) => {
    setSelectedMachineId(nextMachineId);
    const matchingIncident = simulationState.downtime.incidents.find(
      (inc) => inc.machineId === nextMachineId
    );
    if (matchingIncident) {
      setSelectedIncidentId(matchingIncident.id);
    }
  };

  const handleIncidentSelect = (nextIncidentId: string) => {
    setSelectedIncidentId(nextIncidentId);
    const inc = simulationState.downtime.incidents.find((i) => i.id === nextIncidentId);
    if (inc) {
      setSelectedMachineId(inc.machineId);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Structured diagnostic assistant powered by local predefined reasoning and live simulated machine state.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Target Machine"
            value={machine.id}
            onChange={(e) => handleMachineSelect(e.target.value)}
            className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230]"
          >
            {simulationState.machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Target Incident"
            value={incident.id}
            onChange={(e) => handleIncidentSelect(e.target.value)}
            className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#182230]"
          >
            {simulationState.downtime.incidents.map((inc) => (
              <option key={inc.id} value={inc.id}>
                {inc.id}: {inc.machineName} ({inc.reason})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Selector + Structured Response (Navy Blue Theme) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-4 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-[#1E3A5F]" />
            <h2 className="text-sm font-semibold text-[#182230]">
              Investigation Prompts
            </h2>
          </div>

          <div className="space-y-1.5">
            {suggestedQuestions.map((q) => {
              const isSelected = activeQuestion === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setActiveQuestion(q)}
                  className={`w-full rounded border px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'border-[#1E3A5F] bg-[#EFF4FA] font-semibold text-[#1E3A5F]'
                      : 'border-[#E5E9EF] bg-[#F8FAFC] text-[#182230] hover:border-[#BFD0E6]'
                  }`}
                >
                  {q}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="pt-2 border-t border-[#E5E9EF] flex gap-2">
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder="Ask about stoppage, anomalies, ROI..."
              className="flex-1 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#182230] focus:border-[#1E3A5F] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit investigation question"
              className="inline-flex items-center justify-center rounded bg-[#1E3A5F] px-2.5 py-1.5 text-white hover:bg-[#162B47]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
          <div className="border-b border-[#E5E9EF] pb-3">
            <div className="text-[11px] font-semibold text-[#1E3A5F]">
              Active Inquiry
            </div>
            <h2 className="text-sm font-semibold text-[#182230] mt-0.5">
              {answer.question}
            </h2>
            <p className="mt-2 rounded border border-[#BFD0E6] bg-[#EFF4FA]/70 p-3 text-xs leading-relaxed text-[#182230]">
              {answer.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded border border-[#E5E9EF] bg-[#F8FAFC] p-3">
              <div className="font-semibold text-[#182230] mb-1.5">
                Observed Readings &amp; Evidence
              </div>
              <ul className="space-y-1 text-[#667085] list-disc pl-4">
                {answer.observedReadings.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-[#FDE68A] bg-[#FFFAEB]/60 p-3">
              <div className="font-semibold text-[#B57D00] mb-1.5">
                Potential Contributing Factors
              </div>
              <ul className="space-y-1 text-[#182230] list-disc pl-4">
                {answer.potentialCauses.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-[#BFD0E6] bg-[#EFF4FA]/70 p-3">
              <div className="font-semibold text-[#1E3A5F] mb-1.5">
                Recommended Actions
              </div>
              <ul className="space-y-1 text-[#182230] list-disc pl-4">
                {answer.recommendedActions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* 8-Step Investigation Workflow */}
      <StructuredInvestigationFlow
        machine={machine}
        incident={incident}
        simulationState={simulationState}
      />
    </div>
  );
};
