import { apiUrl, requestJson } from "./client";
import type { WebhookAlert, WebhookStats, WebhookStreamData } from "../types";

export function getWebhookStats(): Promise<WebhookStats> {
  return requestJson<WebhookStats>("/webhook-stats");
}

export function getWebhookAlerts(): Promise<WebhookAlert[]> {
  return requestJson<WebhookAlert[]>("/webhook-alerts");
}

export async function acknowledgeWebhookAlert(alertId: number): Promise<void> {
  const response = await fetch(apiUrl(`/webhook-alerts/${alertId}/acknowledge`), {
    method: "PATCH",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Could not acknowledge webhook alert: ${await response.text()}`
    );
  }
}

export function createWebhookStream(): EventSource {
  return new EventSource(apiUrl("/webhook-stream"));
}

export function parseWebhookStreamData(data: string): WebhookStreamData {
  return JSON.parse(data) as WebhookStreamData;
}
