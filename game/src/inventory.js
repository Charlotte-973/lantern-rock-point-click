// The inventory: what Wren carries, and the strip along the bottom of the screen
// that shows it. Items are plain ids; this module owns their names, descriptions
// and the little canvas-drawn icons, plus the strip itself.

export const ITEMS = {
  key: {
    name: 'Brass Key',
    blurb: 'Heavy, salt-worn, warm from the hook by the door.',
  },
  oil: {
    name: 'Lamp Oil',
    blurb: 'A flask of clear lamp oil. It sloshes when you walk.',
  },
  tinder: {
    name: 'Tinderbox',
    blurb: 'Flint, steel and dry tinder, wrapped in oilcloth.',
  },
};

/** Add an item to the inventory (no duplicates). */
export function addItem(state, id) {
  if (!state.inv.includes(id)) state.inv.push(id);
}

/** Remove an item from the inventory. */
export function removeItem(state, id) {
  state.inv = state.inv.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inv.includes(id);
}

/** Draw one item's icon inside a square of side `size` at (x, y). */
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#f5cf6e';
    ctx.beginPath();
    ctx.arc(18, 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, 20, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(27, 28);
    ctx.lineTo(48, 48);
    ctx.moveTo(40, 40);
    ctx.lineTo(48, 34);
    ctx.moveTo(45, 45);
    ctx.lineTo(52, 40);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7fb3d5';
    ctx.strokeStyle = '#2c4a63';
    ctx.beginPath();
    ctx.moveTo(26, 10);
    ctx.lineTo(38, 10);
    ctx.lineTo(38, 18);
    ctx.lineTo(46, 28);
    ctx.lineTo(46, 52);
    ctx.quadraticCurveTo(46, 58, 40, 58);
    ctx.lineTo(24, 58);
    ctx.quadraticCurveTo(18, 58, 18, 52);
    ctx.lineTo(18, 28);
    ctx.lineTo(26, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7e08a';
    ctx.beginPath();
    ctx.moveTo(24, 34);
    ctx.lineTo(40, 34);
    ctx.lineTo(40, 52);
    ctx.lineTo(24, 52);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'tinder') {
    ctx.fillStyle = '#8a5a2b';
    ctx.strokeStyle = '#4a2c12';
    ctx.beginPath();
    ctx.roundRect(10, 18, 44, 32, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d9d9d9';
    ctx.beginPath();
    ctx.moveTo(12, 34);
    ctx.lineTo(52, 34);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(40, 6);
    ctx.lineTo(50, 16);
    ctx.lineTo(44, 20);
    ctx.lineTo(50, 26);
    ctx.lineTo(38, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5cf6e';
    ctx.beginPath();
    ctx.arc(24, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the inventory strip: a dark bar with one slot per held item. */
export function drawInventoryStrip(ctx, state) {
  const W = 1280;
  const H = 720;
  const stripY = H - 64;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 26, 0.92)';
  ctx.fillRect(0, stripY, W, 64);
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, stripY);
  ctx.lineTo(W, stripY);
  ctx.stroke();

  ctx.fillStyle = '#9fb2d8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 18, stripY + 32);

  const slotSize = 48;
  const gap = 10;
  const startX = 84;
  state.inv.forEach((id, i) => {
    const x = startX + i * (slotSize + gap);
    const y = stripY + 8;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3d2f10' : '#141c33';
    ctx.strokeStyle = selected ? '#f5cf6e' : '#4a5a80';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, y, slotSize, slotSize, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, id, x + 4, y + 4, 40);
    ctx.fillStyle = '#c8d4ee';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`${i + 1}`, x + slotSize + 2, y + 12);
  });

  // The selected item's name, or a hint when nothing is selected.
  ctx.textAlign = 'right';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#c8d4ee';
  const hint = state.selected
    ? `${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb}`
    : state.inv.length > 0
      ? 'Click an item to hold it, then click something in the scene to use it.'
      : 'Your pack is empty. Click the glowing things in the room.';
  ctx.fillText(hint, W - 18, stripY + 32);
  ctx.restore();
}

/** Which inventory slot, if any, sits under point (x, y) in canvas space. */
export function slotAt(state, x, y) {
  const stripY = 720 - 64;
  if (y < stripY + 8 || y > stripY + 56) return null;
  const slotSize = 48;
  const gap = 10;
  const startX = 84;
  for (let i = 0; i < state.inv.length; i++) {
    const sx = startX + i * (slotSize + gap);
    if (x >= sx && x <= sx + slotSize) return state.inv[i];
  }
  return null;
}
