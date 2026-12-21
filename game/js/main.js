// main.js — The Ninth Bell: game state and the chain that links the room.
// Chart soundings open the brass drawer; the violet torch reads the wall;
// the wall's digits open the iron cabinet; the crank winds the clock to
// nine; the clock teaches the ring order; the brass key opens the tide door.

import { buildRoom, chartCloseupSvg } from "./room.js";
import { createDialLock, createKeypadLock, createRingLock } from "./locks.js";
import { createJournal, createHintSystem } from "./clues.js";
import { createInventory } from "./inventory.js";
import { createRoomAudio } from "./audio.js";
import { createUi } from "./ui.js";
import { bindKeyboard, focusCycle, focusedIndex } from "./input.js";

const state = {
  chartSeen: false,
  drawerOpen: false,
  uvSeen: false,
  uvOn: false,
  cabinetOpen: false,
  clockWound: false,
  doorOpen: false,
  moves: 0,
  hintsUsed: 0,
  startedAt: performance.now(),
  finishedAt: null
};

const ui = createUi();
const audio = createRoomAudio();
const journal = createJournal(document.getElementById("journal-list"));
const inventory = createInventory(
  document.getElementById("inventory-slots"),
  document.getElementById("selected-item-text"),
  (id) => { if (id) audio.click(); }
);
const hintSystem = createHintSystem(document.getElementById("hint-button"), 45, (hint) => {
  state.hintsUsed += 1;
  ui.say(`Hint — ${hint}`);
  audio.click();
});

const room = buildRoom(document.getElementById("room-svg-holder"), onHotspot);

const dialLock = createDialLock(document.getElementById("dial-row"), (values) => {
  room.setDialDigits(values);
  audio.dialTurn();
  countMove();
});
const keypadLock = createKeypadLock(
  document.getElementById("keypad-grid"),
  document.getElementById("keypad-display"),
  (entry) => room.setKeypadReadout((entry + "····").slice(0, 4)),
  (entry) => tryKeypad(entry)
);
const ringLock = createRingLock(document.getElementById("ring-row"), () => {
  room.setRingGlyphs(ringLock.glyphs());
  audio.ringTurn();
  countMove();
});
room.setRingGlyphs(ringLock.glyphs());

function countMove() {
  state.moves += 1;
}

function progress(stage) {
  hintSystem.noteProgress();
  hintSystem.setStage(stage);
}

function elapsedSeconds() {
  const end = state.finishedAt || performance.now();
  return Math.floor((end - state.startedAt) / 1000);
}

setInterval(() => ui.setTimer(elapsedSeconds()), 500);

function onHotspot(id) {
  if (state.doorOpen) return;
  countMove();
  const selected = inventory.selected();
  if (id === "window") {
    audio.click();
    ui.say("Low water. The harbour floor shines like wet slate, and the tide will not wait for you.");
    return;
  }
  if (id === "shelf") {
    audio.click();
    ui.say("Lamp oil, brine, and a jar labelled PATIENCE in the keeper's careful hand. It is empty.");
    return;
  }
  if (id === "chart") return examineChart(selected);
  if (id === "drawer") return examineDrawer();
  if (id === "cabinet") return examineCabinet();
  if (id === "clock") return examineClock(selected);
  if (id === "door") return examineDoor(selected);
}

function examineChart(selected) {
  if (selected === "torch" && !state.uvSeen) return revealUv();
  if (selected === "torch" && state.uvSeen) {
    state.uvOn = !state.uvOn;
    room.setUv(state.uvOn);
    audio.uvHum();
    ui.say(state.uvOn
      ? "Violet light again: 2 · 8 · 5 · 0 on the wall, footprints crossing the floorboards."
      : "Torch off. The wall keeps its secret in ordinary light.");
    return;
  }
  state.chartSeen = true;
  journal.reveal("chart");
  document.getElementById("chart-closeup").innerHTML = chartCloseupSvg(false);
  document.getElementById("chart-note").textContent = state.drawerOpen
    ? "4 · 1 · 7. The drawer believed them. Something else in this room is still unread."
    : "Three soundings are pinned in amber, left to right: 4 · 1 · 7.";
  ui.openOverlay("overlay-chart");
  audio.click();
  progress(1);
}

function revealUv() {
  state.uvSeen = true;
  state.uvOn = true;
  room.setUv(true);
  journal.solve("torch");
  journal.reveal("cabinet");
  audio.uvHum();
  ui.say("The violet torch wakes the wall: 2 · 8 · 5 · 0, written big beside the cabinet, and footprints crossing to it.", "good");
  ui.setObjective("The wall remembered four digits. The iron cabinet is listening.");
  progress(3);
}

