/* =========================================================
   STUDENT 3 — Transaction List Module
   File: js/transaction-list.js
   Responsibilities:
     - Render the transaction list (sorted newest-first)
     - Show / hide empty state
     - Show / hide expand-collapse footer
     - Handle transaction delete (delegated click)
     - Expand / collapse list body
   ========================================================= */

"use strict";

/* How many items to show before the "Show all" button appears */
const LIST_COLLAPSE_THRESHOLD = 5;

/* ----------------------------------------------------------
   RENDER — TRANSACTION LIST
   ---------------------------------------------------------- */

/**
 * Renders all transactions for the active period into #transaction-list.
 * Shows the empty state when there are no transactions.
 * Manages the expand / collapse footer visibility.
 */
function renderTransactions() {
  const filtered   = getFilteredTransactions();
  const list       = document.getElementById("transaction-list");
  const emptyState = document.getElementById("empty-state");
  const footer     = document.getElementById("list-expand-footer");
  const label      = document.getElementById("list-expand-label");
  const listBody   = document.getElementById("list-body");

  // ── Empty state ──────────────────────────────────────────
  if (filtered.length === 0) {
    list.innerHTML          = "";
    emptyState.style.display = "flex";
    footer.style.display    = "none";
    listBody.classList.remove("expanded");
    return;
  }

  emptyState.style.display = "none";

  // ── Sort: newest first ────────────────────────────────────
  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  // ── Render items ─────────────────────────────────────────
  list.innerHTML = sorted
    .map((t) => `
      <li class="transaction-item" data-id="${t.id}">
        <span class="tx-badge ${t.type}" aria-label="${t.type}">
          ${t.type === "income" ? "IN" : "OUT"}
        </span>
        <div class="tx-body">
          <div class="tx-label" title="${escapeHtml(t.label)}">${escapeHtml(t.label)}</div>
          <div class="tx-meta">
            <span class="tx-category">${escapeHtml(t.category)}</span>
            <span class="tx-date">${formatDate(t.createdAt)}</span>
          </div>
        </div>
        <div class="tx-right">
          <span class="tx-amount ${t.type}">
            ${t.type === "income" ? "+" : "−"}${formatCurrency(t.amount)}
          </span>
          <button
            class="btn btn-ghost tx-delete"
            aria-label="Delete transaction: ${escapeHtml(t.label)}"
            data-id="${t.id}"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </div>
      </li>
    `)
    .join("");

  // ── Expand / collapse footer ───────────────────────────────
  if (filtered.length > LIST_COLLAPSE_THRESHOLD) {
    footer.style.display = "block";
    const isExpanded = listBody.classList.contains("expanded");
    const expandBtn  = document.getElementById("list-expand-btn");
    if (expandBtn) expandBtn.setAttribute("aria-expanded", String(isExpanded));
    label.textContent = isExpanded
      ? "Show less"
      : `Show all ${filtered.length} transactions`;
  } else {
    footer.style.display = "none";
    listBody.classList.remove("expanded");
    const btn = document.getElementById("list-expand-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
}

/* ----------------------------------------------------------
   DELETE HANDLER
   ---------------------------------------------------------- */

/**
 * Delegated click handler on #transaction-list.
 * Removes the transaction from state, persists, and re-renders.
 * @param {MouseEvent} e
 */
function handleDeleteClick(e) {
  const btn = e.target.closest(".tx-delete");
  if (!btn) return;

  const id = btn.dataset.id;
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;

  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveToStorage(state.transactions);
  render();

  showToast(`"${tx.label}" deleted.`, "success");
}

/* ----------------------------------------------------------
   EXPAND / COLLAPSE HANDLER
   ---------------------------------------------------------- */

/**
 * Toggles the expanded class on #list-body and updates
 * the button label and aria-expanded attribute.
 */
function handleExpandToggle() {
  const listBody = document.getElementById("list-body");
  const btn      = document.getElementById("list-expand-btn");
  const label    = document.getElementById("list-expand-label");
  const filtered = getFilteredTransactions();

  const expanding = !listBody.classList.contains("expanded");
  listBody.classList.toggle("expanded", expanding);
  btn.setAttribute("aria-expanded", String(expanding));
  label.textContent = expanding
    ? "Show less"
    : `Show all ${filtered.length} transactions`;
}

/* ----------------------------------------------------------
   INIT — called by main.js
   ---------------------------------------------------------- */

/**
 * Attaches event listeners for the transaction list module.
 */
function initTransactionList() {
  // Delegated delete handler
  document.getElementById("transaction-list")
    .addEventListener("click", handleDeleteClick);

  // Expand / collapse button
  document.getElementById("list-expand-btn")
    .addEventListener("click", handleExpandToggle);
}