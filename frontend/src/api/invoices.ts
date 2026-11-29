import { requestJson, requestWithError } from "./client";
import type { Invoice, Payment } from "../types";

function dateQuery(startDate?: string, endDate?: string): string {
  const params = new URLSearchParams();
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function getInvoices(
  startDate?: string,
  endDate?: string
): Promise<Invoice[]> {
  return requestJson<Invoice[]>(`/invoices${dateQuery(startDate, endDate)}`);
}

export async function createInvoice(
  projectId: number,
  amount: string,
  dueDate: string
): Promise<void> {
  await requestWithError(
    "/invoices",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project_id: projectId,
        amount,
        due_date: dueDate,
      }),
    },
    "Could not create invoice"
  );
}

export function getInvoicePayments(invoiceId: number): Promise<Payment[]> {
  return requestJson<Payment[]>(`/invoices/${invoiceId}/payments`);
}

export async function recordPayment(
  invoiceId: number,
  amount: string
): Promise<void> {
  const paymentAmount = amount.trim();
  if (
    !Number.isSafeInteger(invoiceId) ||
    invoiceId <= 0 ||
    !/^-?\d+(?:\.\d+)?$/.test(paymentAmount) ||
    !Number.isFinite(Number(paymentAmount)) ||
    Number(paymentAmount) <= 0
  ) {
    throw new Error("Invalid invoice ID or payment amount.");
  }

  await requestWithError(
    `/invoices/${invoiceId}/payments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: paymentAmount }),
    },
    "Could not record payment"
  );
}

export interface TestInvoiceEmailResponse {
  success: boolean;
  message: string;
  event_id: number;
  test_mode: boolean;
  payload: Record<string, unknown>;
}

export async function testInvoiceEmail(): Promise<TestInvoiceEmailResponse> {
  return requestJson<TestInvoiceEmailResponse>("/webhooks/test-invoice-email", {
    method: "POST",
  });
}