function examineDrawer() {
  if (state.drawerOpen) {
    ui.say("The brass drawer stands open. It kept a violet torch and a note, and nothing else — the keeper travelled light.");
    audio.click();
    return;
  }
  if (!state.chartSeen) journal.reveal("chart");
  ui.openOverlay("overlay-dial");
  audio.click();
}

function tryDrawer() {
  countMove();
  if (!dialLock.isOpen()) {
    audio.denied();
    ui.shakeOverlay("overlay-dial");
    hintSystem.noteFailure();
    ui.say("The dials turn, the drawer does not. It keeps the morning soundings — all three, in order.", "bad");
    return;
  }
  state.drawerOpen = true;
  room.setDrawerOpen(true);
  room.setBadgeOpen("drawer", true);
  ui.setChipOpen("drawer", true);
  journal.solve("chart");
  journal.reveal("torch");
  inventory.give("torch");
  inventory.give("note");
  ui.closeOverlay();
  audio.drawerOpen();
  setTimeout(() => audio.pickup(), 350);
  ui.say("4 · 1 · 7 — the brass drawer sighs open: a violet torch, and a note about what the light forgets.", "good");
  ui.setObjective("Select the violet torch, then look at the tide chart again — in the dark this time.");
  progress(2);
}

function examineCabinet() {
  if (state.cabinetOpen) {
    ui.say("The iron cabinet hangs open. Crank, key, diary page — you carry what it guarded.");
    audio.click();
    return;
  }
  if (state.uvOn) { state.uvOn = false; room.setUv(false); }
  ui.openOverlay("overlay-keypad");
  audio.click();
}

function tryKeypad(entry) {
  countMove();
  if (entry.length < 4) {
    audio.denied();
    ui.say("Four digits. The keypad waits, unimpressed.", "bad");
    return "short";
  }
  if (!keypadLock.isOpen()) {
    audio.denied();
    ui.shakeOverlay("overlay-keypad");
    hintSystem.noteFailure();
    ui.say("A flat buzz. Those digits live somewhere in this room — remembered in the dark.", "bad");
    setTimeout(() => keypadLock.clear(), 450);
    return "wrong";
  }
  state.cabinetOpen = true;
  room.setCabinetOpen(true);
  room.setBadgeOpen("cabinet", true);
  ui.setChipOpen("cabinet", true);
  journal.solve("cabinet");
  journal.reveal("clock");
  journal.reveal("door");
  inventory.give("crank");
  inventory.give("key");
  inventory.give("diary");
  ui.closeOverlay();
  audio.cabinetOpen();
  setTimeout(() => audio.pickup(), 300);
  ui.say("2 · 8 · 5 · 0 — the iron cabinet opens: a crank handle, a brass key, and a diary page about the ninth bell.", "good");
  ui.setObjective("Select the crank handle and wind the wall clock to the ninth bell.");
  progress(4);
  return "open";
}

function examineClock(selected) {
  if (state.clockWound) {
    ui.say("Nine o'clock, held. The clock face stands open on three harbour marks: wave, bell, anchor.");
    audio.click();
    return;
  }
  if (selected !== "crank") {
    audio.click();
    ui.say(inventory.has("crank")
      ? "The clock stopped at twenty to nine. Select the crank handle, then wind it."
      : "The clock stopped at twenty to nine, mid-breath. A crank socket waits at its side, empty.");
    return;
  }
  windClock();
}

function windClock() {
  state.clockWound = true;
  inventory.markUsed("crank");
  audio.crankWind();
  room.setClock(8, 20, false);
  setTimeout(() => room.setClock(9, 0, false), 650);
  setTimeout(() => {
    room.setClock(9, 0, true);
    ringLock.reveal();
    journal.solve("clock");
    audio.bellToll(3);
    ui.say("The ninth bell. A hatch in the clock face springs open: ≈ wave · 🔔 bell · ⚓ anchor.", "good");
    ui.setObjective("Set the tide door's rings — wave, bell, anchor — then turn the brass key.");
    progress(5);
  }, 1500);
  ui.say("The crank bites. Gears wake, hands crawl toward nine…");
}

