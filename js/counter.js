// counter.js
// Tap counter: each tap adds 1 to a local count. "Submit" sends it to the shared total.
// The local count is saved in the browser, so a page refresh does not lose it.
import { showMessage } from "./ui.js";

const COUNT_KEY = "durood_tap_count";
const MAX_PER_ENTRY = 10000;

const tapBtn = document.getElementById("tap-btn");
const countEl = document.getElementById("tap-count");
const submitBtn = document.getElementById("tap-submit");
const resetBtn = document.getElementById("tap-reset");

let count = Number(localStorage.getItem(COUNT_KEY)) || 0;

function render() {
  countEl.textContent = count.toLocaleString("bn-BD");
}

function save() {
  localStorage.setItem(COUNT_KEY, String(count));
}

function setCount(value) {
  count = value;
  save();
  render();
}

// onSubmit(amount) must return true when the amount was saved successfully.
export function initCounter({ onSubmit }) {
  render();

  tapBtn.addEventListener("click", () => {
    setCount(count + 1);
    if (navigator.vibrate) navigator.vibrate(10); // small feedback on phones
  });

  submitBtn.addEventListener("click", async () => {
    if (count < 1) {
      showMessage("আগে কিছুক্ষণ ট্যাপ করুন", true);
      return;
    }
    if (count > MAX_PER_ENTRY) {
      showMessage("একবারে সর্বোচ্চ " + MAX_PER_ENTRY.toLocaleString("bn-BD") + " জমা দেওয়া যায়", true);
      return;
    }
    const saved = await onSubmit(count);
    if (saved) {
      setCount(0); // clear only after the shared total was updated
    }
  });

  resetBtn.addEventListener("click", () => {
    if (count > 0 && confirm("ট্যাপ কাউন্টার শূন্য করতে চান?")) {
      setCount(0);
    }
  });
}