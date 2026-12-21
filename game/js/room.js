// room.js — draws the one-room gauge house as a single-frame SVG scene
// and exposes the visual state changes the locks drive (drawer, cabinet,
// clock, door, ultraviolet reveal).

// The SVG namespace, derived from the DOM so the game names no URL at all.
const SVG_NS = (() => {
  const probe = document.createElement("div");
  probe.innerHTML = "<svg></svg>";
  return probe.firstChild.namespaceURI;
})();

function el(tag, attrs, parent, text) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  if (parent) parent.appendChild(node);
  return node;
}

function wallPlanks(svg) {
  el("rect", { x: 0, y: 0, width: 920, height: 600, fill: "#24363f" }, svg);
  for (let x = 0; x <= 920; x += 76) {
    el("rect", { x, y: 0, width: 74, height: 452, fill: x % 152 === 0 ? "#273c46" : "#22353f" }, svg);
    el("line", { x1: x, y1: 0, x2: x, y2: 452, stroke: "#16242c", "stroke-width": 2 }, svg);
  }
  el("rect", { x: 0, y: 0, width: 920, height: 452, fill: "url(#wallShade)" }, svg);
  el("rect", { x: 0, y: 446, width: 920, height: 10, fill: "#141f27" }, svg);
}

function floorBoards(svg) {
  el("polygon", { points: "0,456 920,456 920,600 0,600", fill: "#3a2f26" }, svg);
  for (let i = 0; i <= 10; i++) {
    const topX = i * 92;
    const bottomX = (i - 5) * 150 + 460;
    el("line", { x1: topX, y1: 456, x2: bottomX, y2: 600, stroke: "#2a211a", "stroke-width": 3 }, svg);
  }
  for (const y of [486, 522, 564]) {
    el("line", { x1: 0, y1: y, x2: 920, y2: y, stroke: "#2e251d", "stroke-width": 2, opacity: 0.7 }, svg);
  }
  el("polygon", { points: "300,520 640,520 700,592 240,592", fill: "#5d2f2a", stroke: "#7c4438", "stroke-width": 3 }, svg);
  el("polygon", { points: "330,532 612,532 656,582 286,582", fill: "none", stroke: "#c98f2b", "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0.75 }, svg);
}

function windowAndSea(svg) {
  const g = el("g", { id: "window-sea" }, svg);
  el("rect", { x: 52, y: 52, width: 188, height: 216, rx: 6, fill: "#0e2233", stroke: "#4b3a28", "stroke-width": 10 }, g);
  el("rect", { x: 62, y: 62, width: 168, height: 196, fill: "url(#nightSky)" }, g);
  el("circle", { cx: 192, cy: 102, r: 21, fill: "#e9e4cf" }, g);
  el("circle", { cx: 183, cy: 96, r: 18, fill: "#16324a", opacity: 0.35 }, g);
  const sea = el("g", { class: "sea-drift" }, g);
  for (let row = 0; row < 5; row++) {
    const y = 196 + row * 13;
    el("path", {
      d: `M ${52 + (row % 2) * 14} ${y} q 18 -8 36 0 t 36 0 t 36 0 t 36 0 t 36 0`,
      fill: "none", stroke: row === 0 ? "#9fc6d8" : "#4d7d94", "stroke-width": 2.4, opacity: 0.9 - row * 0.12
    }, sea);
  }
  for (let i = 0; i < 16; i++) {
    const x = 70 + (i * 37) % 150;
    const y = 74 + (i * 53) % 150;
    el("line", { x1: x, y1: y, x2: x - 5, y2: y + 15, stroke: "#b9d4e2", "stroke-width": 1.4, opacity: 0.4 }, g);
  }
  el("line", { x1: 146, y1: 62, x2: 146, y2: 258, stroke: "#4b3a28", "stroke-width": 7 }, g);
  el("line", { x1: 62, y1: 160, x2: 230, y2: 160, stroke: "#4b3a28", "stroke-width": 7 }, g);
  el("rect", { x: 44, y: 266, width: 204, height: 12, rx: 3, fill: "#57432e" }, g);
  el("text", { x: 146, y: 292, "text-anchor": "middle", fill: "#93a8b2", "font-size": 13, "font-style": "italic", "font-family": "Georgia, serif" }, g, "low water, and falling");
}

function tideChart(svg) {
  const g = el("g", { id: "tide-chart" }, svg);
  el("rect", { x: 282, y: 58, width: 176, height: 216, rx: 4, fill: "#e6dcc0", stroke: "#8a7a55", "stroke-width": 3, transform: "rotate(-1.2 370 166)" }, g);
  const inner = el("g", { transform: "rotate(-1.2 370 166)" }, g);
  el("text", { x: 370, y: 84, "text-anchor": "middle", fill: "#4a3d28", "font-size": 15, "font-weight": "bold", "letter-spacing": 2, "font-family": "Georgia, serif" }, inner, "TIDE CHART");
  el("text", { x: 370, y: 102, "text-anchor": "middle", fill: "#7a6a4a", "font-size": 11, "font-style": "italic", "font-family": "Georgia, serif" }, inner, "morning soundings");
  for (let i = 0; i < 6; i++) {
    el("line", { x1: 302, y1: 122 + i * 24, x2: 438, y2: 122 + i * 24, stroke: "#c4b58e", "stroke-width": 1 }, inner);
  }
  el("path", { d: "M 306 226 C 336 150, 352 128, 376 168 S 420 236, 436 196", fill: "none", stroke: "#33617a", "stroke-width": 3.4 }, inner);
  const pins = [[330, 172, "4"], [376, 168, "1"], [420, 218, "7"]];
  for (const [x, y, digit] of pins) {
    el("circle", { cx: x, cy: y, r: 13, fill: "#e0a83e", stroke: "#8a5c14", "stroke-width": 2.4 }, inner);
    el("text", { x, y: y + 6, "text-anchor": "middle", fill: "#3d2803", "font-size": 17, "font-weight": "bold", "font-family": "Courier New, monospace" }, inner, digit);
  }
  el("text", { x: 370, y: 260, "text-anchor": "middle", fill: "#7a6a4a", "font-size": 11.5, "font-style": "italic", "font-family": "Georgia, serif" }, inner, "pinned in amber, left to right");
  return g;
}

function wallClock(svg) {
  const g = el("g", { id: "wall-clock" }, svg);
  el("rect", { x: 506, y: 46, width: 116, height: 196, rx: 52, fill: "#4b3524", stroke: "#2e1f13", "stroke-width": 4 }, g);
  el("circle", { cx: 564, cy: 112, r: 47, fill: "#ece2c8", stroke: "#8a5c14", "stroke-width": 5 }, g);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    el("line", {
      x1: 564 + Math.sin(a) * 38, y1: 112 - Math.cos(a) * 38,
      x2: 564 + Math.sin(a) * 44, y2: 112 - Math.cos(a) * 44,
      stroke: "#4a3d28", "stroke-width": i % 3 === 0 ? 3.4 : 1.8
    }, g);
  }
  const hour = el("line", { id: "clock-hour-hand", class: "clock-hand", x1: 564, y1: 112, x2: 564, y2: 84, stroke: "#2e2416", "stroke-width": 6, "stroke-linecap": "round" }, g);
  const minute = el("line", { id: "clock-minute-hand", class: "clock-hand", x1: 564, y1: 112, x2: 564, y2: 74, stroke: "#2e2416", "stroke-width": 4, "stroke-linecap": "round" }, g);
  hour.style.transformOrigin = "564px 112px";
  minute.style.transformOrigin = "564px 112px";
  el("circle", { cx: 564, cy: 112, r: 5.5, fill: "#8a5c14" }, g);
  el("rect", { x: 532, y: 172, width: 64, height: 52, rx: 6, fill: "#3a2817", stroke: "#241708", "stroke-width": 2 }, g);
  el("line", { x1: 564, y1: 176, x2: 564, y2: 204, stroke: "#c98f2b", "stroke-width": 2.4 }, g);
  el("circle", { id: "clock-pendulum", cx: 564, cy: 210, r: 9, fill: "#c98f2b", stroke: "#8a5c14", "stroke-width": 2 }, g);
  const hatch = el("g", { id: "clock-hatch", opacity: 0 }, g);
  el("rect", { x: 518, y: 168, width: 92, height: 58, rx: 7, fill: "#efe3c2", stroke: "#8a5c14", "stroke-width": 2.6 }, hatch);
  el("text", { x: 564, y: 196, "text-anchor": "middle", fill: "#4a3d28", "font-size": 21, "font-weight": "bold", "font-family": "Georgia, serif" }, hatch, "≈  🔔  ⚓");
  el("text", { x: 564, y: 216, "text-anchor": "middle", fill: "#7a6a4a", "font-size": 9.5, "letter-spacing": 0.6, "font-family": "Georgia, serif" }, hatch, "WAVE · BELL · ANCHOR");
  el("circle", { id: "clock-crank-socket", cx: 610, cy: 198, r: 8, fill: "#1d130a", stroke: "#c98f2b", "stroke-width": 2.4 }, g);
  return { hour, minute, hatch };
}

function shelfAndBottles(svg) {
  const g = el("g", { id: "shelf" }, svg);
  el("rect", { x: 478, y: 300, width: 178, height: 10, rx: 3, fill: "#57432e" }, g);
  const bottles = [[500, "#4f9a8a", 44], [532, "#b04a38", 34], [560, "#33617a", 50], [596, "#c98f2b", 30], [624, "#5d7a4f", 40]];
  for (const [x, color, h] of bottles) {
    el("rect", { x, y: 300 - h, width: 20, height: h, rx: 5, fill: color, opacity: 0.88 }, g);
    el("rect", { x: x + 6, y: 292 - h, width: 8, height: 10, fill: color }, g);
    el("rect", { x: x + 3, y: 300 - h + 12, width: 14, height: 13, fill: "#e6dcc0", opacity: 0.9 }, g);
  }
  el("text", { x: 567, y: 330, "text-anchor": "middle", fill: "#93a8b2", "font-size": 12, "font-style": "italic", "font-family": "Georgia, serif" }, g, "lamp oil, brine, patience");
}

function deskAndDrawer(svg) {
  const g = el("g", { id: "desk" }, svg);
  el("rect", { x: 64, y: 398, width: 392, height: 16, rx: 4, fill: "#5d4630" }, g);
  el("rect", { x: 78, y: 414, width: 364, height: 118, fill: "#463322" }, g);
  el("rect", { x: 92, y: 428, width: 150, height: 88, rx: 5, fill: "#3a2a1b", stroke: "#241708", "stroke-width": 2 }, g);
  el("text", { x: 167, y: 466, "text-anchor": "middle", fill: "#a68d64", "font-size": 13, "font-style": "italic", "font-family": "Georgia, serif" }, g, "charts &");
  el("text", { x: 167, y: 486, "text-anchor": "middle", fill: "#a68d64", "font-size": 13, "font-style": "italic", "font-family": "Georgia, serif" }, g, "twine");
  const drawer = el("g", { id: "brass-drawer", class: "drawer-open" }, g);
  el("rect", { x: 262, y: 428, width: 166, height: 88, rx: 5, fill: "#6e4f24", stroke: "#c98f2b", "stroke-width": 3 }, drawer);
  el("rect", { x: 272, y: 438, width: 146, height: 68, rx: 4, fill: "#5d421e", stroke: "#8a5c14", "stroke-width": 1.6 }, drawer);
  const dialDigits = [];
  for (let i = 0; i < 3; i++) {
    const cx = 302 + i * 44;
    el("circle", { cx, cy: 464, r: 17, fill: "#c98f2b", stroke: "#3d2803", "stroke-width": 2.6 }, drawer);
    dialDigits.push(el("text", { x: cx, y: 471, "text-anchor": "middle", fill: "#2e1f03", "font-size": 19, "font-weight": "bold", "font-family": "Courier New, monospace" }, drawer, "0"));
  }
  el("text", { x: 345, y: 500, "text-anchor": "middle", fill: "#e8cf96", "font-size": 11.5, "letter-spacing": 1.6, "font-family": "Georgia, serif" }, drawer, "I · BRASS DRAWER");
  const lamp = el("g", { id: "desk-lamp" }, g);
  el("ellipse", { cx: 128, cy: 352, r: 0, fill: "none" }, lamp);
  el("circle", { cx: 128, cy: 344, r: 62, fill: "url(#lampGlow)", class: "lamp-flicker" }, lamp);
  el("path", { d: "M 104 398 L 116 356 L 140 356 L 152 398 Z", fill: "#2e4a52", stroke: "#16242c", "stroke-width": 2 }, lamp);
  el("ellipse", { cx: 128, cy: 356, rx: 17, ry: 6, fill: "#ffc95e" }, lamp);
  el("rect", { x: 122, y: 330, width: 12, height: 22, rx: 5, fill: "#ffe1a0" }, lamp);
  el("path", { d: "M 196 398 q 30 -26 62 -8 l -4 8 q -28 -14 -54 6 Z", fill: "#e6dcc0", opacity: 0.92 }, g);
  el("path", { d: "M 206 392 q 22 -16 44 -6", fill: "none", stroke: "#8a7a55", "stroke-width": 1.6 }, g);
  return { drawer, dialDigits };
}

function ironCabinet(svg) {
  const g = el("g", { id: "iron-cabinet" }, svg);
  el("rect", { x: 482, y: 348, width: 168, height: 192, rx: 8, fill: "#39474f", stroke: "#161f26", "stroke-width": 4 }, g);
  const inside = el("g", { id: "cabinet-inside", opacity: 0 }, g);
  el("rect", { x: 494, y: 360, width: 144, height: 168, rx: 5, fill: "#141d23" }, inside);
  el("line", { x1: 494, y1: 442, x2: 638, y2: 442, stroke: "#39474f", "stroke-width": 5 }, inside);
  el("path", { d: "M 522 424 l 26 -26 M 548 398 l 14 0 l 0 14", fill: "none", stroke: "#c98f2b", "stroke-width": 7, "stroke-linecap": "round" }, inside);
  el("circle", { cx: 520, cy: 426, r: 8, fill: "#8a5c14" }, inside);
  el("text", { x: 540, y: 470, "text-anchor": "middle", fill: "#93a8b2", "font-size": 12, "font-style": "italic", "font-family": "Georgia, serif" }, inside, "crank");
  el("circle", { cx: 596, cy: 486, r: 11, fill: "none", stroke: "#e0a83e", "stroke-width": 5 }, inside);
  el("path", { d: "M 604 494 L 622 512 M 614 504 l 8 -3 M 619 509 l 8 -3", stroke: "#e0a83e", "stroke-width": 5, "stroke-linecap": "round" }, inside);
  el("text", { x: 600, y: 470, "text-anchor": "middle", fill: "#93a8b2", "font-size": 12, "font-style": "italic", "font-family": "Georgia, serif" }, inside, "brass key");
  const door = el("g", { id: "cabinet-door", class: "cabinet-door" }, g);
  el("rect", { x: 494, y: 360, width: 144, height: 168, rx: 5, fill: "#46565f", stroke: "#232f37", "stroke-width": 3 }, door);
  for (const [x, y] of [[506, 372], [626, 372], [506, 516], [626, 516]]) {
    el("circle", { cx: x, cy: y, r: 4, fill: "#232f37" }, door);
  }
  el("rect", { x: 530, y: 382, width: 72, height: 30, rx: 5, fill: "#0c171e", stroke: "#6e7f88", "stroke-width": 2 }, door);
  el("text", { id: "cabinet-keypad-readout", x: 566, y: 404, "text-anchor": "middle", fill: "#9fe8c0", "font-size": 19, "font-family": "Courier New, monospace", "letter-spacing": 3 }, door, "····");
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      el("rect", { x: 536 + c * 22, y: 422 + r * 19, width: 16, height: 14, rx: 3, fill: "#5d6e78", stroke: "#232f37", "stroke-width": 1.2 }, door);
    }
  }
  el("text", { x: 566, y: 522, "text-anchor": "middle", fill: "#cfd8dc", "font-size": 11.5, "letter-spacing": 1.6, "font-family": "Georgia, serif" }, door, "II · IRON CABINET");
  return { door, inside, readout: door.querySelector("#cabinet-keypad-readout") };
}

