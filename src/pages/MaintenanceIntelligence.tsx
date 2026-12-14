import React, { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { KpiCard } from '../components/common/KpiCard';
import { RecommendationCard } from '../components/maintenance/RecommendationCard';
import { useApplication } from '../context/ApplicationContext';
import { MaintenanceRecommendation } from '../types';

export const MaintenanceIntelligence: React.FC = () => {
  const { simulationState, updateRecommendationStatus, navigateToMachine } =
    useApplication();
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [pendingAction, setPendingAction] = useState<{
    type: 'schedule' | 'resolve';
    rec: MaintenanceRecommendation;
  } | null>(null);

  const recommendations = simulationState.recommendations;

  const immediateCount = recommendations.filter(
    (r) => r.priority === 'Immediate' && r.status !== 'Resolved'
  ).length;
  const highPriorityCount = recommendations.filter(
    (r) => r.priority === 'High' && r.status !== 'Resolved'
  ).length;
  const upcomingCount = recommendations.filter(
    (r) => r.priority === 'Scheduled' || r.status === 'Scheduled'
  ).length;
  const overdueOrMonitoringCount = simulationState.machines.filter(
    (m) => m.status !== 'Operational'
  ).length;

  const filtered = useMemo(() => {
    if (priorityFilter === 'ALL') return recommendations;
    return recommendations.filter((r) => r.priority === priorityFilter);
  }, [recommendations, priorityFilter]);

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    if (pendingAction.type === 'schedule') {
      updateRecommendationStatus(pendingAction.rec.id, 'Scheduled', '2026-12-15 (Next Shift Window)');
    } else {
      updateRecommendationStatus(pendingAction.rec.id, 'Resolved');
    }
    setPendingAction(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#667085]">
          Actionable inspection and maintenance guidance derived from simulated machine behaviour and anomalies.
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="maint-filter" className="text-xs text-[#667085]">
            Priority:
          </label>
          <select
            id="maint-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs text-[#182230]"
          >
            <option value="ALL">All Priorities</option>
            <option value="Immediate">Immediate</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Scheduled">Scheduled</option>
          </select>
        </div>
      </div>

      {/* Maintenance Overview KPIs (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Immediate Attention Required"
          value={immediateCount}
          subtext="Critical / stopped equipment items"
          tone={immediateCount > 0 ? 'critical' : 'healthy'}
        />
        <KpiCard
          label="High-Priority Inspections"
          value={highPriorityCount}
          subtext="Recommended within 24 hours"
          tone={highPriorityCount > 0 ? 'warning' : 'healthy'}
        />
        <KpiCard
          label="Upcoming Scheduled Maintenance"
          value={upcomingCount}
          subtext="Planned preventive service items"
        />
        <KpiCard
          label="Machines Under Active Monitoring"
          value={`${overdueOrMonitoringCount} / 6`}
          subtext="0 overdue • elevated watch active"
          tooltip="Count of assets currently exhibiting elevated risk or stoppage requiring close supervision."
        />
      </div>

      {/* Recommendation list */}
      <div className="space-y-3">
        {filtered.map((rec) => (
          <RecommendationCard
            key={rec.id}
            recommendation={rec}
            onMarkReviewed={(item) => updateRecommendationStatus(item.id, 'Reviewed')}
            onSchedule={(item) => setPendingAction({ type: 'schedule', rec: item })}
            onResolve={(item) => setPendingAction({ type: 'resolve', rec: item })}
            onViewMachine={navigateToMachine}
          />
        ))}
      </div>

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === 'schedule'
            ? 'Schedule Maintenance Window'
            : 'Resolve Maintenance Recommendation'
        }
        description={
          pendingAction?.type === 'schedule'
            ? `Schedule a planned inspection window for ${pendingAction.rec.machineName} (${pendingAction.rec.identifiedCondition})? This updates local workflow status in the demo.`
            : `Mark the recommendation for ${pendingAction?.rec.machineName} as resolved? You can reset demo state anytime in Simulation Centre.`
        }
        confirmLabel={
          pendingAction?.type === 'schedule' ? 'Confirm Schedule' : 'Mark Resolved'
        }
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};
