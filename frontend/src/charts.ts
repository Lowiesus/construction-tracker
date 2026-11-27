import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  LineController,
  BarController,
  DoughnutController,
} from "chart.js";
import type {
  ChartOptions,
  ChartType,
} from "chart.js";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  LineController,
  BarController,
  DoughnutController
);

export const CHART_COLORS = {
  primary: "#059669",       // emerald-700
  primaryLight: "#d1fae5",  // emerald-100
  secondary: "#2563eb",     // blue-600
  secondaryLight: "#dbeafe", // blue-100
  warning: "#d97706",       // amber-600
  warningLight: "#fef3c7",  // amber-100
  danger: "#dc2626",        // red-600
  dangerLight: "#fee2e2",   // red-100
  info: "#0891b2",          // cyan-600
  infoLight: "#cffafe",     // cyan-100
  muted: "#78716c",         // stone-500
  mutedLight: "#f5f5f4",    // stone-100
};

export const CHART_PALETTE = [
  CHART_COLORS.primary,
  CHART_COLORS.secondary,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
  CHART_COLORS.info,
  "#9333ea",  // purple-600
  "#e11d48",  // rose-600
  "#16a34a",  // green-600
];

export function getCommonOptions(): ChartOptions {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: "bottom" as const,
        labels: {
          usePointStyle: true,
          padding: 16,
          font: {
            size: 11,
            family: "system-ui, -apple-system, sans-serif",
          },
          color: "#44403c", // stone-700
        },
      },
      tooltip: {
        backgroundColor: "rgba(17, 17, 17, 0.9)",
        titleFont: { size: 12, weight: 600 },
        bodyFont: { size: 11 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        usePointStyle: true,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#78716c", // stone-500
          font: { size: 10 },
          maxTicksLimit: 12,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "#e7e5e4", // stone-200
        },
        ticks: {
          color: "#78716c",
          font: { size: 10 },
          callback: function (value: number | string) {
            return new Intl.NumberFormat("en-PH", {
              style: "currency",
              currency: "PHP",
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            }).format(Number(value));
          },
        },
      },
    },
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export interface RevenueTrendData {
  month: string;
  total_invoiced: string;
  total_paid: string;
  outstanding_balance: string;
}

export interface AgingData {
  current: string;
  bucket_1_30: string;
  bucket_31_60: string;
  bucket_61_90: string;
  bucket_90_plus: string;
}

export interface PaymentVelocityData {
  overall_avg_days: number;
  by_project: Array<{
    project_id: number;
    project_name: string;
    avg_days_to_pay: number;
  }>;
}

export interface ProjectHealthData {
  project_id: number;
  project_name: string;
  status: string;
  contract_value: string;
  total_invoiced: string;
  total_paid: string;
  outstanding_balance: string;
  overdue_balance: string;
  unpaid_count: number;
  overdue_count: number;
  invoiced_pct: number;
  paid_pct: number;
  overdue_ratio: number;
  health_score: number;
}

let revenueTrendChart: Chart | null = null;
let agingChart: Chart | null = null;
let paymentVelocityChart: Chart | null = null;