function tideDoor(svg) {
  const g = el("g", { id: "tide-door" }, svg);
  el("rect", { x: 706, y: 56, width: 188, height: 404, rx: 8, fill: "#2c140d" }, g);
  const dawn = el("g", { id: "door-dawn", opacity: 0 }, g);
  el("rect", { x: 718, y: 68, width: 164, height: 380, fill: "url(#dawnSky)" }, dawn);
  el("circle", { cx: 800, cy: 330, r: 34, fill: "#ffe9b0" }, dawn);
  for (let row = 0; row < 4; row++) {
    el("path", { d: `M 722 ${386 + row * 15} q 20 -9 40 0 t 40 0 t 40 0 t 40 0`, fill: "none", stroke: "#33617a", "stroke-width": 3, opacity: 0.85 - row * 0.15 }, dawn);
  }
  el("text", { x: 814, y: 130, "text-anchor": "middle", fill: "#5d3a1a", "font-size": 16, "font-style": "italic", "font-family": "Georgia, serif" }, dawn, "the tide, coming back");
  const leaf = el("g", { id: "door-leaf", class: "door-leaf" }, g);
  el("rect", { x: 718, y: 68, width: 164, height: 380, rx: 5, fill: "#6e3527", stroke: "#2c140d", "stroke-width": 4 }, leaf);
  for (let i = 0; i < 4; i++) {
    el("line", { x1: 758 + i * 41, y1: 72, x2: 758 + i * 41, y2: 444, stroke: "#55261b", "stroke-width": 3 }, leaf);
  }
  el("rect", { x: 734, y: 88, width: 132, height: 74, rx: 6, fill: "none", stroke: "#8a4a38", "stroke-width": 3 }, leaf);
  el("text", { x: 800, y: 118, "text-anchor": "middle", fill: "#e8b48c", "font-size": 14, "letter-spacing": 2.4, "font-family": "Georgia, serif" }, leaf, "TIDE DOOR");
  el("text", { x: 800, y: 142, "text-anchor": "middle", fill: "#c98a6a", "font-size": 11.5, "font-style": "italic", "font-family": "Georgia, serif" }, leaf, "three rings, one key");
  const ringGlyphs = [];
  for (let i = 0; i < 3; i++) {
    const cx = 756 + i * 44;
    el("circle", { cx, cy: 216, r: 20, fill: "#452016", stroke: "#e0a83e", "stroke-width": 3 }, leaf);
    ringGlyphs.push(el("text", { x: cx, y: 224, "text-anchor": "middle", fill: "#ffd9a8", "font-size": 21, "font-weight": "bold", "font-family": "Georgia, serif" }, leaf, "★"));
  }
  el("circle", { cx: 800, cy: 292, r: 17, fill: "#2c140d", stroke: "#e0a83e", "stroke-width": 3 }, leaf);
  el("circle", { cx: 800, cy: 286, r: 6, fill: "#e0a83e" }, leaf);
  el("polygon", { points: "795,290 805,290 808,306 792,306", fill: "#e0a83e" }, leaf);
  el("text", { x: 800, y: 344, "text-anchor": "middle", fill: "#e8b48c", "font-size": 11.5, "letter-spacing": 1.6, "font-family": "Georgia, serif" }, leaf, "III · SET · THEN KEY");
  el("path", { d: "M 744 404 q 28 -20 56 0 t 56 0", fill: "none", stroke: "#c98a6a", "stroke-width": 3, opacity: 0.8 }, leaf);
  el("circle", { cx: 866, cy: 292, r: 9, fill: "#c98f2b", stroke: "#5e3d0a", "stroke-width": 2.4 }, leaf);
  return { leaf, dawn, ringGlyphs };
}

