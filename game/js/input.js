// input.js — keyboard play: number keys pick inventory items, digits feed
// the keypad, arrows turn dials and rings, H asks for a hint, Esc steps back.

export function bindKeyboard(handlers) {
  document.addEventListener("keydown", (event) => {
    const overlay = handlers.overlayOpen();
    if (event.key === "Escape") {
      if (overlay && overlay !== "overlay-ending") {
        handlers.closeOverlay();
        event.preventDefault();
      }
      return;
    }
    if (overlay === "overlay-keypad") {
      if (/^[0-9]$/.test(event.key)) { handlers.keypadPress(event.key); event.preventDefault(); return; }
      if (event.key === "Backspace") { handlers.keypadPress("⌫"); event.preventDefault(); return; }
      if (event.key === "Enter") { handlers.keypadPress("↵"); event.preventDefault(); return; }
    }
    if (overlay === "overlay-dial") {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") { handlers.dialStep(1); event.preventDefault(); return; }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") { handlers.dialStep(-1); event.preventDefault(); return; }
      if (event.key === "Tab") { handlers.dialFocusNext(event.shiftKey); event.preventDefault(); return; }
      if (event.key === "Enter") { handlers.dialTry(); event.preventDefault(); return; }
    }
    if (overlay === "overlay-rings") {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") { handlers.ringStep(1); event.preventDefault(); return; }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") { handlers.ringStep(-1); event.preventDefault(); return; }
      if (event.key === "Tab") { handlers.ringFocusNext(event.shiftKey); event.preventDefault(); return; }
      if (event.key === "Enter") { handlers.ringTry(); event.preventDefault(); return; }
    }
    if (overlay) return;
    if (/^[1-5]$/.test(event.key)) {
      handlers.selectSlot(Number(event.key) - 1);
      event.preventDefault();
      return;
    }
    if (event.key === "h" || event.key === "H") {
      handlers.takeHint();
      event.preventDefault();
    }
  });
}

export function focusCycle(container, backwards) {
  const buttons = [...container.querySelectorAll("button")];
  if (!buttons.length) return 0;
  const current = buttons.indexOf(document.activeElement);
  const next = current === -1 ? 0 : (current + (backwards ? -1 : 1) + buttons.length) % buttons.length;
  buttons[next].focus({ preventScroll: true });
  return next;
}

export function focusedIndex(container) {
  const buttons = [...container.querySelectorAll("button")];
  const index = buttons.indexOf(document.activeElement);
  return index === -1 ? 0 : index;
}
