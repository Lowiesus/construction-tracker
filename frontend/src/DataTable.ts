export interface TableColumn<T> {
    key: keyof T;
    label: string;
    sortable?: boolean;
}

export interface DataTableOptions<T> {
    columns: TableColumn<T>[];
    data: T[];
    emptyMessage?: string;
}

export function createDataTable<T>(
    options: DataTableOptions<T>
): HTMLTableElement {

    const table = document.createElement('table');

    table.className = "w-full text-sm text--left";

    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');

    headerRow.className = "border-b bg-gray--100";

    options.columns.forEach(column => {
        const th = document.createElement('th');

        th.textContent = column.label;
        th.className = "px-4 py-3 font--semibold";

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    
  const tbody = document.createElement("tbody");

  options.data.forEach((row) => {
    const tr = document.createElement("tr");

    tr.className = "border-b hover:bg-gray-50";

    options.columns.forEach((column) => {
      const td = document.createElement("td");

      td.className = "px-4 py-3";
      td.textContent = String(row[column.key] ?? "");

      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);

    
    return table;

}