function wallDressing(svg) {
  const g = el("g", { id: "wall-dressing" }, svg);
  // tide gauge ruler beside the door, waterline marked in amber
  el("rect", { x: 676, y: 120, width: 20, height: 300, rx: 3, fill: "#e6dcc0", stroke: "#8a7a55", "stroke-width": 2 }, g);
  for (let i = 0; i <= 12; i++) {
    const y = 132 + i * 23;
    el("line", { x1: 676, y1: y, x2: i % 3 === 0 ? 694 : 686, y2: y, stroke: "#4a3d28", "stroke-width": i % 3 === 0 ? 2.4 : 1.4 }, g);
  }
  el("polygon", { points: "668,318 676,310 676,326", fill: "#e0a83e" }, g);
  el("text", { x: 686, y: 112, "text-anchor": "middle", fill: "#93a8b2", "font-size": 11, "letter-spacing": 1.4, "font-family": "Georgia, serif" }, g, "GAUGE");
  // bell rope in the corner, waiting for the ninth toll
  el("path", { d: "M 896 0 q -6 90 2 168", fill: "none", stroke: "#a68d64", "stroke-width": 4, "stroke-dasharray": "7 4" }, g);
  el("circle", { cx: 898, cy: 178, r: 9, fill: "#8a5c14", stroke: "#5e3d0a", "stroke-width": 2 }, g);
  el("path", { d: "M 886 196 q 12 -14 24 0 l 4 16 h -32 Z", fill: "#c98f2b", stroke: "#8a5c14", "stroke-width": 2 }, g);
  // the keeper's coat on its hook, still damp
  el("circle", { cx: 36, cy: 318, r: 5, fill: "#c98f2b" }, g);
  el("path", { d: "M 36 322 q -20 8 -22 44 l 6 74 q 16 8 32 0 l 6 -74 q -2 -36 -22 -44 Z", fill: "#2e4a52", stroke: "#16242c", "stroke-width": 2.4 }, g);
  el("line", { x1: 36, y1: 330, x2: 36, y2: 436, stroke: "#16242c", "stroke-width": 2.4 }, g);
  for (const y of [356, 384, 412]) el("circle", { cx: 42, cy: y, r: 3, fill: "#c98f2b" }, g);
  // framed harbour print above the desk
  el("rect", { x: 300, y: 300, width: 150, height: 84, rx: 4, fill: "#16324a", stroke: "#57432e", "stroke-width": 6 }, g);
  el("circle", { cx: 416, cy: 326, r: 12, fill: "#e9e4cf" }, g);
  el("path", { d: "M 310 362 q 18 -10 36 0 t 36 0 t 36 0", fill: "none", stroke: "#9fc6d8", "stroke-width": 2.6 }, g);
  el("path", { d: "M 348 348 l 10 -22 l 10 22 Z M 358 326 v -12", fill: "#0e2233", stroke: "#9fc6d8", "stroke-width": 1.6 }, g);
  el("text", { x: 375, y: 400, "text-anchor": "middle", fill: "#93a8b2", "font-size": 11.5, "font-style": "italic", "font-family": "Georgia, serif" }, g, "the harbour, before the wall");
}

