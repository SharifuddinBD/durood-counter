// ui.js
// Everything that touches the page (DOM) lives here.
import { getCurrentGoal, getProgressPercent } from "./goals.js";

const MAX_PER_ENTRY = 10000;

const el = {
  total: document.getElementById("total"),
  goal: document.getElementById("goal"),
  barFill: document.getElementById("bar-fill"),
  percent: document.getElementById("percent"),
  amount: document.getElementById("amount"),
  addBtn: document.getElementById("add-btn"),
  undoBtn: document.getElementById("undo-btn"),
  message: document.getElementById("message"),
  quickButtons: document.querySelectorAll("[data-add]")
};

// Shows numbers with Bangla digits and commas, e.g. 1500 -> ১,৫০০
function bn(number) {
  return number.toLocaleString("bn-BD");
}

export function renderTotal(total) {
  const percent = getProgressPercent(total);
  el.total.textContent = bn(total);
  el.goal.textContent = bn(getCurrentGoal(total));
  el.barFill.style.width = percent + "%";
  el.percent.textContent = bn(percent) + "%";
}

export function showMessage(text, isError = false) {
  el.message.textContent = text;
  el.message.classList.toggle("error", isError);
  el.message.hidden = false;
}

export function showMilestone(goal, newTotal, allCompleted) {
  if (allCompleted) {
    showMessage(
      "আলহামদুলিল্লাহ! ১০,০০০ পূর্ণ হয়েছে। আল্লাহ কবুল করুন এবং এই বন্ধে অনেক মানুষকে দাওয়াত ও তাবলীগে বের হওয়ার তাওফিক দান করুন। আমীন।"
    );
  } else {
    showMessage(
      "আলহামদুলিল্লাহ! " + bn(goal) + " পূর্ণ হয়েছে, এবার লক্ষ্য " + bn(getCurrentGoal(newTotal))
    );
  }
}

export function setUndoVisible(visible) {
  el.undoBtn.hidden = !visible;
}

export function setBusy(busy) {
  el.addBtn.disabled = busy;
}

// Reads and validates the typed number. Returns a number, or null if invalid.
function readAmount() {
  const value = Number(el.amount.value);
  if (!Number.isInteger(value) || value < 1 || value > MAX_PER_ENTRY) {
    showMessage("১ থেকে " + bn(MAX_PER_ENTRY) + " এর মধ্যে একটি সংখ্যা দিন", true);
    return null;
  }
  return value;
}

// main.js gives us two functions: what to do on add, and on undo.
export function bindActions({ onAdd, onUndo }) {
  el.addBtn.addEventListener("click", () => {
    const amount = readAmount();
    if (amount !== null) {
      onAdd(amount);
    }
  });

  el.quickButtons.forEach((button) => {
    button.addEventListener("click", () => {
      onAdd(Number(button.dataset.add));
    });
  });

  el.undoBtn.addEventListener("click", onUndo);
}

export function clearInput() {
  el.amount.value = "";
}
