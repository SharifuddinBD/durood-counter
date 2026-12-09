// floating.js
// Shows a "+N" number that floats from the bottom to the top of the screen,
// like hearts in a live video. Used when someone (anyone) adds to the total.

const MAX_VISIBLE = 25; // never let too many numbers pile up on the screen

let layer = null;

// One transparent layer on top of the page that holds all floating numbers.
function getLayer() {
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "float-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }
  return layer;
}

export function showFloating(amount) {
  // Skip when the tab is hidden or the person asked for less motion.
  if (document.hidden) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const container = getLayer();
  if (container.children.length >= MAX_VISIBLE) return;

  const item = document.createElement("span");
  item.className = "float-item";
  item.textContent = "+" + amount.toLocaleString("bn-BD");
  item.style.left = 10 + Math.random() * 75 + "%";              // random spot from left
  item.style.setProperty("--drift", Math.round(Math.random() * 60 - 30) + "px"); // small sway
  item.addEventListener("animationend", () => item.remove());   // clean up when done
  container.appendChild(item);
}