function uvLayer(svg) {
  const g = el("g", { id: "uv-layer", class: "uv-dark", opacity: 0, "pointer-events": "none" }, svg);
  el("rect", { x: 0, y: 0, width: 920, height: 600, fill: "#150b33", opacity: 0.62 }, g);
  const digits = el("g", { class: "uv-glow" }, g);
  el("text", { x: 566, y: 150, "text-anchor": "middle", fill: "#c9b3ff", "font-size": 15, "letter-spacing": 3, "font-family": "Georgia, serif", "font-style": "italic" }, digits, "what the light forgets");
  "2850".split("").forEach((digit, i) => {
    el("text", {
      x: 508 + i * 40, y: 212, "text-anchor": "middle", fill: "#d9c8ff",
      "font-size": 52, "font-weight": "bold", "font-family": "Courier New, monospace",
      transform: `rotate(${-4 + i * 3} ${508 + i * 40} 200)`
    }, digits, digit);
  });
  for (let i = 0; i < 5; i++) {
    el("ellipse", { cx: 470 + i * 34, cy: 548 - (i % 2) * 12, rx: 11, ry: 5.5, fill: "#b79aff", opacity: 0.55, transform: `rotate(-18 ${470 + i * 34} 548)` }, g);
  }
  el("path", { d: "M 300 300 q 60 -34 120 -6", fill: "none", stroke: "#b79aff", "stroke-width": 3, opacity: 0.7, class: "uv-glow" }, g);
  el("text", { x: 360, y: 282, "text-anchor": "middle", fill: "#c9b3ff", "font-size": 14, "font-style": "italic", "font-family": "Georgia, serif" }, g, "he walked this way every dawn");
  return g;
}

