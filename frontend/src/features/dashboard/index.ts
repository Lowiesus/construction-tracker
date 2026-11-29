import {
  getHealthScoreColor,
  getHealthScoreLabel,
  renderAgingChart,
  renderPaymentVelocityChart,
  renderRevenueTrendChart,
} from "../../charts";
import type {
  AgingData,
  PaymentVelocityData,
  RevenueTrendData,
} from "../../charts";
import { apiUrl, requestJson } from "../../api/client";
import { getProjectReports } from "../../api/reports";
import {
  exportDashboardToPDF,
  exportTableToCSV,
} from "../../export";
import type { ExportTableData } from "../../export";
import type { DashboardSummary, DateRange, ProjectReport } from "../../types";

interface DashboardFeatureDependencies {
  getDateRange(): DateRange;
  setDateRange(range: DateRange): void;
  loadInvoices(): Promise<void>;
  loadProjects(): Promise<void>;
  loadProjectOptions(): Promise<void>;
  loadWebhookStats(): Promise<void>;
  loadWebhookAlerts(): Promise<void>;
}

export interface DashboardFeature {
  loadDashboard(): Promise<void>;
  loadProjectReports(): Promise<void>;
}

const countFields = [
  "total_projects",
  "active_projects",
  "completed_projects",
  "unpaid_invoice_count",
  "overdue_invoice_count",
] as const;
const moneyFields = [
  "total_contract_value",
  "total_invoiced",
  "total_paid",
  "outstanding_balance",
  "overdue_balance",
] as const;
const decimalPattern = /^-?\d+(?:\.\d+)?$/;

function isDashboardSummary(value: unknown): value is DashboardSummary {
  if (typeof value !== "object" || value === null) return false;
  const data = value as Record<string, unknown>;

  return (
    countFields.every(
      (field) =>
        Number.isSafeInteger(data[field]) && Number(data[field]) >= 0
    ) &&
    moneyFields.every((field) => {
      const amount = data[field];
      return (
        typeof amount === "string" &&
        decimalPattern.test(amount) &&
        Number.isFinite(Number(amount))
      );
    })
  );
}

function formatCount(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) return "—";
  return new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 }).format(
    value
  );
}

