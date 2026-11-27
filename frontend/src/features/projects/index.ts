import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../../api/projects";
import type { Project } from "../../types";

interface ProjectFeatureDependencies {
  loadDashboard(): Promise<void>;
  loadProjectReports(): Promise<void>;
}

export interface ProjectsFeature {
  loadProjects(): Promise<void>;
}

export function initializeProjects(
  dependencies: ProjectFeatureDependencies
): ProjectsFeature {
  let editingProjectId: number | null = null;

  // Element references - will be initialized in initElements
  let tableBody: HTMLTableSectionElement | null = null;
  let status: HTMLParagraphElement | null = null;
  let form: HTMLFormElement | null = null;
  let nameInput: HTMLInputElement | null = null;
  let contractValueInput: HTMLInputElement | null = null;
  let projectStatusInput: HTMLSelectElement | null = null;
  let clientNameInput: HTMLInputElement | null = null;
  let clientEmailInput: HTMLInputElement | null = null;
  let clientCompanyInput: HTMLInputElement | null = null;
  let formStatus: HTMLParagraphElement | null = null;
  let formHeading: HTMLHeadingElement | null = null;
  let submitButton: HTMLButtonElement | null = null;
  let cancelButton: HTMLButtonElement | null = null;

  function initElements(): void {
    tableBody = document.querySelector<HTMLTableSectionElement>("#projects-table-body");
    status = document.querySelector<HTMLParagraphElement>("#projects-status");
    form = document.querySelector<HTMLFormElement>("#project-form");
    nameInput = document.querySelector<HTMLInputElement>("#project-name");
    contractValueInput = document.querySelector<HTMLInputElement>("#contract-value-input");
    projectStatusInput = document.querySelector<HTMLSelectElement>("#project-status");
    clientNameInput = document.querySelector<HTMLInputElement>("#client-name");
    clientEmailInput = document.querySelector<HTMLInputElement>("#client-email");
    clientCompanyInput = document.querySelector<HTMLInputElement>("#client-company");
    formStatus = document.querySelector<HTMLParagraphElement>("#project-form-status");
    formHeading = document.querySelector<HTMLHeadingElement>("#project-form-heading");
    submitButton = document.querySelector<HTMLButtonElement>("#project-submit");
    cancelButton = document.querySelector<HTMLButtonElement>("#cancel-edit");
  }

  function resetForm(): void {
    form?.reset();
    editingProjectId = null;
    if (formHeading) formHeading.textContent = "Add project";
    if (submitButton) {
      submitButton.textContent = "Create project";
      submitButton.disabled = false;
    }
    if (cancelButton) cancelButton.hidden = true;
  }

  function startEditing(project: Project): void {
    if (
      !nameInput ||
      !contractValueInput ||
      !projectStatusInput ||
      !clientNameInput ||
      !clientEmailInput ||
      !clientCompanyInput ||
      !formHeading ||
      !submitButton ||
      !cancelButton
    ) {
      return;
    }

    editingProjectId = project.project_id;
    nameInput.value = project.project_name;
    contractValueInput.value = project.contract_value;
    projectStatusInput.value = project.status;
    clientNameInput.value = project.client_name ?? "";
    clientEmailInput.value = project.client_email ?? "";
    clientCompanyInput.value = project.client_company ?? "";
    formHeading.textContent = "Edit project";
    submitButton.textContent = "Save changes";
    cancelButton.hidden = false;
    form?.scrollIntoView({ behavior: "smooth" });
  }

  function renderProjects(projects: Project[]): void {
    if (!tableBody) return;
    tableBody.replaceChildren();

    if (projects.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 4;
      cell.className = "px-4 py-6 text-center text-slate-500";
      cell.textContent = "No projects found.";
      row.appendChild(cell);
      tableBody.appendChild(row);
      return;
    }

    for (const project of projects) {
      const row = document.createElement("tr");
      row.className = "border-t border-stone-100";

      const nameCell = document.createElement("td");
      nameCell.className = "px-4 py-3 font-medium";
      nameCell.textContent = project.project_name;

      const valueCell = document.createElement("td");
      valueCell.className = "px-4 py-3";
      const amount = Number(project.contract_value);
      valueCell.textContent = Number.isFinite(amount)
        ? new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
          }).format(amount)
        : "—";

      const statusCell = document.createElement("td");
      statusCell.className = "px-4 py-3";
      statusCell.textContent = project.status;

      const actionCell = document.createElement("td");
      actionCell.className = "px-4 py-3";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.dataset.action = "edit";
      editButton.dataset.id = String(project.project_id);
      editButton.className = "font-semibold text-emerald-700 hover:underline";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = String(project.project_id);
      deleteButton.className = "ml-3 font-semibold text-rose-700 hover:underline";

      actionCell.append(editButton, deleteButton);
      row.append(nameCell, valueCell, statusCell, actionCell);
      tableBody.appendChild(row);
    }
  }

  async function loadProjects(): Promise<void> {
    initElements();
    attachEventListeners();

    if (!status) return;
    status.textContent = "Loading projects...";
    try {
      const projects = await getProjects();
      renderProjects(projects);
      status.textContent = `${projects.length} project(s) loaded successfully.`;
    } catch (error) {
      status.textContent =
        "Could not load projects. Check that FastAPI is running.";
      console.error("Could not load projects:", error);
    }
  }

  function attachEventListeners(): void {
    tableBody?.addEventListener("click", async (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;

      const projectId = Number(target.dataset.id);
      const action = target.dataset.action;
      if (!Number.isSafeInteger(projectId) || projectId <= 0) return;

      try {
        const projects = await getProjects();
        const project = projects.find((item) => item.project_id === projectId);
        if (!project) throw new Error("Project not found.");

        if (action === "edit") {
          startEditing(project);
          return;
        }

        if (action !== "delete") return;
        if (
          !window.confirm(`Are you sure you want to delete "${project.project_name}"?`)
        ) {
          return;
        }

        await deleteProject(projectId);
        if (editingProjectId === projectId) resetForm();
        if (status) status.textContent = "Project deleted successfully.";
        await Promise.all([
          loadProjects(),
          dependencies.loadDashboard(),
          dependencies.loadProjectReports(),
        ]);
      } catch (error) {
        if (status) {
          status.textContent = "The operation failed. Check the API response.";
        }
        console.error("Project action failed:", error);
      }
    });

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!nameInput || !contractValueInput || !projectStatusInput || !clientEmailInput || !formStatus) {
        return;
      }

      const projectName = nameInput.value.trim();
      const contractValue = contractValueInput.value;
      const statusValue = projectStatusInput.value;
      const clientName = clientNameInput?.value.trim() || undefined;
      const clientEmail = clientEmailInput.value.trim();
      const clientCompany = clientCompanyInput?.value.trim() || undefined;

      if (
        !projectName ||
        !contractValue ||
        !["active", "completed"].includes(statusValue) ||
        !clientEmail
      ) {
        formStatus.textContent = "Please enter valid project details (client email is required).";
        return;
      }

      // Basic email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
        formStatus.textContent = "Please enter a valid email address.";
        return;
      }

      const projectStatus = statusValue as Project["status"];
      if (submitButton) submitButton.disabled = true;
      formStatus.textContent =
        editingProjectId === null ? "Creating project..." : "Updating project...";

      try {
        if (editingProjectId !== null) {
          await updateProject(editingProjectId, {
            project_name: projectName,
            contract_value: contractValue,
            status: projectStatus,
            client_name: clientName,
            client_email: clientEmail,
            client_company: clientCompany,
          });
          formStatus.textContent = "Project updated successfully!";
        } else {
          await createProject({
            project_name: projectName,
            contract_value: contractValue,
            status: projectStatus,
            client_name: clientName,
            client_email: clientEmail,
            client_company: clientCompany,
          });
          formStatus.textContent = "Project created successfully!";
        }

        resetForm();
        await Promise.all([
          loadProjects(),
          dependencies.loadDashboard(),
          dependencies.loadProjectReports(),
        ]);
      } catch (error) {
        formStatus.textContent = "Could not save project. Check the API response.";
        console.error("Project save failed:", error);
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });

    cancelButton?.addEventListener("click", resetForm);
  }

  return { loadProjects };
}