function lockBadge(svg, id, x, y, color) {
  const g = el("g", { id, transform: `translate(${x} ${y})` }, svg);
  el("path", { class: "badge-shackle", d: "M -8 2 v -7 a 8 8 0 0 1 16 0 v 7", fill: "none", stroke: color, "stroke-width": 4 }, g);
  el("rect", { x: -12, y: 0, width: 24, height: 19, rx: 4, fill: color, stroke: "rgba(0,0,0,.5)", "stroke-width": 1.6 }, g);
  el("circle", { cx: 0, cy: 8, r: 3.2, fill: "#16222a" }, g);
  el("rect", { x: -1.6, y: 9, width: 3.2, height: 6, fill: "#16222a" }, g);
  return g;
}

function hotspot(svg, id, x, y, w, h, label, onActivate) {
  const g = el("g", {
    class: "hotspot", id: `hotspot-${id}`, tabindex: "0", role: "button",
    "aria-label": label, "data-hotspot": id, "data-label": label
  }, svg);
  el("rect", { class: "hotspot-halo", x, y, width: w, height: h, rx: 10 }, g);
  el("circle", { class: "hotspot-dot", cx: x + w - 12, cy: y + 12, r: 5 }, g);
  g.addEventListener("click", () => onActivate(id));
  g.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onActivate(id); }
  });
  g.addEventListener("mouseenter", () => showHotspotLabel(g, label, x + w / 2, y));
  g.addEventListener("mouseleave", hideHotspotLabel);
  g.addEventListener("focus", () => showHotspotLabel(g, label, x + w / 2, y));
  g.addEventListener("blur", hideHotspotLabel);
  return g;
}

