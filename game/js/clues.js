// clues.js — the keeper's journal: every clue the room teaches, the cause
// line written when its lock opens, and the hint ladder that only unlocks
// once the room has stalled.

export const JOURNAL_ENTRIES = [
  {
    id: "chart",
    text: "The tide chart pins three morning soundings in amber.",
    cause: "4 · 1 · 7 — the drawer kept the soundings, as promised."
  },
  {
    id: "torch",
    text: "A violet torch slept in the drawer, with a note: the chart remembers what the light forgets.",
    cause: "Under violet light the wall confessed four digits: 2 · 8 · 5 · 0."
  },
  {
    id: "cabinet",
    text: "The iron cabinet wants four digits remembered in the dark.",
    cause: "2 · 8 · 5 · 0 — inside: a crank, a brass key, and a diary page."
  },
  {
    id: "clock",
    text: "Diary page: wind the clock to the ninth bell; it remembers the door's order.",
    cause: "Nine bells. The clock face opened: wave, bell, anchor."
  },
  {
    id: "door",
    text: "The tide door: three harbour rings, then one brass key.",
    cause: "Wave · bell · anchor, and the key turned like it was coming home."
  }
];

export const HINT_LADDER = [
  "Look at the tide chart first. Three numbers are pinned in amber, and one lock in this room is built from exactly three numbers.",
  "Set the brass drawer's dials to the chart's soundings, left to right: 4, 1, 7. Then try the drawer.",
  "Select the violet torch in your inventory, then click the tide chart. Some writing only shows in the dark.",
  "The wall beside the cabinet glowed 2 · 8 · 5 · 0. Type that into the iron cabinet's keypad.",
  "Select the crank handle, then click the wall clock. Wind it all the way to the ninth bell.",
  "The clock taught the order: wave, bell, anchor. Set the door's three rings, select the brass key, and turn it."
];

export function createJournal(listElement) {
  const rows = new Map();
  for (const entry of JOURNAL_ENTRIES) {
    const row = document.createElement("li");
    row.id = `journal-${entry.id}`;
    row.textContent = "— not yet read —";
    listElement.appendChild(row);
    rows.set(entry.id, row);
  }
  return {
    reveal(id) {
      const entry = JOURNAL_ENTRIES.find((item) => item.id === id);
      const row = rows.get(id);
      if (!entry || !row || row.classList.contains("seen")) return;
      row.textContent = entry.text;
      row.classList.add("seen");
    },
    solve(id) {
      const entry = JOURNAL_ENTRIES.find((item) => item.id === id);
      const row = rows.get(id);
      if (!entry || !row) return;
      row.textContent = entry.text;
      row.classList.add("seen", "solved");
      const cause = document.createElement("span");
      cause.className = "journal-cause";
      cause.textContent = `✓ ${entry.cause}`;
      row.appendChild(cause);
    },
    reset() {
      for (const row of rows.values()) {
        row.textContent = "— not yet read —";
        row.className = "";
      }
    }
  };
}

export function createHintSystem(button, stallSeconds, onHint) {
  let progressAt = performance.now();
  let failures = 0;
  let hintIndex = 0;
  let timer = null;

  function refresh() {
    const stalledFor = (performance.now() - progressAt) / 1000;
    const ready = hintIndex < HINT_LADDER.length && (stalledFor >= stallSeconds || failures >= 4);
    button.disabled = !ready;
    button.classList.toggle("ready", ready);
    button.textContent = ready ? "Hint ✦" : "Hint 🔒";
    button.title = ready
      ? "The room has stalled — take a hint"
      : `A hint unlocks once the room has stalled (${stallSeconds}s without progress, or a few failed tries)`;
  }

  return {
    start() {
      refresh();
      timer = setInterval(refresh, 1000);
    },
    stop() { if (timer) clearInterval(timer); },
    noteProgress() {
      progressAt = performance.now();
      failures = 0;
      refresh();
    },
    noteFailure() {
      failures += 1;
      refresh();
    },
    setStage(index) {
      hintIndex = Math.max(hintIndex, index);
      refresh();
    },
    take() {
      if (button.disabled || hintIndex >= HINT_LADDER.length) return null;
      const hint = HINT_LADDER[hintIndex];
      hintIndex += 1;
      progressAt = performance.now();
      failures = 0;
      refresh();
      onHint(hint);
      return hint;
    },
    reset() {
      progressAt = performance.now();
      failures = 0;
      hintIndex = 0;
      refresh();
    }
  };
}
