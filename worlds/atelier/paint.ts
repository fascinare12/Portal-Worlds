/**
 * The Painter's Garden: the painting itself.
 *
 * A photograph is turned into a painting by laying down brush strokes, one
 * at a time, the way a painter does: big ones first to block in the colour,
 * then smaller ones only where the picture still looks wrong. Nothing here
 * has learned anything from anybody's paintings. Every stroke comes from a
 * few rules that can be read below, and every rule has a slider.
 *
 * The method is an old one from computer graphics (strokes that follow the
 * edges in the picture, laid coarse to fine), with colour rules taken from
 * what the painters said and did: broken colour, shadows without black,
 * colours divided into dots, the colour of the light itself.
 */

export type Mark = 'dab' | 'dash' | 'dot' | 'hatch';
export interface Look {
  /** How the brush is put down: a short dab, a longer dash, a round dot, or a straight hatch. */
  mark: Mark;
  /** The width of the smallest brush, in thousandths of the picture's width. */
  size: number;
  /** How long a stroke is, in brush widths. */
  length: number;
  /** How many sizes of brush are used, biggest first. */
  layers: number;
  /** How much of the canvas the paint covers: less, and the ground shows between strokes. */
  cover: number;
  /** How closely the small brushes chase the detail of the photograph. */
  detail: number;
  /** How far strokes turn to run along the shapes in the picture, as against all going one way. */
  follow: number;
  /** The one way they go, in degrees, when they are not following shapes. */
  angle: number;
  /** How far strokes are bent into curls and eddies. */
  swirl: number;
  /** How much each stroke's direction is left to chance. */
  wobble: number;
  /** How strong the colours are. */
  vivid: number;
  /** Broken colour: how much each stroke differs from its neighbours, so that the eye does the mixing. */
  broken: number;
  /** Divided colour: how far each stroke is pushed to a pure colour, with its neighbours making up the difference. */
  divide: number;
  /** Shadows made of colour, blue and violet, with no black in them. */
  shadows: number;
  /** How light the whole picture is pitched. */
  key: number;
  /** The hour: 0 dawn, a third of the way noon, two thirds sunset, 1 dusk. */
  hour: number;
  /** How strongly the light of that hour colours everything. */
  light: number;
  /** How thick the paint stands on the canvas. */
  thick: number;
  /** Dark lines drawn round the shapes. */
  outline: number;
  /** The colour of the bare canvas. */
  ground: string;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A chance that comes out the same every time for the same seed, so that moving one slider does not reshuffle the whole picture. */
function chance(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1000003) / 1000003;
  };
}

function toHsl(r: number, g: number, b: number): [number, number, number] {
  const hi = Math.max(r, g, b);
  const lo = Math.min(r, g, b);
  const l = (hi + lo) / 2;
  const d = hi - lo;
  if (d < 1e-6) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, clamp(s), l];
}
function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = l - c / 2;
  const k = Math.floor(h * 6) % 6;
  const [r, g, b] = k === 0 ? [c, x, 0] : k === 1 ? [x, c, 0] : k === 2 ? [0, c, x] : k === 3 ? [0, x, c] : k === 4 ? [x, 0, c] : [c, 0, x];
  return [r + m, g + m, b + m];
}

/** Blurs one plane of numbers, by averaging each with its neighbours out to `r`, twice over. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  r = Math.max(1, Math.round(r));
  let a = src;
  for (let pass = 0; pass < 2; pass++) {
    const mid = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      let sum = 0;
      const row = y * w;
      for (let x = -r; x <= r; x++) sum += a[row + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        mid[row + x] = sum / (2 * r + 1);
        sum += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    const out = new Float32Array(w * h);
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += mid[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum / (2 * r + 1);
        sum += mid[Math.min(h - 1, y + r + 1) * w + x] - mid[Math.max(0, y - r) * w + x];
      }
    }
    a = out;
  }
  return a;
}

/** Smooth hills and hollows of chance, for the eddies that strokes are bent round. */
function hills(seed: number): (x: number, y: number) => number {
  const at = (i: number, j: number) => {
    let n = (i * 374761393 + j * 668265263 + seed * 1442695041) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return (((n ^ (n >>> 16)) >>> 0) % 10007) / 10007;
  };
  return (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = x - i;
    const fy = y - j;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    return mix(mix(at(i, j), at(i + 1, j), sx), mix(at(i, j + 1), at(i + 1, j + 1), sx), sy);
  };
}