function formatMoney(value: string): string {
  const amount = value.trim();
  if (!decimalPattern.test(amount) || !Number.isFinite(Number(amount))) {
    return "—";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function initializeDashboard(
  dependencies: DashboardFeatureDependencies
): DashboardFeature {
  // These will be initialized when the page is rendered
  let statusMessage: HTMLParagraphElement | null = null;
  let refreshButton: HTMLButtonElement | null = null;
  let refreshIcon: SVGElement | null = null;
  let kpiGrid: HTMLElement | null = null;
  let dateStartInput: HTMLInputElement | null = null;
  let dateEndInput: HTMLInputElement | null = null;
  let datePresetSelect: HTMLSelectElement | null = null;
  let applyDateFilterButton: HTMLButtonElement | null = null;
  let clearDateFilterButton: HTMLButtonElement | null = null;
  let exportPdfButton: HTMLButtonElement | null = null;
  let exportCsvButton: HTMLButtonElement | null = null;
  let revenueTrendCanvas: HTMLCanvasElement | null = null;
  let agingCanvas: HTMLCanvasElement | null = null;
  let paymentVelocityCanvas: HTMLCanvasElement | null = null;
  let analyticsSection: HTMLElement | null = null;

  const valueElements: Partial<
    Record<keyof DashboardSummary, HTMLElement | null>
  > = {};

  function initElements(): void {
    statusMessage = document.querySelector<HTMLParagraphElement>("#dashboard-status");
    refreshButton = document.querySelector<HTMLButtonElement>("#refresh-button");
    refreshIcon = document.querySelector<SVGElement>("#refresh-icon");
    kpiGrid = document.querySelector<HTMLElement>("#kpi-grid");
    dateStartInput = document.querySelector<HTMLInputElement>("#date-start");
    dateEndInput = document.querySelector<HTMLInputElement>("#date-end");
    datePresetSelect = document.querySelector<HTMLSelectElement>("#date-preset");
    applyDateFilterButton = document.querySelector<HTMLButtonElement>("#apply-date-filter");
    clearDateFilterButton = document.querySelector<HTMLButtonElement>("#clear-date-filter");
    exportPdfButton = document.querySelector<HTMLButtonElement>("#export-pdf");
    exportCsvButton = document.querySelector<HTMLButtonElement>("#export-csv");
    revenueTrendCanvas = document.querySelector<HTMLCanvasElement>("#revenue-trend-chart");
    agingCanvas = document.querySelector<HTMLCanvasElement>("#aging-chart");
    paymentVelocityCanvas = document.querySelector<HTMLCanvasElement>("#payment-velocity-chart");
    analyticsSection = document.querySelector<HTMLElement>("#analytics-section");

    valueElements.total_projects = document.querySelector<HTMLElement>("#total-projects");
    valueElements.active_projects = document.querySelector<HTMLElement>("#active-projects");
    valueElements.completed_projects = document.querySelector<HTMLElement>("#completed-projects");
    valueElements.total_contract_value = document.querySelector<HTMLElement>("#contract-value");
    valueElements.total_invoiced = document.querySelector<HTMLElement>("#total-invoiced");
    valueElements.total_paid = document.querySelector<HTMLElement>("#total-paid");
    valueElements.outstanding_balance = document.querySelector<HTMLElement>("#outstanding-balance");
    valueElements.unpaid_invoice_count = document.querySelector<HTMLElement>("#unpaid-invoices");
    valueElements.overdue_invoice_count = document.querySelector<HTMLElement>("#overdue-invoices");
    valueElements.overdue_balance = document.querySelector<HTMLElement>("#overdue-balance");
  }

  function attachEventListeners(): void {
    refreshButton?.addEventListener("click", () => {
      void loadDashboard();
      void dependencies.loadProjects();
      void dependencies.loadInvoices();
      void dependencies.loadProjectOptions();
      void loadProjectReports();
      void dependencies.loadWebhookStats();
      void dependencies.loadWebhookAlerts();
    });

    datePresetSelect?.addEventListener("change", () => {
      const preset = datePresetSelect?.value;
      if (!preset) return;
      const today = new Date();
      let startDate: Date | null = null;
      let endDate: Date | null = today;

      switch (preset) {
        case "today":
          startDate = today;
          break;
        case "week":
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 7);
          break;
        case "month":
          startDate = new Date(today);
          startDate.setMonth(today.getMonth() - 1);
          break;
        case "quarter":
          startDate = new Date(today);
          startDate.setMonth(today.getMonth() - 3);
          break;
        case "year":
          startDate = new Date(today);
          startDate.setFullYear(today.getFullYear() - 1);
          break;
        case "custom":
          return;
        default:
          startDate = null;
          endDate = null;
      }

      const start = startDate?.toISOString().split("T")[0] ?? null;
      const end = endDate?.toISOString().split("T")[0] ?? null;
      if (start && dateStartInput) dateStartInput.value = start;
      if (end && dateEndInput) dateEndInput.value = end;
      dependencies.setDateRange({ start_date: start, end_date: end });
      void loadDashboard();
    });

    applyDateFilterButton?.addEventListener("click", () => {
      dependencies.setDateRange({
        start_date: dateStartInput?.value || null,
        end_date: dateEndInput?.value || null,
      });
      if (datePresetSelect) datePresetSelect.value = "custom";
      void loadDashboard();
    });

    clearDateFilterButton?.addEventListener("click", () => {
      dependencies.setDateRange({ start_date: null, end_date: null });
      if (dateStartInput) dateStartInput.value = "";
      if (dateEndInput) dateEndInput.value = "";
      if (datePresetSelect) datePresetSelect.value = "all";
      void loadDashboard();
    });

    exportPdfButton?.addEventListener("click", async () => {
      if (!exportPdfButton) return;
      exportPdfButton.disabled = true;
      exportPdfButton.textContent = "Generating PDF...";
      try {
        const kpiData: Record<string, string | number> = {};
        Object.entries(valueElements).forEach(([key, element]) => {
          if (element) kpiData[key] = element.textContent || "—";
        });
        const chartCanvases = [
          revenueTrendCanvas,
          agingCanvas,
          paymentVelocityCanvas,
        ].filter((canvas): canvas is HTMLCanvasElement => canvas !== null);
        const tables: Array<{ title: string; data: ExportTableData }> = [];
        const reportsTable = document.querySelector("#projectReportsTableBody");
        if (reportsTable) {
          const headers = [
            "Project",
            "Status",
            "Contract Value",
            "Invoices",
            "Total Invoiced",
            "Total Paid",
            "Outstanding",
            "Health Score",
          ];
          const rows: (string | number)[][] = [];
          reportsTable.querySelectorAll("tr").forEach((row) => {
            const cells = row.querySelectorAll("td");
            if (cells.length >= 8) {
              rows.push(
                Array.from(cells).map((cell) => cell.textContent?.trim() || "")
              );
            }
          });
          if (rows.length > 0) {
            tables.push({
              title: "Project Financial Reports",
              data: { headers, rows },
            });
          }
        }

        const invoicesTable = document.querySelector("#invoices-table-body");
        if (invoicesTable) {
          const headers = [
            "Invoice ID",
            "Project",
            "Amount",
            "Due Date",
            "Paid",
            "Outstanding",
          ];
          const rows: (string | number)[][] = [];
          invoicesTable.querySelectorAll("tr").forEach((row) => {
            const cells = row.querySelectorAll("td");
            if (cells.length >= 7) {
              rows.push(
                Array.from(cells)
                  .slice(0, 6)
                  .map((cell) => cell.textContent?.trim() || "")
              );
            }
          });
          if (rows.length > 0) tables.push({ title: "Invoices", data: { headers, rows } });
        }

        await exportDashboardToPDF(
          kpiData,
          chartCanvases,
          tables,
          "construction-dashboard-report"
        );
      } catch (error) {
        console.error("PDF export failed:", error);
        alert("Failed to generate PDF. Check console for details.");
      } finally {
        exportPdfButton.disabled = false;
        exportPdfButton.textContent = "Export PDF";
      }
    });

    exportCsvButton?.addEventListener("click", () => {
      const invoicesTable = document.querySelector("#invoices-table-body");
      if (!invoicesTable) return;
      const headers = [
        "Invoice ID",
        "Project",
        "Amount",
        "Due Date",
        "Paid",
        "Outstanding",
      ];
      const rows: (string | number)[][] = [];
      invoicesTable.querySelectorAll("tr").forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells.length >= 7) {
          rows.push(
            Array.from(cells)
              .slice(0, 6)
              .map((cell) => cell.textContent?.trim() || "")
          );
        }
      });
      if (rows.length > 0) {
        exportTableToCSV({ headers, rows }, "invoices-export");
      } else {
        alert("No invoice data to export.");
      }
    });
  }

  function renderDashboard(data: DashboardSummary): void {
    for (const field of countFields) {
      const element = valueElements[field];
      if (element) element.textContent = formatCount(data[field]);
    }
    for (const field of moneyFields) {
      const element = valueElements[field];
      if (element) element.textContent = formatMoney(data[field]);
    }
  }

  function renderProjectReports(reports: ProjectReport[]): void {
    const tableBody = document.getElementById(
      "projectReportsTableBody"
    ) as HTMLTableSectionElement | null;
    if (!tableBody) {
      // Table body not found - likely not on reports page
      return;
    }

    const escapeHTML = (value: string): string =>
      value.replace(/[&<>"']/g, (char) => {
        switch (char) {
          case "&":
            return "&" + "amp;";
          case "<":
            return "&" + "lt;";
          case ">":
            return "&" + "gt;";
          case '"':
            return "&" + "quot;";
          case "'":
            return "'";
          default:
            return char;
        }
      });

    if (reports.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="8" class="px-4 py-6 text-center text-slate-500">No project reports found.</td></tr>';
      return;
    }

    tableBody.innerHTML = reports
      .map((report) => {
        const healthScore = report.health_score ?? 0;
        const healthColor = getHealthScoreColor(healthScore);
        const healthLabel = getHealthScoreLabel(healthScore);

        return `
    <tr class="border-t border-stone-100 hover:bg-stone-50/70">
      <td class="px-4 py-3 font-medium text-slate-800">${escapeHTML(report.project_name)}</td>
      <td class="px-4 py-3 capitalize text-slate-600">${escapeHTML(report.status)}</td>
      <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums">${formatMoney(report.contract_value)}</td>
      <td class="px-4 py-3 text-right tabular-nums">${formatCount(report.invoice_count)}</td>
      <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums">${formatMoney(report.total_invoiced)}</td>
      <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums">${formatMoney(report.total_paid)}</td>
      <td class="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">${formatMoney(report.outstanding_balance)}</td>
      <td class="px-4 py-3 text-center">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
              style="background-color: ${healthColor}20; color: ${healthColor};">
          <span class="size-2 rounded-full" style="background-color: ${healthColor};"></span>
          ${healthScore} (${healthLabel})
        </span>
      </td>
    </tr>`;
      })
      .join("");
  }

  async function loadProjectReports(): Promise<void> {
    const tableBody = document.getElementById(
      "projectReportsTableBody"
    ) as HTMLTableSectionElement | null;
    if (!tableBody) {
      // Table body not found - likely not on reports page
      return;
    }
    try {
      const dateRange = dependencies.getDateRange();
      const reports = await getProjectReports(
        dateRange.start_date ?? undefined,
        dateRange.end_date ?? undefined
      );
      renderProjectReports(reports);
    } catch (error) {
      console.error("Failed to load project reports:", error);
      tableBody.innerHTML = `
        <tr>
          <td colspan="8">Failed to load project reports.</td>
        </tr>`;
    }
  }

  async function loadCharts(): Promise<void> {
    try {
      const revenueResponse = await fetch(
        apiUrl("/dashboard/revenue-trend?months=12"),
        { headers: { Accept: "application/json" } }
      );
      if (revenueResponse.ok) {
        const revenueData: RevenueTrendData[] = await revenueResponse.json();
        renderRevenueTrendChart("revenue-trend-chart", revenueData);
      }

      const agingResponse = await fetch(apiUrl("/dashboard/aging"), {
        headers: { Accept: "application/json" },
      });
      if (agingResponse.ok) {
        const agingData: AgingData = await agingResponse.json();
        renderAgingChart("aging-chart", agingData);
      }

      const velocityResponse = await fetch(
        apiUrl("/dashboard/payment-velocity"),
        { headers: { Accept: "application/json" } }
      );
      if (velocityResponse.ok) {
        const velocityData: PaymentVelocityData =
          await velocityResponse.json();
        renderPaymentVelocityChart("payment-velocity-chart", velocityData);
      }

      if (analyticsSection) analyticsSection.hidden = false;
    } catch (error) {
      console.error("Failed to load charts:", error);
    }
  }

  async function loadDashboard(): Promise<void> {
    initElements();
    attachEventListeners();

    if (!statusMessage || !refreshButton || !refreshIcon || !kpiGrid) return;

    refreshButton.disabled = true;
    refreshIcon.classList.add("animate-spin");
    statusMessage.classList.remove("text-rose-700");
    statusMessage.textContent = "Loading dashboard data…";
    kpiGrid.setAttribute("aria-busy", "true");

    const params = new URLSearchParams();
    const dateRange = dependencies.getDateRange();
    if (dateRange.start_date) params.append("start_date", dateRange.start_date);
    if (dateRange.end_date) params.append("end_date", dateRange.end_date);

    try {
      const payload = await requestJson<unknown>(
        `/dashboard/summary?${params.toString()}`
      );
      if (!isDashboardSummary(payload)) {
        throw new Error("The API returned invalid dashboard data.");
      }

      renderDashboard(payload);
      await loadCharts();
      await loadProjectReports();
      await dependencies.loadInvoices();
      statusMessage.textContent = `Updated just now · ${new Date().toLocaleTimeString(
        "en-PH",
        { hour: "numeric", minute: "2-digit" }
      )}`;
    } catch (error) {
      statusMessage.classList.add("text-rose-700");
      statusMessage.textContent =
        error instanceof Error &&
        error.message === "The API returned invalid dashboard data."
          ? "The server returned dashboard data in an unexpected format. Check the API response, then refresh."
          : "Could not load dashboard data. Make sure the FastAPI server is running, then refresh.";
      console.error("Dashboard request failed:", error);
    } finally {
      refreshButton.disabled = false;
      refreshIcon.classList.remove("animate-spin");
      kpiGrid.setAttribute("aria-busy", "false");
    }
  }

  return { loadDashboard, loadProjectReports };
}