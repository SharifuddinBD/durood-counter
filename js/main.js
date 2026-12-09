// main.js
// Connects goals.js, db.js, ui.js and counter.js together.
import { listenToTotal, addToTotal } from "./db.js";
import { getCrossedGoals, isAllCompleted, MAX_TOTAL } from "./goals.js";
import * as ui from "./ui.js";
import { initCounter } from "./counter.js";
import { showFloating } from "./floating.js";

// The last amount added from THIS device is kept in the browser,
// so a person can undo only their own last entry.
const LAST_ENTRY_KEY = "durood_last_entry";

let previousTotal = null; // null until the first value arrives

function getLastEntry() {
  const value = Number(localStorage.getItem(LAST_ENTRY_KEY));
  return Number.isInteger(value) && value > 0 ? value : 0;
}

// Adds amount to the shared total. Returns true on success, false on failure.
// The total can never go above MAX_TOTAL: if less is left, only the remaining part is added.
async function handleAdd(amount) {
  if (previousTotal === null) {
    ui.showMessage("ডাটা লোড হচ্ছে, একটু পরে চেষ্টা করুন।", true);
    return false;
  }

  const remaining = MAX_TOTAL - previousTotal;
  if (remaining <= 0) {
    ui.showMessage("আলহামদুলিল্লাহ! ১০,০০০ পূর্ণ হয়ে গেছে, আর যোগ করা যাবে না।", true);
    return false;
  }

  const toAdd = Math.min(amount, remaining);
  ui.setBusy(true);
  try {
    await addToTotal(toAdd);
    localStorage.setItem(LAST_ENTRY_KEY, String(toAdd));
    ui.setUndoVisible(true);
    ui.clearInput();
    if (toAdd < amount) {
      ui.showMessage(
        "শুধু " + toAdd.toLocaleString("bn-BD") + " বাকি ছিল, তাই " +
        toAdd.toLocaleString("bn-BD") + " যোগ হয়েছে। জাযাকাল্লাহু খাইরান!"
      );
    } else {
      ui.showMessage("জাযাকাল্লাহু খাইরান! " + toAdd.toLocaleString("bn-BD") + " যোগ হয়েছে।");
    }
    return true;
  } catch (error) {
    ui.showMessage("যোগ করা যায়নি। মোট ১০,০০০ পূর্ণ হয়ে যেতে পারে, আবার চেষ্টা করুন।", true);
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
    // First load: if 10,000 is already reached, say so.
    if (previousTotal === null && isAllCompleted(total)) {
      ui.showMilestone(MAX_TOTAL, total, true);
    }
    // Show a milestone message only for changes after the page has loaded.
    if (previousTotal !== null) {
      const crossed = getCrossedGoals(previousTotal, total);
      if (crossed.length > 0) {
        ui.showMilestone(crossed[crossed.length - 1], total, isAllCompleted(total));
      }
    }
    // Anyone's add (including mine) makes the number float up on every open screen.
    if (previousTotal !== null && total > previousTotal) {
      showFloating(total - previousTotal);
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