/** The light at each hour: what it does to the lit parts, and to the shadows. */
const HOURS: { lit: [number, number, number]; shade: [number, number, number] }[] = [
  { lit: [1.08, 0.93, 0.97], shade: [0.86, 0.93, 1.12] }, // dawn: rose light, blue shadow
  { lit: [1.04, 1.03, 0.95], shade: [0.9, 0.94, 1.1] }, // noon: clear, a little warm
  { lit: [1.2, 0.92, 0.7], shade: [0.8, 0.8, 1.16] }, // sunset: orange light, violet shadow
  { lit: [0.74, 0.84, 1.14], shade: [0.7, 0.76, 1.08] }, // dusk: everything blue
];
export function lightAt(hour: number): { lit: [number, number, number]; shade: [number, number, number] } {
  const t = clamp(hour) * 3;
  const i = Math.min(2, Math.floor(t));
  const f = t - i;
  const blend = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)];
  return { lit: blend(HOURS[i].lit, HOURS[i + 1].lit), shade: blend(HOURS[i].shade, HOURS[i + 1].shade) };
}

/** What is worked out once from a photograph, whatever is then done with it. */
interface Study {
  w: number;
  h: number;
  /** The photograph's colours, each from 0 to 1. */
  rgb: [Float32Array, Float32Array, Float32Array];
  /** Which way the shapes run at each point, as an angle, and how sure that is. */
  along: Float32Array;
  sure: Float32Array;
  /** How strong an edge there is at each point. */
  edge: Float32Array;
}

function study(image: ImageData): Study {
  const { width: w, height: h, data } = image;
  const n = w * h;
  const rgb: [Float32Array, Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  const grey = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    rgb[0][i] = data[i * 4] / 255;
    rgb[1][i] = data[i * 4 + 1] / 255;
    rgb[2][i] = data[i * 4 + 2] / 255;
    grey[i] = 0.3 * rgb[0][i] + 0.59 * rgb[1][i] + 0.11 * rgb[2][i];
  }
  // Where the brightness changes, and which way. Smoothed first, so that grain in the photograph is not taken for shape.
  const soft = blur(grey, w, h, Math.max(1, w / 400));
  const xx = new Float32Array(n);
  const yy = new Float32Array(n);
  const xy = new Float32Array(n);
  const edge = new Float32Array(n);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = soft[i + 1] - soft[i - 1] + 0.5 * (soft[i + 1 - w] - soft[i - 1 - w] + soft[i + 1 + w] - soft[i - 1 + w]);
      const gy = soft[i + w] - soft[i - w] + 0.5 * (soft[i + w - 1] - soft[i - w - 1] + soft[i + w + 1] - soft[i - w + 1]);
      xx[i] = gx * gx;
      yy[i] = gy * gy;
      xy[i] = gx * gy;
      edge[i] = Math.hypot(gx, gy);
    }
  // Averaged over a neighbourhood, the changes agree on a direction where there is a real shape, and cancel where there is none.
  const r = Math.max(3, w / 70);
  const sxx = blur(xx, w, h, r);
  const syy = blur(yy, w, h, r);
  const sxy = blur(xy, w, h, r);
  const along = new Float32Array(n);
  const sure = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // The brightness changes fastest across an edge; a brush runs along it.
    along[i] = 0.5 * Math.atan2(2 * sxy[i], sxx[i] - syy[i]) + Math.PI / 2;
    sure[i] = Math.hypot(sxx[i] - syy[i], 2 * sxy[i]) / (sxx[i] + syy[i] + 1e-5);
  }
  return { w, h, rgb, along, sure, edge: blur(edge, w, h, 1) };
}

