import React, { useState } from 'react';
import { CheckCircle, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { MachineSelectorBar } from '../components/machines/MachineSelectorBar';
import { LiveImpactPreview } from '../components/simulation/LiveImpactPreview';
import { SensorControlPanel } from '../components/simulation/SensorControlPanel';
import { useApplication } from '../context/ApplicationContext';
import { SIMULATION_SCENARIOS } from '../data/sensorData';
import { SimulationScenarioId } from '../types';

export const SimulationCentre: React.FC = () => {
  const {
    simulationState,
    selectedMachineId,
    updateMachineReadings,
    applyScenarioToMachine,
    restoreMachineNormal,
    resetAllSimulations,
    lastSimulationTimestamp,
  } = useApplication();

  const [selectedScenario, setSelectedScenario] = useState<SimulationScenarioId>(
    'gradual_deterioration'
  );
  const [confirmAction, setConfirmAction] = useState<
    null | 'reset_all' | 'restore_normal'
  >(null);
  const [simNotice, setSimNotice] = useState<string | null>(null);

  const machine =
    simulationState.machines.find((m) => m.id === selectedMachineId) ??
    simulationState.machines[0];

  const handleRunSimulation = () => {
    applyScenarioToMachine(machine.id, selectedScenario);
    const sc = SIMULATION_SCENARIOS.find((s) => s.id === selectedScenario);
    setSimNotice(
      `Applied "${sc?.name ?? selectedScenario}" to ${machine.name}. All modules updated.`
    );
  };

  const handleConfirm = () => {
    if (confirmAction === 'reset_all') {
      resetAllSimulations();
      setSimNotice('All six machines and detection rules restored to initial demo baseline.');
    } else if (confirmAction === 'restore_normal') {
      restoreMachineNormal(machine.id);
      setSimNotice(`${machine.name} restored to healthy historical baseline.`);
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Adjust sensor sliders or apply deterministic operating scenarios. Every change propagates immediately across all dashboards.
        </p>
        <div className="flex items-center gap-2 text-xs text-[#667085]">
          <span>Last evaluation:</span>
          <span className="font-medium text-[#182230]">{lastSimulationTimestamp}</span>
        </div>
      </div>

      {simNotice && (
        <div className="flex items-center justify-between gap-2 rounded border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2 text-xs text-[#16845B]">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{simNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSimNotice(null)}
            className="text-[11px] font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Machine selector */}
      <MachineSelectorBar />

      {/* Main simulation workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Sliders & Controls */}
        <section className="lg:col-span-5 rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-5">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#182230]">
                Sensor Parameters — {machine.name}
              </h2>
              <p className="text-xs text-[#667085]">
                Move sliders to test threshold &amp; behaviour-based detection
              </p>
            </div>
          </div>

          <SensorControlPanel
            machine={machine}
            onChangeReading={(key, value) => {
              updateMachineReadings(machine.id, { [key]: value });
              setSimNotice(null);
            }}
          />

          {/* Simulation controls */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E9EF] pt-3">
            <button
              type="button"
              onClick={handleRunSimulation}
              className="inline-flex items-center gap-1.5 rounded bg-[#16845B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#126E4B]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Simulation</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmAction('restore_normal')}
              className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-white px-3 py-1.5 text-xs font-medium text-[#182230] hover:bg-[#F5F7FA]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" />
              <span>Restore Normal Operation</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmAction('reset_all')}
              className="inline-flex items-center gap-1.5 rounded border border-[#E5E9EF] bg-white px-3 py-1.5 text-xs font-medium text-[#D64545] hover:bg-[#FEF2F2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Simulation</span>
            </button>
          </div>
        </section>

        {/* Right: Deterministic Scenario Presets + Live Impact */}
        <div className="lg:col-span-7 space-y-4">
          <section className="rounded-md border border-[#E5E9EF] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#182230]">
                  Predefined Operating Scenarios
                </h2>
                <p className="text-xs text-[#667085]">
                  Click a scenario to apply it immediately to {machine.name}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunSimulation}
                className="rounded border border-[#16845B] bg-white px-2.5 py-1 text-xs font-medium text-[#16845B] hover:bg-[#ECFDF3]"
              >
                Apply Selected Scenario
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SIMULATION_SCENARIOS.map((sc) => {
                const isActive = selectedScenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSelectedScenario(sc.id);
                      applyScenarioToMachine(machine.id, sc.id);
                      setSimNotice(`Applied "${sc.name}" to ${machine.name}.`);
                    }}
                    className={`rounded border p-2.5 text-left transition-colors ${
                      isActive
                        ? 'border-[#16845B] bg-[#ECFDF3]/50'
                        : 'border-[#E5E9EF] bg-[#F8FAFC] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#182230]">{sc.name}</div>
                    <div className="mt-0.5 text-[11px] text-[#667085] line-clamp-2">
                      {sc.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <LiveImpactPreview machine={machine} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === 'reset_all'
            ? 'Reset Entire Simulation'
            : `Restore ${machine.name} to Normal Operation`
        }
        description={
          confirmAction === 'reset_all'
            ? 'This will reset all six machines, sensor readings, detection rules, and recommendation statuses back to the initial demonstration baseline.'
            : `Restore ${machine.name} sensor parameters to its healthy historical baseline?`
        }
        confirmLabel={
          confirmAction === 'reset_all' ? 'Reset All' : 'Restore Normal'
        }
        variant={confirmAction === 'reset_all' ? 'danger' : 'primary'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
