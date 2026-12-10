import './atelier.css';
import { ARTISTS, HOURS } from './artists';
import type { Artist } from './artists';
import { Painter } from './paint';
import type { Look, Mark, Progress } from './paint';
import { SCENES } from './scenes';

/**
 * The Painter's Garden: the room. A canvas in a frame on the wall, and
 * beside it the painters to choose from and every slider there is.
 */

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = el<HTMLCanvasElement>('canvas');
const frame = el('frame');
const grid = el('grid');
const status = el('status');
const panel = el('panel');
const painter = new Painter(canvas);

// ---- What is kept between visits: the sliders, never the photograph ----

const STORE = 'portal-worlds-atelier-v1';
interface Kept {
  artist: string;
  look: Look;
  scene: string;
}
function load(): Kept {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const k = JSON.parse(raw) as Kept;
      if (k.look && typeof k.look.size === 'number') return { ...k, look: { ...ARTISTS[0].look, ...k.look } };
    }
  } catch {
    // Private windows: it still works, it is just not remembered.
  }
  return { artist: 'monet', look: { ...ARTISTS[0].look }, scene: 'pond' };
}
const kept = load();
const keep = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(kept));
  } catch {
    // See above.
  }
};
let look = kept.look;
let artist: Artist = ARTISTS.find((a) => a.id === kept.artist) ?? ARTISTS[0];
let seed = 7;

// ---- The picture being painted from ----

/** The longest side of the working picture. Bigger is finer and slower. */
const LONG = Math.min(window.innerWidth, window.innerHeight) < 600 ? 640 : 900;
const photo = document.createElement('canvas');
let ownPhoto = false;

function setPhoto(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number): void {
  const k = LONG / Math.max(w, h);
  photo.width = Math.max(2, Math.round(w * k));
  photo.height = Math.max(2, Math.round(h * k));
  const g = photo.getContext('2d', { willReadFrequently: true })!;
  draw(g, photo.width, photo.height);
  painter.source(g.getImageData(0, 0, photo.width, photo.height));
  frame.style.aspectRatio = `${photo.width} / ${photo.height}`;
  showOne();
  paint();
}
function useScene(id: string): void {
  const scene = SCENES.find((s) => s.id === id) ?? SCENES[0];
  kept.scene = scene.id;
  ownPhoto = false;
  keep();
  setPhoto((g, w, h) => scene.draw(g, w, h), 4, 3);
  draw();
}
/** A photograph from this device. It is read here, in the page, and goes nowhere else. */
function usePhoto(file: File): void {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    ownPhoto = true;
    setPhoto((g, w, h) => g.drawImage(img, 0, 0, w, h), img.naturalWidth, img.naturalHeight);
    URL.revokeObjectURL(url);
    draw();
  };
  img.onerror = () => {
    status.textContent = 'That file could not be opened as a picture.';
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

// ---- Painting ----

let watching = false;
let last: Progress = { done: false, strokes: 0, layer: 0, of: 0 };
function paint(): void {
  if (!painter.ready) return;
  painter.paint(look, seed, watching ? 60 : Infinity, (p) => {
    last = p;
    status.textContent = p.done ? `${p.strokes.toLocaleString()} strokes.` : `Painting… brush ${p.layer} of ${p.of}, ${p.strokes.toLocaleString()} strokes so far.`;
    if (p.done && watching) {
      watching = false;
      draw();
    }
  });
}
let wait = 0;
/** Paints again, a moment after the last slider moved, so that dragging one is smooth. */
function soon(): void {
  window.clearTimeout(wait);
  wait = window.setTimeout(paint, 50);
}

// ---- Several small paintings side by side, for comparing ----

let showing: 'one' | 'hands' | 'hours' = 'one';
let gridJob = 0;
function showOne(): void {
  showing = 'one';
  gridJob++;
  grid.hidden = true;
  canvas.hidden = false;
}
function showGrid(kind: 'hands' | 'hours'): void {
  showing = kind;
  const job = ++gridJob;
  painter.stop();
  canvas.hidden = true;
  grid.hidden = false;
  grid.className = kind;
  const tiles = kind === 'hands' ? ARTISTS.map((a) => ({ name: a.name, look: a.look, pick: a.id })) : HOURS.map((t) => ({ name: t.name, look: { ...look, hour: t.hour, light: Math.max(look.light, 0.75) }, pick: String(t.hour) }));
  grid.innerHTML = tiles.map((t) => `<button class="tile" data-pick="${t.pick}"><canvas></canvas><span>${t.name}</span></button>`).join('');
  // A small copy of the picture for each, so that six can be painted in the time of one.
  const k = 380 / Math.max(photo.width, photo.height);
  const small = document.createElement('canvas');
  small.width = Math.round(photo.width * k);
  small.height = Math.round(photo.height * k);
  const sg = small.getContext('2d', { willReadFrequently: true })!;
  sg.drawImage(photo, 0, 0, small.width, small.height);
  const data = sg.getImageData(0, 0, small.width, small.height);
  const canvases = Array.from(grid.querySelectorAll('canvas'));
  let left = tiles.length;
  status.textContent = kind === 'hands' ? 'One picture, six painters…' : 'One subject, four lights…';
  const next = (i: number): void => {
    if (job !== gridJob || i >= tiles.length) return;
    const p = new Painter(canvases[i]);
    p.source(data);
    // The brush is counted in thousandths of the width, so a small canvas gets the same picture, only coarser.
    p.paint({ ...tiles[i].look, size: tiles[i].look.size * 1.5 }, seed, Infinity, (pr) => {
      if (!pr.done || job !== gridJob) return;
      if (--left === 0) status.textContent = kind === 'hands' ? 'One picture, six painters. Tap one to paint it large.' : 'One subject, four lights. Tap one to paint it large.';
      next(i + 1);
    });
  };
  next(0);
}
grid.addEventListener('click', (e) => {
  const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]');
  if (!tile) return;
  if (showing === 'hands') choose(tile.dataset.pick!);
  else {
    look.hour = Number(tile.dataset.pick);
    look.light = Math.max(look.light, 0.75);
    keep();
    showOne();
    paint();
    draw();
  }
});