/** The colours the painter is aiming at: the photograph, seen in this light and with this eye for colour. */
function aim(s: Study, look: Look): [Float32Array, Float32Array, Float32Array] {
  const n = s.w * s.h;
  const out: [Float32Array, Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  const { lit, shade } = lightAt(look.hour);
  for (let i = 0; i < n; i++) {
    let r = s.rgb[0][i];
    let g = s.rgb[1][i];
    let b = s.rgb[2][i];
    let y = 0.3 * r + 0.59 * g + 0.11 * b;
    // The light of the hour: the lit parts take its colour, the shadows the colour opposite.
    const a = look.light;
    const inLight = clamp((y - 0.25) / 0.5);
    r *= mix(1, mix(shade[0], lit[0], inLight), a);
    g *= mix(1, mix(shade[1], lit[1], inLight), a);
    b *= mix(1, mix(shade[2], lit[2], inLight), a);
    // The key: a high key lifts everything towards the light without flattening the lights themselves.
    if (look.key >= 0) {
      r += (1 - r) * look.key * 0.32;
      g += (1 - g) * look.key * 0.32;
      b += (1 - b) * look.key * 0.32;
    } else {
      r *= 1 + look.key * 0.4;
      g *= 1 + look.key * 0.4;
      b *= 1 + look.key * 0.4;
    }
    // Shadows of colour: the darks are lifted, and turned towards blue and violet instead of black.
    y = 0.3 * r + 0.59 * g + 0.11 * b;
    const dark = clamp((0.42 - y) / 0.42) * look.shadows;
    if (dark > 0) {
      const lift = 0.16 + y * 1.25;
      r = mix(r, 0.42 * lift + 0.05, dark * 0.75);
      g = mix(g, 0.36 * lift + 0.05, dark * 0.75);
      b = mix(b, 0.78 * lift + 0.09, dark * 0.75);
    }
    // Strength of colour.
    y = 0.3 * r + 0.59 * g + 0.11 * b;
    out[0][i] = clamp(y + (r - y) * look.vivid);
    out[1][i] = clamp(y + (g - y) * look.vivid);
    out[2][i] = clamp(y + (b - y) * look.vivid);
  }
  return out;
}

export interface Progress {
  done: boolean;
  strokes: number;
  layer: number;
  of: number;
}

export class Painter {
  private s: Study | null = null;
  private job = 0;
  readonly ctx: CanvasRenderingContext2D;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  }

  /** Takes a photograph to work from. */
  source(image: ImageData): void {
    this.s = study(image);
    this.canvas.width = image.width;
    this.canvas.height = image.height;
  }
  get ready(): boolean {
    return !!this.s;
  }
  /** Stops whatever is being painted. */
  stop(): void {
    this.job++;
  }

  /**
   * Paints the picture. `pace` is how many strokes are laid before the
   * screen is shown again: many, and it is done at once; few, and it can be
   * watched. `tell` is called as it goes.
   */
  paint(look: Look, seed: number, pace: number, tell: (p: Progress) => void): void {
    const s = this.s;
    if (!s) return;
    const mine = ++this.job;
    const { w, h } = s;
    const g = this.ctx;
    const rand = chance(seed);
    const eddy = hills(seed);
    const want = aim(s, look);
    g.globalAlpha = 1;
    g.fillStyle = look.ground;
    g.fillRect(0, 0, w, h);

    // The brushes, biggest first.
    const small = Math.max(1.2, (look.size / 1000) * w);
    const layers = Math.max(1, Math.round(look.layers));
    const brushes = Array.from({ length: layers }, (_, k) => small * Math.pow(2, layers - 1 - k));
    const fixed = (look.angle * Math.PI) / 180;
    const pick = (plane: Float32Array, x: number, y: number) => plane[clamp(Math.round(y), 0, h - 1) * w + clamp(Math.round(x), 0, w - 1)];

    /** Which way a stroke runs at a point. */
    const direction = (x: number, y: number, was: number | null): number => {
      const i = clamp(Math.round(y), 0, h - 1) * w + clamp(Math.round(x), 0, w - 1);
      // Along the shape where there is one; the painter's own habitual way where there is not.
      const f = look.follow * clamp(s.sure[i] * 2.5);
      let e = s.along[i];
      if (Math.cos(e - fixed) < 0) e += Math.PI;
      let dx = mix(Math.cos(fixed), Math.cos(e), f);
      let dy = mix(Math.sin(fixed), Math.sin(e), f);
      if (look.swirl > 0) {
        // Round the hills and hollows of the eddy field, never up or down them: that is what makes a curl close on itself.
        const k = 5.5 / w;
        const d = 0.6;
        const ex = eddy((x + d) * k, y * k) - eddy((x - d) * k, y * k);
        const ey = eddy(x * k, (y + d) * k) - eddy(x * k, (y - d) * k);
        const len = Math.hypot(ex, ey) + 1e-6;
        // Where there is a strong shape to follow, the curl gives way to it.
        const give = look.swirl * 0.85 * (1 - 0.65 * f);
        dx = mix(dx, -ey / len, give);
        dy = mix(dy, ex / len, give);
      }
      let a = Math.atan2(dy, dx);
      if (was !== null && Math.cos(a - was) < 0) a += Math.PI;
      return a;
    };

    /** A stroke's colour: what is aimed at there, and then what this painter does to it. */
    const colour = (r: number, gr: number, b: number): [number, number, number] => {
      let [hue, sat, lum] = toHsl(r, gr, b);
      if (look.divide > 0) {
        // Divided colour. No stroke is the colour wanted: each is a purer one to one side of it, lighter or darker,
        // and it is the lot of them together, seen from a step back, that make it.
        const side = rand() < 0.34 ? 0 : rand() < 0.5 ? -1 : 1;
        hue = (hue + side * 0.06 * look.divide + 1) % 1;
        sat = mix(sat, Math.min(1, sat * 1.3 + 0.16), look.divide);
        lum = clamp(lum + (rand() - 0.5) * 0.24 * look.divide, 0.08, 0.95);
        // In the shadows, now and then, the colour opposite: it darkens its neighbours without any black.
        if (lum < 0.3 && rand() < 0.12 * look.divide) hue = (hue + 0.5) % 1;
      }
      if (look.broken > 0) {
        hue = (hue + (rand() - 0.5) * 0.11 * look.broken + 1) % 1;
        sat = clamp(sat * (1 + (rand() - 0.5) * 0.5 * look.broken));
        lum = clamp(lum + (rand() - 0.5) * 0.2 * look.broken, 0.03, 0.98);
      }
      return fromHsl(hue, sat, lum);
    };

    const css = (c: [number, number, number], a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;

    /** Lays one stroke: the path it takes, and the paint. */
    const lay = (x: number, y: number, r: number, soft: [Float32Array, Float32Array, Float32Array], layer: number): void => {
      const base: [number, number, number] = [pick(soft[0], x, y), pick(soft[1], x, y), pick(soft[2], x, y)];
      const c = colour(base[0], base[1], base[2]);
      const width = r * (1.5 + rand() * 0.7);
      const turn = (rand() - 0.5) * 1.8 * look.wobble;
      const path: [number, number][] = [[x, y]];
      if (look.mark !== 'dot') {
        const long = look.mark === 'dab' ? Math.min(look.length, 2.2) : look.length;
        const steps = Math.max(1, Math.round((long * (0.7 + rand() * 0.6) * width) / (r * 0.8)));
        let a: number | null = null;
        let px = x;
        let py = y;
        // The stroke runs both ways from where the brush came down.
        for (const way of [1, -1]) {
          px = x;
          py = y;
          a = null;
          for (let k = 0; k < steps / 2; k++) {
            const d: number = look.mark === 'hatch' ? fixed + turn : direction(px, py, a) + turn;
            a = d;
            px += Math.cos(d) * r * 0.8 * way;
            py += Math.sin(d) * r * 0.8 * way;
            if (px < -r || py < -r || px > w + r || py > h + r) break;
            // A brush loaded with one colour stops where the picture turns into another: that is what keeps an edge.
            const off = Math.abs(pick(soft[0], px, py) - base[0]) + Math.abs(pick(soft[1], px, py) - base[1]) + Math.abs(pick(soft[2], px, py) - base[2]);
            if (off > 0.5 - look.detail * 0.36 && layer > 0) break;
            if (way > 0) path.push([px, py]);
            else path.unshift([px, py]);
          }
        }
      }
      const trace = (ox: number, oy: number) => {
        g.beginPath();
        if (path.length === 1) {
          // A dot, or a dab too short to have a direction: the brush is touched to the canvas and lifted.
          if (look.mark === 'dot') g.arc(x + ox, y + oy, width * 0.5, 0, Math.PI * 2);
          else {
            const a = direction(x, y, null) + turn;
            g.moveTo(x + ox - Math.cos(a) * width * 0.4, y + oy - Math.sin(a) * width * 0.4);
            g.lineTo(x + ox + Math.cos(a) * width * 0.4, y + oy + Math.sin(a) * width * 0.4);
          }
          return;
        }
        g.moveTo(path[0][0] + ox, path[0][1] + oy);
        for (let k = 1; k < path.length; k++) g.lineTo(path[k][0] + ox, path[k][1] + oy);
      };
      const fill = look.mark === 'dot';
      const put = (style: string, wide: number, ox = 0, oy = 0) => {
        trace(ox, oy);
        if (fill && path.length === 1) {
          g.fillStyle = style;
          g.fill();
        } else {
          g.strokeStyle = style;
          g.lineWidth = wide;
          g.stroke();
        }
      };
      g.lineCap = look.mark === 'hatch' ? 'butt' : 'round';
      g.lineJoin = 'round';
      const t = look.thick;
      // Thick paint stands up: it throws a shadow on one side and catches the light on the other.
      if (t > 0.02) put(`rgba(20,14,10,${0.28 * t})`, width, width * 0.16 * t, width * 0.2 * t);
      put(css(c, 0.82 + rand() * 0.18), width);
      // The hairs of the brush leave ridges of slightly lighter and darker paint along the stroke.
      if (width > 3 && !fill) {
        const nx = path.length > 1 ? -(path[path.length - 1][1] - path[0][1]) : 0;
        const ny = path.length > 1 ? path[path.length - 1][0] - path[0][0] : 1;
        const len = Math.hypot(nx, ny) || 1;
        const up = rand() < 0.5 ? 1 : -1;
        put(css([clamp(c[0] * 1.13 + 0.03), clamp(c[1] * 1.13 + 0.03), clamp(c[2] * 1.13 + 0.03)], 0.5), width * 0.26, (nx / len) * width * 0.24 * up, (ny / len) * width * 0.24 * up);
        put(css([c[0] * 0.86, c[1] * 0.86, c[2] * 0.87], 0.4), width * 0.2, (-nx / len) * width * 0.27 * up, (-ny / len) * width * 0.27 * up);
      }
      if (t > 0.02) put(`rgba(255,250,235,${0.3 * t})`, Math.max(1, width * 0.13), -width * 0.3 * t, -width * 0.34 * t);
    };

    let total = 0;
    let layer = 0;
    let spots: [number, number][] = [];
    let at = 0;
    let soft = want;
    let phase: 'layers' | 'lines' | 'done' = 'layers';

    /** Gets a layer ready: where its strokes will go. */
    const begin = (): void => {
      const r = brushes[layer];
      soft = [blur(want[0], w, h, r * 0.6), blur(want[1], w, h, r * 0.6), blur(want[2], w, h, r * 0.6)];
      const step = Math.max(2.4, r * mix(2.6, 0.95, look.cover));
      const now = g.getImageData(0, 0, w, h).data;
      // After the first layer, a brush goes only where the canvas is still far from what is wanted.
      const near = mix(0.3, 0.035, look.detail);
      spots = [];
      for (let y = step / 2; y < h; y += step)
        for (let x = step / 2; x < w; x += step) {
          const px = clamp(x + (rand() - 0.5) * step, 0, w - 1);
          const py = clamp(y + (rand() - 0.5) * step, 0, h - 1);
          if (layer > 0) {
            const i = Math.round(py) * w + Math.round(px);
            const off = Math.abs(now[i * 4] / 255 - soft[0][i]) + Math.abs(now[i * 4 + 1] / 255 - soft[1][i]) + Math.abs(now[i * 4 + 2] / 255 - soft[2][i]);
            if (off < near) continue;
          }
          spots.push([px, py]);
        }
      // In no order: a painter works all over the canvas at once.
      for (let i = spots.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [spots[i], spots[j]] = [spots[j], spots[i]];
      }
      at = 0;
    };

    /** The dark lines round the shapes, where they are wanted: found where the edges are strongest. */
    const lines = (): void => {
      const r = small * 1.1;
      const step = Math.max(3, r * 2.2);
      spots = [];
      for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) if (pick(s.edge, x, y) > 0.1 - look.outline * 0.075) spots.push([x + (rand() - 0.5) * step * 0.6, y + (rand() - 0.5) * step * 0.6]);
      at = 0;
    };
    const line = (x: number, y: number): void => {
      const r = small * 1.1;
      let a: number | null = null;
      g.beginPath();
      for (const way of [1, -1]) {
        let px = x;
        let py = y;
        a = null;
        g.moveTo(px, py);
        for (let k = 0; k < 3; k++) {
          const i = clamp(Math.round(py), 0, h - 1) * w + clamp(Math.round(px), 0, w - 1);
          let d: number = s.along[i];
          if (a !== null && Math.cos(d - a) < 0) d += Math.PI;
          a = d;
          px += Math.cos(d) * r * way;
          py += Math.sin(d) * r * way;
          g.lineTo(px, py);
        }
      }
      g.lineCap = 'round';
      g.strokeStyle = `rgba(24,32,74,${0.5 + look.outline * 0.4})`;
      g.lineWidth = Math.max(1.2, r * (0.3 + look.outline * 0.4));
      g.stroke();
    };

    begin();
    const turn = (): void => {
      if (mine !== this.job) return;
      const until = performance.now() + 14;
      let laid = 0;
      while (phase !== 'done' && laid < pace && (pace < 1e5 || performance.now() < until)) {
        if (at >= spots.length) {
          if (phase === 'layers' && ++layer < layers) begin();
          else if (phase === 'layers' && look.outline > 0.02) {
            phase = 'lines';
            lines();
          } else phase = 'done';
          continue;
        }
        const [x, y] = spots[at++];
        if (phase === 'layers') lay(x, y, brushes[layer], soft, layer);
        else line(x, y);
        laid++;
        total++;
      }
      tell({ done: phase === 'done', strokes: total, layer: Math.min(layer + 1, layers), of: layers });
      if (phase !== 'done') requestAnimationFrame(turn);
    };
    turn();
  }
}
