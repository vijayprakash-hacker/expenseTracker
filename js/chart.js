/* =========================================================
   STUDENT 5 — Analytics & Charts Module
   File: js/chart.js
   Responsibilities:
     - Chart.js doughnut chart implementation
     - Category spend calculation (calcCategories)
     - Chart create / update / destroy lifecycle
     - Custom legend HTML rendering
     - Chart empty state toggle
   ========================================================= */

"use strict";

/* Vibrant, accessible colour palette for chart slices */
const CHART_COLORS = [
  "#2563eb", "#dc2626", "#16a34a", "#d97706", "#7c3aed",
  "#db2777", "#0891b2", "#65a30d", "#ea580c", "#6366f1",
];

/** Holds the Chart.js instance so we can update instead of recreating */
let chartInstance = null;

/* ----------------------------------------------------------
   CATEGORY CALCULATION
   ---------------------------------------------------------- */

/**
 * Groups expense transactions by category and computes totals
 * and percentage share for each category.
 * @param {Array} transactions — filtered transaction list
 * @returns {Array<{ category: string, total: number, count: number, percentage: number }>}
 */
function calcCategories(transactions) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const grandTotal = expenses.reduce((sum, t) => sum + t.amount, 0);

  const map = expenses.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = { total: 0, count: 0 };
    acc[t.category].total += t.amount;
    acc[t.category].count += 1;
    return acc;
  }, {});

  return Object.entries(map)
    .map(([category, { total: catTotal, count }]) => ({
      category,
      total: catTotal,
      count,
      percentage: grandTotal > 0
        ? Math.round((catTotal / grandTotal) * 10000) / 100
        : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/* ----------------------------------------------------------
   RENDER — CHART & LEGEND
   ---------------------------------------------------------- */

/**
 * Renders (or updates) the doughnut chart and custom legend.
 * Shows the empty state when there are no expense transactions.
 */
function renderChart() {
  const filtered   = getFilteredTransactions();
  const categories = calcCategories(filtered);
  const wrapper    = document.getElementById("chart-wrapper");
  const legendEl   = document.getElementById("chart-legend");
  const emptyEl    = document.getElementById("chart-empty");

  // ── Empty state ────────────────────────────────────────────
  if (categories.length === 0) {
    wrapper.style.display  = "none";
    legendEl.style.display = "none";
    emptyEl.style.display  = "flex";

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  wrapper.style.display  = "";
  legendEl.style.display = "";
  emptyEl.style.display  = "none";

  const labels = categories.map((c) => c.category);
  const data   = categories.map((c) => c.total);
  const colors = categories.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]);

  // ── Update existing chart ──────────────────────────────────
  if (chartInstance) {
    chartInstance.data.labels                       = labels;
    chartInstance.data.datasets[0].data            = data;
    chartInstance.data.datasets[0].backgroundColor = colors;
    chartInstance.update();
  } else {
    // ── Create new chart ──────────────────────────────────────
    const ctx = document.getElementById("category-chart").getContext("2d");
    chartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: "#ffffff",
          borderWidth: 2,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        cutout: "68%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) =>
                ` ${formatCurrency(ctx.parsed)} (${categories[ctx.dataIndex].percentage}%)`,
            },
          },
        },
      },
    });
  }

  // ── Custom legend ──────────────────────────────────────────
  legendEl.innerHTML = categories
    .map((c, i) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${colors[i]}"></span>
        <span class="legend-name">${escapeHtml(c.category)}</span>
        <div class="legend-right">
          <span class="legend-amount">${formatCurrency(c.total)}</span>
          <span class="legend-pct">${c.percentage}%</span>
        </div>
      </div>
    `)
    .join("");
}