function choose(id: string): void {
  artist = ARTISTS.find((a) => a.id === id) ?? ARTISTS[0];
  look = kept.look = { ...artist.look };
  kept.artist = artist.id;
  keep();
  showOne();
  paint();
  draw();
}

// ---- The sliders ----

interface Dial {
  key: keyof Look;
  name: string;
  lo: number;
  hi: number;
  step: number;
  says: string;
}
const GROUPS: { title: string; dials: Dial[] }[] = [
  {
    title: 'The brush',
    dials: [
      { key: 'size', name: 'Brush size', lo: 2, hi: 24, step: 0.5, says: 'The smallest brush used. The bigger ones are twice and four times this.' },
      { key: 'length', name: 'Stroke length', lo: 0.5, hi: 12, step: 0.25, says: 'How far the brush travels before it is lifted.' },
      { key: 'layers', name: 'Sizes of brush', lo: 1, hi: 4, step: 1, says: 'One brush for everything, or big ones first and small ones after.' },
      { key: 'cover', name: 'How much is covered', lo: 0.15, hi: 1, step: 0.01, says: 'Less, and the bare canvas shows between the strokes.' },
      { key: 'detail', name: 'Detail', lo: 0, hi: 1, step: 0.01, says: 'How hard the small brushes try to get the photograph right.' },
    ],
  },
  {
    title: 'Which way it moves',
    dials: [
      { key: 'follow', name: 'Follow the shapes', lo: 0, hi: 1, step: 0.01, says: 'Strokes run along the edges of things, or ignore them.' },
      { key: 'angle', name: 'Slant', lo: -90, hi: 90, step: 1, says: 'The way strokes go when they are not following a shape.' },
      { key: 'swirl', name: 'Curl', lo: 0, hi: 1, step: 0.01, says: 'Bends the strokes into eddies and whirls.' },
      { key: 'wobble', name: 'Left to chance', lo: 0, hi: 1, step: 0.01, says: 'How much each stroke goes its own way.' },
    ],
  },
  {
    title: 'Colour',
    dials: [
      { key: 'vivid', name: 'Strength of colour', lo: 0.3, hi: 2.2, step: 0.01, says: 'From nearly grey to stronger than life.' },
      { key: 'broken', name: 'Broken colour', lo: 0, hi: 1, step: 0.01, says: 'Each stroke a little different from the next, unmixed, side by side.' },
      { key: 'divide', name: 'Divided colour', lo: 0, hi: 1, step: 0.01, says: 'Each stroke a pure colour. Only together do they make the colour you see.' },
      { key: 'shadows', name: 'Shadows of colour', lo: 0, hi: 1, step: 0.01, says: 'Blue and violet in the darks, and no black.' },
      { key: 'key', name: 'Key', lo: -0.6, hi: 1, step: 0.01, says: 'How light the whole picture is pitched.' },
    ],
  },
  {
    title: 'Light',
    dials: [
      { key: 'hour', name: 'The hour', lo: 0, hi: 1, step: 0.01, says: 'Dawn, noon, sunset, dusk: the colour of the light itself.' },
      { key: 'light', name: 'How much the light colours things', lo: 0, hi: 1, step: 0.01, says: 'At nothing, the photograph keeps its own light.' },
    ],
  },
  {
    title: 'The paint and the canvas',
    dials: [
      { key: 'thick', name: 'Thickness of paint', lo: 0, hi: 1, step: 0.01, says: 'Thick paint stands up and catches the light.' },
      { key: 'outline', name: 'Lines round things', lo: 0, hi: 1, step: 0.01, says: 'Dark blue lines along the edges.' },
    ],
  },
];
const MARKS: [Mark, string][] = [['dab', 'Dab'], ['dash', 'Dash'], ['dot', 'Dot'], ['hatch', 'Hatch']];
const GROUNDS: [string, string][] = [['#f8f6f0', 'white'], ['#e9e2d0', 'cream'], ['#cbbfa6', 'buff'], ['#8b7d6b', 'brown'], ['#3a3a44', 'dark']];
const hourName = (v: number) => (v < 0.17 ? 'dawn' : v < 0.5 ? 'noon' : v < 0.84 ? 'sunset' : 'dusk');
const shown = (d: Dial, v: number) => (d.key === 'hour' ? hourName(v) : d.key === 'angle' ? `${v}°` : d.step >= 1 ? String(v) : v.toFixed(2).replace(/\.?0+$/, ''));

