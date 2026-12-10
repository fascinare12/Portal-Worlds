import type { Look } from './paint';

/**
 * Six painters, each as a setting of the sliders and a few things to look
 * for. The settings are a caricature of a way of handling paint, made so
 * that the differences between the painters can be seen and then taken
 * apart, one slider at a time. They are not the painters' pictures, and
 * nobody would mistake the results for them.
 *
 * What is said about each painter comes from museum writing: the National
 * Gallery of Art in Washington, the Metropolitan Museum, the Tate, the
 * Getty, the Philadelphia Museum of Art, and others named in the README.
 */
export interface Artist {
  id: string;
  name: string;
  /** Which group the painter is usually put with, and when the manner shown here was at its height. */
  school: string;
  /** What to look for in the real paintings. */
  see: string[];
  /** Which sliders make the difference here, in words. */
  how: string;
  /** A real painting in which to see it. */
  find: string;
  look: Look;
}

export const ARTISTS: Artist[] = [
  {
    id: 'monet',
    name: 'Monet',
    school: 'Impressionist · 1870s to 1890s',
    see: [
      'Thousands of short, wide touches of the brush, side by side and not blended. This is called broken colour.',
      'Shadows made of colour, blue and violet and green, where earlier painters darkened them with black and grey.',
      'The same subject painted over and over as the light changed. For Monet the subject was the light.',
    ],
    how: 'Short dabs, broken colour turned up, shadows turned towards blue, and the whole picture pitched light. Move the hour, and it is a different painting of the same thing.',
    find: 'Haystacks (1890 to 1891), and the Rouen Cathedral series (1892 to 1894).',
    look: { mark: 'dab', size: 6, length: 2, layers: 3, cover: 0.9, detail: 0.6, follow: 0.55, angle: 10, swirl: 0, wobble: 0.5, vivid: 1.1, broken: 0.6, divide: 0, shadows: 0.8, key: 0.35, hour: 0.33, light: 0.5, thick: 0.35, outline: 0, ground: '#e9e2d0' },
  },
  {
    id: 'renoir',
    name: 'Renoir',
    school: 'Impressionist · 1870s',
    see: [
      'Loose, quick touches that make a scene look as if it was painted before the light could change.',
      'Soft edges: one thing melts into the next, and nothing has a line round it.',
      'Dappled light, in flickering patches, as it falls through leaves onto people.',
    ],
    how: 'Longer, softer strokes that follow the shapes closely, full cover so that no canvas shows, warm light, and thin paint.',
    find: 'Dance at Le Moulin de la Galette (1876).',
    look: { mark: 'dash', size: 6, length: 3.5, layers: 3, cover: 1, detail: 0.55, follow: 0.8, angle: 60, swirl: 0.15, wobble: 0.65, vivid: 1.08, broken: 0.35, divide: 0, shadows: 0.6, key: 0.3, hour: 0.47, light: 0.6, thick: 0.15, outline: 0, ground: '#efe4d2' },
  },
  {
    id: 'morisot',
    name: 'Morisot',
    school: 'Impressionist · 1870s and 1880s',
    see: [
      'Long, fast, sweeping strokes that go every way, like a drawing made with paint.',
      'Bare canvas left showing between them. People at the time called such pictures unfinished.',
      'A very light key: whites and pale colours, and hardly any dark at all.',
    ],
    how: 'Long strokes, a great deal left to chance in their direction, low cover so the ground shows through, little detail, and the key turned right up.',
    find: "Summer's Day (about 1879).",
    look: { mark: 'dash', size: 6, length: 7, layers: 2, cover: 0.5, detail: 0.3, follow: 0.35, angle: 35, swirl: 0, wobble: 0.9, vivid: 1.05, broken: 0.3, divide: 0, shadows: 0.5, key: 0.6, hour: 0.2, light: 0.35, thick: 0.1, outline: 0, ground: '#f4f0e6' },
  },
  {
    id: 'seurat',
    name: 'Seurat',
    school: 'Neo-Impressionist · 1880s',
    see: [
      'Small separate dots, each of a single colour, laid with great patience and in no hurry at all.',
      'No dot is the colour you see. Stand back, and neighbouring dots mix in your eye. Seurat took the idea from the colour science of his day.',
      'The proper name for this is divisionism. "Pointillism" was a nickname, and his friend Signac disliked it.',
    ],
    how: 'Round dots, all one size, with divided colour turned right up and nothing left to chance. Use "Step back" to watch the dots mix.',
    find: 'A Sunday on La Grande Jatte (1884 to 1886).',
    look: { mark: 'dot', size: 4.5, length: 1, layers: 2, cover: 1, detail: 0.75, follow: 0, angle: 0, swirl: 0, wobble: 0, vivid: 1, broken: 0.1, divide: 1, shadows: 0.7, key: 0.2, hour: 0.33, light: 0.4, thick: 0.05, outline: 0, ground: '#efe9da' },
  },
  {
    id: 'cezanne',
    name: 'Cézanne',
    school: 'Post-Impressionist · late 1870s onwards',
    see: [
      'Straight, parallel strokes, side by side in patches, often slanting the same way whatever they are painting.',
      'The strokes do not follow the shapes. They build the picture out of blocks of colour, like bricks. It is called the constructive stroke.',
      'Quieter colour than the others: greens, blues and earths.',
    ],
    how: 'Straight hatches all at one slant, with "follow the shapes" turned off and almost nothing left to chance. Turn the slant and the whole picture leans.',
    find: 'The Bridge at Maincy (1879 to 1880).',
    look: { mark: 'hatch', size: 8, length: 3.2, layers: 3, cover: 0.85, detail: 0.55, follow: 0, angle: -45, swirl: 0, wobble: 0.12, vivid: 0.95, broken: 0.3, divide: 0, shadows: 0.55, key: 0.1, hour: 0.33, light: 0.3, thick: 0.15, outline: 0.25, ground: '#e6dcc6' },
  },
  {
    id: 'vangogh',
    name: 'Van Gogh',
    school: 'Post-Impressionist · 1888 to 1890',
    see: [
      'Long strokes of thick paint that flow and curl, so that the sky and the fields seem to move.',
      'Strong colours set against their opposites: blue beside yellow, red beside green.',
      'Dark lines drawn round things, which he had seen in the Japanese prints he collected and copied.',
    ],
    how: 'Long dashes bent into curls, thick paint, strong colour and outlines. Turn "curl" down to nothing and see how much of him goes with it.',
    find: 'Wheat Field with Cypresses (1889).',
    look: { mark: 'dash', size: 7, length: 6, layers: 3, cover: 1, detail: 0.5, follow: 0.7, angle: 0, swirl: 0.8, wobble: 0.15, vivid: 1.35, broken: 0.4, divide: 0, shadows: 0.65, key: 0, hour: 0.33, light: 0.35, thick: 0.9, outline: 0.6, ground: '#e3d9bf' },
  },
];

/** The four hours Monet's series are painted at here, for seeing one subject in four lights. */
export const HOURS: { name: string; hour: number }[] = [
  { name: 'Dawn', hour: 0 },
  { name: 'Noon', hour: 0.33 },
  { name: 'Sunset', hour: 0.67 },
  { name: 'Dusk', hour: 1 },
];
