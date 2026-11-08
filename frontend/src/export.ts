import { jsPDF } from "jspdf";
import "jspdf-autotable";

export interface ExportTableData {
  headers: string[];
  rows: (string | number)[][];
}

export function exportTableToCSV(
  data: ExportTableData,
  filename: string
): void {
  const csvContent = [
    data.headers.join(","),
    ...data.rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export async function exportDashboardToPDF(
  kpiData: Record<string, string | number>,
  chartCanvases: HTMLCanvasElement[],
  tables: Array<{ title: string; data: ExportTableData }>,
  filename: string = "construction-dashboard-report"
): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPos = 20;

  // Title
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text("Construction Tracker", margin, yPos);

  yPos += 8;
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text("Financial Dashboard Report", margin, yPos);

  yPos += 8;
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // slate-400
  const now = new Date();
  doc.text(
    `Generated: ${now.toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })} at ${now.toLocaleTimeString("en-PH", {
      hour: "2-digit",
      minute: "2-digit",
    })}`,
    margin,
    yPos
  );

  yPos += 12;

  // KPI Summary Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(28, 25, 23); // stone-900
  doc.text("Key Performance Indicators", margin, yPos);
  yPos += 8;

  const kpiHeaders = ["Metric", "Value"];
  const kpiRows = Object.entries(kpiData).map(([key, value]) => [
    key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    String(value),
  ]);

  (doc as any).autoTable({
    head: [kpiHeaders],
    body: kpiRows,
    startY: yPos,
    theme: "striped",
    headStyles: {
      fillColor: [5, 150, 105], // emerald-700
      textColor: 255,
      fontSize: 9,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [28, 25, 23],
    },
    alternateRowStyles: {
      fillColor: [245, 245, 244], // stone-100
    },
    margin: { left: margin, right: margin },
    tableWidth: "auto",
  });

  yPos = (doc as any).lastAutoTable.finalY + 10;

  // Charts Section
  if (chartCanvases.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(28, 25, 23);
    doc.text("Charts & Visualizations", margin, yPos);
    yPos += 8;

    for (const canvas of chartCanvases) {
      if (yPos > pageHeight - 60) {
        doc.addPage();
        yPos = 20;
      }

      try {
        const imgData = canvas.toDataURL("image/png", 1.0);
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (canvas.height / canvas.width) * imgWidth;

        // Cap height to avoid overflow
        const maxHeight = 80;
        const finalHeight = Math.min(imgHeight, maxHeight);
        const finalWidth = (finalHeight / imgHeight) * imgWidth;

        doc.addImage(imgData, "PNG", margin, yPos, finalWidth, finalHeight);
        yPos += finalHeight + 10;
      } catch (error) {
        console.error("Failed to add chart to PDF:", error);
      }
    }
  }

  // Tables Section
  for (const table of tables) {
    if (yPos > pageHeight - 50) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(28, 25, 23);
    doc.text(table.title, margin, yPos);
    yPos += 6;

    (doc as any).autoTable({
      head: [table.data.headers],
      body: table.data.rows,
      startY: yPos,
      theme: "striped",
      headStyles: {
        fillColor: [37, 99, 235], // blue-600
        textColor: 255,
        fontSize: 8,
        fontStyle: "bold",
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [28, 25, 23],
      },
      alternateRowStyles: {
        fillColor: [245, 245, 244],
      },
      margin: { left: margin, right: margin },
      tableWidth: "auto",
      styles: {
        overflow: "linebreak",
        cellWidth: "wrap",
      },
      columnStyles: {},
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Page ${i} of ${totalPages} | Construction Tracker Dashboard`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  doc.save(`${filename}.pdf`);
}

export function formatMoneyForExport(value: string): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCountForExport(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) return "—";
  return new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 }).format(
    value
  );
}