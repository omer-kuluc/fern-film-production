/* ==========================================================================
   İçerik + medya yolları — hepsi tek yerde.

   Görsel / video eklemek için:
   1) Dosyayı  public/media/  klasörüne koy   (ör. public/media/reel.mp4)
   2) Aşağıdaki ilgili alana yolunu yaz        (ör. src: '/media/reel.mp4')
   Alan boş ('') kaldıkça sitede etiketli bir yer tutucu görünür.
   ========================================================================== */

export const LOGO = '/media/fern-logo-v5.webp'

/* Hero: logonun köşelerinde sırayla oynayan kısa, sessiz filmler (kare kadraj) */
export const HERO_CLIPS = ['/media/hero/fern-1.mp4', '/media/hero/fern-2.mp4', '/media/hero/fern-3.mp4', '/media/hero/fern-4.mp4']

/* "Watch the reel" bağlantısının açtığı sesli film */
export const SHOWREEL = {
  title: 'Showreel',
  duration: '01:45',
  src: '',
  poster: '',
}

/* ---- Work ---------------------------------------------------------------- */
/* Yelpazede sırayla döner (Fan.jsx); "Info" ile açılan pencerede afiş ve yazı durur.
   poster:   dilimde ve pencerede duran afiş (kare; konu ortada)
   preview:  dilim öne gelince / hover'da sessizce oynayan kısa önizleme (isteğe bağlı)
   logline:  filmin konusu, tek cümle
   synopsis: içeriği, kısa paragraf */
export const PROJECTS = [
  {
    id: 'the-last-drive-in',
    slot: '01',
    title: 'The Last Drive-In',
    year: '2026',
    category: 'Animated Short',
    duration: '06:40',
    tech: ['Hand-painted keyframes · 1.85:1', 'Generative in-betweens · hand graded'],
    logline: 'Two siblings borrow the family convertible and drive straight into the film still running above the last drive-in.',
    synopsis:
      'On the night the Starlite closes for good, Mina and Teo take the car without asking. The projector is still warm, the reel has come loose, and the road ahead is suddenly made of celluloid. The last screening of a place, seen from the front seat by the two people too young to remember it.',
    poster: '/media/posters/the-last-drive-in.webp',
    preview: '',
  },
  {
    id: 'paris-from-afar',
    slot: '02',
    title: 'Paris, From Afar',
    year: '2026',
    category: 'Experimental Film',
    duration: '03:20',
    tech: ['Painted plates · 2.39:1', 'Diffusion sky study · 16mm grain'],
    logline: 'A city watched from the far end of a tunnel, by two people who never walk in.',
    synopsis:
      'Every evening the same two figures come to the mouth of the tunnel and sit until the lights come on. The film never leaves that spot. Over one long dusk the sky folds, the tower turns red, and a single beam marks the place they keep not going to.',
    poster: '/media/posters/paris-from-afar.webp',
    preview: '',
  },
  {
    id: 'the-red-door',
    slot: '03',
    title: 'The Red Door',
    year: '2025',
    category: 'Selected Film',
    duration: '04:38',
    tech: ['Digital · 40mm anamorphic', 'Generative plates · practical fog'],
    logline: 'Two strangers reach a tower with no windows and one lit door.',
    synopsis:
      'The fog has swallowed the road, the sea and whatever came before. What is left is a streetlamp, a tower that disappears into its own cloud, and a door glowing as if someone inside were expecting them. A quiet piece of science fiction about the moment before a decision.',
    poster: '/media/posters/the-red-door.webp',
    preview: '',
  },
  {
    id: 'a-coupe-in-havana',
    slot: '04',
    title: 'A Coupe in Havana',
    year: '2025',
    category: 'Visual Exploration',
    duration: '00:48',
    tech: ['Etching scans · macro', 'Image-to-video study'],
    logline: 'An engraving of 1930s Havana that slowly begins to move.',
    synopsis:
      'We started from a single etched plate: a black coupe parked beneath the Capitolio. Line by line the hatching loosens, the clouds drift and the chrome catches the light. A study in how far a still image can travel without losing the hand that drew it.',
    poster: '/media/posters/a-coupe-in-havana.webp',
    preview: '',
  },
]

/* ---- Journey: analogdan zekâya ------------------------------------------- */
/* İsteğe bağlı: bir durağa src: '/media/…' eklersen film karesinde yıl yerine
   o görsel görünür (3:2 yatay). */
export const JOURNEY = [
  {
    year: '1843',
    title: 'The sun draws a plant',
    text: 'Anna Atkins lays seaweed, and later ferns, on light-sensitive paper and lets daylight do the drawing. The first book of photographs is a book of plants.',
  },
  {
    year: '1895',
    title: 'The room goes dark',
    text: 'In the basement of a Paris café the Lumière brothers project moving pictures for a paying audience. Light learns to travel across a room.',
  },
  {
    year: '1927',
    title: 'The picture speaks',
    text: 'The Jazz Singer brings synchronised dialogue to the feature film. From here on, silence is a choice.',
  },
  {
    year: '1935',
    title: 'Far-seeing',
    text: 'Berlin begins one of the first regular television services. The German word for it is Fernsehen: far-seeing.',
  },
  {
    year: '1995',
    title: 'The frame leaves the camera',
    text: 'Toy Story becomes the first feature made entirely inside a computer. An image no longer needs a lens to exist.',
  },
  {
    year: '2022',
    title: 'The image answers back',
    text: 'Text-to-image models reach the public. A sentence can become a picture, and the question shifts from how to why.',
  },
  {
    year: 'Now',
    title: 'Fern',
    text: 'We stand at the far end of that line holding both ends of it: the pressed leaf and the machine.',
  },
]

