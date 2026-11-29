// Page HTML templates for the new sidebar layout

export function renderDashboardPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">OVERVIEW</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Your business at a glance</h1>
          <p class="mt-1 text-sm text-slate-500">A quick view of your projects, invoices, and cash flow.</p>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-start sm:items-center">
          <button
            class="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-emerald-900/10 bg-white px-4 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 sm:self-auto"
            id="refresh-button"
            type="button"
            aria-label="Refresh dashboard data"
          >
            <svg id="refresh-icon" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7v5h-5M4 17v-5h5m-4.1-2a7 7 0 0 1 11.6-3L20 12M4 12l3.5 4a7 7 0 0 0 11.6-3" />
            </svg>
            <span>Refresh</span>
          </button>
          <div id="date-range-picker" class="flex flex-wrap gap-2 items-center">
            <select
              id="date-preset"
              class="rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
              aria-label="Date range preset"
            >
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 90 days</option>
              <option value="year">Last 365 days</option>
              <option value="custom">Custom range</option>
            </select>
            <input
              type="date"
              id="date-start"
              class="rounded-lg border border-stone-300 px-3 py-2 text-sm hidden"
              aria-label="Start date"
            />
            <span class="text-slate-400">to</span>
            <input
              type="date"
              id="date-end"
              class="rounded-lg border border-stone-300 px-3 py-2 text-sm hidden"
              aria-label="End date"
            />
            <button
              id="apply-date-filter"
              type="button"
              class="hidden rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Apply
            </button>
            <button
              id="clear-date-filter"
              type="button"
              class="hidden rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-50"
            >
              Clear
            </button>
          </div>
          <div class="flex gap-2">
            <button
              id="export-pdf"
              type="button"
              class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-50"
              aria-label="Export dashboard as PDF"
            >
              <svg class="size-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              PDF
            </button>
            <button
              id="export-csv"
              type="button"
              class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-50"
              aria-label="Export invoices as CSV"
            >
              <svg class="size-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              CSV
            </button>
          </div>
        </div>
      </div>
    </header>

    <p id="dashboard-status" class="mb-4 min-h-5 text-xs text-slate-500" role="status" aria-live="polite">Loading dashboard data…</p>

    <!-- KPI Grid -->
    <section id="kpi-grid" aria-labelledby="metrics-heading" aria-busy="true">
      <h2 id="metrics-heading" class="sr-only">Dashboard metrics</h2>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-emerald-50 text-base text-emerald-700" aria-hidden="true">▦</span>Total projects</h3>
          <p class="kpi-value mt-4 text-3xl font-extrabold tracking-tight text-slate-800" id="total-projects">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">All projects in your tracker</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-blue-50 text-base text-blue-700" aria-hidden="true">◷</span>Active projects</h3>
          <p class="kpi-value mt-4 text-3xl font-extrabold tracking-tight text-slate-800" id="active-projects">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Currently in progress</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-emerald-50 text-base text-emerald-700" aria-hidden="true">✓</span>Completed projects</h3>
          <p class="kpi-value mt-4 text-3xl font-extrabold tracking-tight text-slate-800" id="completed-projects">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Marked as completed</p>
        </article>
        <article class="rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60 p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-amber-50 text-base text-amber-700" aria-hidden="true">₱</span>Contract value</h3>
          <p class="kpi-value kpi-money mt-4 text-2xl font-extrabold tracking-tight text-slate-800" id="contract-value">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Total value across projects</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-amber-50 text-base text-amber-700" aria-hidden="true">▤</span>Total invoiced</h3>
          <p class="kpi-value kpi-money mt-4 text-2xl font-extrabold tracking-tight text-slate-800" id="total-invoiced">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Invoices issued to date</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-emerald-50 text-base text-emerald-700" aria-hidden="true">↙</span>Total paid</h3>
          <p class="kpi-value kpi-money mt-4 text-2xl font-extrabold tracking-tight text-slate-800" id="total-paid">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Payments received</p>
        </article>
        <article class="rounded-2xl border border-amber-100 bg-gradient-to-br from-white to-amber-50/60 p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-amber-50 text-base text-amber-700" aria-hidden="true">◌</span>Outstanding balance</h3>
          <p class="kpi-value kpi-money mt-4 text-2xl font-extrabold tracking-tight text-slate-800" id="outstanding-balance">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Remaining amount to collect</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-amber-50 text-base text-amber-700" aria-hidden="true">!</span>Unpaid invoices</h3>
          <p class="kpi-value mt-4 text-3xl font-extrabold tracking-tight text-slate-800" id="unpaid-invoices">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Invoices with a remaining balance</p>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-amber-50 text-base text-amber-700" aria-hidden="true">⌛</span>Overdue invoices</h3>
          <p class="kpi-value mt-4 text-3xl font-extrabold tracking-tight text-slate-800" id="overdue-invoices">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Unpaid invoices past their due date</p>
        </article>
        <article class="rounded-2xl border border-rose-100 bg-gradient-to-br from-white to-rose-50/60 p-5 shadow-sm">
          <h3 class="flex items-center gap-2.5 text-xs font-semibold text-slate-500"><span class="grid size-8 place-items-center rounded-xl bg-rose-50 text-base text-rose-700" aria-hidden="true">!</span>Overdue balance</h3>
          <p class="kpi-value kpi-money mt-4 text-2xl font-extrabold tracking-tight text-slate-800" id="overdue-balance">—</p>
          <p class="mt-1 text-[0.7rem] text-slate-400">Amount past its due date</p>
        </article>
      </div>
    </section>

    <!-- Webhook Monitoring -->
    <section class="mb-8" aria-labelledby="webhook-monitoring-heading" aria-busy="true" id="webhook-monitoring">
      <h2 id="webhook-monitoring-heading" class="mb-4 text-lg font-bold text-slate-800">
        Webhook Monitoring
      </h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <article class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 class="text-sm text-slate-500">Total Events</h3>
          <p id="webhook-total" class="mt-2 text-2xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 class="text-sm text-slate-500">Pending</h3>
          <p id="webhook-pending" class="mt-2 text-2xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 class="text-sm text-slate-500">Sent</h3>
          <p id="webhook-sent" class="mt-2 text-2xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 class="text-sm text-slate-500">Failed</h3>
          <p id="webhook-failed" class="mt-2 text-2xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 class="text-sm text-slate-500">Total Attempts</h3>
          <p id="webhook-attempts" class="mt-2 text-2xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
      </div>
    </section>

    <!-- Webhook Alerts -->
    <section class="mb-8" aria-labelledby="webhook-alerts-heading" aria-busy="true" id="webhook-alerts">
      <h2 id="webhook-alerts-heading" class="mb-4 text-lg font-bold text-slate-800">
        Webhook Alerts
      </h2>
      <div class="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <table class="min-w-[640px] w-full text-left text-sm">
          <caption class="sr-only">Recent webhook delivery alerts</caption>
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" class="p-3 font-semibold">Event ID</th>
              <th scope="col" class="p-3 font-semibold">Alert Type</th>
              <th scope="col" class="p-3 font-semibold">Message</th>
              <th scope="col" class="p-3 font-semibold">Created At</th>
              <th scope="col" class="p-3 font-semibold">Status</th>
              <th scope="col" class="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody id="webhook-alerts-body" aria-live="polite">
            <tr>
              <td colspan="6" class="p-3 text-slate-500">Loading webhook alerts…</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Analytics Charts Section -->
    <section id="analytics-section" class="mb-8" aria-labelledby="analytics-heading" hidden>
      <div class="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">ANALYTICS</p>
          <h2 id="analytics-heading" class="text-2xl font-bold text-slate-900">Financial Analytics</h2>
          <p class="mt-1 text-sm text-slate-500">Visualize revenue trends, invoice aging, and payment performance.</p>
        </div>
      </div>
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="mb-4 text-base font-bold text-slate-800">Monthly Revenue Trend</h3>
          <div class="h-[300px]">
            <canvas id="revenue-trend-chart" aria-label="Monthly revenue trend chart"></canvas>
          </div>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="mb-4 text-base font-bold text-slate-800">Invoice Aging Buckets</h3>
          <div class="h-[300px]">
            <canvas id="aging-chart" aria-label="Invoice aging buckets chart"></canvas>
          </div>
        </article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 class="mb-4 text-base font-bold text-slate-800">Payment Velocity by Project</h3>
          <div class="h-[300px]">
            <canvas id="payment-velocity-chart" aria-label="Payment velocity by project chart"></canvas>
          </div>
        </article>
      </div>
    </section>
  `;
}

export function renderProjectsPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">MANAGEMENT</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Projects</h1>
          <p class="mt-1 text-sm text-slate-500">View and manage your construction projects.</p>
        </div>
        <a
          href="#projects/new"
          data-page="projects-new"
          class="nav-link inline-flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>New Project</span>
        </a>
      </div>
    </header>

    <!-- Project Form -->
    <div class="mb-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h3 id="project-form-heading" class="mb-4 text-base font-bold">Add a project</h3>

      <form id="project-form" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label class="text-sm font-medium text-slate-700">
          Project name
          <input
            id="project-name"
            type="text"
            required
            minlength="1"
            placeholder="e.g. Office Renovation"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label class="text-sm font-medium text-slate-700">
          Contract value (PHP)
          <input
            id="contract-value-input"
            type="number"
            required
            min="0.01"
            step="0.01"
            placeholder="150000"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label class="text-sm font-medium text-slate-700">
          Status
          <select
            id="project-status"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <label class="text-sm font-medium text-slate-700">
          Client name
          <input
            id="client-name"
            type="text"
            placeholder="e.g. Juan Dela Cruz"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label class="text-sm font-medium text-slate-700">
          Client email <span class="text-rose-600" aria-hidden="true">*</span>
          <input
            id="client-email"
            type="email"
            required
            placeholder="client@example.com"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label class="text-sm font-medium text-slate-700">
          Client company
          <input
            id="client-company"
            type="text"
            placeholder="e.g. ABC Corporation"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <div class="flex items-end gap-2 lg:col-span-3">
          <button
            id="project-submit"
            type="submit"
            class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Add project
          </button>

          <button
            id="cancel-edit"
            type="button"
            hidden
            class="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>

      <p id="project-form-status" class="mt-3 text-sm" role="status"></p>
    </div>

    <!-- Projects Table -->
    <div class="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-stone-100 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">Project</th>
            <th class="px-4 py-3">Contract value</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody id="projects-table-body">
          <tr>
            <td colspan="4" class="px-4 py-6 text-center text-slate-500">
              Loading projects...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p id="projects-status" class="mt-4 text-sm text-slate-500" role="status"></p>
  `;
}

