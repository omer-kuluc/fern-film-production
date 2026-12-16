/* ==========================================================================
   İçerik + medya yolları — hepsi tek yerde.

   Görsel / video eklemek için:
   1) Dosyayı  public/media/  klasörüne koy   (ör. public/media/reel.mp4)
   2) Aşağıdaki ilgili alana yolunu yaz        (ör. src: '/media/reel.mp4')
   Alan boş ('') kaldıkça sitede etiketli bir yer tutucu görünür.
   ========================================================================== */

export const LOGO = '/media/fern-logo-v4.webp'

/* "Watch the reel" bağlantısının açtığı sesli film */
export const SHOWREEL = {
  title: 'Showreel',
  duration: '01:45',
  src: '',
  poster: '',
}

/* ---- Work ---------------------------------------------------------------- */
export const WORK_CATEGORIES = ['Selected Films', 'Commercial Work', 'Experimental Films', 'Visual Explorations']

/* Yelpazede sırayla döner (Fan.jsx).
   poster:  dilimde duran film karesi (yatay kadraj, 5:4; konu ortada)
   preview: dilim öne gelince / hover'da sessizce oynayan kısa önizleme (3–6 sn)
   film:    tıklayınca tam ekran açılan film (sesli) */
export const PROJECTS = [
  {
    id: 'echoes-of-1998',
    slot: '01',
    title: 'Echoes of 1998',
    year: '2025',
    category: 'Commercial Work',
    duration: '01:12',
    tech: ['35mm · 40mm anamorphic', 'Diffusion pass · 16mm grain'],
    poster: '',
    preview: '',
    film: '',
  },
  {
    id: 'the-greenhouse-tapes',
    slot: '02',
    title: 'The Greenhouse Tapes',
    year: '2026',
    category: 'Selected Films',
    duration: '04:38',
    tech: ['Super 8 scans · 50mm', 'Frame interpolation · hand graded'],
    poster: '',
    preview: '',
    film: '',
  },
  {
    id: 'fernweh',
    slot: '03',
    title: 'Fernweh',
    year: '2026',
    category: 'Experimental Films',
    duration: '03:20',
    tech: ['Digital · 2.39:1', 'Generative plates · practical fog'],
    poster: '',
    preview: '',
    film: '',
  },
  {
    id: 'specimen-twelve',
    slot: '04',
    title: 'Specimen No. 12',
    year: '2026',
    category: 'Visual Explorations',
    duration: '00:48',
    tech: ['Cyanotype prints · macro', 'Image-to-video study'],
    poster: '',
    preview: '',
    film: '',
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
   Her inanç iki yarım cümle. Yarım cümle aydınlanınca nesnesi kendi tarafında
   (side) belirir. src: zemini saydam görsel (webp / png). */
const O = '/media/objects'
export const BELIEFS = [
  [
    { text: 'We believe the future', side: 'right', src: `${O}/ai-chip.webp`, alt: 'A processor with a fern glowing in its core' },
    { text: 'should remember the past.', side: 'left', src: `${O}/old-camera.webp`, alt: 'An early film camera on a wooden tripod' },
  ],
  [
    { text: 'Technology changes.', side: 'right', src: `${O}/devices.webp`, alt: 'A tube monitor, a laptop and a phone' },
    { text: 'Imagination doesn’t.', side: 'left', src: `${O}/paper-moon.webp`, alt: 'A paper moon, stars and a paper plane on strings' },
  ],
  [
    { text: 'We explore the space between what once was', side: 'left', src: `${O}/pressed-fern.webp`, alt: 'A pressed fern in an old frame' },
    { text: 'and what could be.', side: 'right', src: `${O}/open-door.webp`, alt: 'A door standing open onto light' },
  ],
  [
    { text: 'We use new tools', side: 'right', src: `${O}/cinema-camera.webp`, alt: 'A modern digital cinema camera' },
    { text: 'to tell stories that feel timeless.', side: 'left', src: `${O}/hourglass.webp`, alt: 'An hourglass' },
  ],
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
export const CONTACT = {
  email: 'hello@fern.studio',
  social: [
    { label: 'Instagram', href: '#' },
    { label: 'Vimeo', href: '#' },
    { label: 'X', href: '#' },
  ],
}