/* ---- Process: düşünceden filme ------------------------------------------- */
export const PROCESS = [
  {
    no: '01',
    title: 'The Thought',
    text: 'Everything begins with an idea. A thought that has no image yet.',
    hand: 'Notebooks, long walks, late nights',
    machine: 'Nothing yet',
  },
  {
    no: '02',
    title: 'The Exploration',
    text: 'Ideas are researched, visual worlds are tried on, possibilities are opened and closed.',
    hand: 'References, memory, taste',
    machine: 'Hundreds of drafts, fast',
  },
  {
    no: '03',
    title: 'The Making',
    text: 'Human craft and AI meet. Images, sounds and movement take shape.',
    hand: 'Direction, performance, the cut',
    machine: 'Plates, texture, in-betweens',
  },
  {
    no: '04',
    title: 'The Film',
    text: 'Every piece comes together into a story worth telling.',
    hand: 'The last decision',
    machine: 'The render',
  },
]

/* ---- Herbarium: hatırlanmaya değer şeyler -------------------------------- */
export const HERBARIUM_COLLECTIONS = ['Forgotten Objects', 'Visual Fragments', 'Experiments', 'References']

export const HERBARIUM = [
  { no: '001', collection: 'Forgotten Objects', name: 'Bolex H16, wound by hand', src: '' },
  { no: '002', collection: 'Visual Fragments', name: 'Contact sheet, family unknown', src: '' },
  { no: '003', collection: 'Experiments', name: 'Fern study no. 7, diffusion on cyanotype', src: '' },
  { no: '004', collection: 'References', name: 'Atkins, British ferns, 1853', src: '' },
  { no: '005', collection: 'Forgotten Objects', name: 'Typewriter, one key missing', src: '' },
  { no: '006', collection: 'Visual Fragments', name: 'Frame 0412, light leak', src: '' },
  { no: '007', collection: 'Experiments', name: 'Grain transfer test, reel B', src: '' },
  { no: '008', collection: 'References', name: 'A stairwell worth lighting', src: '' },
]

/* Koleksiyon adının üzerine gelince açılan iki görsel (4:3 yatay) */
const H = '/media/herbarium'
export const HERBARIUM_IMAGES = {
  'Forgotten Objects': [
    { src: `${H}/01-camera.webp`, alt: 'A film camera with two reels, wound by hand' },
    { src: `${H}/02-monitor.webp`, alt: 'An old tube monitor showing a fern' },
  ],
  'Visual Fragments': [
    { src: `${H}/03-contact-sheet.webp`, alt: 'A contact sheet with one frame circled' },
    { src: `${H}/04-light-leak.webp`, alt: 'A frame burned by a light leak' },
  ],
  Experiments: [
    { src: `${H}/05-diffusion.webp`, alt: 'A fern print dissolving into particles' },
    { src: `${H}/06-grain.webp`, alt: 'A film camera printed in coarse dots' },
  ],
  References: [
    { src: `${H}/07-atkins.webp`, alt: 'A sun print of a fern on brushed paper' },
    { src: `${H}/08-stairwell.webp`, alt: 'A spiral stairwell seen from above' },
  ],
}

/* ---- Philosophy: neden yapıyoruz -----------------------------------------
   Her inanç iki yarım cümle: film şeridinin solunda ve sağında durur. */
export const BELIEFS = [
  ['We believe the future', 'should remember the past.'],
  ['Technology changes.', 'Imagination doesn’t.'],
  ['We explore the space between what once was', 'and what could be.'],
  ['We use new tools', 'to tell stories that feel timeless.'],
]

/* ---- Contact: akan film kareleri (4:3 yatay görsel; src boşken yer tutucu) --- */
export const FILM_FRAMES = [
  { src: '', alt: '' },
  { src: '', alt: '' },
  { src: '', alt: '' },
  { src: '', alt: '' },
  { src: '', alt: '' },
  { src: '', alt: '' },
  { src: '', alt: '' },
]

/* ---- Contact -------------------------------------------------------------- */
/* email: ekranda yazan adres · mailto: tıklanınca açılan e-postanın gideceği adres
   icon: yazı yerine logo (Contact.jsx → ICONS) */
export const CONTACT = {
  email: 'hello@fern.studio',
  mailto: 'kuluc.omer@gmail.com',
  social: [
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/omer_kuluc_?dmpr=d2hoaHIzaW1zbjF2' },
    { label: 'X', href: 'https://x.com/omer_kuluc_' },
    { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/omerkuluc/' },
  ],
}
