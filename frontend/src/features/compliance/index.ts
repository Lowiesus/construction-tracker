import {
  acknowledgeWebhookAlert,
  createWebhookStream,
  getWebhookAlerts,
  getWebhookStats,
  parseWebhookStreamData,
} from "../../api/compliance";
import type { WebhookAlert, WebhookStats } from "../../types";

export interface ComplianceFeature {
  loadWebhookStats(): Promise<void>;
  loadWebhookAlerts(): Promise<void>;
}

export function initializeCompliance(): ComplianceFeature {
  let webhookTotal: HTMLElement | null = null;
  let webhookPending: HTMLElement | null = null;
  let webhookSent: HTMLElement | null = null;
  let webhookFailed: HTMLElement | null = null;
  let webhookAttempts: HTMLElement | null = null;
  let refreshWebhooksButton: HTMLButtonElement | null = null;
  let eventSource: EventSource | null = null;

  function initElements(): void {
    webhookTotal = document.getElementById("webhook-total");
    webhookPending = document.getElementById("webhook-pending");
    webhookSent = document.getElementById("webhook-sent");
    webhookFailed = document.getElementById("webhook-failed");
    webhookAttempts = document.getElementById("webhook-attempts");
    refreshWebhooksButton = document.querySelector<HTMLButtonElement>("#refresh-webhooks");
  }

  function attachRefreshListener(): void {
    if (refreshWebhooksButton) {
      refreshWebhooksButton.addEventListener("click", () => {
        void loadWebhookStats();
        void loadWebhookAlerts();
      });
    }
  }

  function isWebhookStats(value: unknown): value is WebhookStats {
    if (typeof value !== "object" || value === null) return false;
    const stats = value as Record<string, unknown>;

    return [
      "total_events",
      "pending_events",
      "sent_events",
      "failed_events",
      "total_attempts",
    ].every(
      (field) =>
        Number.isSafeInteger(stats[field]) && Number(stats[field]) >= 0
    );
  }

  function isWebhookAlert(value: unknown): value is WebhookAlert {
    if (typeof value !== "object" || value === null) return false;
    const alert = value as Record<string, unknown>;

    return (
      Number.isSafeInteger(alert.alert_id) &&
      Number.isSafeInteger(alert.event_id) &&
      typeof alert.alert_type === "string" &&
      typeof alert.message === "string" &&
      typeof alert.created_at === "string" &&
      (typeof alert.acknowledged_at === "string" ||
        alert.acknowledged_at === null)
    );
  }

  function renderWebhookStats(stats: WebhookStats): void {
    if (
      !webhookTotal ||
      !webhookPending ||
      !webhookSent ||
      !webhookFailed ||
      !webhookAttempts
    ) {
      // Elements not found - likely not on dashboard or webhooks page
      return;
    }

    webhookTotal.textContent = String(stats.total_events);
    webhookPending.textContent = String(stats.pending_events);
    webhookSent.textContent = String(stats.sent_events);
    webhookFailed.textContent = String(stats.failed_events);
    webhookAttempts.textContent = String(stats.total_attempts);
  }

  function renderWebhookAlertMessage(message: string): void {
    const tableBody = document.querySelector<HTMLTableSectionElement>(
      "#webhook-alerts-body"
    );
    if (!tableBody) return;

    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "p-3 text-slate-500";
    cell.textContent = message;
    row.appendChild(cell);
    tableBody.replaceChildren(row);
  }

  function renderWebhookAlerts(alerts: WebhookAlert[]): void {
    const tableBody = document.querySelector<HTMLTableSectionElement>(
      "#webhook-alerts-body"
    );
    if (!tableBody) return;

    if (alerts.length === 0) {
      renderWebhookAlertMessage("No webhook alerts.");
      return;
    }

    const rows = alerts.map((alert) => {
      const row = document.createElement("tr");
      row.className = "border-t border-stone-100";

      const values = [
        String(alert.event_id),
        alert.alert_type,
        alert.message,
        new Date(alert.created_at).toLocaleString("en-PH"),
      ];

      for (const value of values) {
        const cell = document.createElement("td");
        cell.className = "p-3 align-top text-slate-700";
        cell.textContent = value;
        row.appendChild(cell);
      }

      const statusCell = document.createElement("td");
      statusCell.className = "p-3 align-top";
      const isAcknowledged = alert.acknowledged_at !== null;
      statusCell.textContent = isAcknowledged
        ? "Acknowledged"
        : "Unacknowledged";
      row.appendChild(statusCell);

      const actionCell = document.createElement("td");
      actionCell.className = "p-3 align-top";
      if (!isAcknowledged) {
        const button = document.createElement("button");
        button.textContent = "Acknowledge";
        button.className =
          "rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700";
        button.addEventListener("click", () => {
          void acknowledgeAlert(alert.alert_id);
        });
        actionCell.appendChild(button);
      } else {
        actionCell.textContent = "Completed";
      }
      row.appendChild(actionCell);
      return row;
    });

    tableBody.replaceChildren(...rows);
  }

  async function loadWebhookStats(): Promise<void> {
    initElements();
    attachRefreshListener();
    const section = document.querySelector<HTMLElement>("#webhook-monitoring");
    if (!section) return;

    section.setAttribute("aria-busy", "true");
    try {
      const stats: unknown = await getWebhookStats();
      if (!isWebhookStats(stats)) {
        throw new Error("Webhook stats API returned invalid data.");
      }
      renderWebhookStats(stats);
      console.info("Webhook stats loaded successfully.");
    } catch (error) {
      console.error("Could not load webhook stats:", error);
    } finally {
      section.setAttribute("aria-busy", "false");
    }
  }

  async function loadWebhookAlerts(): Promise<void> {
    initElements();
    attachRefreshListener();
    const section = document.querySelector<HTMLElement>("#webhook-alerts");
    const tableBody = document.querySelector<HTMLTableSectionElement>(
      "#webhook-alerts-body"
    );
    if (!section || !tableBody) return;

    section.setAttribute("aria-busy", "true");
    try {
      const payload: unknown = await getWebhookAlerts();
      if (!Array.isArray(payload) || !payload.every(isWebhookAlert)) {
        throw new Error("Webhook alerts API returned invalid data.");
      }
      renderWebhookAlerts(payload);
    } catch (error) {
      console.error("Could not load webhook alerts:", error);
      renderWebhookAlertMessage(
        "Could not load webhook alerts. Check the API, then refresh."
      );
    } finally {
      section.setAttribute("aria-busy", "false");
    }
  }

  async function acknowledgeAlert(alertId: number): Promise<void> {
    if (!Number.isSafeInteger(alertId) || alertId <= 0) {
      console.error("Invalid webhook alert ID:", alertId);
      return;
    }

    const section = document.querySelector<HTMLElement>("#webhook-alerts");
    section?.setAttribute("aria-busy", "true");
    try {
      await acknowledgeWebhookAlert(alertId);
      await loadWebhookAlerts();
    } catch (error) {
      console.error("Could not acknowledge webhook alert:", error);
      renderWebhookAlertMessage(
        "Could not acknowledge this alert. Please try again."
      );
    } finally {
      section?.setAttribute("aria-busy", "false");
    }
  }

  function connectWebhookStream(): void {
    eventSource?.close();
    eventSource = createWebhookStream();

    eventSource.onmessage = (event) => {
      try {
        const data = parseWebhookStreamData(event.data);
        renderWebhookStats(data.stats);
        renderWebhookAlerts(data.alerts);
      } catch (error) {
        console.error("Failed to parse webhook stream data:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("Webhook SSE connection error:", error);
      setTimeout(() => {
        if (eventSource?.readyState === EventSource.CLOSED) {
          connectWebhookStream();
        }
      }, 30000);
    };
  }

  // Initialize SSE connection
  connectWebhookStream();

  return { loadWebhookStats, loadWebhookAlerts };
}