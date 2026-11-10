import { initializeCompliance } from "./features/compliance";
import { initializeDashboard } from "./features/dashboard";
import type { DashboardFeature } from "./features/dashboard";
import { initializeInvoices } from "./features/invoices";
import type { InvoicesFeature } from "./features/invoices";
import { initializeProjects } from "./features/projects";
import type { ProjectsFeature } from "./features/projects";
import type { DateRange } from "./types";
import { renderPage } from "./pages";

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

// Initialize all features
void dashboard.loadDashboard();
void projects.loadProjects();
void invoices.loadInvoices();
void invoices.loadProjectOptions();
void dashboard.loadProjectReports();
void compliance.loadWebhookStats();
void compliance.loadWebhookAlerts();

// ============================================================
// Sidebar Navigation & Page Routing
// ============================================================

type PageName =
  | "dashboard"
  | "projects"
  | "projects-new"
  | "invoices"
  | "payments"
  | "reports"
  | "analytics"
  | "webhooks"
  | "settings";

const navLinks = document.querySelectorAll<HTMLAnchorElement>(".nav-link");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarClose = document.getElementById("sidebar-close");

function showPage(page: PageName): void {
  // Render page content
  const pageContent = document.getElementById("page-content");
  if (pageContent) {
    pageContent.innerHTML = renderPage(page);
  }

  // Update active nav link
  navLinks.forEach((link) => {
    const linkPage = link.dataset.page as PageName | undefined;
    const isActive = linkPage === page;
    link.classList.toggle("bg-emerald-50", isActive);
    link.classList.toggle("text-emerald-700", isActive);
    link.classList.toggle("text-slate-700", !isActive);
    link.setAttribute("aria-current", isActive ? "page" : "false");
  });

  // Close sidebar on mobile after navigation
  if (window.innerWidth < 1024) {
    closeSidebar();
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Trigger page-specific initialization
  onPageChange(page);
}

function onPageChange(page: PageName): void {
  switch (page) {
    case "dashboard":
      void dashboard.loadDashboard();
      break;
    case "projects":
      void projects.loadProjects();
      break;
    case "invoices":
      void invoices.loadInvoices();
      void invoices.loadProjectOptions();
      break;
    case "reports":
      void dashboard.loadProjectReports();
      break;
    case "analytics":
      // Charts are loaded with dashboard
      break;
    case "webhooks":
      void compliance.loadWebhookStats();
      void compliance.loadWebhookAlerts();
      break;
  }
}

function openSidebar(): void {
  sidebar?.classList.remove("-translate-x-full");
  sidebarOverlay?.classList.remove("hidden");
  sidebarToggle?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}

function closeSidebar(): void {
  sidebar?.classList.add("-translate-x-full");
  sidebarOverlay?.classList.add("hidden");
  sidebarToggle?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

// Event Listeners
navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const page = link.dataset.page as PageName;
    if (page) {
      showPage(page);
      // Update URL hash without scrolling
      history.replaceState(null, "", `#${page}`);
    }
  });
});

sidebarToggle?.addEventListener("click", openSidebar);
sidebarClose?.addEventListener("click", closeSidebar);
sidebarOverlay?.addEventListener("click", closeSidebar);

// Handle browser back/forward
window.addEventListener("hashchange", () => {
  const hash = window.location.hash.slice(1) as PageName;
  const validPages: PageName[] = [
    "dashboard", "projects", "projects-new", "invoices",
    "payments", "reports", "analytics", "webhooks", "settings"
  ];
  if (validPages.includes(hash)) {
    showPage(hash);
  }
});

// Initialize from URL hash on load
const initialHash = window.location.hash.slice(1) as PageName;
const validPages: PageName[] = [
  "dashboard", "projects", "projects-new", "invoices",
  "payments", "reports", "analytics", "webhooks", "settings"
];
if (validPages.includes(initialHash)) {
  showPage(initialHash);
} else {
  showPage("dashboard");
}

// Handle window resize
window.addEventListener("resize", () => {
  if (window.innerWidth >= 1024) {
    closeSidebar();
  }
});

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSidebar();
  }
});

// Export for debugging
(window as any).__app = {
  dashboard,
  projects,
  invoices,
  compliance,
  navigate: showPage,
};