export function renderRevenueTrendChart(
  canvasId: string,
  data: RevenueTrendData[]
): void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (revenueTrendChart) {
    revenueTrendChart.destroy();
  }

  const labels = data.map((d) => d.month);
  const invoiced = data.map((d) => Number(d.total_invoiced));
  const paid = data.map((d) => Number(d.total_paid));
  const outstanding = data.map((d) => Number(d.outstanding_balance));

  revenueTrendChart = new Chart(canvas, {
    type: "line" as ChartType,
    data: {
      labels,
      datasets: [
        {
          label: "Invoiced",
          data: invoiced,
          borderColor: CHART_COLORS.primary,
          backgroundColor: CHART_COLORS.primaryLight + "80",
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: "Paid",
          data: paid,
          borderColor: CHART_COLORS.secondary,
          backgroundColor: CHART_COLORS.secondaryLight + "80",
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: "Outstanding",
          data: outstanding,
          borderColor: CHART_COLORS.warning,
          backgroundColor: CHART_COLORS.warningLight + "80",
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    },
    options: {
      ...getCommonOptions(),
      plugins: {
        ...getCommonOptions().plugins,
        title: {
          display: true,
          text: "Monthly Revenue Trend",
          font: { size: 14, weight: 600 },
          color: "#1c1917", // stone-900
          padding: { bottom: 16 },
        },
      },
    },
  });
}

export function renderAgingChart(canvasId: string, data: AgingData): void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (agingChart) {
    agingChart.destroy();
  }

  const labels = ["Current", "1-30 days", "31-60 days", "61-90 days", "90+ days"];
  const values = [
    Number(data.current),
    Number(data.bucket_1_30),
    Number(data.bucket_31_60),
    Number(data.bucket_61_90),
    Number(data.bucket_90_plus),
  ];

  const colors = [
    CHART_COLORS.primary,
    CHART_COLORS.info,
    CHART_COLORS.warning,
    CHART_COLORS.danger,
    "#7c2d12", // darker red/brown for 90+
  ];

  agingChart = new Chart(canvas, {
    type: "bar" as ChartType,
    data: {
      labels,
      datasets: [
        {
          label: "Outstanding (PHP)",
          data: values,
          backgroundColor: colors.map((c) => c + "CC"),
          borderColor: colors,
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      ...getCommonOptions(),
      indexAxis: "y" as const,
      plugins: {
        ...getCommonOptions().plugins,
        title: {
          display: true,
          text: "Invoice Aging Buckets",
          font: { size: 14, weight: 600 },
          color: "#1c1917",
          padding: { bottom: 16 },
        },
        legend: { display: false },
      },
      scales: {
        ...getCommonOptions().scales,
        x: {
          ...getCommonOptions().scales!.x,
          grid: { color: "#e7e5e4" },
        },
        y: {
          ...getCommonOptions().scales!.y,
          grid: { display: false },
        },
      },
    },
  });
}

export function renderPaymentVelocityChart(
  canvasId: string,
  data: PaymentVelocityData
): void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return;

  if (paymentVelocityChart) {
    paymentVelocityChart.destroy();
  }

  const labels = data.by_project.map((p) => p.project_name);
  const values = data.by_project.map((p) => p.avg_days_to_pay);

  paymentVelocityChart = new Chart(canvas, {
    type: "bar" as ChartType,
    data: {
      labels,
      datasets: [
        {
          label: "Avg Days to Pay",
          data: values,
          backgroundColor: values.map((v) =>
            v <= 15
              ? CHART_COLORS.primary + "CC"
              : v <= 30
              ? CHART_COLORS.warning + "CC"
              : CHART_COLORS.danger + "CC"
          ),
          borderColor: values.map((v) =>
            v <= 15 ? CHART_COLORS.primary : v <= 30 ? CHART_COLORS.warning : CHART_COLORS.danger
          ),
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      ...getCommonOptions(),
      indexAxis: "y" as const,
      plugins: {
        ...getCommonOptions().plugins,
        title: {
          display: true,
          text: `Payment Velocity (Overall Avg: ${data.overall_avg_days} days)`,
          font: { size: 14, weight: 600 },
          color: "#1c1917",
          padding: { bottom: 16 },
        },
        legend: { display: false },
        tooltip: {
          ...getCommonOptions().plugins!.tooltip,
          callbacks: {
            label: (context) => {
              return `Avg days to pay: ${context.raw} days`;
            },
          },
        },
      },
      scales: {
        ...getCommonOptions().scales,
        x: {
          ...getCommonOptions().scales!.x,
          grid: { color: "#e7e5e4" },
          ticks: {
            ...getCommonOptions().scales!.x!.ticks,
            callback: (value) => `${value} days`,
          },
        },
        y: {
          ...getCommonOptions().scales!.y,
          grid: { display: false },
        },
      },
    },
  });
}

export function getHealthScoreColor(score: number): string {
  if (score >= 80) return CHART_COLORS.primary;
  if (score >= 60) return CHART_COLORS.warning;
  if (score >= 40) return "#f97316"; // orange-500
  return CHART_COLORS.danger;
}

export function getHealthScoreLabel(score: number): string {
  if (score >= 80) return "Healthy";
  if (score >= 60) return "Watch";
  if (score >= 40) return "At Risk";
  return "Critical";
}