function showHotspotLabel(group, label, svgX, svgY) {
  const holder = group.ownerSVGElement.parentElement;
  const tag = document.getElementById("hotspot-label");
  const rect = group.ownerSVGElement.getBoundingClientRect();
  tag.textContent = label;
  tag.hidden = false;
  tag.style.left = `${(svgX / 920) * rect.width}px`;
  tag.style.top = `${(svgY / 600) * rect.height}px`;
  holder.dataset.labelFor = group.id;
}

function hideHotspotLabel() {
  document.getElementById("hotspot-label").hidden = true;
}

export function buildRoom(holder, onHotspot) {
  const svg = el("svg", { viewBox: "0 0 920 600", role: "img", "aria-label": "One locked tidekeeper's gauge room with a tide chart, a brass drawer, an iron cabinet, a wall clock and a ring-locked tide door" });
  const defs = el("defs", {}, svg);
  defs.innerHTML = `
    <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.07"/>
      <stop offset="0.7" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.34"/>
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16324a"/><stop offset="0.62" stop-color="#1d4258"/><stop offset="1" stop-color="#26506a"/>
    </linearGradient>
    <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7d9a0"/><stop offset="0.55" stop-color="#f2b880"/><stop offset="1" stop-color="#7fa8b8"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffc95e" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#ffc95e" stop-opacity="0"/>
    </radialGradient>`;
  wallPlanks(svg);
  floorBoards(svg);
  windowAndSea(svg);
  tideChart(svg);
  const clock = wallClock(svg);
  shelfAndBottles(svg);
  const desk = deskAndDrawer(svg);
  const cabinet = ironCabinet(svg);
  const door = tideDoor(svg);
  wallDressing(svg);
  const uv = uvLayer(svg);
  const badges = {
    drawer: lockBadge(svg, "badge-drawer", 438, 420, "#e0a83e"),
    cabinet: lockBadge(svg, "badge-cabinet", 660, 356, "#9fb2bc"),
    door: lockBadge(svg, "badge-door", 700, 84, "#d97a5e")
  };
  hotspot(svg, "window", 52, 52, 188, 216, "Window — low water", onHotspot);
  hotspot(svg, "chart", 282, 58, 176, 216, "Tide chart — morning soundings", onHotspot);
  hotspot(svg, "clock", 500, 42, 128, 252, "Wall clock — stopped before nine", onHotspot);
  hotspot(svg, "shelf", 478, 246, 178, 62, "Shelf of bottles", onHotspot);
  hotspot(svg, "drawer", 256, 422, 178, 100, "I · Brass drawer — three dials", onHotspot);
  hotspot(svg, "cabinet", 482, 348, 168, 192, "II · Iron cabinet — keypad", onHotspot);
  hotspot(svg, "door", 712, 62, 176, 392, "III · Tide door — three rings and a key", onHotspot);
  holder.replaceChildren(svg);

  const api = {
    svg,
    setDialDigits(digits) {
      digits.forEach((digit, i) => { desk.dialDigits[i].textContent = String(digit); });
    },
    setDrawerOpen(open) {
      desk.drawer.style.transform = open ? "translateX(26px)" : "";
    },
    setCabinetOpen(open) {
      cabinet.inside.setAttribute("opacity", open ? 1 : 0);
      cabinet.door.style.transform = open ? "translateX(-10px) scaleX(0.22)" : "";
      cabinet.door.style.transformOrigin = "494px 444px";
    },
    setKeypadReadout(text) { cabinet.readout.textContent = text; },
    setClock(hour, minute, showHatch) {
      clock.hour.style.transform = `rotate(${((hour % 12) + minute / 60) * 30}deg)`;
      clock.minute.style.transform = `rotate(${minute * 6}deg)`;
      clock.hatch.setAttribute("opacity", showHatch ? 1 : 0);
    },
    setDoorOpen(open) {
      door.dawn.setAttribute("opacity", open ? 1 : 0);
      door.leaf.style.transform = open ? "translateX(6px) scaleX(0.16)" : "";
      door.leaf.style.transformOrigin = "718px 258px";
    },
    setRingGlyphs(glyphs) {
      glyphs.forEach((glyph, i) => { door.ringGlyphs[i].textContent = glyph; });
    },
    setUv(on) { uv.setAttribute("opacity", on ? 1 : 0); },
    setBadgeOpen(which, open) {
      const badge = badges[which];
      const shackle = badge.querySelector(".badge-shackle");
      shackle.setAttribute("d", open ? "M -8 2 v -7 a 8 8 0 0 1 15 -3" : "M -8 2 v -7 a 8 8 0 0 1 16 0 v 7");
      badge.querySelector("rect").setAttribute("fill", open ? "#7fc97f" : which === "drawer" ? "#e0a83e" : which === "cabinet" ? "#9fb2bc" : "#d97a5e");
      const spot = svg.querySelector(`#hotspot-${which}`);
      if (spot) spot.classList.toggle("solved", open);
    }
  };
  api.setClock(7, 40, false);
  return api;
}

