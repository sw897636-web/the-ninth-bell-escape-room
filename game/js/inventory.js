// inventory.js — what the keeper left you to find: five slots, one selected
// item, and a plain sentence for what each thing is for.

export const ITEMS = {
  torch: {
    id: "torch",
    name: "Violet torch",
    glyph: "🔦",
    blurb: "A violet torch. Select it, then click the tide chart — some ink only answers in the dark."
  },
  note: {
    id: "note",
    name: "Drawer note",
    glyph: "✉",
    blurb: "“The chart remembers what the light forgets.” Keeper's handwriting, underlined twice."
  },
  crank: {
    id: "crank",
    name: "Crank handle",
    glyph: "⚙",
    blurb: "A heavy crank handle. The wall clock has a socket waiting for exactly this."
  },
  key: {
    id: "key",
    name: "Brass key",
    glyph: "🗝",
    blurb: "The tide door's brass key. It turns only once the three rings agree with the room."
  },
  diary: {
    id: "diary",
    name: "Diary page",
    glyph: "📄",
    blurb: "“Wind the clock to the ninth bell. It remembers the door's order, so I don't have to.”"
  }
};

const SLOT_COUNT = 5;

export function createInventory(slotsElement, describeElement, onSelect) {
  const held = [];
  let selectedId = null;
  const usedIds = new Set();
  const buttons = [];

  for (let i = 0; i < SLOT_COUNT; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "inventory-slot empty";
    button.innerHTML = `<span class="slot-key">${i + 1}</span><span class="slot-glyph">·</span><span class="slot-name">empty</span>`;
    button.addEventListener("click", () => {
      const item = held[i];
      if (item) select(item.id === selectedId ? null : item.id);
    });
    slotsElement.appendChild(button);
    buttons.push(button);
  }

  function render(justGotId) {
    buttons.forEach((button, index) => {
      const item = held[index];
      if (!item) {
        button.className = "inventory-slot empty";
        button.innerHTML = `<span class="slot-key">${index + 1}</span><span class="slot-glyph">·</span><span class="slot-name">empty</span>`;
        button.setAttribute("aria-label", `Inventory slot ${index + 1}, empty`);
        return;
      }
      button.className = "inventory-slot filled"
        + (item.id === selectedId ? " selected" : "")
        + (usedIds.has(item.id) ? " used" : "")
        + (item.id === justGotId ? " just-got" : "");
      button.innerHTML = `<span class="slot-key">${index + 1}</span><span class="slot-glyph">${item.glyph}</span><span class="slot-name">${item.name}</span>`;
      button.setAttribute("aria-label", `${item.name}${item.id === selectedId ? ", selected" : ""}. ${item.blurb}`);
    });
    const selected = held.find((item) => item.id === selectedId);
    describeElement.textContent = selected
      ? `${selected.name} — ${selected.blurb}`
      : held.length
        ? "Select an item, then click where it belongs in the room. Keys 1–5 pick an item."
        : "Click the room to look closer. Keys 1–5 pick an item, H asks for a hint once it unlocks, Esc steps back.";
  }

  function select(id) {
    selectedId = id;
    render();
    onSelect(id);
  }

  return {
    give(id) {
      if (held.some((item) => item.id === id)) return false;
      held.push(ITEMS[id]);
      render(id);
      return true;
    },
    has: (id) => held.some((item) => item.id === id),
    selected: () => selectedId,
    select,
    selectSlot(index) {
      const item = held[index];
      if (item) select(item.id === selectedId ? null : item.id);
    },
    markUsed(id) {
      usedIds.add(id);
      if (selectedId === id) selectedId = null;
      render();
    },
    reset() {
      held.length = 0;
      selectedId = null;
      usedIds.clear();
      render();
    }
  };
}
