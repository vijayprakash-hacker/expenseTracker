/* =========================================================
   STUDENT 2 — Transaction Form Module
   File: js/form.js
   Responsibilities:
     - Category dropdown population based on transaction type
     - Custom date picker (display field + hidden native input + clear button)
     - Form field validation logic
     - Form submit handler (builds transaction object)
     - Form error display / clear helpers
   ========================================================= */

"use strict";

/* ----------------------------------------------------------
   CATEGORIES — used to populate the category dropdown
   ---------------------------------------------------------- */
const CATEGORIES = {
  income:  ["Salary", "Freelance", "Investment", "Gift", "Business", "Other"],
  expense: ["Food", "Transport", "Housing", "Entertainment", "Shopping",
            "Health", "Education", "Utilities", "Other"],
};

/* ----------------------------------------------------------
   DATE PICKER HELPERS
   ---------------------------------------------------------- */

/**
 * Formats an ISO date string (YYYY-MM-DD) for the display input.
 * Returns empty string for today (so placeholder "Today" shows).
 * @param {string} isoDate
 * @returns {string}
 */
function formatDisplayDate(isoDate) {
  const today = new Date().toISOString().split("T")[0];
  if (!isoDate || isoDate === today) return "";
  const d = new Date(isoDate + "T12:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Wires up the custom date picker:
 *  - clicking the display field opens the native picker
 *  - changing the native picker updates the display field
 *  - clear button resets to "Today"
 */
function initDatePicker() {
  const hiddenDate   = document.getElementById("txdate");
  const displayInput = document.getElementById("txdate-display");
  const clearBtn     = document.getElementById("date-clear-btn");

  if (!hiddenDate || !displayInput || !clearBtn) return;

  // Open native date picker when display field is clicked
  displayInput.addEventListener("click", () => hiddenDate.showPicker());

  // Sync display field when native picker value changes
  hiddenDate.addEventListener("change", () => {
    const val   = hiddenDate.value;
    const today = new Date().toISOString().split("T")[0];
    displayInput.value         = formatDisplayDate(val);
    clearBtn.style.display     = val && val !== today ? "flex" : "none";
  });

  // Clear button resets to today (shows placeholder)
  clearBtn.addEventListener("click", () => {
    hiddenDate.value       = "";
    displayInput.value     = "";
    clearBtn.style.display = "none";
    displayInput.focus();
  });
}

/* ----------------------------------------------------------
   CATEGORY DROPDOWN
   ---------------------------------------------------------- */

/**
 * Populates the #category <select> with options for the given type.
 * @param {"income"|"expense"} type
 */
function populateCategoryOptions(type) {
  const select     = document.getElementById("category");
  const categories = CATEGORIES[type] || [];
  select.innerHTML =
    `<option value="" disabled selected>Select category</option>` +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");
}

/* ----------------------------------------------------------
   FORM ERROR DISPLAY
   ---------------------------------------------------------- */

/** Shows an error message below the form */
function showFormError(message) {
  const el = document.getElementById("form-error");
  if (el) el.textContent = message;
}

/** Clears any visible form error */
function clearFormError() {
  const el = document.getElementById("form-error");
  if (el) el.textContent = "";
}

/* ----------------------------------------------------------
   VALIDATION
   ---------------------------------------------------------- */

/**
 * Validates form data object.
 * @param {{ label: string, rawAmount: string, amount: number, category: string }} data
 * @returns {string|null} Error message or null if valid
 */
function validateForm(data) {
  if (!data.label.trim())              return "Label is required.";
  if (data.label.trim().length > 100)  return "Label must be 100 characters or fewer.";
  if (data.rawAmount.trim() === "")    return "Please enter an amount.";
  if (isNaN(data.amount))              return "Please enter a valid number.";
  if (data.amount <= 0)                return "Amount must be greater than zero.";
  if (!data.category)                  return "Please select a category.";
  return null;
}

/* ----------------------------------------------------------
   FORM SUBMIT HANDLER
   ---------------------------------------------------------- */

/**
 * Handles the Add Transaction form submission.
 * Validates input, builds a transaction object, delegates
 * persistence & rendering to storage.js and main.js via
 * the shared `state` object and `render()` / `saveToStorage()`.
 * @param {SubmitEvent} e
 */
function handleFormSubmit(e) {
  e.preventDefault();
  clearFormError();

  const form      = e.target;
  const type      = form.type.value;
  const category  = form.category.value;
  const label     = form.label.value.trim();
  const rawAmount = form.amount.value;
  const amount    = parseFloat(String(rawAmount).replace(/,/g, "").trim());

  const error = validateForm({ label, rawAmount, amount, category });
  if (error) {
    showFormError(error);
    return;
  }

  // Use user-chosen date if provided, else current timestamp
  const dateVal  = form.txdate ? form.txdate.value : "";
  const createdAt = dateVal
    ? new Date(dateVal + "T12:00:00").toISOString()
    : new Date().toISOString();

  const transaction = {
    id: generateId(),
    label,
    amount,
    type,
    category,
    createdAt,
  };

  // Prepend to state and persist
  state.transactions = [transaction, ...state.transactions];
  saveToStorage(state.transactions);

  // Render BEFORE reset so DOM is in correct state
  render();

  // Reset form, restore type selection for smooth UX
  const currentType = type;
  form.reset();
  form.type.value = currentType;
  populateCategoryOptions(currentType);

  document.getElementById("label").focus();
  showToast(`Transaction "${label}" added.`, "success");
}

/* ----------------------------------------------------------
   INIT — called by main.js
   ---------------------------------------------------------- */

/**
 * Sets up all form-related event listeners.
 * Depends on: populateCategoryOptions, handleFormSubmit, initDatePicker
 */
function initForm() {
  // Default category list for initial type ("expense")
  populateCategoryOptions("expense");

  // Re-populate categories when type changes
  document.getElementById("type").addEventListener("change", (e) => {
    populateCategoryOptions(e.target.value);
  });

  // Form submission
  document.getElementById("transaction-form").addEventListener("submit", handleFormSubmit);

  // Date picker
  initDatePicker();
}