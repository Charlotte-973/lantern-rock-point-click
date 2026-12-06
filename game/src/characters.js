// Characters: the two people of Lantern Rock, drawn on canvas so they read by
// silhouette — Wren, the young keeper's assistant in her yellow oilskin, and
// Old Bram, tall and bearded in his blue coat, his lantern always lit.

/** Wren, walking or standing. `dir` is 1 (facing right) or -1 (facing left). */
export function drawWren(ctx, x, groundY, dir, walking, t) {
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 2) * 1.2;
  const step = walking ? Math.sin(t * 10) * 7 : 0;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(dir, 1);
  // Legs.
  ctx.strokeStyle = '#2c3247';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(0, -46);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // Yellow oilskin coat.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(-16, -46);
  ctx.quadraticCurveTo(-20, -84, -10, -92);
  ctx.lineTo(10, -92);
  ctx.quadraticCurveTo(20, -84, 16, -46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(0, -48);
  ctx.stroke();
  // Red scarf, fluttering.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-2, -88);
  ctx.quadraticCurveTo(-16, -84 + Math.sin(t * 5) * 3, -26, -78);
  ctx.stroke();
  // Head with hood.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -102, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(2, -104, 12, Math.PI * 0.9, Math.PI * 2.05);
  ctx.lineTo(2, -92);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a2030';
  ctx.beginPath();
  ctx.arc(9, -103, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Old Bram, the keeper: tall, grey-bearded, blue coat, cap, and his lantern. */
export function drawKeeper(ctx, x, groundY, t, mood) {
  const sway = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x + sway, groundY);
  // Legs and boots.
  ctx.strokeStyle = '#1c2233';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -72);
  ctx.lineTo(-12, 0);
  ctx.moveTo(8, -72);
  ctx.lineTo(12, 0);
  ctx.stroke();
  // Long blue coat.
  ctx.fillStyle = '#2c4a7a';
  ctx.beginPath();
  ctx.moveTo(-24, -72);
  ctx.quadraticCurveTo(-28, -130, -14, -138);
  ctx.lineTo(14, -138);
  ctx.quadraticCurveTo(28, -130, 24, -72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5cf6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -136);
  ctx.lineTo(0, -74);
  ctx.stroke();
  ctx.fillStyle = '#f5cf6e';
  ctx.beginPath();
  ctx.arc(0, -108, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -92, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one holds the lantern out.
  ctx.strokeStyle = '#2c4a7a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -128);
  ctx.quadraticCurveTo(34, -110, 40, -92);
  ctx.stroke();
  // Head, cap, and the great grey beard.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -152, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.moveTo(-12, -146);
  ctx.quadraticCurveTo(0, -118, 12, -146);
  ctx.quadraticCurveTo(0, -138, -12, -146);
  ctx.closePath();
  ctx.fill();
  // Eyes: kind, or narrowed when he is cross.
  ctx.fillStyle = '#1a2030';
  const eyeY = mood === 'cross' ? -154 : -152;
  ctx.beginPath();
  ctx.arc(-5, eyeY, 2, 0, Math.PI * 2);
  ctx.arc(5, eyeY, 2, 0, Math.PI * 2);
  ctx.fill();
  // Keeper's cap.
  ctx.fillStyle = '#1c2233';
  ctx.beginPath();
  ctx.arc(0, -160, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -162, 30, 5);
  // His lantern, glowing warm.
  ctx.save();
  ctx.translate(44, -92);
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(-8, -16, 16, 26);
  ctx.fillStyle = 'rgba(255, 233, 168, 0.95)';
  ctx.fillRect(-5, -12, 10, 18);
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(-9, -19, 18, 4);
  ctx.fillRect(-9, 10, 18, 4);
  ctx.restore();
  ctx.restore();
}
