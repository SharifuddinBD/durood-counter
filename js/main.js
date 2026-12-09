// main.js
// Connects goals.js, db.js, ui.js and counter.js together.
import { listenToTotal, addToTotal } from "./db.js";
import { getCrossedGoals, isAllCompleted } from "./goals.js";
import * as ui from "./ui.js";
import { initCounter } from "./counter.js";

// The last amount added from THIS device is kept in the browser,
// so a person can undo only their own last entry.
const LAST_ENTRY_KEY = "durood_last_entry";

let previousTotal = null; // null until the first value arrives

function getLastEntry() {
  const value = Number(localStorage.getItem(LAST_ENTRY_KEY));
  return Number.isInteger(value) && value > 0 ? value : 0;
}

// Adds amount to the shared total. Returns true on success, false on failure.
async function handleAdd(amount) {
  ui.setBusy(true);
  try {
    await addToTotal(amount);
    localStorage.setItem(LAST_ENTRY_KEY, String(amount));
    ui.setUndoVisible(true);
    ui.clearInput();
    ui.showMessage("জাযাকাল্লাহু খাইরান! " + amount.toLocaleString("bn-BD") + " যোগ হয়েছে।");
    return true;
  } catch (error) {
    ui.showMessage("যোগ করা যায়নি। আবার চেষ্টা করুন।", true);
    return false;
  } finally {
    ui.setBusy(false);
  }
}

async function handleUndo() {
  const amount = getLastEntry();
  if (amount === 0) return;
  try {
    await addToTotal(-amount);
    localStorage.removeItem(LAST_ENTRY_KEY);
    ui.setUndoVisible(false);
    ui.showMessage(amount.toLocaleString("bn-BD") + " বাদ দেওয়া হয়েছে।");
  } catch (error) {
    ui.showMessage("মুছতে পারা যায়নি। আবার চেষ্টা করুন।", true);
  }
}

// 1) Live updates: runs on load and whenever anyone adds a number.
listenToTotal(
  (total) => {
    // Show a milestone message only for changes after the page has loaded.
    if (previousTotal !== null) {
      const crossed = getCrossedGoals(previousTotal, total);
      if (crossed.length > 0) {
        ui.showMilestone(crossed[crossed.length - 1], total, isAllCompleted(total));
      }
    }
    ui.renderTotal(total);
    previousTotal = total;
  },
  () => ui.showMessage("ডাটা লোড করা যায়নি। ইন্টারনেট ও Firebase সেটআপ দেখুন।", true)
);

// 2) Buttons.
ui.setUndoVisible(getLastEntry() > 0);
ui.bindActions({ onAdd: handleAdd, onUndo: handleUndo });
initCounter({ onSubmit: handleAdd });