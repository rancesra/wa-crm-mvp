export type BusinessMode = 'SALES' | 'APPOINTMENTS' | 'MIXED';
export type VerticalCode = 'SALES' | 'BARBERSHOP' | 'CLINIC_BASIC';

export type OpportunityStage =
  | 'NEW'
  | 'QUALIFIED'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type TaskStatus = 'OPEN' | 'DONE' | 'CANCELED';
export type AppointmentStatus =
  | 'TENTATIVE'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'NO_SHOW'
  | 'CANCELLED'
  | 'RESCHEDULED';

export interface DashboardSummary {
  contacts: number;
  opportunities: number;
  openTasks: number;
  appointmentsToday: number;
  remindersPending: number;
  pipelineByStage: Record<string, number>;
}
