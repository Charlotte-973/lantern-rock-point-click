// The Last Light of Lantern Rock — the game loop, input, and the glue between
// the modules. Wren walks where you click; when she arrives, the hotspot answers.
// Keyboard works too: Tab hops between hotspots, Enter uses one, 1–3 hold an item.

import { drawInventoryStrip, slotAt } from './inventory.js';
import { nextDialogue, say } from './dialogue.js';
import { drawKeeper, drawWren } from './characters.js';
import {
  DECK_Y, FLOOR_Y, H, W, paintGallery, paintRoom, paintTitle, paintWin, rr,
} from './art.js';
import { groundYFor, hotspotsForScene, runPending, walkToHotspot } from './puzzle.js';
import { ensureAudio, isMuted, playSfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

/** A fresh game: title screen, Wren in the keeper's room, nothing yet done. */
export function newGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    scene: 'room', // 'room' | 'gallery'
    wren: { x: 640, targetX: 640, dir: 1 },
    flags: {
      talked: false, tookKey: false, chestOpen: false, hasOil: false,
      hasTinder: false, lampOiled: false, lampLit: false, sawShip: false,
      talkedAfterLight: false, winMs: 0,
    },
    inv: [],
    selected: null,
    dialogue: null,
    dialogueQueue: [],
    pending: null,
    hover: null,
    mouse: { x: 0, y: 0, inside: false },
    toast: null,
    time: 0,
    startedAt: 0,
    winAt: 0,
    nextBolt: 5,
    flash: 0,
    stepAt: 0,
  };
}

let state = newGameState();

/** The controller the puzzle module calls back into. */
const G = {
  say: (speaker, text) => say(state, speaker, text),
  goScene(name) {
    state.scene = name;
    state.wren.x = 1120;
    state.wren.targetX = 1120;
    state.pending = null;
    state.hover = null;
    state.toast = { text: name === 'gallery' ? 'Up to the lamp room — mind the wind.' : 'Down to the keeper’s room.', until: state.time + 3 };
    playSfx('click');
  },
  winSoon() {
    state.winAt = state.time + 1.8;
  },
  toast(text) {
    state.toast = { text, until: state.time + 3 };
  },
  sfx: playSfx,
};

/** Fit the 1280x720 canvas into the window, keeping its aspect. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/** Pointer position in canvas space (the canvas is 1280x720 inside). */
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function hotspotAt(point) {
  if (state.screen !== 'play') return null;
  return hotspotsForScene(state.scene, state).find(
    (hs) => point.x >= hs.x && point.x <= hs.x + hs.w && point.y >= hs.y && point.y <= hs.y + hs.h,
  ) ?? null;
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  state.mouse = { x: p.x, y: p.y, inside: true };
  const hs = hotspotAt(p);
  state.hover = hs ? hs.id : null;
  const overSlot = state.screen === 'play' && slotAt(state, p.x, p.y) !== null;
  canvas.style.cursor = hs || overSlot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = state.time;
    playSfx('click');
    return;
  }
  if (state.screen === 'win') {
    restartToTitle();
    return;
  }
  // A line of dialogue is showing: a click reads the next line.
  if (state.dialogue) {
    nextDialogue(state);
    playSfx('click');
    return;
  }
  // The inventory strip: click an item to hold it (or put it back).
  const slot = slotAt(state, p.x, p.y);
  if (slot !== null) {
    state.selected = state.selected === slot ? null : slot;
    playSfx('click');
    return;
  }
  // A hotspot: walk there, then act (with the held item, if any).
  const hs = hotspotAt(p);
  if (hs) {
    walkToHotspot(state, hs, state.selected);
    return;
  }
  // Empty floor: just walk there.
  const ground = groundYFor(state.scene);
  if (p.y > ground - 140 && p.y < H - 64) {
    state.wren.targetX = Math.max(60, Math.min(W - 60, p.x));
    state.pending = null;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    const nowMuted = toggleMute();
    G.toast(nowMuted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (state.screen === 'win' && (event.key === 'r' || event.key === 'R')) {
    restartToTitle();
    return;
  }
  if (state.screen !== 'play') return;
  if (event.key === 'Escape') {
    if (state.dialogue) nextDialogue(state);
    else state.selected = null;
    return;
  }
  if (event.key >= '1' && event.key <= '9') {
    const idx = Number(event.key) - 1;
    if (state.inv[idx]) state.selected = state.selected === state.inv[idx] ? null : state.inv[idx];
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const list = hotspotsForScene(state.scene, state);
    const i = list.findIndex((hs) => hs.id === state.hover);
    const next = list[(i + 1) % list.length];
    state.hover = next.id;
    state.mouse = { x: next.x + next.w / 2, y: next.y + next.h / 2, inside: true };
    return;
  }
  if (event.key === 'Enter' && state.hover) {
    const hs = hotspotsForScene(state.scene, state).find((h) => h.id === state.hover);
    if (hs) walkToHotspot(state, hs, state.selected);
  }
});