export function renderNewProjectPage(): string {
  // Redirect to projects page with form focused
  return renderProjectsPage();
}

export function renderInvoicesPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">FINANCIAL MANAGEMENT</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Invoices</h1>
          <p class="mt-1 text-sm text-slate-500">Track invoices, payments, and outstanding balances.</p>
        </div>
        <a
          href="#payments"
          data-page="payments"
          class="nav-link inline-flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Payments</span>
        </a>
      </div>
    </header>

    <!-- Create Invoice Form -->
    <div class="mb-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h3 class="mb-4 text-base font-bold">Create an invoice</h3>

      <form id="invoice-form" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label class="text-sm font-medium text-slate-700">
          Project
          <select
            id="invoice-project"
            required
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            <option value="">Select a project</option>
          </select>
        </label>

        <label class="text-sm font-medium text-slate-700">
          Invoice amount (PHP)
          <input
            id="invoice-amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="55000"
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <label class="text-sm font-medium text-slate-700">
          Due date
          <input
            id="invoice-due-date"
            type="date"
            required
            class="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          />
        </label>

        <div>
          <button
            id="invoice-submit"
            type="submit"
            class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Create invoice
          </button>
        </div>
      </form>

      <p id="invoice-form-status" class="mt-3 text-sm" role="status"></p>
    </div>

    <!-- Test Invoice Email Automation -->
    <div class="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-amber-700">TEST MODE</p>
          <h3 class="text-base font-bold text-slate-800">Invoice Email Automation Test</h3>
          <p class="mt-1 text-sm text-slate-600">
            Send a test webhook to n8n with dummy data. Does not create a real invoice or send emails to clients.
          </p>
        </div>
        <button
          id="test-invoice-email"
          type="button"
          class="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-100 px-4 py-2.5 text-sm font-bold text-amber-800 shadow-sm transition hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-wait disabled:opacity-60"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span>Test Invoice Email Automation</span>
        </button>
      </div>
    </div>

    <!-- Invoice Filters -->
    <div class="mb-4 flex flex-wrap gap-2" role="group" aria-label="Invoice filters">
      <button
        id="filter-all"
        type="button"
        class="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white"
        aria-pressed="true"
      >
        All
      </button>
      <button
        id="filter-unpaid"
        type="button"
        class="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
        aria-pressed="false"
      >
        Unpaid
      </button>
      <button
        id="filter-overdue"
        type="button"
        class="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
        aria-pressed="false"
      >
        Overdue
      </button>
      <button
        id="filter-paid"
        type="button"
        class="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
        aria-pressed="false"
      >
        Paid
      </button>
    </div>

    <!-- Invoices Table -->
    <div class="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table class="min-w-[760px] w-full text-left text-sm">
        <caption class="sr-only">Invoices, due dates, payments, balances, and actions</caption>
        <thead class="bg-stone-100 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" class="whitespace-nowrap px-4 py-3">Invoice ID</th>
            <th scope="col" class="px-4 py-3">Project</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Amount</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3">Due date</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Paid</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Outstanding</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody id="invoices-table-body">
          <tr>
            <td colspan="7" class="px-4 py-6 text-center text-slate-500">
              Loading invoices...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p id="invoices-status" class="mt-4 text-sm text-slate-500" role="status"></p>

    <!-- Payment History Modal/Section -->
    <section
      id="payment-history"
      class="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      hidden
    >
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold text-slate-800">Payment History</h3>
        <button
          id="close-payment-history"
          type="button"
          class="rounded-lg p-2 text-slate-500 hover:bg-stone-100 hover:text-slate-700"
          aria-label="Close payment history"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p id="payment-history-status" class="mb-4 text-sm text-slate-500"></p>
      <div id="payment-history-list" class="space-y-3"></div>
    </section>
  `;
}

export function renderPaymentsPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">FINANCIAL MANAGEMENT</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Payments</h1>
          <p class="mt-1 text-sm text-slate-500">View all payment records across invoices.</p>
        </div>
      </div>
    </header>

    <div class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <p class="text-slate-500 text-center py-12">Payment history is available from the Invoices page. Click "View History" on any invoice to see its payment records.</p>
    </div>
  `;
}

