/* =========================================================
   MAIN COORDINATOR
   File: js/main.js
   Role:
     - Entry point for the application
     - Calls each module's init function after DOMContentLoaded
     - Provides the shared render() function that triggers
       all module renders in sequence
   ========================================================= */

"use strict";

/* ----------------------------------------------------------
   SHARED RENDER FUNCTION
   Called whenever state changes (add, delete, import, period change)
   ---------------------------------------------------------- */

/**
 * Re-renders all sections of the UI:
 *  1. Dashboard summary cards  (dashboard.js)
 *  2. Transaction list         (transaction-list.js)
 *  3. Expense category chart   (chart.js)
 */
function render() {
  renderSummary();       // Student 4 — dashboard.js
  renderTransactions();  // Student 3 — transaction-list.js
  renderChart();         // Student 5 — chart.js
}

/* ----------------------------------------------------------
   BOOT
   ---------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {

  // Student 6: load persisted transactions into shared state
  state.transactions = loadFromStorage();

  // Initialise each module
  initDashboard();        // Student 4 — period tabs
  initTransactionList();  // Student 3 — list events
  initForm();             // Student 2 — form & date picker
  initHeaderDropdown();   // Student 1 — export dropdown
  initStorage();          // Student 6 — import / export events

  // Initial render with loaded data
  render();
});