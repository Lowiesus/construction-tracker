import type {
  AgingData,
  PaymentVelocityData,
  RevenueTrendData,
} from "../charts";

export type {
  AgingData,
  PaymentVelocityData,
  ProjectHealthData,
  RevenueTrendData,
} from "../charts";

export interface DashboardSummary {
  project_id: number;
  project_name: string;
  contract_value: string;
  status: string;
  total_projects: number;
  active_projects: number;
  completed_projects: number;
  total_contract_value: string;
  total_invoiced: string;
  total_paid: string;
  outstanding_balance: string;
  unpaid_invoice_count: number;
  overdue_invoice_count: number;
  overdue_balance: string;
}

export interface Project {
  project_id: number;
  project_name: string;
  contract_value: string;
  status: "active" | "completed";
  client_name?: string | null;
  client_email?: string | null;
  client_company?: string | null;
}

export interface ProjectReport {
  project_id: number;
  project_name: string;
  status: string;
  contract_value: string;
  invoice_count: number;
  total_invoiced: string;
  total_paid: string;
  outstanding_balance: string;
  invoiced_pct?: number;
  paid_pct?: number;
  overdue_ratio?: number;
  health_score?: number;
}

export interface Payment {
  payment_id: number;
  invoice_id: number;
  amount: string;
  payment_date: string;
}

export interface Invoice {
  invoice_id: number;
  project_id: number;
  project_name: string;
  amount: string;
  due_date: string;
  amount_paid: string;
  outstanding_balance: string;
}

export interface WebhookStats {
  total_events: number;
  pending_events: number;
  sent_events: number;
  failed_events: number;
  total_attempts: number;
}

export interface WebhookAlert {
  alert_id: number;
  event_id: number;
  alert_type: string;
  message: string;
  created_at: string;
  acknowledged_at: string | null;
}

export interface WebhookStreamData {
  stats: WebhookStats;
  alerts: WebhookAlert[];
}

export interface DateRange {
  start_date: string | null;
  end_date: string | null;
}

export type InvoiceFilter = "all" | "unpaid" | "overdue" | "paid";

export type DashboardChartData = {
  revenueTrend: RevenueTrendData[];
  aging: AgingData;
  paymentVelocity: PaymentVelocityData;
};
