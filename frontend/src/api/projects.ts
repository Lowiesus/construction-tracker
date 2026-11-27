import { requestJson, requestWithError } from "./client";
import type { Project } from "../types";

export interface ProjectInput {
  project_name: string;
  contract_value: string;
  status: Project["status"];
  client_name?: string;
  client_email: string;
  client_company?: string;
}

export function getProjects(): Promise<Project[]> {
  return requestJson<Project[]>("/projects");
}

export async function createProject(input: ProjectInput): Promise<void> {
  await requestWithError(
    "/projects",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    "Could not create project"
  );
}

export async function updateProject(
  projectId: number,
  input: ProjectInput
): Promise<void> {
  await requestWithError(
    `/projects/${projectId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    "Could not update project"
  );
}

export async function deleteProject(projectId: number): Promise<void> {
  await requestWithError(
    `/projects/${projectId}`,
    { method: "DELETE" },
    "Could not delete project"
  );
}