/** Which sliders have been moved away from the chosen painter's own. */
function moved(): string[] {
  const out: string[] = [];
  for (const g of GROUPS) for (const d of g.dials) if (Math.abs((look[d.key] as number) - (artist.look[d.key] as number)) > d.step / 2) out.push(d.name.toLowerCase());
  if (look.mark !== artist.look.mark) out.push('the kind of stroke');
  if (look.ground !== artist.look.ground) out.push('the canvas');
  return out;
}

function draw(): void {
  const changes = moved();
  panel.innerHTML = `
    <section><h2>What to paint</h2>
      <label class="file"><input type="file" accept="image/*" id="file"><span>Choose a photo of your own</span></label>
      <p class="quiet">${ownPhoto ? 'Painting from your photo. It stays on this device and is sent nowhere.' : 'Your photo stays on this device. It is sent nowhere.'}</p>
      <div class="scenes">${SCENES.map((s) => `<button data-scene="${s.id}" class="${!ownPhoto && kept.scene === s.id ? 'on' : ''}">${s.name}</button>`).join('')}</div>
    </section>
    <section><h2>In whose manner</h2>
      <div class="artists">${ARTISTS.map((a) => `<button data-artist="${a.id}" class="${a.id === artist.id ? 'on' : ''}">${a.name}</button>`).join('')}</div>
      <div class="card"><h3>${artist.name} <small>${artist.school}</small></h3>
        <p class="lead">In the real paintings, look for:</p><ul>${artist.see.map((t) => `<li>${t}</li>`).join('')}</ul>
        <p><b>Here:</b> ${artist.how}</p>
        <p class="quiet"><b>See it in:</b> ${artist.find}</p>
        ${changes.length ? `<p class="yours">You have changed ${changes.join(', ')}. <button data-do="reset">Back to ${artist.name}'s</button></p>` : ''}
      </div>
      <p class="quiet">These settings are a sketch of how each painter handled paint, made so that the differences can be seen. They are not the paintings.</p>
    </section>
    <section><h2>Try this</h2>
      <div class="row"><button data-do="hands" class="${showing === 'hands' ? 'on' : ''}">One picture, six painters</button><button data-do="hours" class="${showing === 'hours' ? 'on' : ''}">One subject, four lights</button></div>
      <div class="row"><button data-do="watch">${watching ? 'Finish it now' : 'Watch it being painted'}</button><button data-do="back" class="${frame.classList.contains('far') ? 'on' : ''}">Step back</button><button data-do="photo" class="${frame.classList.contains('photo') ? 'on' : ''}">See the photo</button></div>
      <div class="row"><button data-do="again">Paint it again</button><button data-do="save" class="go">Save the painting</button></div>
    </section>
    <section><h2>Every slider</h2>
      <div class="dial"><span class="name">The kind of stroke</span><div class="marks">${MARKS.map(([m, n]) => `<button data-mark="${m}" class="${look.mark === m ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${GROUPS.map(
        (g) => `<h3>${g.title}</h3>${g.dials
          .map((d) => {
            const v = look[d.key] as number;
            const off = Math.abs(v - (artist.look[d.key] as number)) > d.step / 2;
            return `<label class="dial${off ? ' off' : ''}"><span class="name">${d.name}<output data-out="${d.key}">${shown(d, v)}</output></span><input type="range" data-key="${d.key}" min="${d.lo}" max="${d.hi}" step="${d.step}" value="${v}"><small>${d.says}</small></label>`;
          })
          .join('')}`,
      ).join('')}
      <div class="dial"><span class="name">The bare canvas</span><div class="grounds">${GROUNDS.map(([c, n]) => `<button data-ground="${c}" class="${look.ground === c ? 'on' : ''}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div><small>Many of these painters worked on a pale ground, and let it show.</small></div>
    </section>`;
}

panel.addEventListener('input', (e) => {
  const input = e.target as HTMLInputElement;
  const key = input.dataset.key as keyof Look | undefined;
  if (!key) return;
  (look as unknown as Record<string, number>)[key] = Number(input.value);
  const dial = GROUPS.flatMap((g) => g.dials).find((d) => d.key === key)!;
  // The panel is not drawn again while a slider is held, or it would be torn from under the finger.
  const out = panel.querySelector(`[data-out="${key}"]`);
  if (out) out.textContent = shown(dial, Number(input.value));
  input.closest('.dial')?.classList.toggle('off', Math.abs(Number(input.value) - (artist.look[key] as number)) > dial.step / 2);
  keep();
  if (showing !== 'one') showOne();
  watching = false;
  soon();
});
panel.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  if (input.id === 'file') {
    if (input.files?.[0]) usePhoto(input.files[0]);
  } else if (input.dataset.key) draw();
});
panel.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  if (b.dataset.scene) return useScene(b.dataset.scene);
  if (b.dataset.artist) return choose(b.dataset.artist);
  if (b.dataset.mark) look.mark = b.dataset.mark as Mark;
  else if (b.dataset.ground) look.ground = b.dataset.ground;
  else if (b.dataset.do === 'reset') return choose(artist.id);
  else if (b.dataset.do === 'hands' || b.dataset.do === 'hours') {
    if (showing === b.dataset.do) {
      showOne();
      paint();
    } else showGrid(b.dataset.do);
    return draw();
  } else if (b.dataset.do === 'watch') {
    watching = !watching;
    showOne();
    paint();
    return draw();
  } else if (b.dataset.do === 'back') {
    frame.classList.toggle('far');
    return draw();
  } else if (b.dataset.do === 'photo') {
    frame.classList.toggle('photo');
    return draw();
  } else if (b.dataset.do === 'again') seed = (seed * 31 + 17) % 99991;
  else if (b.dataset.do === 'save') return save();
  else return;
  keep();
  showOne();
  watching = false;
  paint();
  draw();
});

/** The photograph, laid over the painting, for looking from one to the other. */
frame.append(photo);
photo.id = 'photo';

function save(): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `painting-${artist.id}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}

// A photograph can also be dropped onto the wall, or pasted.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (file?.type.startsWith('image/')) usePhoto(file);
});
window.addEventListener('paste', (e) => {
  const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'));
  if (file) usePhoto(file);
});

el('home').onclick = () => {
  window.location.href = '../../index.html#from-atelier';
};

useScene(kept.scene);

(window as unknown as { atelier: Record<string, unknown> }).atelier = {
  state: () => ({ artist: artist.id, look, showing, watching, ownPhoto, ...last, moved: moved(), size: [canvas.width, canvas.height] }),
  set: (changes: Partial<Look>) => {
    Object.assign(look, changes);
    showOne();
    paint();
    draw();
  },
};
