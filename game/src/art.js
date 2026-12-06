// Painting: the shared helpers and the painted backdrops of Lantern Rock.
// Everything is drawn on canvas with gradients and shapes — no image files, no
// network — in a storybook style: deep night blues, warm lamp gold, storm grey.

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 520; // where feet stand in the keeper's room
export const DECK_Y = 560; // where feet stand on the lamp gallery

/** Rounded-rectangle path (ctx.roundRect exists in modern browsers; this is the fallback). */
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Soft radial glow: a warm halo that fades to transparent. */
export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** A vertical sky gradient for a stormy night. */
export function nightSky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Drifting storm clouds: soft dark ellipses sliding slowly across the sky. */
export function drawClouds(ctx, t, yBase, count, speed) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = ((i * 397 + t * speed) % (W + 420)) - 210;
    const cy = yBase + (i % 3) * 46 + Math.sin(t * 0.3 + i * 2.1) * 6;
    ctx.fillStyle = 'rgba(18, 26, 48, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 190, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 12, 130, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 100, cy + 10, 120, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Slanted rain streaks falling across the whole canvas. */
export function drawRain(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(174, 196, 235, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5 + t * 320) % (W + 60) - 30;
    const y = (i * 89.3 + t * 640) % (H + 40) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 26);
  }
  ctx.stroke();
  ctx.restore();
}

