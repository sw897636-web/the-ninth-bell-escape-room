// locks.js — the three locks of the gauge room: brass dials, iron keypad,
// and the tide door's symbol rings. Each lock owns its overlay controls and
// reports attempts back to the game state machine.

export const DIAL_ANSWER = [4, 1, 7];
export const KEYPAD_ANSWER = "2850";
export const RING_MARKS = [
  { id: "star", glyph: "★", name: "Star" },
  { id: "wave", glyph: "≈", name: "Wave" },
  { id: "moon", glyph: "☾", name: "Moon" },
  { id: "bell", glyph: "🔔", name: "Bell" },
  { id: "shell", glyph: "◎", name: "Shell" },
  { id: "anchor", glyph: "⚓", name: "Anchor" }
];
export const RING_ANSWER = ["wave", "bell", "anchor"];

export function createDialLock(rowElement, onTurn) {
  const dials = [0, 0, 0];
  const buttons = dials.map((digit, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "dial";
    button.setAttribute("aria-label", `Dial ${index + 1}, currently ${digit}. Click to turn.`);
    button.innerHTML = `<span class="dial-arrow">&#9650;</span><span class="dial-digit">${digit}</span><span class="dial-caption">sounding ${index + 1}</span>`;
    button.addEventListener("click", () => turn(index, 1));
    button.addEventListener("contextmenu", (event) => { event.preventDefault(); turn(index, -1); });
    rowElement.appendChild(button);
    return button;
  });

  function render() {
    buttons.forEach((button, index) => {
      button.querySelector(".dial-digit").textContent = String(dials[index]);
      button.setAttribute("aria-label", `Dial ${index + 1}, currently ${dials[index]}. Click to turn.`);
    });
  }

  function turn(index, step) {
    dials[index] = (dials[index] + step + 10) % 10;
    const button = buttons[index];
    button.classList.remove("turning");
    void button.offsetWidth;
    button.classList.add("turning");
    render();
    onTurn([...dials]);
  }

  return {
    values: () => [...dials],
    turn,
    isOpen: () => dials.every((digit, index) => digit === DIAL_ANSWER[index]),
    reset() { dials.fill(0); render(); }
  };
}

export function createKeypadLock(gridElement, displayElement, onChange, onSubmit) {
  let entry = "";
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "↵"];
  const buttons = new Map();
  for (const key of keys) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "keypad-key";
    button.textContent = key;
    button.dataset.key = key;
    button.setAttribute("aria-label", key === "⌫" ? "Delete last digit" : key === "↵" ? "Enter code" : `Digit ${key}`);
    button.addEventListener("click", () => press(key));
    gridElement.appendChild(button);
    buttons.set(key, button);
  }

  function render() {
    displayElement.textContent = (entry + "····").slice(0, 4).split("").join("");
    onChange(entry);
  }

  function press(key) {
    const button = buttons.get(key);
    if (button) {
      button.classList.add("pressed");
      setTimeout(() => button.classList.remove("pressed"), 130);
    }
    if (key === "⌫") {
      entry = entry.slice(0, -1);
      render();
      return "edit";
    }
    if (key === "↵") {
      return onSubmit(entry);
    }
    if (entry.length < 4) {
      entry += key;
      render();
      if (entry.length === 4) return onSubmit(entry);
    }
    return "edit";
  }

  return {
    press,
    entry: () => entry,
    clear() { entry = ""; render(); },
    isOpen: () => entry === KEYPAD_ANSWER
  };
}

export function createRingLock(rowElement, onTurn) {
  const positions = [0, 0, 0];
  const buttons = positions.map((position, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ring";
    button.addEventListener("click", () => turn(index, 1));
    button.addEventListener("contextmenu", (event) => { event.preventDefault(); turn(index, -1); });
    rowElement.appendChild(button);
    return button;
  });

  function render() {
    buttons.forEach((button, index) => {
      const mark = RING_MARKS[positions[index]];
      button.innerHTML = `<span class="ring-glyph">${mark.glyph}</span><span class="ring-name">${mark.name}</span>`;
      button.setAttribute("aria-label", `Ring ${index + 1}: ${mark.name}. Click to turn.`);
      button.classList.toggle("aligned", mark.id === RING_ANSWER[index] && api.revealed);
    });
  }

  function turn(index, step) {
    positions[index] = (positions[index] + step + RING_MARKS.length) % RING_MARKS.length;
    const button = buttons[index];
    button.classList.remove("turning");
    void button.offsetWidth;
    button.classList.add("turning");
    render();
    onTurn(api.marks());
  }

  const api = {
    revealed: false,
    marks: () => positions.map((position) => RING_MARKS[position]),
    glyphs: () => positions.map((position) => RING_MARKS[position].glyph),
    turn,
    isAligned: () => positions.every((position, index) => RING_MARKS[position].id === RING_ANSWER[index]),
    reveal() { api.revealed = true; render(); },
    reset() { positions.fill(0); api.revealed = false; render(); }
  };
  render();
  return api;
}