export function renderReportsPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">SUMMARY</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Project Financial Reports</h1>
          <p class="mt-1 text-sm text-slate-500">Compare contract values, invoices, and balances by project.</p>
        </div>
      </div>
    </header>

    <div class="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table class="min-w-[780px] w-full text-left text-sm">
        <caption class="sr-only">Financial summary for each project</caption>
        <thead class="bg-stone-100 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" class="px-4 py-3">Project</th>
            <th scope="col" class="px-4 py-3">Status</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Contract value</th>
            <th scope="col" class="px-4 py-3 text-right">Invoices</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Total invoiced</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Total paid</th>
            <th scope="col" class="whitespace-nowrap px-4 py-3 text-right">Outstanding</th>
            <th scope="col" class="px-4 py-3">Health Score</th>
          </tr>
        </thead>
        <tbody id="projectReportsTableBody" aria-live="polite">
          <tr>
            <td colspan="8" class="px-4 py-6 text-center text-slate-500">
              Loading project reports...
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

export function renderAnalyticsPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">ANALYTICS</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Financial Analytics</h1>
          <p class="mt-1 text-sm text-slate-500">Visualize revenue trends, invoice aging, and payment performance.</p>
        </div>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 class="mb-4 text-base font-bold text-slate-800">Monthly Revenue Trend</h3>
        <div class="h-[350px]">
          <canvas id="revenue-trend-chart" aria-label="Monthly revenue trend chart"></canvas>
        </div>
      </article>
      <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 class="mb-4 text-base font-bold text-slate-800">Invoice Aging Buckets</h3>
        <div class="h-[350px]">
          <canvas id="aging-chart" aria-label="Invoice aging buckets chart"></canvas>
        </div>
      </article>
      <article class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
        <h3 class="mb-4 text-base font-bold text-slate-800">Payment Velocity by Project</h3>
        <div class="h-[350px]">
          <canvas id="payment-velocity-chart" aria-label="Payment velocity by project chart"></canvas>
        </div>
      </article>
    </div>
  `;
}

export function renderWebhooksPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">COMPLIANCE</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Webhook Monitoring</h1>
          <p class="mt-1 text-sm text-slate-500">Monitor webhook delivery status and alerts.</p>
        </div>
        <button
          id="refresh-webhooks"
          class="inline-flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7v5h-5M4 17v-5h5m-4.1-2a7 7 0 0 1 11.6-3L20 12M4 12l3.5 4a7 7 0 0 0 11.6-3" />
          </svg>
          <span>Refresh</span>
        </button>
      </div>
    </header>

    <!-- Webhook Stats -->
    <section class="mb-8" aria-labelledby="webhook-monitoring-heading" aria-busy="true" id="webhook-monitoring">
      <h2 id="webhook-monitoring-heading" class="mb-4 text-lg font-bold text-slate-800">
        Delivery Statistics
      </h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <article class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="text-sm text-slate-500">Total Events</h3>
          <p id="webhook-total" class="mt-2 text-3xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="text-sm text-slate-500">Pending</h3>
          <p id="webhook-pending" class="mt-2 text-3xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="text-sm text-slate-500">Sent</h3>
          <p id="webhook-sent" class="mt-2 text-3xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="text-sm text-slate-500">Failed</h3>
          <p id="webhook-failed" class="mt-2 text-3xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
        <article class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 class="text-sm text-slate-500">Total Attempts</h3>
          <p id="webhook-attempts" class="mt-2 text-3xl font-bold text-slate-800" aria-live="polite">—</p>
        </article>
      </div>
    </section>

    <!-- Webhook Alerts -->
    <section class="mb-8" aria-labelledby="webhook-alerts-heading" aria-busy="true" id="webhook-alerts">
      <h2 id="webhook-alerts-heading" class="mb-4 text-lg font-bold text-slate-800">
        Alerts
      </h2>
      <div class="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <table class="min-w-[700px] w-full text-left text-sm">
          <caption class="sr-only">Recent webhook delivery alerts</caption>
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" class="p-3 font-semibold">Event ID</th>
              <th scope="col" class="p-3 font-semibold">Alert Type</th>
              <th scope="col" class="p-3 font-semibold">Message</th>
              <th scope="col" class="p-3 font-semibold">Created At</th>
              <th scope="col" class="p-3 font-semibold">Status</th>
              <th scope="col" class="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody id="webhook-alerts-body" aria-live="polite">
            <tr>
              <td colspan="6" class="p-3 text-slate-500">Loading webhook alerts…</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderSettingsPage(): string {
  return `
    <header class="mb-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="mb-1 text-xs font-bold tracking-widest text-emerald-700">SETTINGS</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Settings</h1>
          <p class="mt-1 text-sm text-slate-500">Configure your dashboard preferences.</p>
        </div>
      </div>
    </header>

    <div class="space-y-6">
      <!-- General Settings -->
      <section class="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-bold text-slate-800">General</h2>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-slate-800">Default Date Range</h3>
              <p class="text-sm text-slate-500">Set the default date range for dashboard views.</p>
            </div>
            <select
              id="settings-default-daterange"
              class="rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white w-48"
            >
              <option value="all">All time</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 90 days</option>
              <option value="year">Last 365 days</option>
            </select>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-slate-800">Currency</h3>
              <p class="text-sm text-slate-500">Default currency for financial display.</p>
            </div>
            <select
              id="settings-currency"
              class="rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white w-48"
            >
              <option value="PHP" selected>Philippine Peso (PHP)</option>
              <option value="USD">US Dollar (USD)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Display Settings -->
      <section class="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-bold text-slate-800">Display</h2>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-slate-800">Compact Mode</h3>
              <p class="text-sm text-slate-500">Reduce spacing for more content on screen.</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" id="settings-compact" class="sr-only peer" />
              <div class="w-11 h-6 bg-stone-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-slate-800">Show Charts by Default</h3>
              <p class="text-sm text-slate-500">Automatically load analytics charts on dashboard.</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" id="settings-show-charts" class="sr-only peer" checked />
              <div class="w-11 h-6 bg-stone-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </div>
      </section>

      <!-- Data Management -->
      <section class="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-bold text-slate-800">Data Management</h2>
        <div class="space-y-3">
          <button
            id="settings-export-all"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
          >
            <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export All Data (CSV)
          </button>
          <button
            id="settings-clear-cache"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
          >
            <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear Local Cache
          </button>
        </div>
      </section>

      <!-- About -->
      <section class="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-bold text-slate-800">About</h2>
        <div class="text-sm text-slate-600 space-y-2">
          <p><strong>Construction Tracker</strong> v1.0.0</p>
          <p>A modern dashboard for managing construction projects, invoices, and payments.</p>
          <p class="pt-2 border-t border-stone-100">Built with TypeScript, Chart.js, and Tailwind CSS.</p>
        </div>
      </section>
    </div>
  `;
}

export function renderPage(pageName: string): string {
  switch (pageName) {
    case "dashboard":
      return renderDashboardPage();
    case "projects":
      return renderProjectsPage();
    case "projects-new":
      return renderNewProjectPage();
    case "invoices":
      return renderInvoicesPage();
    case "payments":
      return renderPaymentsPage();
    case "reports":
      return renderReportsPage();
    case "analytics":
      return renderAnalyticsPage();
    case "webhooks":
      return renderWebhooksPage();
    case "settings":
      return renderSettingsPage();
    default:
      return renderDashboardPage();
  }
}