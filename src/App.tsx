import React from 'react';
import { AppShell } from './components/layout/AppShell';
import { ApplicationProvider, useApplication } from './context/ApplicationContext';
import { AIAssistant } from './pages/AIAssistant';
import { AnomalyDetection } from './pages/AnomalyDetection';
import { DowntimeInvestigation } from './pages/DowntimeInvestigation';
import { EquipmentIntelligence } from './pages/EquipmentIntelligence';
import { IntegrationArchitecture } from './pages/IntegrationArchitecture';
import { MaintenanceIntelligence } from './pages/MaintenanceIntelligence';
import { OperationsOverview } from './pages/OperationsOverview';
import { ProductionAnalytics } from './pages/ProductionAnalytics';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { SimulationCentre } from './pages/SimulationCentre';
import { SystemConnectors } from './pages/SystemConnectors';

const PageRouter: React.FC = () => {
  const { activePage } = useApplication();

  switch (activePage) {
    case 'overview':
      return <OperationsOverview />;
    case 'equipment':
      return <EquipmentIntelligence />;
    case 'anomalies':
      return <AnomalyDetection />;
    case 'downtime':
      return <DowntimeInvestigation />;
    case 'maintenance':
      return <MaintenanceIntelligence />;
    case 'production':
      return <ProductionAnalytics />;
    case 'simulation':
      return <SimulationCentre />;
    case 'assistant':
      return <AIAssistant />;
    case 'connectors':
      return <SystemConnectors />;
    case 'architecture':
      return <IntegrationArchitecture />;
    case 'profile':
      return <ProfilePage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <OperationsOverview />;
  }
};

export function App() {
  return (
    <ApplicationProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
    </ApplicationProvider>
  );
}

export default App;