function restartToTitle() {
  state = newGameState();
  state.screen = 'title';
  playSfx('click');
}

/** The current objective, shown as a small banner while playing. */
function objectiveLine() {
  const f = state.flags;
  if (f.lampLit) return 'She burns! Go and watch the ship come home.';
  if (f.lampOiled) return 'The lamp is fed — strike the tinderbox and light her.';
  if (f.chestOpen) return 'Carry the oil up the stairs to the great lamp.';
  if (f.tookKey) return 'Unlock the sea-chest with the brass key.';
  return 'The lamp is dark. Talk to Bram, and find a way to light it.';
}

/** Wrap text to lines that fit `maxWidth`. */
function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The dialogue box: speaker in gold, text below, sized to its wrapped lines. */
function drawDialogueBox() {
  const d = state.dialogue;
  if (!d) return;
  ctx.save();
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(d.text, 1072).slice(0, 3);
  const boxH = 48 + lines.length * 26 + 14;
  const x = 80;
  const y = 636 - boxH;
  const w = 1120;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.94)';
  rr(ctx, x, y, w, boxH, 14);
  ctx.fill();
  ctx.strokeStyle = '#f5cf6e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f5cf6e';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(d.speaker, x + 24, y + 32);
  ctx.fillStyle = '#eef2fb';
  ctx.font = '20px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, x + 24, y + 62 + i * 26));
  ctx.fillStyle = '#9fb2d8';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.dialogueQueue.length > 0 ? 'click for more ▸' : 'click to continue ▸', x + w - 20, y + 30);
  ctx.restore();
}

