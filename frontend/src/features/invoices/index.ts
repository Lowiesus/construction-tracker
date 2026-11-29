import {
  createInvoice,
  getInvoicePayments,
  getInvoices,
  recordPayment,
  testInvoiceEmail,
} from "../../api/invoices";
import { getProjects } from "../../api/projects";
import type { DateRange, Invoice, InvoiceFilter, Payment } from "../../types";

interface InvoiceFeatureDependencies {
  loadDashboard(): Promise<void>;
  loadProjectReports(): Promise<void>;
  getDateRange(): DateRange;
}

export interface InvoicesFeature {
  loadInvoices(): Promise<void>;
  loadProjectOptions(): Promise<void>;
}

export function initializeInvoices(
  dependencies: InvoiceFeatureDependencies
): InvoicesFeature {
  let currentFilter: InvoiceFilter = "all";

  // Element references - will be initialized in initElements
  let tableBody: HTMLTableSectionElement | null = null;
  let status: HTMLParagraphElement | null = null;
  let form: HTMLFormElement | null = null;
  let projectInput: HTMLSelectElement | null = null;
  let amountInput: HTMLInputElement | null = null;
  let dueDateInput: HTMLInputElement | null = null;
  let formStatus: HTMLParagraphElement | null = null;
  let submitButton: HTMLButtonElement | null = null;
  let testButton: HTMLButtonElement | null = null;
  let filterButtons: Record<InvoiceFilter, HTMLButtonElement | null> = {
    all: null,
    unpaid: null,
    overdue: null,
    paid: null,
  };

  function initElements(): void {
    tableBody = document.querySelector<HTMLTableSectionElement>("#invoices-table-body");
    status = document.querySelector<HTMLParagraphElement>("#invoices-status");
    form = document.querySelector<HTMLFormElement>("#invoice-form");
    projectInput = document.querySelector<HTMLSelectElement>("#invoice-project");
    amountInput = document.querySelector<HTMLInputElement>("#invoice-amount");
    dueDateInput = document.querySelector<HTMLInputElement>("#invoice-due-date");
    formStatus = document.querySelector<HTMLParagraphElement>("#invoice-form-status");
    submitButton = document.querySelector<HTMLButtonElement>("#invoice-submit");
    testButton = document.querySelector<HTMLButtonElement>("#test-invoice-email");
    filterButtons = {
      all: document.querySelector<HTMLButtonElement>("#filter-all"),
      unpaid: document.querySelector<HTMLButtonElement>("#filter-unpaid"),
      overdue: document.querySelector<HTMLButtonElement>("#filter-overdue"),
      paid: document.querySelector<HTMLButtonElement>("#filter-paid"),
    };
  }

  function formatMoney(value: string): string {
    const amount = value.trim();
    if (!/^-?\d+(?:\.\d+)?$/.test(amount) || !Number.isFinite(Number(amount))) {
      return "—";
    }

    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount));
  }

  function setFilter(filter: InvoiceFilter): void {
    currentFilter = filter;
    Object.entries(filterButtons).forEach(([key, button]) => {
      const selected = key === filter;
      button?.classList.toggle("bg-emerald-700", selected);
      button?.classList.toggle("text-white", selected);
      button?.classList.toggle("bg-white", !selected);
      button?.classList.toggle("text-slate-700", !selected);
      button?.setAttribute("aria-pressed", String(selected));
    });
    void loadInvoices();
  }

  function renderInvoices(invoices: Invoice[]): void {
    if (!tableBody) return;
    tableBody.replaceChildren();

    const filteredInvoices =
      currentFilter === "all"
        ? invoices
        : invoices.filter((invoice) => {
            const outstanding = Number(invoice.outstanding_balance);
            const isOverdue =
              new Date(`${invoice.due_date}T00:00:00`) < new Date();
            switch (currentFilter) {
              case "unpaid":
                return outstanding > 0;
              case "overdue":
                return outstanding > 0 && isOverdue;
              case "paid":
                return outstanding <= 0;
              default:
                return true;
            }
          });

    if (filteredInvoices.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 7;
      cell.className = "px-4 py-6 text-center text-slate-500";
      cell.textContent =
        currentFilter === "all"
          ? "No invoices found."
          : `No ${currentFilter} invoices found.`;
      row.appendChild(cell);
      tableBody.appendChild(row);
      return;
    }

    for (const invoice of filteredInvoices) {
      const row = document.createElement("tr");
      row.className = "border-t border-stone-100 hover:bg-stone-50/70";

      const invoiceIdCell = document.createElement("td");
      invoiceIdCell.className =
        "whitespace-nowrap px-4 py-3 tabular-nums text-slate-500";
      invoiceIdCell.textContent = String(invoice.invoice_id);

      const projectCell = document.createElement("td");
      projectCell.className = "px-4 py-3 font-medium";
      projectCell.textContent = invoice.project_name;

      const amountCell = document.createElement("td");
      amountCell.className =
        "whitespace-nowrap px-4 py-3 text-right tabular-nums";
      amountCell.textContent = formatMoney(invoice.amount);

      const dueDateCell = document.createElement("td");
      dueDateCell.className = "whitespace-nowrap px-4 py-3";
      const dueDate = new Date(`${invoice.due_date}T00:00:00`);
      dueDateCell.textContent = Number.isNaN(dueDate.getTime())
        ? invoice.due_date
        : dueDate.toLocaleDateString("en-PH");

      const paidCell = document.createElement("td");
      paidCell.className =
        "whitespace-nowrap px-4 py-3 text-right tabular-nums";
      paidCell.textContent = formatMoney(invoice.amount_paid);

      const outstandingCell = document.createElement("td");
      outstandingCell.className =
        "whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums";
      outstandingCell.textContent = formatMoney(invoice.outstanding_balance);

      const actionCell = document.createElement("td");
      actionCell.className = "whitespace-nowrap px-4 py-3";
      const paymentButton = document.createElement("button");
      paymentButton.type = "button";
      paymentButton.textContent = "Record Payment";
      paymentButton.dataset.invoiceId = String(invoice.invoice_id);
      paymentButton.className =
        "font-semibold text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:opacity-40";
      paymentButton.disabled = Number(invoice.outstanding_balance) <= 0;

      const historyButton = document.createElement("button");
      historyButton.type = "button";
      historyButton.textContent = "View History";
      historyButton.dataset.action = "view-payments";
      historyButton.dataset.invoiceId = String(invoice.invoice_id);
      historyButton.className =
        "mr-3 font-semibold text-blue-700 hover:underline";

      actionCell.append(historyButton, paymentButton);
      row.append(
        invoiceIdCell,
        projectCell,
        amountCell,
        dueDateCell,
        paidCell,
        outstandingCell,
        actionCell
      );
      tableBody.appendChild(row);
    }
  }

  async function loadInvoices(): Promise<void> {
    initElements();
    attachEventListeners();
    updateFilterButtonStyles();

    if (!status) return;
    status.textContent = "Loading invoices...";
    try {
      const dateRange = dependencies.getDateRange();
      const invoices = await getInvoices(
        dateRange.start_date ?? undefined,
        dateRange.end_date ?? undefined
      );
      renderInvoices(invoices);
      status.textContent = `${invoices.length} invoice(s) loaded successfully.`;
    } catch (error) {
      status.textContent =
        "Could not load invoices. Check that FastAPI is running.";
      console.error("Could not load invoices:", error);
    }
  }

  function updateFilterButtonStyles(): void {
    Object.entries(filterButtons).forEach(([filter, button]) => {
      const selected = filter === "all";
      button?.classList.toggle("bg-emerald-700", selected);
      button?.classList.toggle("text-white", selected);
      button?.classList.toggle("bg-white", !selected);
      button?.classList.toggle("text-slate-700", !selected);
      button?.setAttribute("aria-pressed", String(selected));
    });
  }

  async function loadProjectOptions(): Promise<void> {
    if (!projectInput) return;
    try {
      const projects = await getProjects();
      projectInput.replaceChildren();
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Select a project";
      projectInput.appendChild(placeholder);

      // Filter projects to only include those with valid client emails
      // (required by backend for invoice creation)
      const validProjects = projects.filter(
        (project) => project.client_email && project.client_email.trim() !== ""
      );

      if (validProjects.length < projects.length) {
        const skipped = projects.length - validProjects.length;
        console.info(
          `Filtered out ${skipped} project(s) without client email (required for invoices)`
        );
      }

      for (const project of validProjects) {
        const option = document.createElement("option");
        option.value = String(project.project_id);
        option.textContent = project.project_name;
        projectInput.appendChild(option);
      }

      if (validProjects.length === 0) {
        const disabledOption = document.createElement("option");
        disabledOption.value = "";
        disabledOption.textContent =
          "No projects with client email configured";
        disabledOption.disabled = true;
        projectInput.appendChild(disabledOption);
      }
    } catch (error) {
      console.error("Could not load project options:", error);
      if (formStatus) {
        formStatus.textContent = "Could not load projects. Check the API.";
      }
    }
  }

  async function showPaymentHistory(invoiceId: number): Promise<void> {
    const section = document.querySelector<HTMLElement>("#payment-history");
    const historyStatus = document.querySelector<HTMLElement>(
      "#payment-history-status"
    );
    const list = document.querySelector<HTMLElement>("#payment-history-list");
    const closeButton = document.querySelector<HTMLButtonElement>("#close-payment-history");
    if (!section || !historyStatus || !list) return;

    section.hidden = false;
    historyStatus.textContent = "Loading payment history...";
    list.replaceChildren();
    try {
      const payments: Payment[] = await getInvoicePayments(invoiceId);
      historyStatus.textContent = `Invoice #${invoiceId} — ${payments.length} payment(s)`;
      if (payments.length === 0) {
        list.textContent = "No payments recorded yet.";
        return;
      }

      for (const payment of payments) {
        const item = document.createElement("div");
        item.className =
          "flex justify-between gap-4 border-b border-stone-100 py-3 text-sm";
        const details = document.createElement("span");
        details.textContent =
          `Payment #${payment.payment_id} · ${payment.payment_date}`;
        const amount = document.createElement("strong");
        amount.textContent = formatMoney(payment.amount);
        item.append(details, amount);
        list.appendChild(item);
      }
    } catch (error) {
      historyStatus.textContent = "Could not load payment history.";
      console.error("Payment history failed:", error);
    }

    closeButton?.addEventListener("click", () => {
      section.hidden = true;
    }, { once: true });
  }

  function attachEventListeners(): void {
    tableBody?.addEventListener("click", async (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;

      const invoiceId = Number(target.dataset.invoiceId);
      if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) return;
      if (target.dataset.action === "view-payments") {
        await showPaymentHistory(invoiceId);
        return;
      }

      const amount = window.prompt("Enter the payment amount (PHP):");
      if (amount === null) return;
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        alert("Please enter a valid payment amount.");
        return;
      }

      target.disabled = true;
      try {
        await recordPayment(invoiceId, amount);
        alert("Payment recorded successfully!");
        await Promise.all([
          loadInvoices(),
          dependencies.loadDashboard(),
          dependencies.loadProjectReports(),
        ]);
      } catch (error) {
        console.error("Payment failed:", error);
        alert("Payment failed. Check the outstanding balance and API response.");
      } finally {
        target.disabled = false;
      }
    });

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!projectInput || !amountInput || !dueDateInput || !formStatus) return;

      const projectId = Number(projectInput.value);
      const amount = amountInput.value;
      const dueDate = dueDateInput.value;
      if (
        !Number.isSafeInteger(projectId) ||
        projectId <= 0 ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0 ||
        !dueDate
      ) {
        formStatus.textContent = "Please enter valid invoice details.";
        return;
      }

      if (submitButton) submitButton.disabled = true;
      formStatus.textContent = "Creating invoice...";
      try {
        await createInvoice(projectId, amount, dueDate);
        await loadProjectOptions();
        form?.reset();
        formStatus.textContent = "Invoice created successfully!";
        await Promise.all([
          loadInvoices(),
          dependencies.loadDashboard(),
          dependencies.loadProjectReports(),
        ]);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        if (errorMessage.includes("client email")) {
          formStatus.textContent =
            "Selected project has no client email configured. Please add a client email to the project first.";
        } else {
          formStatus.textContent = "Could not create invoice. Check the API.";
        }
        console.error("Invoice creation failed:", error);
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });

    // Test Invoice Email Automation button handler
    testButton?.addEventListener("click", async () => {
      if (!testButton || !formStatus) return;

      testButton.disabled = true;
      testButton.textContent = "Sending test...";
      formStatus.textContent = "Sending test webhook to n8n...";
      formStatus.classList.remove("text-rose-700");
      formStatus.classList.add("text-emerald-700");

      try {
        const response = await testInvoiceEmail();
        formStatus.textContent = `✓ Test webhook sent successfully! Event ID: ${response.event_id}`;
        formStatus.classList.remove("text-emerald-700");
        formStatus.classList.add("text-emerald-700");
        console.info("Test invoice email response:", response);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        formStatus.textContent = `✗ Test failed: ${errorMessage}`;
        formStatus.classList.remove("text-emerald-700");
        formStatus.classList.add("text-rose-700");
        console.error("Test invoice email failed:", error);
      } finally {
        if (testButton) {
          testButton.disabled = false;
          testButton.textContent = "Test Invoice Email Automation";
        }
      }
    });

    Object.entries(filterButtons).forEach(([filter, button]) => {
      button?.addEventListener("click", () => {
        setFilter(filter as InvoiceFilter);
      });
    });

    // KPI card click handlers for filtering
    const kpiFilters: Record<string, InvoiceFilter> = {
      "unpaid-invoices": "unpaid",
      "overdue-invoices": "overdue",
      "total-paid": "paid",
    };
    Object.entries(kpiFilters).forEach(([elementId, filter]) => {
      const element = document.getElementById(elementId);
      if (!element) return;
      element.style.cursor = "pointer";
      element.title = "Click to filter invoices";
      element.addEventListener("click", () => {
        setFilter(filter);
        document.getElementById("invoices")?.scrollIntoView({
          behavior: "smooth",
        });
      });
    });
  }

  return { loadInvoices, loadProjectOptions };
}