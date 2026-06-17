/* =========================================================
   STUDENT 4 — Dashboard Summary Module
   File: js/dashboard.js
   Responsibilities:
     - Balance, Income, Expense calculations
     - Render summary cards (#summary-balance, #summary-income,
       #summary-expenses, #summary-count)
     - Period tab filter (week / month / all)
     - getFilteredTransactions() utility used by other modules
   ========================================================= */

"use strict";

/* ----------------------------------------------------------
   STATE — shared across all modules
   ---------------------------------------------------------- */

/**
 * Application state object.
 * `transactions` is loaded from localStorage by storage.js.
 * `period` controls which subset of transactions is shown.
 */
const state = {
  transactions: [],      // all persisted transactions
  period: "month",       // "all" | "week" | "month"
};

/* ----------------------------------------------------------
   PERIOD FILTER HELPERS
   ---------------------------------------------------------- */

/**
 * Returns the Date from which transactions should be included
 * for the current period, or null for "all time".
 * @param {"all"|"week"|"month"} period
 * @returns {Date|null}
 */
function getPeriodStart(period) {
  const now = new Date();
  if (period === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (period === "month") {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  return null; // "all"
}

/**
 * Returns the subset of state.transactions within the active period.
 * Used by dashboard.js, transaction-list.js, chart.js.
 * @returns {Array}
 */
function getFilteredTransactions() {
  const since = getPeriodStart(state.period);
  if (!since) return state.transactions;
  return state.transactions.filter((t) => new Date(t.createdAt) >= since);
}

/* ----------------------------------------------------------
   SUMMARY CALCULATION
   ---------------------------------------------------------- */

/**
 * Calculates balance, total income, total expenses and count
 * from a given array of transactions.
 * @param {Array} transactions
 * @returns {{ balance: number, totalIncome: number, totalExpenses: number, count: number }}
 */
function calcSummary(transactions) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    balance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    count: transactions.length,
  };
}

/* ----------------------------------------------------------
   RENDER — SUMMARY CARDS
   ---------------------------------------------------------- */

/**
 * Updates the three summary cards (Balance, Income, Expense)
 * and the transaction count based on the current period filter.
 */
function renderSummary() {
  const filtered = getFilteredTransactions();
  const { balance, totalIncome, totalExpenses, count } = calcSummary(filtered);

  document.getElementById("summary-balance").textContent  = formatCurrency(balance);
  document.getElementById("summary-income").textContent   = formatCurrency(totalIncome);
  document.getElementById("summary-expenses").textContent = formatCurrency(totalExpenses);
  document.getElementById("summary-count").textContent    =
    `Based on ${count} transaction${count !== 1 ? "s" : ""}`;
}

/* ----------------------------------------------------------
   PERIOD TAB HANDLER
   ---------------------------------------------------------- */

/**
 * Delegated click handler on .period-tabs.
 * Updates state.period and triggers a full re-render.
 * @param {MouseEvent} e
 */
function handlePeriodChange(e) {
  const btn = e.target.closest(".period-tab");
  if (!btn) return;

  // Update tab active state
  document.querySelectorAll(".period-tab").forEach((b) => {
    b.classList.remove("active");
    b.setAttribute("aria-selected", "false");
  });
  btn.classList.add("active");
  btn.setAttribute("aria-selected", "true");

  // Update state and re-render everything
  state.period = btn.dataset.period;
  render();
}

/* ----------------------------------------------------------
   INIT — called by main.js
   ---------------------------------------------------------- */

/**
 * Attaches the period tab click listener.
 */
function initDashboard() {
  document.querySelector(".period-tabs")
    .addEventListener("click", handlePeriodChange);
}