/** Hotspot outlines: a soft pulsing glow so they read as usable; brighter on hover. */
function drawHotspots() {
  const list = hotspotsForScene(state.scene, state);
  for (const hs of list) {
    const hovered = state.hover === hs.id;
    const pulse = 0.22 + Math.sin(state.time * 2.4 + hs.x) * 0.08;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(245, 207, 110, 1)';
    ctx.globalAlpha = hovered ? 0.95 : pulse;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -state.time * 14;
    rr(ctx, hs.x, hs.y, hs.w, hs.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // A tiny sparkle above the hotspot so it catches the eye.
    const sx = hs.x + hs.w / 2;
    const sy = hs.y - 10 + Math.sin(state.time * 2 + hs.x) * 2;
    ctx.globalAlpha = hovered ? 1 : 0.6 + Math.sin(state.time * 3 + hs.y) * 0.3;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.lineTo(sx + 3, sy);
    ctx.lineTo(sx, sy + 6);
    ctx.lineTo(sx - 3, sy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** The hover tooltip: verb + label, following the cursor. */
function drawTooltip() {
  if (!state.mouse.inside || !state.hover) return;
  const hs = hotspotsForScene(state.scene, state).find((h) => h.id === state.hover);
  if (!hs) return;
  const label = `${hs.verb()} — ${hs.label()}`;
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  let x = Math.min(Math.max(8, state.mouse.x + 16), W - w - 8);
  let y = Math.min(state.mouse.y - 40, H - 110);
  ctx.fillStyle = 'rgba(8, 12, 26, 0.92)';
  rr(ctx, x, y, w, 30, 8);
  ctx.fill();
  ctx.strokeStyle = '#f5cf6e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + 16);
  ctx.restore();
}

/** The objective banner at the top of the screen. */
function drawObjective() {
  const text = objectiveLine();
  ctx.save();
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(text).width + 36;
  const x = (W - w) / 2;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.75)';
  rr(ctx, x, 12, w, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#c8d4ee';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, 29);
  ctx.restore();
}

/** A toast: a short message that fades after a few seconds. */
function drawToast() {
  if (!state.toast || state.time > state.toast.until) return;
  ctx.save();
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 28;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
  rr(ctx, (W - w) / 2, H - 108, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, W / 2, H - 92);
  ctx.restore();
}

function update(dt) {
  state.time += dt;
  // Lightning: a flash, a roll of thunder, then a long quiet.
  if (state.time >= state.nextBolt) {
    state.flash = 0.16;
    state.nextBolt = state.time + 6 + Math.random() * 9;
    if (state.screen === 'play') playSfx('thunder');
  }
  if (state.flash > 0) state.flash -= dt;
  // Wren walks toward her target, then the waiting action runs.
  const wren = state.wren;
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) > 4) {
    const step = Math.sign(dx) * 280 * dt;
    wren.x += Math.abs(step) > Math.abs(dx) ? dx : step;
    wren.dir = dx > 0 ? 1 : -1;
    if (state.time - state.stepAt > 0.28) {
      state.stepAt = state.time;
      playSfx('step');
    }
  } else if (state.pending) {
    runPending(G, state);
  }
  // The lamp catches, the beam sweeps — then dawn and the win screen.
  if (state.winAt > 0 && state.time >= state.winAt) {
    state.winAt = 0;
    state.flags.winMs = Math.round((state.time - state.startedAt) * 1000);
    state.screen = 'win';
    playSfx('win');
  }
}

function render() {
  const t = state.time;
  if (state.screen === 'title') {
    paintTitle(ctx, t);
    return;
  }
  if (state.screen === 'win') {
    paintWin(ctx, state, t);
    return;
  }
  if (state.scene === 'room') paintRoom(ctx, state, t);
  else paintGallery(ctx, state, t);
  // The keeper keeps his post in the room.
  if (state.scene === 'room') {
    const cross = state.flags.tookKey && !state.flags.talked;
    drawKeeper(ctx, 432, FLOOR_Y, t, cross ? 'cross' : 'kind');
  }
  const wren = state.wren;
  const walking = Math.abs(wren.targetX - wren.x) > 4;
  drawWren(ctx, wren.x, state.scene === 'room' ? FLOOR_Y : DECK_Y, wren.dir, walking, t);
  drawHotspots();
  drawObjective();
  drawDialogueBox();
  drawToast();
  drawTooltip();
  drawInventoryStrip(ctx, state);
  // Lightning flash over everything.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(220, 230, 255, ${Math.max(0, state.flash) * 1.6})`;
    ctx.fillRect(0, 0, W, H);
  }
  // Keep the screen-reader line in step with the dialogue.
  setStatus(state.dialogue ? `${state.dialogue.speaker}: ${state.dialogue.text}` : objectiveLine());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// A screenshot state (?shot=room, gallery, title, win) sets the game up directly.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);

requestAnimationFrame(frame);

// For play-testing and screenshots: the live state, read-only from outside.
window.__game = {
  get state() {
    return state;
  },
  hotspots() {
    return hotspotsForScene(state.scene, state).map((hs) => ({ id: hs.id, label: hs.label(), verb: hs.verb() }));
  },
};