/** A choppy night sea: layered wave bands with foam flecks. */
export function drawSea(ctx, t, yTop, yBottom) {
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  g.addColorStop(0, '#16283f');
  g.addColorStop(1, '#0a1424');
  ctx.fillStyle = g;
  ctx.fillRect(0, yTop, W, yBottom - yTop);
  ctx.save();
  for (let band = 0; band < 4; band++) {
    const y = yTop + 18 + band * ((yBottom - yTop - 30) / 4);
    ctx.strokeStyle = `rgba(140, 175, 220, ${0.28 - band * 0.05})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + band * 2.4) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** A distant ship in the storm, her lanterns swinging. */
export function drawShip(ctx, x, y, scale, t, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(t * 0.9) * 0.03);
  ctx.fillStyle = '#0c1220';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0c1220';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-30, -62);
  ctx.moveTo(6, 0);
  ctx.lineTo(6, -78);
  ctx.moveTo(34, 0);
  ctx.lineTo(34, -52);
  ctx.stroke();
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.lineTo(2, -58);
  ctx.lineTo(2, -30);
  ctx.lineTo(-30, -30);
  ctx.closePath();
  ctx.fill();
  if (lit) glow(ctx, 6, -82, 26, '#ffd98a', 0.9);
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a97ad';
  ctx.beginPath();
  ctx.arc(6, -82, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The keeper's room: stone walls, wooden floor, a storm window, a sea-chest,
 *  a brass key on its hook, and the arched stair door up to the lamp. */
export function paintRoom(ctx, state, t) {
  // Walls.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#2b3350');
  wall.addColorStop(1, '#1d2338');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 64; y < FLOOR_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    for (let x = (row % 2) * 70; x < W; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, row * 64);
      ctx.lineTo(x, row * 64 + 64);
      ctx.stroke();
    }
  }
  // Warm lamplight pooling from the table lamp.
  glow(ctx, 700, 330, 260, '#ffb85c', 0.16);

  // The storm window, with the sea and the ship beyond it.
  ctx.save();
  rr(ctx, 88, 84, 252, 252, 10);
  ctx.fillStyle = '#0a1424';
  ctx.fill();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 84, 0, 336);
  sky.addColorStop(0, '#1a2440');
  sky.addColorStop(1, '#31456b');
  ctx.fillStyle = sky;
  ctx.fillRect(88, 84, 252, 252);
  drawClouds(ctx, t, 100, 2, 14);
  ctx.fillStyle = '#101d33';
  ctx.fillRect(88, 250, 252, 86);
  ctx.strokeStyle = 'rgba(150,180,220,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = 268 + i * 22;
    ctx.beginPath();
    for (let x = 88; x <= 340; x += 14) {
      const yy = y + Math.sin(x * 0.05 + t * 1.8 + i) * 4;
      if (x === 88) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  drawShip(ctx, 235, 262, 0.55, t, false);
  ctx.restore();
  // Window frame and crossbars.
  ctx.strokeStyle = '#4a3823';
  ctx.lineWidth = 10;
  rr(ctx, 88, 84, 252, 252, 10);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(214, 84);
  ctx.lineTo(214, 336);
  ctx.moveTo(88, 210);
  ctx.lineTo(340, 210);
  ctx.stroke();
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(200,220,250,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const x = 100 + ((i * 53 + t * 40) % 228);
    const y = 96 + ((i * 97 + t * 130) % 220);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 12);
  }
  ctx.stroke();

  // A chart table with a brass lamp, left of centre.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(620, 380, 220, 16);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(632, 396, 14, 124);
  ctx.fillRect(814, 396, 14, 124);
  ctx.fillStyle = '#d8c9a3';
  ctx.save();
  ctx.translate(700, 372);
  ctx.rotate(-0.06);
  ctx.fillRect(-52, -14, 104, 28);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-40, -4);
  ctx.lineTo(30, 6);
  ctx.moveTo(-20, 8);
  ctx.lineTo(44, -6);
  ctx.stroke();
  ctx.restore();
  // The little brass table lamp.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.ellipse(790, 372, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(786, 344, 8, 26);
  glow(ctx, 790, 338, 34, '#ffcf7a', 0.75);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(790, 336, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // The brass key on its hook by the door (gone once Wren takes it).
  if (!state.flags.tookKey) {
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1010, 150, 8, Math.PI, 0);
    ctx.stroke();
    const glint = 0.7 + Math.sin(t * 3) * 0.3;
    ctx.save();
    ctx.translate(1010, 196);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#f5cf6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(26, 26);
    ctx.moveTo(19, 19);
    ctx.lineTo(25, 14);
    ctx.stroke();
    ctx.restore();
    glow(ctx, 1010, 196, 26, '#ffd98a', glint * 0.5);
  }

  // The sea-chest under the window wall.
  paintChest(ctx, 880, 428, state.flags.chestOpen);

  // The arched stair door up to the lamp room.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(1120, 520);
  ctx.lineTo(1120, 210);
  ctx.quadraticCurveTo(1170, 140, 1220, 210);
  ctx.lineTo(1220, 520);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4e2e';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(1136, 520);
  ctx.lineTo(1136, 220);
  ctx.quadraticCurveTo(1170, 168, 1204, 220);
  ctx.lineTo(1204, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1196, 380, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8a24a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('UP TO THE LAMP', 1170, 128);

  // Wooden floorboards.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H - 64);
  floor.addColorStop(0, '#6b4a2c');
  floor.addColorStop(1, '#4a3018');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, W, H - 64 - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 26; y < H - 64; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, FLOOR_Y, W, 6);
}

/** The sea-chest: closed with a brass lock, or open with its gold lining showing. */
export function paintChest(ctx, x, y, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.roundRect(0, 0, 150, 84, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath();
  ctx.roundRect(0, 0, 150, 30, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e1c0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(150, 30);
  ctx.moveTo(50, 0);
  ctx.lineTo(50, 84);
  ctx.moveTo(100, 0);
  ctx.lineTo(100, 84);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = '#f5cf6e';
    ctx.beginPath();
    ctx.roundRect(8, -26, 134, 30, 6);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.stroke();
    glow(ctx, 75, 4, 60, '#ffd98a', 0.5);
  } else {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.roundRect(66, 22, 18, 22, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(75, 28, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#2e1c0c';
    ctx.fill();
  }
  ctx.restore();
}

/** The lamp gallery: open sky, the great lamp in its brass cage, the sea below,
 *  and the ship waiting for the light. */
export function paintGallery(ctx, state, t) {
  nightSky(ctx, '#0b1024', '#1c2c52', '#31456b');
  drawClouds(ctx, t, 60, 4, 20);
  drawClouds(ctx, t, 150, 3, 12);
  drawSea(ctx, t, 430, 656);
  drawShip(ctx, 300, 452, 1.1, t, state.flags.lampLit);
  drawShip(ctx, 1080, 470, 0.7, t + 2, state.flags.lampLit);

  // The stone parapet and deck.
  ctx.fillStyle = '#3d4458';
  ctx.fillRect(0, 500, W, 26);
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(0, 526, W, 130);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x, 526);
    ctx.stroke();
  }
  // The iron railing.
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(W, 470);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 40; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }

  // The great lamp: a brass cage on a stone plinth, dark or burning.
  const cx = 640;
  ctx.fillStyle = '#4a4450';
  ctx.beginPath();
  ctx.roundRect(cx - 90, 470, 180, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#5a5468';
  ctx.fillRect(cx - 14, 400, 28, 74);
  const lit = state.flags.lampLit;
  const oiled = state.flags.lampOiled;
  if (lit) {
    glow(ctx, cx, 330, 240, '#ffcf7a', 0.85);
    glow(ctx, cx, 330, 120, '#fff3c8', 0.9);
  } else if (oiled) {
    glow(ctx, cx, 330, 60, '#ffcf7a', 0.25);
  }
  // Glass panes.
  ctx.fillStyle = lit ? 'rgba(255, 233, 168, 0.95)' : oiled ? 'rgba(120, 110, 80, 0.8)' : 'rgba(40, 52, 78, 0.9)';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 400);
  ctx.lineTo(cx - 46, 268);
  ctx.lineTo(cx + 46, 268);
  ctx.lineTo(cx + 62, 400);
  ctx.closePath();
  ctx.fill();
  // Brass frame.
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 62, 400);
  ctx.lineTo(cx - 46, 268);
  ctx.moveTo(cx + 62, 400);
  ctx.lineTo(cx + 46, 268);
  ctx.moveTo(cx - 46, 268);
  ctx.lineTo(cx + 46, 268);
  ctx.moveTo(cx, 268);
  ctx.lineTo(cx, 400);
  ctx.stroke();
  // The lamp's crown and the flame.
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.moveTo(cx - 56, 268);
  ctx.lineTo(cx + 56, 268);
  ctx.lineTo(cx + 20, 236);
  ctx.lineTo(cx - 20, 236);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const flick = Math.sin(t * 9) * 3;
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.ellipse(cx, 330 + flick, 16, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb85c';
    ctx.beginPath();
    ctx.ellipse(cx, 336, 9, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // The sweeping beam across the sea.
    const angle = Math.sin(t * 0.5) * 0.5;
    ctx.save();
    ctx.translate(cx, 330);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(640, -70);
    ctx.lineTo(640, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#2c3247';
    ctx.beginPath();
    ctx.ellipse(cx, 336, 10, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The telescope on its tripod, left of the lamp.
  ctx.strokeStyle = '#2c2418';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(210, 520);
  ctx.lineTo(180, 560);
  ctx.moveTo(210, 520);
  ctx.lineTo(240, 560);
  ctx.moveTo(210, 520);
  ctx.lineTo(210, 560);
  ctx.stroke();
  ctx.save();
  ctx.translate(210, 500);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.roundRect(-64, -11, 104, 22, 10);
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.roundRect(-64, -11, 26, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#2c4a63';
  ctx.beginPath();
  ctx.arc(42, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fc4e0';
  ctx.beginPath();
  ctx.arc(42, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The stair door back down, right side.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(1120, 560);
  ctx.lineTo(1120, 300);
  ctx.quadraticCurveTo(1170, 240, 1220, 300);
  ctx.lineTo(1220, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4e2e';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(1136, 560);
  ctx.lineTo(1136, 310);
  ctx.quadraticCurveTo(1170, 268, 1204, 310);
  ctx.lineTo(1204, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1196, 440, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8a24a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN TO THE ROOM', 1170, 220);

  drawRain(ctx, t);
}

/** The title screen: the lighthouse against the storm, with the game's name. */
export function paintTitle(ctx, t) {
  nightSky(ctx, '#070b18', '#16233f', '#2c3d63');
  drawClouds(ctx, t, 70, 4, 16);
  drawSea(ctx, t, 520, 720);
  drawShip(ctx, 980, 540, 0.9, t, false);
  // The lighthouse rock and tower.
  ctx.fillStyle = '#141a2c';
  ctx.beginPath();
  ctx.moveTo(180, 720);
  ctx.lineTo(240, 560);
  ctx.lineTo(420, 560);
  ctx.lineTo(480, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.beginPath();
  ctx.moveTo(258, 560);
  ctx.lineTo(282, 240);
  ctx.lineTo(378, 240);
  ctx.lineTo(402, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.moveTo(270, 460);
  ctx.lineTo(390, 460);
  ctx.lineTo(396, 520);
  ctx.lineTo(264, 520);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(278, 330);
  ctx.lineTo(382, 330);
  ctx.lineTo(386, 390);
  ctx.lineTo(274, 390);
  ctx.closePath();
  ctx.fill();
  // The lamp room at the top, dark — waiting for the player.
  ctx.fillStyle = '#1a2030';
  ctx.fillRect(272, 190, 116, 54);
  ctx.fillStyle = '#2c3d63';
  ctx.fillRect(282, 198, 96, 38);
  ctx.fillStyle = '#1a2030';
  ctx.beginPath();
  ctx.moveTo(266, 190);
  ctx.lineTo(330, 158);
  ctx.lineTo(394, 190);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 330, 214, 90, '#ffcf7a', 0.12 + Math.sin(t * 1.2) * 0.05);
  // Title text.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5e6b8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 18;
  ctx.fillText('THE LAST LIGHT', 640, 150);
  ctx.fillText('OF LANTERN ROCK', 640, 224);
  ctx.shadowBlur = 0;
  // A dark pill behind the subtitle so it reads over the pale tower.
  ctx.font = 'italic 22px Georgia, serif';
  const sub = 'A point-and-click tale of one dark lamp, one storm, and one ship.';
  const subW = ctx.measureText(sub).width + 40;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.72)';
  rr(ctx, (W - subW) / 2, 240, subW, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#c8d4ee';
  ctx.fillText(sub, 640, 268);
  // The blinking "click to begin", on its own dark pill over the waves.
  const blink = 0.55 + Math.sin(t * 3.2) * 0.45;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.font = 'bold 26px Georgia, serif';
  const begin = '—  Click to begin  —';
  const beginW = ctx.measureText(begin).width + 44;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.72)';
  rr(ctx, (W - beginW) / 2, 612, beginW, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(begin, 640, 640);
  ctx.restore();
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse to walk and use things  •  1–3 to hold an item  •  Tab to hop between hotspots  •  M to mute', 640, 678);
  drawRain(ctx, t);
}

/** The win screen: dawn breaking, the beam sweeping, the ship coming home. */
export function paintWin(ctx, state, t) {
  const dawn = ctx.createLinearGradient(0, 0, 0, H);
  dawn.addColorStop(0, '#2c3d63');
  dawn.addColorStop(0.5, '#e8a56b');
  dawn.addColorStop(1, '#f5cf8a');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, W, H);
  drawSea(ctx, t, 480, 720);
  // The lighthouse, small in the dawn, its beam sweeping.
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.moveTo(120, 480);
  ctx.lineTo(150, 260);
  ctx.lineTo(210, 260);
  ctx.lineTo(240, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(156, 236, 48, 26);
  const angle = Math.sin(t * 0.6) * 0.6 - 0.4;
  ctx.save();
  ctx.translate(180, 249);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.7)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(700, -60);
  ctx.lineTo(700, 60);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawShip(ctx, 900, 500, 1.4, t, true);
  // The words.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.fillText('THE SHIP COMES HOME', 640, 130);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The lamp burns again over Lantern Rock, and dawn finds the ship safe in the bay.', 640, 178);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '20px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 8;
  const mins = Math.max(1, Math.round((state.flags.winMs ?? 60000) / 1000 / 60));
  ctx.fillText(`Wren lit the lamp in about ${mins} minute${mins === 1 ? '' : 's'} — and the storm is only weather now.`, 640, 640);
  ctx.shadowBlur = 0;
  const blink = 0.55 + Math.sin(t * 3.2) * 0.45;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('—  Press R to play again  —', 640, 690);
  ctx.restore();
}