export function chartCloseupSvg(uvOn) {
  const pins = [[86, 128, "4"], [170, 118, "1"], [258, 172, "7"]];
  const pinSvg = pins.map(([x, y, digit]) => `
    <circle cx="${x}" cy="${y}" r="17" fill="#e0a83e" stroke="#8a5c14" stroke-width="3"/>
    <text x="${x}" y="${y + 7}" text-anchor="middle" fill="#3d2803" font-size="22" font-weight="bold" font-family="Courier New, monospace">${digit}</text>`).join("");
  return `<svg viewBox="0 0 344 252" width="344" height="252" role="img" aria-label="Tide chart close-up: three amber pins read 4, 1, 7">
    <rect x="2" y="2" width="340" height="248" rx="6" fill="${uvOn ? "#241a4d" : "#e6dcc0"}" stroke="#8a7a55" stroke-width="3"/>
    <text x="172" y="34" text-anchor="middle" fill="${uvOn ? "#c9b3ff" : "#4a3d28"}" font-size="19" font-weight="bold" letter-spacing="3" font-family="Georgia, serif">TIDE CHART</text>
    <text x="172" y="54" text-anchor="middle" fill="${uvOn ? "#9d86d8" : "#7a6a4a"}" font-size="13" font-style="italic" font-family="Georgia, serif">morning soundings, pinned in amber</text>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="24" y1="${76 + i * 28}" x2="320" y2="${76 + i * 28}" stroke="${uvOn ? "#3d2f73" : "#c4b58e"}" stroke-width="1"/>`).join("")}
    <path d="M 28 206 C 84 104, 116 84, 170 118 S 268 220, 316 158" fill="none" stroke="${uvOn ? "#8fb8ff" : "#33617a"}" stroke-width="4"/>
    ${pinSvg}
    ${uvOn ? `<text x="172" y="238" text-anchor="middle" fill="#d9c8ff" font-size="17" font-style="italic" font-family="Georgia, serif">under violet light the wall beside the cabinet answers</text>` : `<text x="172" y="238" text-anchor="middle" fill="#7a6a4a" font-size="14" font-style="italic" font-family="Georgia, serif">left to right: the drawer will know these</text>`}
  </svg>`;
}
