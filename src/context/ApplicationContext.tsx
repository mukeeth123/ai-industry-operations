import React, { createContext, useContext, useMemo, useState } from 'react';
import { DEFAULT_GLOBAL_THRESHOLDS, INITIAL_MACHINES } from '../data/machines';
import { FACILITY_OPTIONS } from '../data/productionData';
import { SIMULATION_SCENARIOS } from '../data/sensorData';
import { DEFAULT_ROI_INPUTS } from '../engine/roiCalculator';
import {
  runCentralSimulationEngine,
  SimulationStateOutput,
} from '../engine/simulationEngine';
import {
  AppPreferences,
  Machine,
  OperatingThresholds,
  PageId,
  RecommendationStatus,
  ROIInputs,
  SensorReadings,
  SimulationScenarioId,
  UserProfile,
} from '../types';

const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: 'Operations Lead',
  roleTitle: 'Plant Engineering',
  department: 'Manufacturing Operations',
  shift: 'Shift A (06:00 – 14:00)',
  contactNote: 'Plant Control Desk — Unit 01',
  receiveCriticalAlerts: true,
  receiveBehaviourDriftAlerts: true,
};

const DEFAULT_APP_PREFERENCES: AppPreferences = {
  showTechnicalTooltips: true,
  showAlertCountBadges: true,
  autoSyncAssistantContext: true,
};

interface ApplicationContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedFacility: string;
  setSelectedFacility: (facility: string) => void;
  selectedMachineId: string;
  setSelectedMachineId: (machineId: string) => void;
  selectedIncidentId: string;
  setSelectedIncidentId: (incidentId: string) => void;
  globalThresholds: OperatingThresholds;
  updateGlobalThresholds: (next: Partial<OperatingThresholds>) => void;
  resetGlobalThresholds: () => void;
  simulationState: SimulationStateOutput;
  updateMachineReadings: (machineId: string, readings: Partial<SensorReadings>) => void;
  applyScenarioToMachine: (machineId: string, scenarioId: SimulationScenarioId) => void;
  restoreMachineNormal: (machineId: string) => void;
  resetAllSimulations: () => void;
  updateRecommendationStatus: (
    recommendationId: string,
    status: RecommendationStatus,
    scheduledDate?: string
  ) => void;
  roiInputs: ROIInputs;
  updateRoiInputs: (next: Partial<ROIInputs>) => void;
  navigateToMachine: (machineId: string) => void;
  navigateToIncident: (incidentId: string) => void;
  lastSimulationTimestamp: string;
  userProfile: UserProfile;
  updateUserProfile: (next: Partial<UserProfile>) => void;
  appPreferences: AppPreferences;
  updateAppPreferences: (next: Partial<AppPreferences>) => void;
}

const ApplicationContext = createContext<ApplicationContextValue | undefined>(undefined);

export const ApplicationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedFacility, setSelectedFacility] = useState<string>(FACILITY_OPTIONS[0]);
  const [rawMachines, setRawMachines] = useState<Machine[]>(() =>
    INITIAL_MACHINES.map((m) => ({
      ...m,
      readings: { ...m.readings },
      baseline: { ...m.baseline },
      thresholds: { ...m.thresholds },
    }))
  );
  const [selectedMachineId, setSelectedMachineId] = useState<string>('M-04');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('INC-01');
  const [globalThresholds, setGlobalThresholds] = useState<OperatingThresholds>(
    DEFAULT_GLOBAL_THRESHOLDS
  );
  const [recommendationOverrides, setRecommendationOverrides] = useState<
    Record<string, { status: RecommendationStatus; scheduledDate?: string }>
  >({});
  const [roiInputs, setRoiInputs] = useState<ROIInputs>(DEFAULT_ROI_INPUTS);
  const [lastSimulationTimestamp, setLastSimulationTimestamp] = useState<string>('Initial Baseline');
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [appPreferences, setAppPreferences] = useState<AppPreferences>(DEFAULT_APP_PREFERENCES);

  const simulationState = useMemo(
    () =>
      runCentralSimulationEngine(rawMachines, globalThresholds, recommendationOverrides),
    [rawMachines, globalThresholds, recommendationOverrides]
  );

  const stampUpdate = () => {
    const now = new Date();
    setLastSimulationTimestamp(
      now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
  };

  const updateMachineReadings = (
    machineId: string,
    readings: Partial<SensorReadings>
  ) => {
    setRawMachines((prev) =>
      prev.map((m) =>
        m.id === machineId
          ? {
              ...m,
              readings: { ...m.readings, ...readings },
            }
          : m
      )
    );
    stampUpdate();
  };

  const applyScenarioToMachine = (
    machineId: string,
    scenarioId: SimulationScenarioId
  ) => {
    const scenario = SIMULATION_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;

    setRawMachines((prev) =>
      prev.map((m) =>
        m.id === machineId
          ? {
              ...m,
              readings: scenario.applyToMachine(m.baseline),
            }
          : m
      )
    );
    stampUpdate();
  };

  const restoreMachineNormal = (machineId: string) => {
    applyScenarioToMachine(machineId, 'normal');
  };

  const resetAllSimulations = () => {
    setRawMachines(
      INITIAL_MACHINES.map((m) => ({
        ...m,
        readings: { ...m.readings },
        baseline: { ...m.baseline },
        thresholds: { ...m.thresholds },
      }))
    );
    setGlobalThresholds(DEFAULT_GLOBAL_THRESHOLDS);
    setRecommendationOverrides({});
    setLastSimulationTimestamp('Reset to Demo Baseline');
  };

  const updateGlobalThresholds = (next: Partial<OperatingThresholds>) => {
    setGlobalThresholds((prev) => ({ ...prev, ...next }));
  };

  const resetGlobalThresholds = () => {
    setGlobalThresholds(DEFAULT_GLOBAL_THRESHOLDS);
  };

  const updateRecommendationStatus = (
    recommendationId: string,
    status: RecommendationStatus,
    scheduledDate?: string
  ) => {
    setRecommendationOverrides((prev) => ({
      ...prev,
      [recommendationId]: { status, scheduledDate },
    }));
  };

  const updateRoiInputs = (next: Partial<ROIInputs>) => {
    setRoiInputs((prev) => ({ ...prev, ...next }));
  };

  const navigateToMachine = (machineId: string) => {
    setSelectedMachineId(machineId);
    setActivePage('equipment');
  };

  const navigateToIncident = (incidentId: string) => {
    setSelectedIncidentId(incidentId);
    setActivePage('downtime');
  };

  const updateUserProfile = (next: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...next }));
  };

  const updateAppPreferences = (next: Partial<AppPreferences>) => {
    setAppPreferences((prev) => ({ ...prev, ...next }));
  };

  return (
    <ApplicationContext.Provider
      value={{
        activePage,
        setActivePage,
        selectedFacility,
        setSelectedFacility,
        selectedMachineId,
        setSelectedMachineId,
        selectedIncidentId,
        setSelectedIncidentId,
        globalThresholds,
        updateGlobalThresholds,
        resetGlobalThresholds,
        simulationState,
        updateMachineReadings,
        applyScenarioToMachine,
        restoreMachineNormal,
        resetAllSimulations,
        updateRecommendationStatus,
        roiInputs,
        updateRoiInputs,
        navigateToMachine,
        navigateToIncident,
        lastSimulationTimestamp,
        userProfile,
        updateUserProfile,
        appPreferences,
        updateAppPreferences,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export function useApplication(): ApplicationContextValue {
  const ctx = useContext(ApplicationContext);
  if (!ctx) {
    throw new Error('useApplication must be used within ApplicationProvider');
  }
  return ctx;
}
