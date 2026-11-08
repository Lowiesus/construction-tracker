import { initializeCompliance } from "./features/compliance";
import { initializeDashboard } from "./features/dashboard";
import type { DashboardFeature } from "./features/dashboard";
import { initializeInvoices } from "./features/invoices";
import type { InvoicesFeature } from "./features/invoices";
import { initializeProjects } from "./features/projects";
import type { ProjectsFeature } from "./features/projects";
import type { DateRange } from "./types";

let currentDateRange: DateRange = { start_date: null, end_date: null };
let dashboard!: DashboardFeature;
let projects!: ProjectsFeature;
let invoices!: InvoicesFeature;

const compliance = initializeCompliance();

projects = initializeProjects({
  loadDashboard: () => dashboard.loadDashboard(),
  loadProjectReports: () => dashboard.loadProjectReports(),
});

invoices = initializeInvoices({
  loadDashboard: () => dashboard.loadDashboard(),
  loadProjectReports: () => dashboard.loadProjectReports(),
  getDateRange: () => currentDateRange,
});

dashboard = initializeDashboard({
  getDateRange: () => currentDateRange,
  setDateRange: (range) => {
    currentDateRange = range;
  },
  loadInvoices: () => invoices.loadInvoices(),
  loadProjects: () => projects.loadProjects(),
  loadProjectOptions: () => invoices.loadProjectOptions(),
  loadWebhookStats: () => compliance.loadWebhookStats(),
  loadWebhookAlerts: () => compliance.loadWebhookAlerts(),
});

void dashboard.loadDashboard();
void projects.loadProjects();
void invoices.loadInvoices();
void invoices.loadProjectOptions();
void dashboard.loadProjectReports();
void compliance.loadWebhookStats();
void compliance.loadWebhookAlerts();
