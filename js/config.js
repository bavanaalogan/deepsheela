export const TARGET_BIRTHDAY_ISO = '2026-12-18T12:40:00+05:30';

export const CONFETTI_COLORS = [
  '#6E1423', // maroon
  '#E8A5B3', // rose
  '#F6D6DC', // blush
  '#C9A45C', // gold foil
  '#6FAAA8', // teal
];

export const TRACKS = [
  {
    id: 'punchiri',
    title: 'Punchiri',
    artist: 'Eechuu, Suhas, Chris Wayne',
    src: './assets/audio/punchiri.mp3',
  },
  {
    id: 'alfaaz',
    title: 'Alfaaz',
    artist: 'Hamza Malik, Zain Zohaib',
    src: './assets/audio/alfaaz.mp3',
  },
  {
    id: 'kalla-nikkiriye',
    title: 'Kalla Nikkiriye',
    artist: 'Sid Sriram, Govind Vasantha',
    src: './assets/audio/kalla-nikkiriye.mp3',
  },
  {
    id: 'dilruba-dilnasheen',
    title: 'Dilruba Dilnasheen',
    artist: 'Rito Riba',
    src: './assets/audio/dilruba-dilnasheen.mp3',
  },
];

export const BOOK_PAGES = [
  {
    page: 1,
    src: './assets/img/1.png',
    trackId: null, // Cover: keeps default/hero track ("Punchiri")
    label: 'caring is loving • cover',
    caption: 'our little playlist, made just for you ♡',
    alt: 'Teal Spotify-style playlist cover titled caring is loving with a photo of Deepsheela holding her phone and a small pink flower in her hair, signed Deepsheela.',
  },
  {
    page: 2,
    src: './assets/img/2.png',
    trackId: 'punchiri',
    label: 'Punchiri — Eechuu, Suhas, Chris Wayne',
    caption: 'this smile could light up an entire night ♡',
    alt: 'Punchiri song card by Eechuu, Suhas, and Chris Wayne on a crimson backdrop featuring Deepsheela smiling in a purple saree beneath palm trees, with Malayalam lyrics.',
  },
  {
    page: 3,
    src: './assets/img/3.png',
    trackId: 'alfaaz',
    label: 'Alfaaz — Hamza Malik, Zain Zohaib',
    caption: 'no words are ever quite enough for you ✨',
    alt: 'Alfaaz song card by Hamza Malik and Zain Zohaib on a warm brown backdrop showing Deepsheela smiling outdoors in a patterned top, with Urdu lyrics.',
  },
  {
    page: 4,
    src: './assets/img/4.png',
    trackId: 'kalla-nikkiriye',
    label: 'Kalla Nikkiriye — Sid Sriram, Govind Vasantha',
    caption: 'my favourite kind of chaos & drama haha ♡',
    alt: 'Kalla Nikkiriye song card by Sid Sriram and Govind Vasantha on a deep maroon backdrop with a playful candid photo of the two of you, with Tamil lyrics.',
  },
  {
    page: 5,
    src: './assets/img/5.png',
    trackId: 'dilruba-dilnasheen',
    label: 'Dilruba Dilnasheen — Rito Riba',
    caption: 'coolest duo in every universe 😎♡',
    alt: 'Dilruba Dilnasheen song card by Rito Riba on a coral backdrop showing a fun selfie with pixelated sunglasses, with Hindi lyrics.',
  },
];

export const COLLAGE_ITEMS = [
  {
    id: 'collage-1',
    src: './assets/img/6.png',
    type: 'left-slide',
    baseRot: -1,
    enterRot: -3,
    caption: 'every version of your smile is my favourite',
    alt: 'Torn-paper scrapbook collage on black background reading Happy Birthday with smiling photos of Deepsheela in the mountains, by a lake, and in traditional wear.',
  },
  {
    id: 'collage-2',
    src: './assets/img/7.png',
    type: 'right-slide',
    baseRot: 1.5,
    enterRot: 3,
    caption: 'still the only smile that makes me smile ♡',
    alt: 'Scrapbook collage titled The only smile that makes me smile featuring six happy moments together in pink shirts, traditional outfits, and road trips.',
  },
  {
    id: 'collage-3',
    src: './assets/img/8.png',
    type: 'pendulum-drop',
    baseRot: -1.5,
    enterRot: 4,
    caption: 'pinned forever in my favourite memories',
    alt: 'Maroon textured scrapbook page with two photo-booth strips, dried rose cutouts, and vintage architecture.',
  },
  {
    id: 'collage-4',
    src: './assets/img/9.png',
    type: 'polaroid-develop',
    baseRot: 0,
    enterRot: 0,
    caption: '22 years since the world got brighter ✨',
    alt: 'Polaroid on a muted sage background labeled 22 years, 18/12/2004 12:40 PM, with both of you smiling together in pink shirts.',
  },
];

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