function examineDoor(selected) {
  if (selected === "key" && !state.clockWound) {
    audio.denied();
    ui.say("The key fits, but the rings refuse to be guessed. The room has an order to teach you first.", "bad");
    hintSystem.noteFailure();
    return;
  }
  document.getElementById("rings-note").textContent = state.clockWound
    ? "The clock taught the order: wave, bell, anchor. Set the rings, then turn the key."
    : "Each ring turns through the harbour marks. Somewhere in this room, the right order is remembered.";
  ui.openOverlay("overlay-rings");
  audio.click();
}

function tryDoor() {
  countMove();
  if (!inventory.has("key")) {
    audio.denied();
    ui.shakeOverlay("overlay-rings");
    ui.say("Rings alone will not open it. The tide door wants its brass key as well.", "bad");
    hintSystem.noteFailure();
    return;
  }
  if (inventory.selected() !== "key") inventory.select("key");
  if (!ringLock.isAligned()) {
    audio.denied();
    ui.shakeOverlay("overlay-rings");
    hintSystem.noteFailure();
    const marks = ringLock.marks().map((mark) => mark.name.toLowerCase()).join(", ");
    ui.say(`The key strains against ${marks}. The rings remember a different order.`, "bad");
    return;
  }
  escapeRoom();
}

function escapeRoom() {
  state.doorOpen = true;
  state.finishedAt = performance.now();
  inventory.markUsed("key");
  room.setDoorOpen(true);
  room.setBadgeOpen("door", true);
  ui.setChipOpen("door", true);
  journal.solve("door");
  ui.closeOverlay();
  audio.doorOpen();
  ui.setObjective("Out. The tide is coming back, and so are you.");
  progress(6);
  const seconds = elapsedSeconds();
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  setTimeout(() => ui.showEnding({ time, moves: state.moves, hints: state.hintsUsed }), 1400);
}

function restart() {
  Object.assign(state, {
    chartSeen: false, drawerOpen: false, uvSeen: false, uvOn: false,
    cabinetOpen: false, clockWound: false, doorOpen: false,
    moves: 0, hintsUsed: 0, startedAt: performance.now(), finishedAt: null
  });
  dialLock.reset();
  keypadLock.clear();
  ringLock.reset();
  room.setDialDigits([0, 0, 0]);
  room.setDrawerOpen(false);
  room.setCabinetOpen(false);
  room.setKeypadReadout("····");
  room.setClock(7, 40, false);
  room.setDoorOpen(false);
  room.setRingGlyphs(ringLock.glyphs());
  room.setUv(false);
  room.setBadgeOpen("drawer", false);
  room.setBadgeOpen("cabinet", false);
  room.setBadgeOpen("door", false);
  journal.reset();
  inventory.reset();
  hintSystem.reset();
  ui.reset();
  ui.setObjective("Get out of the gauge room before the tide turns.");
  ui.note("The door shut behind you with a sound like a held breath.");
  audio.click();
}

document.getElementById("dial-try").addEventListener("click", tryDrawer);
document.getElementById("rings-try").addEventListener("click", tryDoor);
document.getElementById("keypad-clear").addEventListener("click", () => { keypadLock.clear(); audio.click(); });
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => { ui.closeOverlay(); audio.click(); });
});
document.getElementById("hint-button").addEventListener("click", () => hintSystem.take());
document.getElementById("restart-button").addEventListener("click", restart);
document.getElementById("play-again").addEventListener("click", restart);
document.getElementById("sound-button").addEventListener("click", (event) => {
  event.currentTarget.textContent = audio.toggle() ? "Sound on" : "Sound off";
});

bindKeyboard({
  overlayOpen: () => ui.overlayOpen(),
  closeOverlay: () => ui.closeOverlay(),
  keypadPress: (key) => {
    if (/^[0-9]$/.test(key)) audio.keypadBlip(key);
    keypadLock.press(key);
  },
  dialStep: (step) => dialLock.turn(focusedIndex(document.getElementById("dial-row")), step),
  dialFocusNext: (backwards) => focusCycle(document.getElementById("dial-row"), backwards),
  dialTry: tryDrawer,
  ringStep: (step) => ringLock.turn(focusedIndex(document.getElementById("ring-row")), step),
  ringFocusNext: (backwards) => focusCycle(document.getElementById("ring-row"), backwards),
  ringTry: tryDoor,
  selectSlot: (index) => inventory.selectSlot(index),
  takeHint: () => hintSystem.take()
});

hintSystem.start();
ui.setObjective("Get out of the gauge room before the tide turns. Start with what is pinned in plain sight.");
