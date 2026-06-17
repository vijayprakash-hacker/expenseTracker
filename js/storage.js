/* =========================================================
   STUDENT 6 — Data Management Module
   File: js/storage.js
   Responsibilities:
     - localStorage read / write
     - Import JSON and CSV files
     - Export JSON and CSV files (period-filtered)
     - Toast notification system
     - Shared utility functions (generateId, formatCurrency,
       formatDate, escapeHtml)
   ========================================================= */

"use strict";

/* localStorage key for persisted transactions */
const STORAGE_KEY = "expense_tracker_transactions";

/* ----------------------------------------------------------
   LOCAL STORAGE
   ---------------------------------------------------------- */

/**
 * Loads transactions array from localStorage.
 * Returns an empty array on any failure.
 * @returns {Array}
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persists the given transactions array to localStorage.
 * Shows an error toast if storage fails (e.g. private mode quota).
 * @param {Array} transactions
 */
function saveToStorage(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    showToast("Could not save to storage.", "error");
  }
}

/* ----------------------------------------------------------
   EXPORT
   ---------------------------------------------------------- */

/**
 * Triggers a browser file download.
 * @param {string} content  — file content as a string
 * @param {string} filename — suggested download filename
 * @param {string} mimeType — MIME type of the file
 */
function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Exports the period-filtered transactions as a JSON file.
 * Shows an error toast if there are no transactions to export.
 */
function exportJSON() {
  const toExport = getFilteredTransactions();
  if (toExport.length === 0) {
    showToast("No transactions to export for this period.", "error");
    return;
  }
  const data = JSON.stringify(toExport, null, 2);
  downloadFile(data, `transactions_${state.period}.json`, "application/json");
  showToast(`Exported ${toExport.length} transaction(s) as JSON.`, "success");
}

/**
 * Exports the period-filtered transactions as a CSV file.
 * Handles commas and quotes inside field values correctly.
 */
function exportCSV() {
  const toExport = getFilteredTransactions();
  if (toExport.length === 0) {
    showToast("No transactions to export for this period.", "error");
    return;
  }
  const header = "id,label,amount,type,category,createdAt";
  const rows   = toExport.map((t) =>
    [
      t.id,
      `"${t.label.replace(/"/g, '""')}"`,
      t.amount,
      t.type,
      `"${t.category}"`,
      t.createdAt,
    ].join(",")
  );
  downloadFile(
    [header, ...rows].join("\n"),
    `transactions_${state.period}.csv`,
    "text/csv"
  );
  showToast(`Exported ${toExport.length} transaction(s) as CSV.`, "success");
}

/* ----------------------------------------------------------
   IMPORT
   ---------------------------------------------------------- */

/**
 * Handles file selection for the import input.
 * Supports .json and .csv files.
 * Validates, deduplicates, merges with existing transactions,
 * persists, and re-renders.
 * @param {Event} e — change event from the file input
 */
function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      let imported = [];

      if (file.name.endsWith(".json")) {
        // ── JSON import ────────────────────────────────────────
        imported = JSON.parse(ev.target.result);
        if (!Array.isArray(imported)) throw new Error("Invalid JSON format.");

      } else if (file.name.endsWith(".csv")) {
        // ── CSV import — proper quoted-field parser ────────────
        const lines = ev.target.result.trim().split("\n");
        lines.slice(1).forEach((line) => {
          const fields = [];
          let cur = "";
          let inQuote = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
              if (inQuote && line[i + 1] === '"') { cur += '"'; i++; } // escaped quote
              else { inQuote = !inQuote; }
            } else if (ch === "," && !inQuote) {
              fields.push(cur); cur = "";
            } else {
              cur += ch;
            }
          }
          fields.push(cur); // last field

          if (fields.length < 6) return;
          const [id, label, amount, type, category, createdAt] = fields;
          imported.push({
            id:        id.trim(),
            label:     label.trim(),
            amount:    parseFloat(amount.trim()),
            type:      type.trim(),
            category:  category.trim(),
            createdAt: createdAt.trim(),
          });
        });

      } else {
        throw new Error("Unsupported file type. Use .json or .csv");
      }

      // ── Validate & deduplicate ─────────────────────────────
      const existingIds = new Set(state.transactions.map((t) => t.id));
      const valid   = imported.filter((t) =>
        t.id && t.label && t.amount > 0 &&
        (t.type === "income" || t.type === "expense") && t.createdAt
      );
      const newOnes = valid.filter((t) => !existingIds.has(t.id));

      if (newOnes.length === 0) {
        showToast("No new transactions found (duplicates skipped).", "error");
        return;
      }

      state.transactions = [...state.transactions, ...newOnes];
      saveToStorage(state.transactions);
      render();
      showToast(`Imported ${newOnes.length} transaction(s).`, "success");

    } catch (err) {
      showToast("Import failed: " + err.message, "error");
    } finally {
      // Reset file input so the same file can be re-selected
      e.target.value = "";
    }
  };
  reader.readAsText(file);
}

/* ----------------------------------------------------------
   TOAST NOTIFICATIONS
   ---------------------------------------------------------- */

/**
 * Shows a transient toast notification at the bottom-right.
 * Automatically removes itself after 3 seconds.
 * @param {string} message
 * @param {"success"|"error"} type
 */
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast     = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastOut 0.22s ease forwards";
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 3000);
}

/* ----------------------------------------------------------
   UTILITY FUNCTIONS (shared across all modules)
   ---------------------------------------------------------- */

/**
 * Generates a unique ID for a new transaction.
 * Uses timestamp + random suffix to minimise collisions.
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 11);
}

/**
 * Formats a number as Indian Rupee currency.
 * @param {number} amount
 * @returns {string} e.g. "₹1,234.56"
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats an ISO date string into a human-readable date.
 * @param {string} isoString
 * @returns {string} e.g. "15 Jun 2025"
 */
function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString("en-IN", {
    month: "short", day: "numeric", year: "numeric",
  });
}

/**
 * Escapes HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(str).replace(/[&<>"']/g, (c) => map[c]);
}

/* ----------------------------------------------------------
   INIT — called by main.js
   ---------------------------------------------------------- */

/**
 * Attaches import/export event listeners.
 */
function initStorage() {
  document.getElementById("export-json").addEventListener("click", exportJSON);
  document.getElementById("export-csv").addEventListener("click", exportCSV);
  document.getElementById("import-file").addEventListener("change", handleImport);
}