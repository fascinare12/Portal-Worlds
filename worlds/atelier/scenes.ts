/**
 * Pictures to paint from, for anyone who has no photograph to hand. They are
 * drawn here, plainly, in the smooth way a camera sees: no brush strokes,
 * true shadows, black where it is dark. The painting is done afterwards.
 *
 * The subjects are the Impressionists' own kinds of subject (a pond, stacks
 * in a field, a harbour, a church front, a night sky) and copy no painting.
 */
export interface Scene {
  id: string;
  name: string;
  draw(g: CanvasRenderingContext2D, w: number, h: number): void;
}

type G = CanvasRenderingContext2D;
function sky(g: G, w: number, h: number, stops: [number, string][]): void {
  const grad = g.createLinearGradient(0, 0, 0, h);
  for (const [at, c] of stops) grad.addColorStop(at, c);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}
function blob(g: G, x: number, y: number, rx: number, ry: number, colour: string, turn = 0): void {
  g.fillStyle = colour;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  g.fill();
}
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
/** A soft-edged patch, for mist, glow and shade. */
function glow(g: G, x: number, y: number, r: number, colour: string): void {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, colour);
  grad.addColorStop(1, colour.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

export const SCENES: Scene[] = [
  {
    id: 'pond',
    name: 'The lily pond',
    draw(g, w, h) {
      const r = seeded(11);
      sky(g, w, h, [[0, '#2f5a3a'], [0.3, '#3f7448'], [0.34, '#5e9a8a'], [1, '#2c5f73']]);
      // The far bank: willows and reeds, and their reflections.
      for (let i = 0; i < 60; i++) blob(g, r() * w, h * (0.05 + r() * 0.26), 40 + r() * 70, 30 + r() * 50, `rgb(${30 + r() * 40},${80 + r() * 70},${40 + r() * 40})`);
      for (let i = 0; i < 40; i++) blob(g, r() * w, h * (0.36 + r() * 0.2), 50 + r() * 70, 14 + r() * 22, `rgba(${30 + r() * 40},${90 + r() * 60},${70 + r() * 40},0.5)`);
      // Sky in the water.
      for (let i = 0; i < 14; i++) glow(g, r() * w, h * (0.45 + r() * 0.5), 90 + r() * 120, 'rgba(190, 215, 235, 0.3)');
      // A footbridge, and its shadow on the water.
      g.strokeStyle = '#3d6b4f';
      g.lineWidth = h * 0.022;
      g.beginPath();
      g.moveTo(w * 0.12, h * 0.36);
      g.quadraticCurveTo(w * 0.5, h * 0.2, w * 0.88, h * 0.36);
      g.stroke();
      g.lineWidth = h * 0.012;
      g.beginPath();
      g.moveTo(w * 0.12, h * 0.31);
      g.quadraticCurveTo(w * 0.5, h * 0.15, w * 0.88, h * 0.31);
      g.stroke();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = w * (0.12 + 0.76 * t);
        const y = h * (0.36 - 0.16 * 4 * t * (1 - t) * 0.5);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y - h * 0.05);
        g.stroke();
      }
      // Lily pads, in drifts, with flowers.
      for (let i = 0; i < 46; i++) {
        const y = h * (0.5 + r() * 0.47);
        const scale = 0.4 + ((y / h - 0.5) / 0.5) * 0.9;
        const x = r() * w;
        blob(g, x, y, 42 * scale, 13 * scale, `rgb(${60 + r() * 40},${130 + r() * 50},${70 + r() * 30})`);
        blob(g, x - 8 * scale, y - 2 * scale, 30 * scale, 8 * scale, 'rgba(150, 200, 120, 0.5)');
        if (r() < 0.45) {
          blob(g, x + 6 * scale, y - 6 * scale, 11 * scale, 8 * scale, r() < 0.5 ? '#f6d7e2' : '#f3a9c0');
          blob(g, x + 6 * scale, y - 7 * scale, 5 * scale, 4 * scale, '#f6e27a');
        }
      }
    },
  },
  {
    id: 'stacks',
    name: 'Stacks in a field',
    draw(g, w, h) {
      const r = seeded(5);
      sky(g, w, h, [[0, '#8fb8e0'], [0.45, '#dbe7ee'], [0.46, '#7c8f5a'], [0.56, '#c9b35a'], [1, '#b9963f']]);
      // A line of poplars and hills at the far edge of the field.
      for (let i = 0; i < 30; i++) blob(g, r() * w, h * (0.4 + r() * 0.05), 30 + r() * 40, 20 + r() * 24, `rgb(${70 + r() * 30},${100 + r() * 40},${90 + r() * 40})`);
      for (let i = 0; i < 9; i++) blob(g, w * (0.05 + i * 0.115) + r() * 20, h * 0.36, 9, 44 + r() * 20, '#3f6a4a');
      // Stubble.
      g.strokeStyle = 'rgba(120, 90, 30, 0.35)';
      g.lineWidth = 2;
      for (let i = 0; i < 500; i++) {
        const x = r() * w;
        const y = h * (0.52 + r() * 0.48);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 3, y - 8 - r() * 8);
        g.stroke();
      }
      // Two stacks, each lit on the left and dark on the right, throwing long shadows.
      for (const [cx, cy, s] of [[w * 0.36, h * 0.66, 1], [w * 0.72, h * 0.6, 0.7]]) {
        g.fillStyle = 'rgba(40, 30, 20, 0.55)';
        g.beginPath();
        g.ellipse(cx + 150 * s, cy + 78 * s, 210 * s, 26 * s, 0, 0, Math.PI * 2);
        g.fill();
        const body = g.createLinearGradient(cx - 120 * s, 0, cx + 120 * s, 0);
        body.addColorStop(0, '#e9c46a');
        body.addColorStop(0.55, '#b9823a');
        body.addColorStop(1, '#4a3320');
        g.fillStyle = body;
        g.beginPath();
        g.moveTo(cx - 118 * s, cy + 80 * s);
        g.lineTo(cx - 112 * s, cy - 10 * s);
        g.quadraticCurveTo(cx, cy - 170 * s, cx + 112 * s, cy - 10 * s);
        g.lineTo(cx + 118 * s, cy + 80 * s);
        g.closePath();
        g.fill();
      }
      for (let i = 0; i < 6; i++) blob(g, r() * w, h * (0.06 + r() * 0.2), 70 + r() * 80, 16 + r() * 14, 'rgba(255,255,255,0.75)');
    },
  },
  {
    id: 'poppies',
    name: 'Poppies on a hill',
    draw(g, w, h) {
      const r = seeded(23);
      sky(g, w, h, [[0, '#7fb2e3'], [0.4, '#cfe3f0'], [1, '#cfe3f0']]);
      for (let i = 0; i < 9; i++) blob(g, r() * w, h * (0.05 + r() * 0.22), 90 + r() * 90, 22 + r() * 22, 'rgba(255,255,255,0.85)');
      // The hill, and trees along its top.
      g.fillStyle = '#6f9f4e';
      g.beginPath();
      g.moveTo(0, h * 0.5);
      g.quadraticCurveTo(w * 0.45, h * 0.3, w, h * 0.46);
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.fill();
      for (let i = 0; i < 16; i++) {
        const x = w * (0.02 + i * 0.065);
        const y = h * (0.47 - 0.15 * Math.sin((x / w) * Math.PI) * 0.9);
        blob(g, x, y - 26, 30 + r() * 22, 34 + r() * 22, `rgb(${40 + r() * 30},${90 + r() * 40},${50 + r() * 20})`);
        blob(g, x + 10, y - 20, 18, 24, 'rgba(20, 40, 24, 0.5)');
      }
      // A house with a red roof.
      g.fillStyle = '#efe6d2';
      g.fillRect(w * 0.7, h * 0.33, w * 0.1, h * 0.07);
      g.fillStyle = '#b9523f';
      g.beginPath();
      g.moveTo(w * 0.69, h * 0.33);
      g.lineTo(w * 0.75, h * 0.28);
      g.lineTo(w * 0.81, h * 0.33);
      g.fill();
      // Long grass, darker in the hollow, and the poppies: small far off, large close to.
      for (let i = 0; i < 26; i++) glow(g, r() * w, h * (0.55 + r() * 0.45), 80 + r() * 120, r() < 0.5 ? 'rgba(40, 80, 30, 0.35)' : 'rgba(170, 200, 90, 0.35)');
      for (let i = 0; i < 520; i++) {
        const y = h * (0.5 + r() * r() * 0.5);
        const s = 0.25 + ((y / h - 0.5) / 0.5) * 1.5;
        const x = r() * w;
        if (y < h * 0.5 - 0.15 * h * Math.sin((x / w) * Math.PI) * 0.3) continue;
        blob(g, x, y, 7 * s, 5.5 * s, r() < 0.8 ? '#d83a2e' : '#f06a3c');
        if (s > 0.9) blob(g, x, y, 2 * s, 1.6 * s, '#2a1a1a');
      }
      // Two figures with a parasol.
      blob(g, w * 0.3, h * 0.72, 16, 34, '#34425e');
      blob(g, w * 0.3, h * 0.66, 9, 9, '#e3b58a');
      blob(g, w * 0.3, h * 0.62, 30, 9, '#e9eef2');
      blob(g, w * 0.36, h * 0.76, 10, 20, '#f0f0ea');
      blob(g, w * 0.36, h * 0.725, 7, 7, '#e3b58a');
    },
  },
  {
    id: 'harbour',
    name: 'The harbour at sunrise',
    draw(g, w, h) {
      const r = seeded(31);
      sky(g, w, h, [[0, '#6f8fa6'], [0.35, '#a9a9b4'], [0.5, '#c79f97'], [0.52, '#7f95a3'], [1, '#4f6f86']]);
      for (let i = 0; i < 20; i++) glow(g, r() * w, h * (0.1 + r() * 0.35), 120 + r() * 140, 'rgba(210, 200, 205, 0.28)');
      // Cranes, masts and chimneys through the mist.
      g.fillStyle = 'rgba(70, 90, 110, 0.7)';
      for (let i = 0; i < 26; i++) {
        const x = r() * w;
        const tall = h * (0.05 + r() * 0.2);
        g.fillRect(x, h * 0.5 - tall, 3 + r() * 5, tall);
        if (r() < 0.4) g.fillRect(x - 20, h * 0.5 - tall + 8, 44, 3);
      }
      g.fillRect(0, h * 0.485, w, h * 0.025);
      // The sun, low, and its road across the water.
      blob(g, w * 0.62, h * 0.3, 26, 26, '#f2683a');
      glow(g, w * 0.62, h * 0.3, 110, 'rgba(242, 130, 80, 0.45)');
      for (let i = 0; i < 26; i++) {
        const y = h * (0.54 + i * 0.017);
        blob(g, w * 0.62 + (r() - 0.5) * (10 + i * 5), y, 22 + r() * 26, 3.2, 'rgba(242, 120, 70, 0.85)');
      }
      // Ripples.
      for (let i = 0; i < 160; i++) blob(g, r() * w, h * (0.54 + r() * 0.46), 20 + r() * 40, 2.2, r() < 0.5 ? 'rgba(40, 60, 80, 0.4)' : 'rgba(190, 205, 215, 0.35)');
      // Three small boats, dark against the light.
      for (const [x, y, s] of [[w * 0.48, h * 0.72, 1], [w * 0.3, h * 0.62, 0.6], [w * 0.2, h * 0.58, 0.4]]) {
        g.fillStyle = '#1e2a36';
        g.beginPath();
        g.ellipse(x, y, 60 * s, 10 * s, 0, 0, Math.PI * 2);
        g.fill();
        g.fillRect(x - 6 * s, y - 44 * s, 12 * s, 40 * s);
        blob(g, x, y - 50 * s, 9 * s, 9 * s, '#1e2a36');
        blob(g, x, y + 14 * s, 50 * s, 5 * s, 'rgba(20, 30, 40, 0.5)');
      }
    },
  },
  {
    id: 'church',
    name: 'The church front',
    draw(g, w, h) {
      const r = seeded(47);
      sky(g, w, h, [[0, '#86aede'], [1, '#c9dcec']]);
      // The front: a wall of pale stone, lit from the left.
      const stone = g.createLinearGradient(w * 0.1, 0, w * 0.9, 0);
      stone.addColorStop(0, '#e6d9bf');
      stone.addColorStop(0.6, '#cdbd9e');
      stone.addColorStop(1, '#9d8f79');
      g.fillStyle = stone;
      g.fillRect(w * 0.12, h * 0.2, w * 0.76, h * 0.8);
      // Two towers, the left the taller.
      g.fillRect(w * 0.12, h * 0.02, w * 0.2, h * 0.2);
      g.fillRect(w * 0.68, h * 0.08, w * 0.2, h * 0.14);
      const arch = (x: number, y: number, aw: number, ah: number, deep: string) => {
        g.fillStyle = deep;
        g.beginPath();
        g.moveTo(x - aw / 2, y);
        g.lineTo(x - aw / 2, y - ah * 0.55);
        g.quadraticCurveTo(x - aw / 2, y - ah, x, y - ah);
        g.quadraticCurveTo(x + aw / 2, y - ah, x + aw / 2, y - ah * 0.55);
        g.lineTo(x + aw / 2, y);
        g.fill();
      };
      // Three doors, each set back in arch within arch.
      for (const [x, aw, ah] of [[w * 0.5, w * 0.22, h * 0.5], [w * 0.24, w * 0.14, h * 0.36], [w * 0.76, w * 0.14, h * 0.36]]) {
        arch(x, h, aw * 1.25, ah * 1.12, '#a8997f');
        arch(x, h, aw, ah, '#6b5d4c');
        arch(x, h, aw * 0.7, ah * 0.84, '#2e2620');
      }
      // The rose window, and a row of statues in their niches.
      blob(g, w * 0.5, h * 0.3, w * 0.075, w * 0.075, '#5c5042');
      blob(g, w * 0.5, h * 0.3, w * 0.055, w * 0.055, '#27304a');
      for (let i = 0; i < 12; i++) {
        g.strokeStyle = '#9d8f79';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(w * 0.5, h * 0.3);
        g.lineTo(w * 0.5 + Math.cos((i / 12) * 6.283) * w * 0.055, h * 0.3 + Math.sin((i / 12) * 6.283) * w * 0.055);
        g.stroke();
      }
      for (let i = 0; i < 11; i++) arch(w * (0.17 + i * 0.066), h * 0.47, w * 0.04, h * 0.1, '#7d6f5c');
      // Carving: small lights and darks all over the stone.
      for (let i = 0; i < 700; i++) {
        const x = w * (0.12 + r() * 0.76);
        const y = h * (0.03 + r() * 0.97);
        if (y < h * 0.2 && x > w * 0.32 && x < w * 0.68) continue;
        g.fillStyle = r() < 0.5 ? 'rgba(60, 50, 40, 0.22)' : 'rgba(255, 245, 225, 0.25)';
        g.fillRect(x, y, 3 + r() * 8, 6 + r() * 14);
      }
      // The shadow that the right-hand houses throw across the foot of it.
      g.fillStyle = 'rgba(30, 30, 50, 0.35)';
      g.beginPath();
      g.moveTo(w, h * 0.4);
      g.lineTo(w * 0.62, h);
      g.lineTo(w, h);
      g.fill();
    },
  },
  {
    id: 'night',
    name: 'A village at night',
    draw(g, w, h) {
      const r = seeded(61);
      sky(g, w, h, [[0, '#101a44'], [0.6, '#27418a'], [0.72, '#3d5a9a'], [1, '#182446']]);
      // Stars, each with its halo, and a moon.
      for (let i = 0; i < 11; i++) {
        const x = w * (0.08 + r() * 0.84);
        const y = h * (0.05 + r() * 0.45);
        glow(g, x, y, 34 + r() * 26, 'rgba(250, 240, 170, 0.5)');
        blob(g, x, y, 6, 6, '#fff6c0');
      }
      glow(g, w * 0.84, h * 0.14, 90, 'rgba(250, 220, 120, 0.6)');
      blob(g, w * 0.84, h * 0.14, 30, 30, '#f7d154');
      // Hills.
      g.fillStyle = '#1c2f5e';
      g.beginPath();
      g.moveTo(0, h * 0.66);
      g.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.55, h * 0.64);
      g.quadraticCurveTo(w * 0.8, h * 0.54, w, h * 0.66);
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.fill();
      // The village: dark houses, lit windows, a spire.
      for (let i = 0; i < 16; i++) {
        const x = w * (0.26 + i * 0.045);
        const y = h * (0.72 + r() * 0.1);
        const s = 26 + r() * 22;
        g.fillStyle = '#16203c';
        g.fillRect(x, y, s, s * 0.8);
        g.beginPath();
        g.moveTo(x - 4, y);
        g.lineTo(x + s / 2, y - s * 0.5);
        g.lineTo(x + s + 4, y);
        g.fill();
        if (r() < 0.8) {
          g.fillStyle = '#f2b632';
          g.fillRect(x + s * 0.3, y + s * 0.25, s * 0.22, s * 0.26);
        }
      }
      g.fillStyle = '#16203c';
      g.fillRect(w * 0.6, h * 0.6, 14, h * 0.14);
      g.beginPath();
      g.moveTo(w * 0.6 - 4, h * 0.6);
      g.lineTo(w * 0.6 + 7, h * 0.46);
      g.lineTo(w * 0.6 + 18, h * 0.6);
      g.fill();
      // A tall dark cypress, close to, on the left.
      g.fillStyle = '#0c1a1c';
      g.beginPath();
      g.moveTo(w * 0.1, h);
      g.quadraticCurveTo(w * 0.05, h * 0.5, w * 0.15, h * 0.12);
      g.quadraticCurveTo(w * 0.24, h * 0.5, w * 0.22, h);
      g.fill();
      for (let i = 0; i < 40; i++) blob(g, w * (0.1 + r() * 0.1), h * (0.25 + r() * 0.7), 10, 30, 'rgba(30, 70, 60, 0.5)', (r() - 0.5) * 0.6);
    },
  },
];
