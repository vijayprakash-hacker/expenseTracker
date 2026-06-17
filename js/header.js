/* =========================================================
   STUDENT 1 — Header & Navigation Module
   File: js/header.js
   Responsibilities:
     - Export dropdown open / close toggle
     - Close on outside click
     - Close on Escape key
     - ARIA attribute management (aria-expanded)
   ========================================================= */

"use strict";

/**
 * Initialises the export dropdown behaviour.
 * Called by main.js after DOMContentLoaded.
 */
function initHeaderDropdown() {
  const trigger  = document.getElementById("export-trigger");
  const menu     = document.getElementById("export-menu");
  const dropdown = document.getElementById("export-dropdown");

  if (!trigger || !menu || !dropdown) return;

  /** Opens the dropdown menu and updates ARIA state */
  function openMenu() {
    menu.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
  }

  /** Closes the dropdown menu and updates ARIA state */
  function closeMenu() {
    menu.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
  }

  // Toggle on trigger click
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.classList.contains("open") ? closeMenu() : openMenu();
  });

  // Close when a menu item is clicked
  menu.addEventListener("click", () => closeMenu());

  // Close when clicking anywhere outside the dropdown
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) closeMenu();
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
}