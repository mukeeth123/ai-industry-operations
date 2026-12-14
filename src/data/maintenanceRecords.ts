import { MaintenanceRecommendation } from '../types';

export const INITIAL_MAINTENANCE_OVERRIDES: Record<
  string,
  Pick<MaintenanceRecommendation, 'status' | 'scheduledDate'>
> = {};

export const SCHEDULED_MAINTENANCE_BACKLOG = [
  {
    id: 'SCH-01',
    machineId: 'M-04',
    machineName: 'Industrial Motor M-04',
    task: 'Drive-end bearing inspection & shaft alignment check',
    dueDate: '2026-12-16',
    status: 'Immediate Attention' as const,
  },
  {
    id: 'SCH-02',
    machineId: 'M-01',
    machineName: 'CNC Machine M-01',
    task: 'Spindle cooling circuit flush & thermal sensor verification',
    dueDate: '2026-12-14',
    status: 'Immediate Attention' as const,
  },
  {
    id: 'SCH-03',
    machineId: 'M-02',
    machineName: 'Hydraulic Press M-02',
    task: 'Hydraulic pressure regulator & line seal check',
    dueDate: '2026-12-28',
    status: 'Upcoming' as const,
  },
  {
    id: 'SCH-04',
    machineId: 'M-05',
    machineName: 'Packaging Machine M-05',
    task: 'Pneumatic actuator & sealing jaw calibration',
    dueDate: '2026-12-30',
    status: 'Upcoming' as const,
  },
];
