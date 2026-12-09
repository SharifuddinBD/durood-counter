// db.js
// All Firebase (Firestore) work lives here.
// Data model: one document "counter/total" with a single field "count".
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const totalRef = doc(db, "counter", "total");

// Calls onChange(total) now and every time anyone changes the total (live).
export function listenToTotal(onChange, onError) {
  return onSnapshot(
    totalRef,
    (snapshot) => {
      const data = snapshot.data();
      onChange(data && typeof data.count === "number" ? data.count : 0);
    },
    onError
  );
}

// Adds amount to the shared total. A negative amount subtracts (used for undo).
// increment() is atomic, so many people adding at the same time is safe.
// merge:true creates the document automatically on the first add.
export function addToTotal(amount) {
  return setDoc(totalRef, { count: increment(amount) }, { merge: true });
}
