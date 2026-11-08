import { requestJson } from "./client";
import type { ProjectReport } from "../types";

export function getProjectReports(
  startDate?: string,
  endDate?: string
): Promise<ProjectReport[]> {
  const params = new URLSearchParams();
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);
  return requestJson<ProjectReport[]>(`/reports/projects?${params.toString()}`);
}
