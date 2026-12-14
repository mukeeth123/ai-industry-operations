import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, MessageSquareText, Send, X } from 'lucide-react';
import { useApplication } from '../../context/ApplicationContext';
import {
  buildStructuredAnswer,
  PAGE_CONTEXT_LABELS,
  PAGE_SUGGESTED_QUESTIONS,
} from '../../engine/assistantLogic';

export const FloatingAssistantWidget: React.FC = () => {
  const {
    activePage,
    setActivePage,
    simulationState,
    selectedMachineId,
    selectedIncidentId,
    appPreferences,
  } = useApplication();

  const [isOpen, setIsOpen] = useState(false);
  const [customQuery, setCustomQuery] = useState('');
  const pageQuestions = PAGE_SUGGESTED_QUESTIONS[activePage];
  const [activeQuestion, setActiveQuestion] = useState<string>(pageQuestions[0]);
  const answerScrollRef = useRef<HTMLDivElement>(null);

  // Automatically sync suggested question when navigating between pages
  useEffect(() => {
    if (appPreferences.autoSyncAssistantContext) {
      setActiveQuestion(PAGE_SUGGESTED_QUESTIONS[activePage][0]);
    }
  }, [activePage, appPreferences.autoSyncAssistantContext]);

  // Scroll answer view to top whenever the active question changes
  useEffect(() => {
    if (answerScrollRef.current) {
      answerScrollRef.current.scrollTop = 0;
    }
  }, [activeQuestion, isOpen]);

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

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <div
          className="mb-3 w-[360px] sm:w-[410px] max-w-[calc(100vw-2.5rem)] rounded-md border border-[#CBD5E1] bg-white shadow-xl overflow-hidden flex flex-col max-h-[80vh]"
          role="dialog"
          aria-label="Page Investigation Assistant"
        >
          {/* Navy blue header */}
          <div className="flex shrink-0 items-center justify-between bg-[#1E3A5F] px-4 py-3 text-white">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquareText className="h-4 w-4 shrink-0 text-[#93C5FD]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">
                  Investigation Assistant
                </div>
                <div className="truncate text-[11px] text-[#BFDBFE]">
                  Context: {PAGE_CONTEXT_LABELS[activePage]}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {activePage !== 'assistant' && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setActivePage('assistant');
                  }}
                  title="Open full Investigation Assistant"
                  className="inline-flex items-center gap-1 rounded bg-[#2B4C7E] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#365C96]"
                >
                  <span>Full View</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimise assistant"
                className="rounded p-1 text-[#BFDBFE] hover:bg-[#2B4C7E] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Structured Answer */}
          <div
            ref={answerScrollRef}
            className="flex-1 overflow-y-auto p-3.5 text-xs"
          >
            <div className="rounded border border-[#BFD0E6] bg-[#EFF4FA]/60 p-3 space-y-2.5">
              <div className="font-semibold text-[#1E3A5F]">{answer.question}</div>
              <p className="text-[#182230] leading-relaxed">{answer.summary}</p>

              <div className="border-t border-[#CBD5E1] pt-2">
                <div className="text-[11px] font-semibold text-[#182230] mb-1">
                  Observed Evidence
                </div>
                <ul className="space-y-0.5 text-[11px] text-[#667085] list-disc pl-4">
                  {answer.observedReadings.slice(0, 3).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#CBD5E1] pt-2">
                <div className="text-[11px] font-semibold text-[#B57D00] mb-1">
                  Potential Factors
                </div>
                <ul className="space-y-0.5 text-[11px] text-[#182230] list-disc pl-4">
                  {answer.potentialCauses.slice(0, 2).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#CBD5E1] pt-2">
                <div className="text-[11px] font-semibold text-[#1E3A5F] mb-1">
                  Recommended Actions
                </div>
                <ul className="space-y-0.5 text-[11px] text-[#182230] list-disc pl-4">
                  {answer.recommendedActions.slice(0, 2).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Mock / Suggested Questions pinned right above text box */}
          <div className="shrink-0 border-t border-[#E5E9EF] bg-[#F8FAFC] px-3 pt-2.5 pb-2">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#667085] mb-1.5">
              Suggested Questions ({PAGE_CONTEXT_LABELS[activePage]})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pageQuestions.map((q) => {
                const selected = activeQuestion === q;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setActiveQuestion(q)}
                    className={`rounded border px-2 py-1 text-left text-[11px] leading-tight transition-colors ${
                      selected
                        ? 'border-[#1E3A5F] bg-[#1E3A5F] font-medium text-white'
                        : 'border-[#CBD5E1] bg-white text-[#182230] hover:border-[#1E3A5F] hover:bg-[#EFF4FA]'
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom prompt input */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 flex items-center gap-2 border-t border-[#E5E9EF] bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder={`Ask about ${PAGE_CONTEXT_LABELS[activePage]}...`}
              className="flex-1 rounded border border-[#E5E9EF] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#182230] focus:border-[#1E3A5F] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="inline-flex items-center justify-center rounded bg-[#1E3A5F] px-2.5 py-1.5 text-white hover:bg-[#162B47]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Compact Navy Blue Floating Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-md border border-[#2B4C7E] bg-[#1E3A5F] px-3.5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#162B47] transition-colors"
      >
        <MessageSquareText className="h-4 w-4 text-[#93C5FD]" />
        <span>AI Investigation Assistant</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#BFDBFE] transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
};
