import React, { useEffect, useRef } from 'react';
import { StoryBeatDef } from '../data/storyData';
import { HeroClassId } from '../types/game';

interface CutsceneCanvasProps {
  beat: StoryBeatDef;
  heroClass: HeroClassId;
  shotIndex: number;
  paused: boolean;
  caption: string;
  speakerLabel: string;
  speakerKind: 'vesper' | 'hero' | 'enemy' | 'narrator';
}

// High-definition 16:9 canvas so cutscenes render crisp, anti-aliased artwork
const W = 1280;
const H = 720;

function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  innerColor: string,
  outerColor = 'rgba(0,0,0,0)'
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawWaterPlane(
  ctx: CanvasRenderingContext2D,
  waterY: number,
  topCol: string,
  botCol: string,
  t: number,
  shimmerCol = 'rgba(56, 189, 248, 0.18)',
  waveAmp = 3
) {
  const wg = ctx.createLinearGradient(0, waterY, 0, H);
  wg.addColorStop(0, topCol);
  wg.addColorStop(1, botCol);
  ctx.fillStyle = wg;
  ctx.fillRect(0, waterY, W, H - waterY);

  // Horizon highlight
  ctx.fillStyle = shimmerCol;
  ctx.fillRect(0, waterY, W, 2);

  // Subtle horizontal wave swells
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    const baseY = waterY + 22 + row * 28;
    if (baseY > H - 90) break;
    ctx.strokeStyle = shimmerCol;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = baseY + Math.sin(x * 0.015 + t * (1.4 + row * 0.25) + row) * waveAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/**
 * Draws the colossal Portal of Darkness lying FLAT HORIZONTALLY in the sea surface
 * (wide perspective ellipse rx >> ry embedded in the water plane), framed by shattered
 * obsidian pylons, concentric sea ripples, and void energy surging upward.
 */
function drawFlatSeaPortal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  t: number,
  showPylons = true
) {
  const pulse = 1 + Math.sin(t * 4.2) * 0.045;

  // Expanding concentric water ripples flat on the sea
  for (let r = 0; r < 3; r++) {
    const phase = (t * 0.45 + r / 3) % 1;
    const rippleRx = rx * (1.05 + phase * 0.85);
    const rippleRy = ry * (1.05 + phase * 0.85);
    ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - phase) * 0.35})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rippleRx, rippleRy, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft purple-crimson glow halo spreading flat across the sea surface
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  drawGlow(ctx, 0, 0, rx * 1.65, 'rgba(192, 38, 211, 0.48)', 'rgba(15, 23, 42, 0)');
  ctx.restore();

  // Upward-rising abyssal vortex mist column emerging from the flat sea breach
  const colGrad = ctx.createLinearGradient(cx, cy, cx, cy - rx * 1.15);
  colGrad.addColorStop(0, 'rgba(168, 85, 247, 0.34)');
  colGrad.addColorStop(0.55, 'rgba(225, 29, 72, 0.14)');
  colGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = colGrad;
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.55, cy);
  ctx.quadraticCurveTo(cx - rx * 0.35, cy - rx * 0.65, cx - rx * 0.85, cy - rx * 1.15);
  ctx.lineTo(cx + rx * 0.85, cy - rx * 1.15);
  ctx.quadraticCurveTo(cx + rx * 0.35, cy - rx * 0.65, cx + rx * 0.55, cy);
  ctx.closePath();
  ctx.fill();

  // Back obsidian pylons behind the flat rim
  if (showPylons) {
    const backAngles = [-Math.PI * 0.78, -Math.PI * 0.5, -Math.PI * 0.22];
    backAngles.forEach((a, idx) => {
      const px = cx + Math.cos(a) * rx * 1.02;
      const py = cy + Math.sin(a) * ry * 1.02;
      const h = rx * (0.28 + (idx % 2) * 0.08);
      const lean = Math.cos(a) * rx * 0.09;
      ctx.fillStyle = '#140B1F';
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - rx * 0.07, py + 4);
      ctx.lineTo(px + lean, py - h);
      ctx.lineTo(px + rx * 0.07, py + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // Flat concentric vortex rings lying flush in the water plane
  ctx.fillStyle = '#1D0936';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(244, 63, 94, 0.82)';
  ctx.lineWidth = Math.max(2, rx * 0.025);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.92 * pulse, ry * 0.92 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner magenta swirling ring + abyssal void pit center
  const innerGrad = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx * 0.75);
  innerGrad.addColorStop(0, '#040208');
  innerGrad.addColorStop(0.55, '#19062C');
  innerGrad.addColorStop(0.85, '#9333EA');
  innerGrad.addColorStop(1, '#E879F9');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.76, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rotating spiral energy arcs on the flat ocean surface
  for (let s = 0; s < 4; s++) {
    const startAng = t * 2.1 + (s * Math.PI) / 2;
    ctx.strokeStyle = s % 2 === 0 ? 'rgba(232, 121, 249, 0.75)' : 'rgba(251, 113, 133, 0.7)';
    ctx.lineWidth = Math.max(1.5, rx * 0.015);
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy,
      rx * (0.52 + (s % 2) * 0.18),
      ry * (0.52 + (s % 2) * 0.18),
      0,
      startAng,
      startAng + 1.15
    );
    ctx.stroke();
  }

  // Pitch-black center chasm leading straight down to the Upside-Down
  ctx.fillStyle = '#030106';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.38, ry * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front jagged obsidian rim pylons framing the foreground edge
  if (showPylons) {
    const frontAngles = [Math.PI * 0.82, Math.PI * 0.5, Math.PI * 0.18];
    frontAngles.forEach((a, idx) => {
      const px = cx + Math.cos(a) * rx * 1.04;
      const py = cy + Math.sin(a) * ry * 1.04;
      const h = rx * (0.24 + (idx === 1 ? 0.04 : 0.08));
      const lean = Math.cos(a) * rx * 0.1;
      ctx.fillStyle = '#0E0718';
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - rx * 0.065, py + 6);
      ctx.lineTo(px + lean, py - h);
      ctx.lineTo(px + rx * 0.065, py + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  heroClass: HeroClassId,
  walking = false,
  facingRight = true,
  scale = 1
) {
  const step = walking ? Math.sin(t * 9) * 4 : Math.sin(t * 2.5) * 1.2;
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 0.45);
  ctx.scale((facingRight ? 1 : -1) * scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 58, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (heroClass === 'mage') {
    const robeSway = Math.sin(t * 4) * 3;
    // Flowing outer emerald cloak
    ctx.fillStyle = '#0F766E';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.quadraticCurveTo(-24 - robeSway, 40, -20 - robeSway, 56);
    ctx.lineTo(18, 56);
    ctx.quadraticCurveTo(18, 34, 13, 14);
    ctx.closePath();
    ctx.fill();

    // Inner robe trim
    ctx.fillStyle = '#115E59';
    ctx.fillRect(-10, 16, 20, 38);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(-2, 18, 4, 34);

    // Boots
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(-11, 51, 8, 9, 3);
    ctx.roundRect(3, 51, 8, 9, 3);
    ctx.fill();

    // Head
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(0, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(4, 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Pointed Wizard Hat + gold band
    ctx.fillStyle = '#065F46';
    ctx.beginPath();
    ctx.ellipse(0, -4, 19, 4.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.quadraticCurveTo(-4, -22, -7 - robeSway * 0.4, -36);
    ctx.quadraticCurveTo(6, -24, 12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(-11, -7, 22, 3);

    // Arcane Staff + Glowing Emerald Crystal
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, 56);
    ctx.lineTo(20, -18);
    ctx.stroke();

    drawGlow(ctx, 20, -24, 24, 'rgba(52, 211, 153, 0.55)');
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.moveTo(20, -34);
    ctx.lineTo(27, -23);
    ctx.lineTo(20, -13);
    ctx.lineTo(13, -23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.moveTo(20, -30);
    ctx.lineTo(23, -23);
    ctx.lineTo(20, -18);
    ctx.lineTo(17, -23);
    ctx.closePath();
    ctx.fill();
  } else {
    const capeWave = Math.sin(t * 5) * 4;
    // Flowing Crimson Knight Cape
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.quadraticCurveTo(-28 - capeWave, 34, -26 - capeWave, 54);
    ctx.lineTo(-4, 52);
    ctx.closePath();
    ctx.fill();

    // Greaves & Boots
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(-10, 42 + Math.max(0, step * 0.5), 8, 16, 2);
    ctx.roundRect(2, 42 + Math.max(0, -step * 0.5), 8, 16, 2);
    ctx.fill();

    // Steel Breastplate & Pauldrons
    const armorGrad = ctx.createLinearGradient(-13, 12, 13, 44);
    armorGrad.addColorStop(0, '#E2E8F0');
    armorGrad.addColorStop(1, '#64748B');
    ctx.fillStyle = armorGrad;
    ctx.beginPath();
    ctx.roundRect(-13, 13, 26, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(-13, 17, 7, 0, Math.PI * 2);
    ctx.arc(13, 17, 7, 0, Math.PI * 2);
    ctx.fill();

    // Knight Helmet + Gold Plume
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-5, -10);
    ctx.quadraticCurveTo(-16, -24, -2, -22);
    ctx.quadraticCurveTo(10, -18, 6, -8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.roundRect(-11, -10, 22, 22, 7);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(0, -3, 11, 4.5, 2);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(5, -2, 3, 2);

    // Heraldic Kite Shield
    ctx.fillStyle = '#1E3A8A';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-21, 17);
    ctx.lineTo(-5, 17);
    ctx.lineTo(-5, 34);
    ctx.lineTo(-13, 43);
    ctx.lineTo(-21, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gleaming Longsword
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(17, 24);
    ctx.lineTo(17, -14);
    ctx.lineTo(20, -21);
    ctx.lineTo(23, -14);
    ctx.lineTo(23, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(20, -14, 3, 38);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(13, 23, 14, 4);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(18, 27, 4, 7);
  }
  ctx.restore();
}

function drawVesper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  tone: 'amber' | 'cyan' | 'violet',
  walking = false,
  scale = 1
) {
  const bob = walking ? Math.sin(t * 8) * 3 : Math.sin(t * 2.8) * 1.8;
  const glowRgb =
    tone === 'violet'
      ? '192, 132, 252'
      : tone === 'cyan'
      ? '56, 189, 248'
      : '251, 191, 36';
  const glowHex = tone === 'violet' ? '#C084FC' : tone === 'cyan' ? '#38BDF8' : '#FBBF24';
  const coreHex = tone === 'violet' ? '#F5D0FE' : tone === 'cyan' ? '#E0F2FE' : '#FEF08A';

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Volumetric Lantern Glow Bloom
  const pulse = 0.72 + Math.sin(t * 4.5) * 0.14;
  drawGlow(ctx, 21, 16, 48, `rgba(${glowRgb}, ${0.38 * pulse})`);

  // Shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 56, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layered Warden Cloak
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.quadraticCurveTo(-20, 34, -18, 54);
  ctx.lineTo(15, 54);
  ctx.quadraticCurveTo(16, 32, 11, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-7, 10);
  ctx.lineTo(-10, 50);
  ctx.lineTo(9, 50);
  ctx.lineTo(7, 10);
  ctx.closePath();
  ctx.fill();

  // Hooded Cowl
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(-13, 10);
  ctx.quadraticCurveTo(-14, -16, 1, -18);
  ctx.quadraticCurveTo(14, -14, 12, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(2, -3, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // Glowing eye in hood shadow
  ctx.fillStyle = glowHex;
  ctx.beginPath();
  ctx.arc(5, -4, 2, 0, Math.PI * 2);
  ctx.fill();

  // Outstretched Arm & Ornate Hanging Lantern
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.lineTo(21, 8);
  ctx.stroke();

  ctx.fillStyle = '#78350F';
  ctx.fillRect(15, 7, 12, 3);
  ctx.fillRect(15, 24, 12, 3);
  ctx.fillStyle = glowHex;
  ctx.beginPath();
  ctx.roundRect(16, 10, 10, 14, 2);
  ctx.fill();
  ctx.fillStyle = coreHex;
  ctx.beginPath();
  ctx.roundRect(18, 12, 6, 10, 1.5);
  ctx.fill();

  ctx.restore();
}

function drawMonster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  kind: 'winged' | 'crawler' | 'fiend',
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (kind === 'winged') {
    const flap = Math.sin(t * 13 + x * 0.05) * 14;
    // Bat / Void Wings
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-24, -18 + flap, -34, -4 + flap);
    ctx.quadraticCurveTo(-20, 8 + flap * 0.4, -4, 6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(24, -18 + flap, 34, -4 + flap);
    ctx.quadraticCurveTo(20, 8 + flap * 0.4, 4, 6);
    ctx.closePath();
    ctx.fill();

    // Body + Crimson eyes
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(-4, -3, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'crawler') {
    const scuttle = Math.sin(t * 12 + x * 0.08) * 4;
    // Multi-jointed legs
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 3.5;
    [-16, -4, 8].forEach((lx, idx) => {
      const s = idx % 2 === 0 ? scuttle : -scuttle;
      ctx.beginPath();
      ctx.moveTo(lx, 4);
      ctx.lineTo(lx - 4, 13 + s);
      ctx.stroke();
    });
    // Blight Carapace + Glowing Green Pustules
    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(-7, -5, 4.5, 0, Math.PI * 2);
    ctx.arc(4, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#BEF264';
    ctx.beginPath();
    ctx.arc(13, -1, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const bob = Math.sin(t * 8 + x * 0.04) * 4;
    ctx.translate(0, bob);
    drawGlow(ctx, 0, -4, 34, 'rgba(168, 85, 247, 0.25)');
    // Horns
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.moveTo(-10, -18);
    ctx.lineTo(-18, -32);
    ctx.lineTo(-4, -22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -18);
    ctx.lineTo(18, -32);
    ctx.lineTo(4, -22);
    ctx.closePath();
    ctx.fill();

    // Hunched Body
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.roundRect(-15, -20, 30, 36, 9);
    ctx.fill();

    // Glowing Crimson Eyes & Chest Scar
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(-6, -10, 3, 0, Math.PI * 2);
    ctx.arc(6, -10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(4, 10);
    ctx.stroke();
  }

  ctx.restore();
}

function drawVenetianCoast(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  waterY: number,
  t: number,
  beaconsLit: boolean[]
) {
  const ports = [
    { x: 130, h: 95 },
    { x: 390, h: 80 },
    { x: 660, h: 88 },
    { x: 990, h: 135 },
  ];

  ports.forEach((p, idx) => {
    const px = p.x - offsetX * 2.2;
    const lit = beaconsLit[idx] ?? false;

    // Island foundation & seawall
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(px - 75, waterY - 46, 150, 48, [6, 6, 0, 0]);
    ctx.fill();

    // Terracotta palazzos
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(px - 62, waterY - 56, 46, 14);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(px + 16, waterY - 52, 48, 12);

    // Campanile bell tower
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 16, waterY - p.h, 32, p.h);
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(px - 22, waterY - p.h);
    ctx.lineTo(px, waterY - p.h - 24);
    ctx.lineTo(px + 22, waterY - p.h);
    ctx.closePath();
    ctx.fill();

    // Beacon Lantern or Shadow Smudge
    if (lit) {
      const pulse = 0.78 + 0.22 * Math.sin(t * 4 + idx);
      drawGlow(ctx, px, waterY - p.h - 10, 48, `rgba(251, 191, 36, ${0.42 * pulse})`);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(px - 7, waterY - p.h - 14, 14, 12, 3);
      ctx.fill();
      // Water reflection
      ctx.fillStyle = `rgba(251, 191, 36, ${0.18 * pulse})`;
      ctx.fillRect(px - 12, waterY + 4, 24, 38);
    } else {
      ctx.fillStyle = '#0B1120';
      ctx.beginPath();
      ctx.roundRect(px - 7, waterY - p.h - 14, 14, 12, 3);
      ctx.fill();
      drawGlow(ctx, px, waterY - p.h - 8, 36, 'rgba(15, 23, 42, 0.75)');
    }
  });
}

function drawValenportCanalWall(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number
) {
  const shift = camX * 2.5;

  // Distant Guild Basilica Dome & Grand Campanile
  const domeX = 280 - shift * 0.55;
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(domeX - 75, groundY - 210, 150, 210);
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(domeX, groundY - 210, 56, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#B45309';
  ctx.fillRect(domeX - 10, groundY - 284, 20, 24);

  const campX = 760 - shift * 0.6;
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(campX - 28, groundY - 290, 56, 290);
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.moveTo(campX - 36, groundY - 290);
  ctx.lineTo(campX, groundY - 340);
  ctx.lineTo(campX + 36, groundY - 290);
  ctx.closePath();
  ctx.fill();
  drawGlow(ctx, campX, groundY - 250, 28, 'rgba(251, 191, 36, 0.45)');
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.roundRect(campX - 8, groundY - 260, 16, 22, 4);
  ctx.fill();

  // Arched Marble Aqueduct Colonnade
  const archW = 124;
  for (let i = -2; i < 14; i++) {
    const ax = i * archW - (shift % archW);
    ctx.fillStyle = '#172033';
    ctx.fillRect(ax, groundY - 175, archW - 14, 175);
    ctx.fillStyle = '#090E1A';
    ctx.beginPath();
    ctx.moveTo(ax + 22, groundY - 40);
    ctx.lineTo(ax + 22, groundY - 115);
    ctx.arc(ax + (archW - 14) / 2, groundY - 115, (archW - 58) / 2, Math.PI, 0);
    ctx.lineTo(ax + archW - 36, groundY - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 4, groundY - 186, archW - 6, 11);
  }

  // Canal stone bridge deck & battlements
  const deckGrad = ctx.createLinearGradient(0, groundY, 0, H);
  deckGrad.addColorStop(0, '#334155');
  deckGrad.addColorStop(0.12, '#1E293B');
  deckGrad.addColorStop(1, '#0B111E');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(0, groundY, W, 6);

  for (let x = 16; x < W; x += 72) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, groundY - 14, 24, 14);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 2, groundY - 17, 28, 4);
  }
}

export const CutsceneCanvas: React.FC<CutsceneCanvasProps> = ({
  beat,
  heroClass,
  shotIndex,
  paused,
  caption,
  speakerLabel,
  speakerKind,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clockRef = useRef(0);
  const shotStartRef = useRef(0);

  useEffect(() => {
    shotStartRef.current = clockRef.current;
  }, [beat.id, shotIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!paused) {
        clockRef.current += dt;
      }

      const t = clockRef.current;
      const st = Math.max(0, t - shotStartRef.current);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Camera shake on impact shots
      let shakeX = 0;
      let shakeY = 0;
      const isImpactBeat =
        (beat.id === 'prologue_1_intro' && shotIndex === 0 && st < 1.1) ||
        (beat.id === 'prologue_5_port_pre' && shotIndex >= 1) ||
        (beat.id === 'prologue_5_port_post' && st < 0.8) ||
        (beat.id === 'act1_malakor_escape' && shotIndex >= 1 && st < 1.1) ||
        (beat.id === 'act1_i13_pyra_post' && st < 1.0);
      if (isImpactBeat && !paused) {
        const mag = st < 0.7 ? 7 : 2.8;
        shakeX = Math.sin(t * 53) * mag;
        shakeY = Math.cos(t * 47) * mag;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Smooth Sky Gradient
      const isWarmSky =
        beat.id === 'act1_i13_pyra_pre' || beat.id === 'prologue_2_market';
      const isCalmDawn = beat.id === 'prologue_5_port_post';
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      if (isWarmSky) {
        skyGrad.addColorStop(0, '#1A0B10');
        skyGrad.addColorStop(0.5, '#33141B');
        skyGrad.addColorStop(1, '#542022');
      } else if (isCalmDawn) {
        skyGrad.addColorStop(0, '#0D182E');
        skyGrad.addColorStop(0.55, '#1D3357');
        skyGrad.addColorStop(1, '#3D5B84');
      } else {
        skyGrad.addColorStop(0, '#050814');
        skyGrad.addColorStop(0.5, '#0D1528');
        skyGrad.addColorStop(1, '#192642');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(-20, -20, W + 40, H + 40);

      // Crisp Twinkling Stars
      for (let i = 0; i < 42; i++) {
        const sx = (i * 157 + t * 3.5) % W;
        const sy = 56 + ((i * 79) % 240);
        const tw = (Math.sin(t * 2.2 + i) + 1) * 0.35 + 0.15;
        const rad = i % 5 === 0 ? 2.0 : 1.2;
        ctx.fillStyle = `rgba(226, 232, 240, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cosmic Eye in Violet Beats or Moon / Sunrise Glow
      if (beat.lanternTone === 'violet') {
        const eyeX = 1005;
        const eyeY = 135;
        const eyeAlpha = beat.id === 'act1_frostcrown_post' ? 0.72 : 0.36;
        drawGlow(ctx, eyeX, eyeY, 95, `rgba(192, 132, 252, ${eyeAlpha * 0.45})`);
        ctx.save();
        ctx.fillStyle = `rgba(217, 70, 239, ${eyeAlpha})`;
        ctx.beginPath();
        ctx.moveTo(eyeX - 56, eyeY);
        ctx.quadraticCurveTo(eyeX, eyeY - 26, eyeX + 56, eyeY);
        ctx.quadraticCurveTo(eyeX, eyeY + 26, eyeX - 56, eyeY);
        ctx.fill();
        ctx.fillStyle = '#070912';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 8, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const moonX = 1015;
        const moonY = 132;
        drawGlow(
          ctx,
          moonX,
          moonY,
          85,
          isCalmDawn ? 'rgba(253, 224, 71, 0.32)' : 'rgba(203, 213, 225, 0.2)'
        );
        ctx.fillStyle = isCalmDawn ? '#FDE68A' : '#E2E8F0';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isCalmDawn ? '#FEF9C3' : '#F8FAFC';
        ctx.beginPath();
        ctx.arc(moonX - 5, moonY - 5, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft Drifting Clouds
      for (let c = 0; c < 6; c++) {
        const cx = ((c * 290 - t * (14 + (c % 2) * 10)) % (W + 320) + (W + 320)) % (W + 320) - 220;
        const cy = 96 + (c % 3) * 52;
        ctx.fillStyle = isWarmSky ? 'rgba(75, 26, 28, 0.45)' : 'rgba(30, 41, 59, 0.42)';
        ctx.beginPath();
        ctx.ellipse(cx + 80, cy, 96, 18, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 125, cy - 10, 58, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // ===== BEAT-SPECIFIC SCENES =====
      if (beat.id === 'prologue_1_intro') {
        if (shotIndex === 0) {
          // SHOT 0: Colossal Portal of Darkness lying FLAT HORIZONTALLY in the mid-ocean!
          const waterY = 420;
          drawWaterPlane(ctx, waterY, '#081830', '#030812', t, 'rgba(147, 51, 234, 0.22)', 4);

          const portalX = 430;
          const portalY = 515;
          drawFlatSeaPortal(ctx, portalX, portalY, 215, 52, t, true);

          // Monsters erupting UPWARD out of the horizontal sea breach & surging right
          const kinds: Array<'winged' | 'crawler' | 'fiend'> = ['winged', 'fiend', 'crawler'];
          for (let m = 0; m < 10; m++) {
            const prog = (t * 0.36 + m * 0.12) % 1;
            const mx = portalX - 20 + prog * 790;
            const arcY =
              m % 3 === 0
                ? portalY - 24 - Math.sin(prog * Math.PI) * 210 + ((m % 5) - 2) * 18
                : portalY - 10 - Math.sin(prog * Math.PI) * 95 + prog * 55;
            drawMonster(ctx, mx, arcY, t, kinds[m % 3], 0.8 + (m % 3) * 0.16);
          }
        } else if (shotIndex === 1) {
          // SHOT 1: Flat sea-surface Portal at lower-left spewing monster streams to ALL Continents of Light
          const waterY = 472;
          drawWaterPlane(ctx, waterY, '#091B36', '#040B18', t, 'rgba(56, 189, 248, 0.2)', 3);

          // 1) Solis-Aurelia (Sunlit Golden Citadel)
          ctx.fillStyle = '#334155';
          ctx.fillRect(145, 370, 170, 102);
          ctx.fillStyle = '#B45309';
          ctx.fillRect(212, 275, 42, 95);
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.moveTo(208, 275);
          ctx.lineTo(233, 232);
          ctx.lineTo(258, 275);
          ctx.closePath();
          ctx.fill();

          // 2) Aetheris (Floating Sky-Spires)
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(410, 265);
          ctx.lineTo(545, 265);
          ctx.lineTo(510, 305);
          ctx.lineTo(445, 305);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#64748B';
          ctx.fillRect(462, 192, 32, 73);
          ctx.beginPath();
          ctx.moveTo(458, 192);
          ctx.lineTo(478, 155);
          ctx.lineTo(498, 192);
          ctx.closePath();
          ctx.fill();

          // 3) Terravora (Red-Rock Mesa & Stepped Ziggurat)
          ctx.fillStyle = '#7C2D12';
          ctx.beginPath();
          ctx.moveTo(645, 472);
          ctx.lineTo(680, 365);
          ctx.lineTo(845, 365);
          ctx.lineTo(875, 472);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#9A3412';
          ctx.fillRect(710, 325, 100, 40);
          ctx.fillStyle = '#B45309';
          ctx.fillRect(732, 298, 56, 27);

          // 4) Pyrothar (Volcanic Peaks)
          ctx.fillStyle = '#451A1A';
          ctx.beginPath();
          ctx.moveTo(885, 472);
          ctx.lineTo(980, 278);
          ctx.lineTo(1075, 472);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.arc(980, 282, 14, 0, Math.PI * 2);
          ctx.fill();

          // 5) Pelagos (Coastal Bastion Right)
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(1085, 385, 165, 87);
          ctx.fillStyle = '#475569';
          ctx.fillRect(1148, 320, 36, 65);
          drawGlow(ctx, 1166, 314, 26, 'rgba(251, 191, 36, 0.55)');
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(1166, 314, 7, 0, Math.PI * 2);
          ctx.fill();

          // Flat Portal of Darkness lying horizontally in the lower-left sea
          const breachX = 165;
          const breachY = 552;
          drawFlatSeaPortal(ctx, breachX, breachY, 118, 28, t, true);

          const targets = [
            { tx: 233, ty: 310 },
            { tx: 478, ty: 240 },
            { tx: 760, ty: 345 },
            { tx: 980, ty: 335 },
            { tx: 1166, ty: 365 },
          ];
          targets.forEach((tgt, idx) => {
            const p = (t * 0.42 + idx * 0.18 + st * 0.14) % 1;
            const sx = breachX + (tgt.tx - breachX) * p;
            const sy =
              breachY +
              (tgt.ty - breachY) * p -
              Math.sin(p * Math.PI) * (105 + idx * 18);

            ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(breachX, breachY);
            ctx.quadraticCurveTo(
              (breachX + tgt.tx) / 2,
              tgt.ty - 110,
              tgt.tx,
              tgt.ty
            );
            ctx.stroke();

            drawMonster(
              ctx,
              sx,
              sy,
              t,
              idx % 2 === 0 ? 'winged' : 'fiend',
              0.78
            );

            if (st > 0.7 + idx * 0.25) {
              drawGlow(ctx, tgt.tx, tgt.ty - 10, 26, 'rgba(249, 115, 22, 0.65)');
              ctx.fillStyle = '#FDE047';
              ctx.beginPath();
              ctx.arc(tgt.tx, tgt.ty - 10, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        } else if (shotIndex === 2) {
          // SHOT 2: Monsters spread into Pelagos — outer ports darken while Valenport stays golden
          const pan = Math.min(48, st * 11);
          const waterY = 472;
          drawWaterPlane(ctx, waterY, '#08182E', '#040B18', t, 'rgba(56, 189, 248, 0.24)', 3);
          const lit = [st < 0.7, st < 1.5, st < 2.3, true];
          drawVenetianCoast(ctx, pan, waterY, t, lit);

          const cloudEnd = Math.min(820, 180 + st * 175);
          const darkGrad = ctx.createLinearGradient(0, 0, cloudEnd + 90, 0);
          darkGrad.addColorStop(0, 'rgba(10, 14, 26, 0.72)');
          darkGrad.addColorStop(0.8, 'rgba(15, 23, 42, 0.55)');
          darkGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = darkGrad;
          ctx.fillRect(0, 200, cloudEnd + 90, 272);

          for (let m = 0; m < 6; m++) {
            const mx = (m * 165 + st * 140) % 860;
            const my = 240 + ((m * 62) % 140) + Math.sin(t * 5 + m) * 14;
            drawMonster(ctx, mx, my, t, m % 2 === 0 ? 'winged' : 'fiend', 0.85);
          }
        } else if (shotIndex === 3) {
          // SHOT 3: Valenport stands as the last bastion of Pelagos
          const waterY = 485;
          drawWaterPlane(ctx, waterY, '#071426', '#030812', t);

          // Great Valenport Fortress Seawalls & Domes
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(475, waterY - 165, 815, 165);
          ctx.fillStyle = '#475569';
          ctx.fillRect(475, waterY - 180, 815, 15);
          for (let bx = 490; bx < 1265; bx += 46) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(bx, waterY - 196, 26, 16);
          }

          // Twin Chain Tower & Grand Campanile burning warm gold
          ctx.fillStyle = '#334155';
          ctx.fillRect(540, waterY - 285, 72, 285);
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.moveTo(530, waterY - 285);
          ctx.lineTo(576, waterY - 325);
          ctx.lineTo(622, waterY - 285);
          ctx.closePath();
          ctx.fill();
          drawGlow(ctx, 576, waterY - 252, 34, 'rgba(253, 224, 71, 0.5)');
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.roundRect(566, waterY - 266, 20, 28, 5);
          ctx.fill();

          ctx.fillStyle = '#334155';
          ctx.fillRect(870, waterY - 340, 86, 340);
          ctx.fillStyle = '#B91C1C';
          ctx.beginPath();
          ctx.moveTo(858, waterY - 340);
          ctx.lineTo(913, waterY - 392);
          ctx.lineTo(968, waterY - 340);
          ctx.closePath();
          ctx.fill();
          drawGlow(ctx, 913, waterY - 295, 42, 'rgba(254, 240, 138, 0.55)');
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.roundRect(901, waterY - 310, 24, 34, 6);
          ctx.fill();

          // Pelagos Bastion Banner & Seawall Lanterns
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(725, waterY - 255, 6, 75);
          ctx.fillStyle = '#0EA5E9';
          ctx.fillRect(731, waterY - 252, 58, 32);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(745, waterY - 241, 28, 10);

          for (let lx = 595; lx < 1200; lx += 135) {
            drawGlow(ctx, lx, waterY - 150, 24, 'rgba(251, 191, 36, 0.35)');
            ctx.fillStyle = '#FBBF24';
            ctx.beginPath();
            ctx.roundRect(lx - 6, waterY - 160, 12, 18, 3);
            ctx.fill();
          }

          // Monster horde massing outside the seawall
          drawMonster(ctx, 130, waterY - 46, t, 'fiend', 1.1);
          drawMonster(ctx, 255, waterY - 32, t, 'crawler', 1.0);
          drawMonster(ctx, 355, waterY - 62, t, 'fiend', 1.15);
          drawMonster(ctx, 210, 235 + Math.sin(t * 4) * 18, t, 'winged', 1.0);
          drawMonster(ctx, 385, 200 + Math.cos(t * 3.5) * 16, t, 'winged', 0.95);

          // Vesper & Hero on top of the seawall battlements
          drawVesper(ctx, 682, waterY - 236, t, 'amber', false, 0.95);
          drawHero(ctx, 610, waterY - 236, t, heroClass, false, false, 0.95);
        } else {
          // SHOTS 4 & 5: Inside Valenport marble canal & green cistern mist rising
          const groundY = 505;
          drawValenportCanalWall(ctx, Math.min(30, st * 8), groundY);

          // Swirling green Blight cistern mist
          for (let m = 0; m < 10; m++) {
            const mx = (m * 145 + t * 65) % (W + 140) - 70;
            const my = groundY - 16 - Math.abs(Math.sin(t * 2 + m)) * 38;
            drawGlow(ctx, mx, my, 75, 'rgba(74, 222, 128, 0.28)');
          }

          drawMonster(ctx, 880 - Math.sin(t * 2) * 32, groundY - 22, t, 'crawler', 1.15);
          drawMonster(ctx, 1020, groundY - 44, t, 'fiend', 1.15);
          const heroX = shotIndex >= 5 ? 495 + Math.min(82, st * 55) : 456;
          drawVesper(ctx, 352, groundY - 58, t, beat.lanternTone, false, 1.05);
          drawHero(ctx, heroX, groundY - 58, t, heroClass, shotIndex >= 5, true, 1.05);
        }
      } else if (beat.id === 'prologue_2_market') {
        const groundY = 510;
        drawValenportCanalWall(ctx, 18 + st * 6, groundY);

        // Burning Guild Vaults + Corsair banner
        ctx.fillStyle = '#334155';
        ctx.fillRect(845, groundY - 115, 118, 115);
        drawGlow(ctx, 888, groundY - 45, 58, 'rgba(245, 158, 11, 0.55)');
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.roundRect(862, groundY - 54, 54, 54, 4);
        ctx.fill();

        ctx.fillStyle = '#64748B';
        ctx.fillRect(988, groundY - 150, 7, 150);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(995, groundY - 150, 68, 42);
        // Corsair silhouette
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.roundRect(905 + Math.sin(t * 3) * 14, groundY - 62, 32, 62, 6);
        ctx.fill();

        drawVesper(ctx, 295 + Math.min(72, st * 32), groundY - 58, t, 'amber', true, 1.05);
        drawHero(ctx, 425 + Math.min(135, st * 64), groundY - 58, t, heroClass, true, true, 1.05);

        // Rising embers
        for (let e = 0; e < 24; e++) {
          const ex = (e * 87 + t * 88) % W;
          const ey = 610 - ((t * 135 + e * 76) % 520);
          ctx.fillStyle = e % 2 === 0 ? '#F97316' : '#FDE047';
          ctx.beginPath();
          ctx.arc(ex, ey, 3 + (e % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (beat.vignette === 'courtyard') {
        const groundY = 505;
        drawValenportCanalWall(ctx, 10 + st * 4, groundY);

        // Cracked marble fountain spewing green Blight water
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(792, groundY - 72, 148, 72, [8, 8, 0, 0]);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.fillRect(842, groundY - 130, 48, 58);
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.ellipse(866, groundY - 132, 46, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        drawGlow(ctx, 866, groundY - 132, 65, 'rgba(74, 222, 128, 0.35)');
        for (let d = 0; d < 10; d++) {
          const dx = 810 + ((d * 28) % 120);
          const dy = groundY - 140 - Math.abs(Math.sin(t * 5 + d)) * 55;
          ctx.fillStyle = '#4ADE80';
          ctx.beginPath();
          ctx.arc(dx, dy, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        drawMonster(ctx, 745 - Math.sin(t * 2.5) * 24, groundY - 26, t, 'crawler', 1.2);
        drawMonster(ctx, 985, groundY - 40, t, 'fiend', 1.15);
        drawVesper(ctx, 305, groundY - 58, t, 'amber', false, 1.05);
        drawHero(
          ctx,
          432 + (shotIndex >= 1 ? 56 : 0),
          groundY - 58,
          t,
          heroClass,
          shotIndex >= 1,
          true,
          1.05
        );
      } else if (beat.vignette === 'outskirts') {
        const seaY = 525;
        drawWaterPlane(ctx, seaY, '#071426', '#030812', t);

        // Stepped stone aqueduct descending right
        for (let s = 0; s < 6; s++) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, 415 + s * 24, 700 - s * 64, 30);
          ctx.fillStyle = '#475569';
          ctx.fillRect(0, 415 + s * 24, 700 - s * 64, 6);
        }

        // Far enemy flagship approaching across bay
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(945, seaY - 62);
        ctx.lineTo(1165, seaY - 62);
        ctx.lineTo(1140, seaY);
        ctx.lineTo(960, seaY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(1040, seaY - 145, 10, 84);
        drawGlow(ctx, 962, seaY - 48, 28, 'rgba(56, 189, 248, 0.5)');
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(962, seaY - 48, 8, 0, Math.PI * 2);
        ctx.fill();

        drawMonster(ctx, 730, 488, t, 'fiend', 1.1);
        drawMonster(ctx, 835, 502, t, 'crawler', 1.0);
        drawVesper(ctx, 256, 356, t, 'amber', false, 1.0);
        drawHero(ctx, 368 + Math.min(80, st * 32), 356, t, heroClass, true, true, 1.0);
      } else if (beat.id === 'prologue_5_port_pre' || beat.id === 'prologue_5_port_post') {
        const waterY = 495;
        drawWaterPlane(ctx, waterY, '#071426', '#030812', t);

        // Twin Golden Horn chain towers
        [120, 1040].forEach((tx, idx) => {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(tx, waterY - 230, 96, 230);
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.moveTo(tx - 10, waterY - 230);
          ctx.lineTo(tx + 48, waterY - 266);
          ctx.lineTo(tx + 106, waterY - 230);
          ctx.closePath();
          ctx.fill();
          if (idx === 0) {
            drawGlow(ctx, tx + 48, waterY - 188, 32, 'rgba(251, 191, 36, 0.45)');
            ctx.fillStyle = '#FBBF24';
            ctx.beginPath();
            ctx.roundRect(tx + 40, waterY - 204, 16, 28, 4);
            ctx.fill();
          }
        });

        // Iron Sea-Chain
        const isPost = beat.id === 'prologue_5_port_post';
        ctx.strokeStyle = isPost ? '#FDE047' : '#94A3B8';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(216, waterY - 56);
        ctx.quadraticCurveTo(628, waterY - (isPost ? 42 : 20), 1040, waterY - 56);
        ctx.stroke();

        if (!isPost) {
          // Massive dark siege-ship with cold cyan fire prow roaring left
          const shipX = 960 - Math.min(368, st * 152);
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.moveTo(shipX - 56, waterY - 64);
          ctx.lineTo(shipX + 350, waterY - 96);
          ctx.lineTo(shipX + 325, waterY);
          ctx.lineTo(shipX - 18, waterY);
          ctx.closePath();
          ctx.fill();

          // Cold cyan fire prow
          const fFlick = Math.sin(t * 24) * 12;
          drawGlow(ctx, shipX - 66 - fFlick, waterY - 56, 64, 'rgba(14, 165, 233, 0.55)');
          ctx.fillStyle = '#0EA5E9';
          ctx.beginPath();
          ctx.arc(shipX - 64 - fFlick * 0.5, waterY - 54, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#BAE6FD';
          ctx.beginPath();
          ctx.arc(shipX - 58, waterY - 54, 13, 0, Math.PI * 2);
          ctx.fill();

          // Siegebreaker silhouette on bow + dark sail
          ctx.fillStyle = '#090D16';
          ctx.beginPath();
          ctx.roundRect(shipX + 24, waterY - 184, 64, 88, 12);
          ctx.fill();
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(shipX + 36, waterY - 190, 9, 0, Math.PI * 2);
          ctx.arc(shipX + 76, waterY - 190, 9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#334155';
          ctx.fillRect(shipX + 168, waterY - 272, 14, 176);
          ctx.fillStyle = '#1E1B4B';
          ctx.beginPath();
          ctx.moveTo(shipX + 104, waterY - 250);
          ctx.quadraticCurveTo(shipX + 175, waterY - 265, shipX + 236, waterY - 248);
          ctx.lineTo(shipX + 225, waterY - 152);
          ctx.lineTo(shipX + 112, waterY - 152);
          ctx.closePath();
          ctx.fill();
        } else {
          const flash = Math.max(0, 1 - st * 1.8);
          if (flash > 0) {
            ctx.fillStyle = `rgba(254, 240, 138, ${(flash * 0.5).toFixed(2)})`;
            ctx.fillRect(0, 0, W, H);
          }
          // Sinking hull shards
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.moveTo(735, waterY - 30 + Math.min(48, st * 16));
          ctx.lineTo(925, waterY - 18 + Math.min(48, st * 16));
          ctx.lineTo(905, waterY + 28);
          ctx.lineTo(750, waterY + 28);
          ctx.closePath();
          ctx.fill();

          // Stone quay foreground & Pelagos banner
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, waterY - 32, 395, 255);
          ctx.fillStyle = '#475569';
          ctx.fillRect(0, waterY - 32, 395, 8);

          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(352, waterY - 176, 8, 144);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(360, waterY - 172, 72, 40);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(376, waterY - 160, 34, 14);

          drawVesper(ctx, 192, waterY - 90, t, 'cyan', false, 1.05);
          drawHero(ctx, 282, waterY - 90, t, heroClass, false, true, 1.05);
        }
      } else if (beat.vignette === 'lighthouse') {
        const seaY = 505;
        drawWaterPlane(ctx, seaY, '#081526', '#030812', t);

        // Rocky cliff right + crooked lighthouse
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.moveTo(840, H);
        ctx.lineTo(860, 355);
        ctx.lineTo(1280, 340);
        ctx.lineTo(1280, H);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.fillRect(992, 136, 72, 224);
        ctx.fillStyle = '#475569';
        ctx.fillRect(980, 112, 96, 24);

        const isBlackBeam = beat.id === 'act1_i1_intro' && shotIndex === 0;
        const sweep = Math.sin(t * 1.4) * 72;
        const beamGrad = ctx.createLinearGradient(992, 128, 60, 340 + sweep);
        beamGrad.addColorStop(0, isBlackBeam ? 'rgba(139, 92, 246, 0.55)' : 'rgba(251, 191, 36, 0.52)');
        beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(992, 128);
        ctx.lineTo(60, 270 + sweep);
        ctx.lineTo(60, 415 + sweep);
        ctx.closePath();
        ctx.fill();

        // Marching expedition foreground
        ctx.fillStyle = '#172033';
        ctx.fillRect(0, 476, 660, 244);
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 476, 660, 8);
        drawVesper(ctx, 224 + st * 40, 418, t, beat.lanternTone, true, 1.05);
        drawHero(ctx, 336 + st * 40, 418, t, heroClass, true, true, 1.05);

        // Diagonal storm rain
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2;
        for (let r = 0; r < 38; r++) {
          const rx = ((r * 147 - t * 380) % W + W) % W;
          const ry = (r * 113 + t * 560) % H;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 10, ry + 26);
          ctx.stroke();
        }
      } else if (beat.vignette === 'frost_spire') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 520, W, 200);

        // Jagged snow-dusted mountain peaks
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.moveTo(160, 540);
        ctx.lineTo(540, 145);
        ctx.lineTo(920, 540);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(600, 540);
        ctx.lineTo(960, 205);
        ctx.lineTo(1280, 540);
        ctx.closePath();
        ctx.fill();

        // Cracked glowing rune fissure
        drawGlow(ctx, 540, 325, 85, 'rgba(56, 189, 248, 0.35)');
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(540, 215);
        ctx.lineTo(532, 315);
        ctx.lineTo(548, 370);
        ctx.lineTo(536, 445);
        ctx.stroke();
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 3;
        ctx.stroke();

        drawVesper(ctx, 360, 462, t, 'violet', false, 1.05);
        drawHero(ctx, 448, 462, t, heroClass, false, true, 1.05);

        // Falling snow
        for (let s = 0; s < 38; s++) {
          const sx = (s * 163 + t * 72) % W;
          const sy = (s * 91 + t * 120) % H;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
          ctx.beginPath();
          ctx.arc(sx, sy, 3 + (s % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (beat.vignette === 'abyss_rift') {
        ctx.fillStyle = '#090D16';
        ctx.fillRect(0, 520, W, 200);

        const riftX = 850;
        const seamW = shotIndex >= 1 ? 56 + Math.sin(t * 16) * 12 : 28;
        drawGlow(ctx, riftX, 310, 180, 'rgba(147, 51, 234, 0.45)');

        // Jagged violet-magenta seam tear
        ctx.fillStyle = '#4C1D95';
        ctx.beginPath();
        ctx.moveTo(riftX, 88);
        ctx.lineTo(riftX + seamW * 0.9, 240);
        ctx.lineTo(riftX + seamW * 0.6, 410);
        ctx.lineTo(riftX, 535);
        ctx.lineTo(riftX - seamW * 0.6, 405);
        ctx.lineTo(riftX - seamW * 0.9, 235);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#E879F9';
        ctx.beginPath();
        ctx.moveTo(riftX, 110);
        ctx.lineTo(riftX + seamW * 0.5, 250);
        ctx.lineTo(riftX + seamW * 0.35, 405);
        ctx.lineTo(riftX, 515);
        ctx.lineTo(riftX - seamW * 0.35, 400);
        ctx.lineTo(riftX - seamW * 0.5, 245);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FDF4FF';
        ctx.fillRect(riftX - 5, 136, 10, 360);

        // Crimson-pink eastward escaped thread sparks
        for (let i = 0; i < 9; i++) {
          const tx = riftX + i * 54 + ((t * 180) % 54);
          ctx.fillStyle = '#F43F5E';
          ctx.fillRect(tx, 310 + ((i % 2) * 14), 32, 6);
        }

        // Malakor silhouette (leaping into rift on shot 1)
        const malX = shotIndex >= 1 ? Math.min(riftX - 8, 712 + st * 168) : 696;
        if (malX < riftX + 8) {
          ctx.fillStyle = '#1E1B4B';
          ctx.beginPath();
          ctx.roundRect(malX, 408, 56, 112, 12);
          ctx.fill();
          ctx.fillStyle = '#F472B6';
          ctx.fillRect(malX + 8, 384, 12, 24);
          ctx.fillRect(malX + 36, 384, 12, 24);
          ctx.fillStyle = '#FDF4FF';
          ctx.fillRect(malX + 16, 424, 24, 14);
        }

        drawVesper(ctx, 305, 462, t, 'violet', false, 1.05);
        drawHero(ctx, 408, 462, t, heroClass, false, true, 1.05);
      } else if (beat.vignette === 'cinder_harbor') {
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 515, W, 205);
        ctx.fillStyle = '#050814';
        ctx.fillRect(680, 500, 600, 220);

        // Burning iron furnace wall
        drawGlow(ctx, 725, 390, 145, 'rgba(249, 115, 22, 0.35)');
        ctx.fillStyle = '#27272A';
        ctx.fillRect(688, 295, 72, 248);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(672, 280, 104, 24);
        ctx.fillStyle = '#FB7185';
        ctx.fillRect(704, 344, 40, 175);

        // Pyra silhouette atop rampart
        ctx.fillStyle = '#450A0A';
        ctx.beginPath();
        ctx.roundRect(696, 184, 56, 96, 10);
        ctx.fill();
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(704, 160, 12, 24);
        ctx.fillRect(732, 160, 12, 24);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(712, 200, 24, 8);

        drawVesper(ctx, 305, 456, t, 'cyan', false, 1.05);
        drawHero(ctx, 416, 456, t, heroClass, false, true, 1.05);

        for (let e = 0; e < 28; e++) {
          const ex = 560 + ((e * 68 + t * 100) % 680);
          const ey = 560 - ((t * 168 + e * 68) % 480);
          ctx.fillStyle = e % 3 === 0 ? '#FEF08A' : '#F97316';
          ctx.beginPath();
          ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (beat.vignette === 'drowned_crown') {
        const seaY = 478;
        drawWaterPlane(ctx, seaY, '#040814', '#02040A', t, 'rgba(56, 189, 248, 0.3)', 8);

        if (beat.id === 'act1_thalassa_pre') {
          const riseY = 324 + Math.sin(t * 2) * 8;
          drawGlow(ctx, 848, riseY + 40, 130, 'rgba(192, 132, 252, 0.35)');
          // Violet silk threads stretching into upper storm
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.6)';
          ctx.lineWidth = 2.5;
          for (let s = -2; s <= 2; s++) {
            ctx.beginPath();
            ctx.moveTo(848 + s * 40, 0);
            ctx.lineTo(848 + s * 22, riseY);
            ctx.stroke();
          }

          // Thalassa silhouette & tri-crown
          ctx.fillStyle = '#1E1B4B';
          ctx.beginPath();
          ctx.roundRect(792, riseY, 112, 176, 18);
          ctx.fill();
          ctx.fillStyle = '#C084FC';
          ctx.beginPath();
          ctx.moveTo(800, riseY);
          ctx.lineTo(810, riseY - 40);
          ctx.lineTo(824, riseY);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(872, riseY);
          ctx.lineTo(886, riseY - 40);
          ctx.lineTo(896, riseY);
          ctx.fill();
          ctx.fillStyle = '#E879F9';
          ctx.beginPath();
          ctx.moveTo(834, riseY);
          ctx.lineTo(848, riseY - 56);
          ctx.lineTo(862, riseY);
          ctx.fill();
          ctx.fillStyle = '#F5D0FE';
          ctx.fillRect(828, riseY + 32, 40, 7);
        } else {
          // Empty Guild chest & fallen charts quay
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, 505, 520, 215);
          ctx.fillStyle = '#78350F';
          ctx.beginPath();
          ctx.roundRect(96, 448, 64, 56, 6);
          ctx.fill();
          ctx.fillStyle = '#FBBF24';
          ctx.fillRect(104, 456, 48, 8);
        }
        drawVesper(ctx, 256, 438, t, 'violet', false, 1.05);
        drawHero(ctx, 360, 438, t, heroClass, false, true, 1.05);
      } else {
        // 'storm_wall' — Obsidian sea + parted eastern storm revealing Terravora Petra cliffs & ziggurat
        const seaY = 505;
        drawWaterPlane(ctx, seaY, '#050814', '#02040A', t, 'rgba(245, 158, 11, 0.2)', 2);

        const wallOpen = Math.min(1, st * 0.45);
        // Rose sandstone cliff & stepped sun-stone ziggurat
        ctx.fillStyle = '#5C2B22';
        ctx.beginPath();
        ctx.moveTo(820, seaY);
        ctx.lineTo(865, 375);
        ctx.lineTo(1280, 365);
        ctx.lineTo(1280, seaY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#78350F';
        ctx.fillRect(904, 336, 168, 40);
        ctx.fillStyle = '#92400E';
        ctx.fillRect(928, 304, 120, 32);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(952, 276, 72, 28);

        // Amber lightning flash
        if (Math.sin(t * 7) > 0.72) {
          drawGlow(ctx, 988, 220, 120, 'rgba(253, 224, 71, 0.35)');
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(985, 56);
          ctx.lineTo(976, 175);
          ctx.lineTo(1008, 195);
          ctx.lineTo(992, 290);
          ctx.stroke();
        }

        // Parting dark storm curtains
        ctx.fillStyle = '#0B0F1C';
        ctx.fillRect(640, 110, 210 * (1 - wallOpen), 395);
        ctx.fillRect(1070 + 210 * wallOpen, 110, 240, 395);

        // Hero & Vesper on Solstice seawall
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, 480, 448, 240);
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, 480, 448, 8);
        drawVesper(ctx, 192, 418, t, 'violet', false, 1.05);
        drawHero(ctx, 296, 418, t, heroClass, false, true, 1.05);
      }

      ctx.restore();

      // Widescreen Cinema Letterbox Bars (crisp borders inside 1280x720)
      ctx.fillStyle = '#05070C';
      ctx.fillRect(0, 0, W, 56);
      ctx.fillRect(0, H - 116, W, 116);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.fillRect(0, 56, W, 2);
      ctx.fillRect(0, H - 118, W, 2);

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [beat.id, beat.lanternTone, beat.vignette, heroClass, paused, shotIndex]);

  const speakerColor =
    speakerKind === 'vesper'
      ? beat.lanternTone === 'violet'
        ? 'text-fuchsia-300'
        : beat.lanternTone === 'cyan'
        ? 'text-sky-300'
        : 'text-amber-300'
      : speakerKind === 'enemy'
      ? 'text-rose-300'
      : speakerKind === 'hero'
      ? 'text-[#B9D86A]'
      : 'text-slate-300';

  return (
    <div className="relative w-full aspect-video bg-[#05070C] overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="w-full h-full block"
      />
      {/* Top-left subtle beat stamp inside upper letterbox */}
      <div className="absolute top-1.5 left-3 right-3 flex items-center justify-between text-[10px] font-pixel tracking-wide pointer-events-none">
        <span className="text-amber-300/95 font-bold truncate">
          {beat.title} · {beat.subtitle}
        </span>
      </div>
      {/* Bottom minimal cinematic caption inside lower letterbox */}
      <div className="absolute bottom-1.5 left-3 right-3 flex items-center gap-2 pointer-events-none">
        <span className={`text-[10px] sm:text-xs font-extrabold font-pixel shrink-0 ${speakerColor}`}>
          {speakerLabel}:
        </span>
        <span className="text-[11px] sm:text-xs text-slate-100 leading-tight line-clamp-2">
          {caption}
        </span>
      </div>
    </div>
  );
};
