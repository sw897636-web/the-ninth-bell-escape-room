// ui.js — panels around the room: lock chips, objective line, room notes,
// toasts, overlays and the ending card.

export function createUi() {
  const chips = {
    drawer: document.getElementById("chip-drawer"),
    cabinet: document.getElementById("chip-cabinet"),
    door: document.getElementById("chip-door")
  };
  const objective = document.getElementById("objective-text");
  const log = document.getElementById("room-log");
  const toast = document.getElementById("toast");
  const clockReadout = document.getElementById("clock-readout");
  let toastTimer = null;
  let openOverlayId = null;

  function showToast(message, kind) {
    toast.textContent = message;
    toast.className = kind || "";
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
  }

  function note(message) {
    log.textContent = message;
  }

  function say(message, kind) {
    note(message);
    showToast(message, kind);
  }

  function setObjective(text) {
    objective.textContent = text;
  }

  function setChipOpen(which, open, label) {
    const chip = chips[which];
    chip.classList.toggle("open", open);
    chip.querySelector(".chip-state").textContent = label || (open ? "open ✓" : "sealed");
  }

  function openOverlay(id) {
    closeOverlay();
    const overlay = document.getElementById(id);
    overlay.hidden = false;
    openOverlayId = id;
    const firstButton = overlay.querySelector("button:not([data-close])") || overlay.querySelector("button");
    if (firstButton) firstButton.focus({ preventScroll: true });
  }

  function closeOverlay() {
    if (!openOverlayId) return;
    document.getElementById(openOverlayId).hidden = true;
    openOverlayId = null;
  }

  function shakeOverlay(id) {
    const card = document.querySelector(`#${id} .overlay-card`);
    if (!card) return;
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  }

  function setTimer(seconds) {
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    clockReadout.textContent = `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  function showEnding(stats) {
    document.getElementById("ending-text").innerHTML = `
      <p>The door opens on first light. The tide is already turning, shouldering back
      into the harbour like it only stepped out for a moment.</p>
      <p>On the inside of the door, where only someone leaving could read it, the keeper
      painted one line: <em>“4-1-7 was never a sounding. It was the morning she said yes.
      The rest I wrote in the dark, so the room would remember for me.”</em></p>
      <p>You were never locked in by a puzzle. You were locked in by a man who counted
      bells to keep a promise — and the room, patiently, taught you how.</p>`;
    document.getElementById("ending-stats").textContent =
      `escaped in ${stats.time} · ${stats.moves} moves · ${stats.hints} hints · three locks, one room`;
    openOverlay("overlay-ending");
  }

  return {
    say, note, setObjective, setChipOpen,
    openOverlay, closeOverlay, shakeOverlay, setTimer, showEnding,
    overlayOpen: () => openOverlayId,
    reset() {
      closeOverlay();
      toast.hidden = true;
      setChipOpen("drawer", false);
      setChipOpen("cabinet", false);
      setChipOpen("door", false);
      setTimer(0);
    }
  };
}
