/*
  ============================================================
  EVERYTHING YOU EDIT LIVES IN THIS FILE.
  ============================================================
*/

// ---------- YOU ----------
const SITE = {
  name: "Aúpa",
  url: "https://aupazalba.com", // your domain
  tagline: "20. Kolkata. Always carrying a camera.",
  // Shown when someone taps your name on the home page. One line per paragraph.
  about: [
    "In the Basque Country, aúpa is what you shout to cheer someone on. It's also my name.",
    "I'm 20, half Basque, half Indian, and I grew up in India.",
    "I photograph what I like, the way I see it.",
  ],
  email: "you@example.com",
  instagram: "https://instagram.com/",
  whatsapp: "910000000000", // 91 + your number, no spaces or +
  // Contact links still on the sample values above are hidden from the site until you put in real ones.
  // Photo Walks: false = the page says "Coming soon". The full page is kept in drafts/walks.html:
  // when it's ready, put real photos and details in it, move it back to walks.html and set this to true.
  walksReady: false,
  // The free email letter (sign-up box on the home page). Emails are kept and sent by the site itself
  // (worker.js). Write and send letters at aupazalba.com/desk.
  newsletter: {
    name: "Aúpa's letter",
    pitch: "Twice a month, I send you one photo I really like and the story behind why I picked it.",
  },
};

// ---------- COLLECTIONS (home page + Collections page) ----------
// Each collection shows on the home page as: one big main photo ("cover"), the title, the time period
// ("when") and your words ("description"), with a row of small photos underneath.
//   when:        "October – November 2025", or a range of years like "2022 – 2026"
//   description: a few lines about it. Leave "" for none yet.
//   hidden: true keeps a whole collection off the site (e.g. until it has real photos).
//   filters: true shows "All · Colour · Black & white" buttons above its photos (uses each photo's tags).
// Each collection can also have its own background on its own page ("theme"):
//   "taxi"          Kolkata taxi yellow with a red stripe
//   "train"         Indian Railways coach: beige with red stripes + a destination board
//   "slow-shutter"  dark, with soft drifting light trails
//   "red-earth"     Shantiniketan's red soil
//   "night-temple"  purple night, a gold glow and tiny yellow/red bar lights (Thailand)
//   "vietnam"       warm night, soft gold and a little red (the flag's colours)
//   leave theme out for the normal black & gold
// "board" (train theme) is the text painted on the coach. Make it say whatever you like.
//
// To add a photo: put the file in images/ and add a line like
//   { src: "images/howrah.jpg", title: "Howrah, 6am", shutter: "1/250s", aperture: "f/8", iso: "200", focal: "35mm", place: "Howrah", year: "2026" },
// Only src is required. "title" shows on hover and in full screen; "alt" describes the photo for screen readers.
// "story" (optional) adds a Story button in full screen: the photo with your words beside it. One line, or a few:
//   story: ["Why I took it.", "What happened just after."],
// Photos without a story simply don't show the button.
// "w" and "h" (pixel size) let the wall lay out before the photo loads; I fill them in when I add photos.
// "private: true" keeps a photo in your files but never shows it on the site.
// Rule: no children's faces without a parent's OK, no private homes, nothing that shows where you live.
// "cover" = which photo (counting from 0) is the big main photo. 0 = the first one.
// Main photos are always shown square (so they all match); pick one that is square or close to it.
const ALBUMS = [
  {
    id: "vietnam",
    title: "Vietnam",
    when: "November 23 – December 10, 2026",
    description: "",
    theme: "vietnam",
    filters: true, // shows "Colour" and "Black & white" buttons above the photos
    cover: 4, // the man under the red lanterns
    photos: [
      { src: "images/vietnam-01.jpg", w: 2000, h: 2000, shutter: "1/60s", aperture: "f/1.7", iso: "50", year: "2026", alt: "A man looking out of a window in a weathered wooden wall scratched with writing", tags: ["colour"] },
      { src: "images/vietnam-02.jpg", w: 2000, h: 1500, shutter: "1/600s", aperture: "f/1.7", iso: "10", year: "2026", alt: "A runner passes a delivery rider who sits watching the sea", tags: ["colour"] },
      { src: "images/vietnam-03.jpg", w: 2000, h: 1500, shutter: "1/2000s", aperture: "f/1.7", iso: "10", year: "2026", alt: "A construction worker resting on red earth as the sun flares behind a sign", tags: ["colour"] },
      { src: "images/vietnam-04.jpg", w: 2000, h: 1430, shutter: "1/1250s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: a wide, grainy sky full of cloud", tags: ["bw"] },
      { src: "images/vietnam-05.jpg", w: 1967, h: 1967, shutter: "1/150s", aperture: "f/1.9", iso: "1249", year: "2026", alt: "A man on his phone outside a closed restaurant under red lanterns at night", tags: ["colour"] },
      { src: "images/vietnam-06.jpg", w: 2000, h: 2000, shutter: "1/17000s", aperture: "f/2.4", iso: "50", year: "2026", alt: "Black and white: a city skyline across the water, fishing boats in front", tags: ["bw",  "architecture"] },
      { src: "images/vietnam-07.jpg", w: 1909, h: 1909, shutter: "1/15s", aperture: "f/1.9", iso: "640", year: "2026", alt: "A figure walking past a building washed in pink light at night", tags: ["colour",  "slow",  "architecture"] },
      { src: "images/vietnam-08.jpg", w: 2000, h: 1997, shutter: "1/30s", aperture: "f/1.9", iso: "1998", year: "2026", alt: "A man working in a lit shop at night, a Christmas tree in the window", tags: ["colour"] },
      { src: "images/vietnam-09.jpg", w: 1498, h: 2000, shutter: "2.5s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: palm leaves blurred by the wind at night", tags: ["bw",  "slow"] },
      { src: "images/vietnam-10.jpg", w: 1244, h: 1242, shutter: "1/50s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: dark clouds over the sea, a far skyline on the horizon", tags: ["bw"] },
      { src: "images/vietnam-11.jpg", w: 1498, h: 2000, shutter: "1/10s", aperture: "f/1.9", iso: "1249", year: "2026", alt: "Night clouds piled over the sea, the waves lit white", tags: ["colour"] },
      { src: "images/vietnam-12.jpg", w: 2000, h: 2000, shutter: "1/500s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A full moon in a blue and orange sky above the sea, a small ship on the horizon", tags: ["colour"] },
      { src: "images/vietnam-13.jpg", w: 1383, h: 1383, shutter: "1/400s", aperture: "f/1.9", iso: "50", year: "2026", alt: "The moon in a dark blue sky above red clouds", tags: ["colour"] },
      { src: "images/vietnam-14.jpg", w: 1383, h: 1380, shutter: "1/80s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Raindrops rippling a puddle in the dark", tags: ["colour"] },
      { src: "images/vietnam-15.jpg", w: 1794, h: 1792, year: "2026", alt: "A ship on the horizon under a heavy storm sky", tags: ["colour"] },
      { src: "images/vietnam-16.jpg", w: 1011, h: 1011, shutter: "1/20s", aperture: "f/1.9", iso: "1249", year: "2026", alt: "A tower block at night, a few windows lit, one red light", tags: ["colour", "architecture"] },
    ],
  },
  {
    id: "thailand",
    title: "Thailand",
    theme: "night-temple",
    when: "October 22 – November 17, 2026",
    description: "",
    cover: 4, // the golden Buddha at dusk (square)
    photos: [
      { src: "images/thailand-01.jpg", w: 1625, h: 2000, shutter: "1/125s", aperture: "f/1.9", iso: "100", year: "2026", alt: "An old woman reading in the doorway of a small shop under hanging wind chimes", tags: ["colour"] },
      { src: "images/thailand-02.jpg", w: 1949, h: 2000, shutter: "1/50s", aperture: "f/1.9", iso: "253", year: "2026", alt: "A man on his phone inside a workshop, framed by red folding gates", tags: ["colour"] },
      { src: "images/thailand-03.jpg", w: 2000, h: 1504, shutter: "1/6s", aperture: "f/2.2", iso: "319", year: "2026", alt: "A tuk-tuk driver checking his phone at dusk while traffic blurs past", tags: ["colour", "slow"] },
      { src: "images/thailand-04.jpg", w: 1979, h: 2000, shutter: "1/250s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Looking up past two walls at a temple tower, in sepia", tags: ["bw", "architecture"] },
      { src: "images/thailand-05.jpg", w: 2000, h: 2000, shutter: "1/60s", aperture: "f/1.9", iso: "250", year: "2026", alt: "A golden Buddha lit up against a purple evening sky", tags: ["colour"] },
      { src: "images/thailand-06.jpg", w: 1986, h: 1983, shutter: "1/25s", aperture: "f/1.9", iso: "100", year: "2026", alt: "A woman in the lit doorway of a dark shopfront before dawn", tags: ["colour"] },
      { src: "images/thailand-07.jpg", w: 1498, h: 2000, shutter: "1/400s", aperture: "f/1.9", iso: "400", year: "2026", alt: "A street lamp glowing against a deep blue sky", tags: ["colour"] },
      { src: "images/thailand-08.jpg", w: 1638, h: 1638, shutter: "1/60s", aperture: "f/1.9", iso: "200", year: "2026", alt: "A shop worker on the phone, an escalator glowing green behind her", tags: ["colour"] },
      { src: "images/thailand-09.jpg", w: 1063, h: 1063, shutter: "1/4000s", aperture: "f/1.9", iso: "160", year: "2026", alt: "Black and white: clouds reflected across a glass tower", tags: ["bw", "architecture"] },
      { src: "images/thailand-10.jpg", w: 1504, h: 2000, year: "2026", alt: "Black and white: looking up a ribbed stairwell to a skylight", tags: ["bw", "architecture"] },
      { src: "images/thailand-11.jpg", w: 730, h: 730, shutter: "1/320s", aperture: "f/1.9", iso: "100", year: "2026", alt: "Raindrops rippling a dark puddle, one orange leaf beneath", tags: ["colour"] },
      { src: "images/thailand-12.jpg", w: 1126, h: 2000, shutter: "1/60s", aperture: "f/1.9", iso: "125", year: "2026", alt: "An old man behind a glass counter in his shop at night", tags: ["colour"] },
    ],
  },
  {
    id: "trains",
    title: "Trains",
    theme: "train",
    board: "HWH ⇄ BWN · GENERAL · UNRESERVED",
    when: "2022 – 2026",
    description: "",
    cover: 5,
    photos: [
      { src: "images/trains-01.jpg", w: 1483, h: 2000, shutter: "1/20s", aperture: "f/1.9", iso: "160", year: "2026", alt: "Through the window of a yellow coach", tags: ["colour"] },
      { src: "images/trains-02.jpg", w: 2000, h: 1500, shutter: "1/8s", aperture: "f/1.9", iso: "500", year: "2024", alt: "A man looks back as a train blurs past the platform at night", tags: ["colour", "slow"] },
      { src: "images/trains-03.jpg", w: 1068, h: 1043, alt: "A silhouette standing in a lit train doorway", tags: ["colour"] },
      { src: "images/trains-04.jpg", w: 2000, h: 2000, shutter: "1/20s", aperture: "f/1.9", iso: "2156", year: "2025", alt: "Faces pressed behind the barred windows of a crowded train", tags: ["colour"] },
      { src: "images/trains-05.jpg", w: 2000, h: 1124, shutter: "1/15s", aperture: "f/6.3", iso: "80", year: "2025", alt: "Black and white: a train rushing past with someone at the door", tags: ["bw", "slow"] },
      { src: "images/trains-06.jpg", w: 2000, h: 1994, shutter: "1/800s", aperture: "f/1.9", iso: "125", year: "2026", alt: "Orange light falling across coach windows", tags: ["colour"] },
      { src: "images/trains-07.jpg", w: 1999, h: 2000, shutter: "1/12s", aperture: "f/2.2", iso: "2500", year: "2024", alt: "Sweeping the platform as a train streaks by", tags: ["colour", "slow"] },
      { src: "images/trains-08.jpg", w: 1126, h: 2000, shutter: "1/180s", aperture: "f/1.7", iso: "100", year: "2022", alt: "A dark coach corridor with a red-lit window at the end", tags: ["colour"] },
      { src: "images/trains-09.jpg", w: 2000, h: 906, shutter: "1/6s", aperture: "f/1.9", iso: "125", year: "2025", alt: "Black and white: a crowded platform at night", tags: ["bw", "slow"] },
      { src: "images/trains-10.jpg", w: 1498, h: 2000, shutter: "1/200s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A single lit window in the dark", tags: ["colour"] },
    ],
  },
  {
    id: "slow-shutter",
    title: "Slow Shutter",
    theme: "slow-shutter",
    when: "2023 – 2025",
    description: "",
    cover: 3,
    photos: [
      { src: "images/slow-shutter-01.jpg", w: 2000, h: 1334, shutter: "1/6s", aperture: "f/7.1", iso: "400", year: "2023", alt: "A porter balancing a basket on his head as a blue and yellow bus streaks past", tags: ["colour", "slow"] },
      { src: "images/slow-shutter-02.jpg", w: 2000, h: 1125, shutter: "1/20s", aperture: "f/5", iso: "800", year: "2025", alt: "Black and white: a cycle rickshaw sharp against a blurred street", tags: ["bw", "slow"] },
      { src: "images/slow-shutter-03.jpg", w: 2000, h: 1129, shutter: "1/2s", aperture: "f/2.2", iso: "50", year: "2025", alt: "People running toward blue lights, their shadows stretched long", tags: ["colour", "slow"] },
      { src: "images/slow-shutter-04.jpg", w: 2000, h: 2000, shutter: "1/7s", aperture: "f/4", iso: "640", year: "2023", alt: "A woman blurs past the window of a Ladies coach, in sepia", tags: ["bw", "slow"] },
      { src: "images/slow-shutter-05.jpg", w: 2000, h: 1124, shutter: "1/8s", aperture: "f/5.6", iso: "1600", year: "2025", alt: "Black and white: a cyclist in focus while the street streaks behind him", tags: ["bw", "slow"] },
      { src: "images/slow-shutter-06.jpg", w: 2000, h: 1129, shutter: "1/6s", aperture: "f/2.2", iso: "200", year: "2024", alt: "A night street of blurred passers-by and a dog asleep on the pavement", tags: ["colour", "slow"] },
    ],
  },
  {
    id: "taxis",
    title: "Taxis",
    theme: "taxi",
    hidden: true, // until it has real photos
    when: "",
    description: "",
    cover: 0,
    photos: [
      { src: "https://picsum.photos/id/1067/1200/800", title: "Rank outside Howrah", shutter: "1/250s", aperture: "f/5.6", iso: "200", year: "2026" },
      { src: "https://picsum.photos/id/1062/1500/1000?grayscale", title: "Driver's break", shutter: "1/125s", aperture: "f/2.8", iso: "400", year: "2025" },
      { src: "https://picsum.photos/id/1080/700/1000", title: "Mirror", shutter: "1/200s", aperture: "f/4", iso: "200" },
      { src: "https://picsum.photos/id/1084/1200/800", title: "Yellow on yellow", shutter: "1/500s", aperture: "f/8", iso: "100" },
      { src: "https://picsum.photos/id/103/800/1000?grayscale", title: "Meter down" },
      { src: "https://picsum.photos/id/1050/900/900", title: "Monsoon ride" },
    ],
  },
  {
    id: "streets-of-kolkata",
    title: "Streets of Kolkata",
    when: "2023 – 2026",
    description: "",
    cover: 0,
    photos: [
      { src: "images/streets-of-kolkata-01.jpg", w: 2000, h: 1999, shutter: "1/250s", aperture: "f/4", iso: "400", year: "2025", alt: "A man in an orange shawl caught in a shaft of morning light", tags: ["colour"] },
      { src: "images/streets-of-kolkata-02.jpg", w: 2000, h: 1999, shutter: "1/80s", aperture: "f/4.4", iso: "80", year: "2023", alt: "Black and white: a man shaking out a checked cloth in front of a shop shutter", tags: ["bw"] },
      { src: "images/streets-of-kolkata-03.jpg", w: 2000, h: 1999, shutter: "1/640s", aperture: "f/4", iso: "640", year: "2024", alt: "A man standing waist-deep in the river, ripples around him, in sepia", tags: ["bw"] },
      { src: "images/streets-of-kolkata-04.jpg", w: 2000, h: 2000, shutter: "1/250s", aperture: "f/6.3", iso: "1600", year: "2024", alt: "Black and white: an old woman wrapped in a shawl beneath a tarpaulin", tags: ["bw"] },
      { src: "images/streets-of-kolkata-05.jpg", w: 2000, h: 1082, shutter: "1/160s", aperture: "f/4", iso: "640", year: "2024", alt: "Black and white: a man smiling to himself under hanging cloth", tags: ["bw"] },
      { src: "images/streets-of-kolkata-06.jpg", w: 2000, h: 1500, shutter: "1/35s", aperture: "f/1.9", iso: "567", year: "2025", alt: "An old man with a cane sitting on a step in a lane lit orange at night", tags: ["colour"] },
      { src: "images/streets-of-kolkata-07.jpg", w: 2000, h: 1873, shutter: "1/100s", aperture: "f/1.9", iso: "67", year: "2025", alt: "A woman leaning on the rail at the top of a lit metro stairway", tags: ["colour"] },
      { src: "images/streets-of-kolkata-08.jpg", w: 2000, h: 1333, shutter: "1/125s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: a taxi driver reading the newspaper at the wheel", tags: ["bw"] },
      { src: "images/streets-of-kolkata-09.jpg", w: 2000, h: 1331, shutter: "1/500s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: a man holding his head as he walks past shop shutters", tags: ["bw"] },
    ],
  },
  {
    id: "shantiniketan",
    title: "Shantiniketan",
    theme: "red-earth",
    hidden: true, // until it has real photos
    when: "",
    description: "",
    cover: 0,
    photos: [
      { src: "https://picsum.photos/id/1036/900/600", title: "Khoai", shutter: "1/250s", aperture: "f/11", iso: "100", place: "Khoai", year: "2025" },
      { src: "https://picsum.photos/id/338/600/900?grayscale", title: "Baul singer", shutter: "1/160s", aperture: "f/2.8", iso: "400", focal: "85mm", place: "Sonajhuri Haat", year: "2025" },
      { src: "https://picsum.photos/id/1039/900/600", title: "After the rain", shutter: "1/125s", aperture: "f/5.6", iso: "200", year: "2025" },
      { src: "https://picsum.photos/id/1015/1600/900", title: "Kopai river" },
      { src: "https://picsum.photos/id/1047/800/1000?grayscale", title: "Haat, late afternoon" },
    ],
  },
];

// ---------- PORTFOLIO (portfolio.html) ----------
// The photos I'm proudest of, in the order they appear. To add one, copy its line from a
// collection or the Image Bank above (or add a new photo the usual way) and put it where you want it.
const PORTFOLIO = [
  { src: "images/thailand-03.jpg", w: 2000, h: 1504, shutter: "1/6s", aperture: "f/2.2", iso: "319", year: "2026", alt: "A tuk-tuk driver checking his phone at dusk while traffic blurs past" },
  { src: "images/thailand-04.jpg", w: 1979, h: 2000, shutter: "1/250s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Looking up past two walls at a temple tower, in sepia" },
  { src: "images/thailand-10.jpg", w: 1504, h: 2000, year: "2026", alt: "Black and white: looking up a ribbed stairwell to a skylight" },
  { src: "images/trains-06.jpg", w: 2000, h: 1994, shutter: "1/800s", aperture: "f/1.9", iso: "125", year: "2026", alt: "Orange light falling across coach windows" },
  { src: "images/bank-01.jpg", w: 1518, h: 1259, shutter: "1/15s", aperture: "f/1.9", iso: "200", year: "2026", alt: "A tree lit against the dark night sky" },
  { src: "images/streets-of-kolkata-06.jpg", w: 2000, h: 1500, shutter: "1/35s", aperture: "f/1.9", iso: "567", year: "2025", alt: "An old man with a cane sitting on a step in a lane lit orange at night" },
  { src: "images/streets-of-kolkata-03.jpg", w: 2000, h: 1999, shutter: "1/640s", aperture: "f/4", iso: "640", year: "2024", alt: "A man standing waist-deep in the river, ripples around him, in sepia" },
  { src: "images/portfolio-01.jpg", w: 1179, h: 1267, shutter: "1/800s", aperture: "f/1.9", iso: "50", year: "2024", alt: "Black and white: a girl peering out of a bus window, her hand at her face" },
  { src: "images/trains-02.jpg", w: 2000, h: 1500, shutter: "1/8s", aperture: "f/1.9", iso: "500", year: "2024", alt: "A man looks back as a train blurs past the platform at night" },
];

// ---------- IMAGE BANK FILTERS (bank.html) ----------
// The options in the Image Bank's Filter. Each photo (in the collections and in IMAGE_BANK) has
// tags: [...] with the ids below; a photo shows under every option whose id is in its tags.
// To add an option: add a line here, then add its id to the photos' tags.
const BANK_FILTERS = [
  { id: "bw", label: "Black & white" },
  { id: "colour", label: "Colour" },
  { id: "slow", label: "Slow shutter" },
  { id: "architecture", label: "Architecture" },
];

// ---------- IMAGE BANK (bank.html) ----------
// The Image Bank shows these picks first, then every photo from every collection automatically.
// Put photos here that you like but that aren't in any collection. Same fields as a collection photo:
//   { src: "images/bank-01.jpg", w: 2000, h: 1333, shutter: "1/250s", aperture: "f/4", iso: "200", year: "2026", alt: "..." },
const IMAGE_BANK = [
  { src: "images/bank-01.jpg", w: 1518, h: 1259, shutter: "1/15s", aperture: "f/1.9", iso: "200", year: "2026", alt: "A tree lit against the dark night sky", tags: ["bw"] },
  { src: "images/bank-03.jpg", w: 2000, h: 2000, shutter: "1/2500s", aperture: "f/2.2", iso: "50", year: "2026", alt: "Black and white: looking up a ribbed light well to a strip of cloudy sky", tags: ["bw", "architecture"] },
  { src: "images/bank-04.jpg", w: 628, h: 628, shutter: "1/6400s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: the sharp corner of a glass tower against the sky", tags: ["bw", "architecture"] },
  { src: "images/bank-05.jpg", w: 1999, h: 1999, shutter: "1/3200s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: a hard shadow across a whitewashed wall under tangled wires", tags: ["bw", "architecture"] },
  { src: "images/bank-06.jpg", w: 1729, h: 1729, shutter: "1/3200s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A temple roof's gilded corner against a blue sky and the city skyline, with the moon", tags: ["colour"] },
  { src: "images/bank-07.jpg", w: 1498, h: 2000, shutter: "1/30s", aperture: "f/1.9", iso: "160", year: "2026", alt: "A giant golden Buddha lit at night above dark water, a streak of light passing", tags: ["colour", "slow"] },
  { src: "images/bank-08.jpg", w: 1843, h: 1844, year: "2026", alt: "Looking up at a huge seated Buddha, a branch of leaves at the edge, in sepia", tags: ["bw"] },
  { src: "images/bank-09.jpg", w: 2000, h: 1498, shutter: "1/250s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A chestnut seller under a red tent in the rain, a plastic bag over her hair", tags: ["colour"] },
  { src: "images/bank-10.jpg", w: 2000, h: 1997, shutter: "1/8s", aperture: "f/2.2", iso: "800", year: "2026", alt: "A dark alley with one lit figure walking away at the far end", tags: ["colour"] },
  { src: "images/bank-11.jpg", w: 2000, h: 2000, shutter: "1/25s", aperture: "f/1.9", iso: "800", year: "2026", alt: "A boy in an orange shirt eating on the step of a closed CICELLE shopfront", tags: ["colour"] },
  { src: "images/bank-12.jpg", w: 1949, h: 1946, shutter: "1/500s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A man on his phone by a bright plane window in a dark cabin", tags: ["colour"] },
  { src: "images/bank-13.jpg", w: 1498, h: 2000, shutter: "1/800s", aperture: "f/1.9", iso: "50", year: "2026", alt: "A single lit plane window in a completely dark cabin", tags: ["colour"] },
  { src: "images/bank-14.jpg", w: 1504, h: 2000, shutter: "1/800s", aperture: "f/2.2", iso: "50", year: "2026", alt: "Red seat backs caught in a beam of light in a dark plane cabin", tags: ["colour"] },
  { src: "images/bank-15.jpg", w: 1063, h: 1063, shutter: "1/150s", aperture: "f/1.9", iso: "100", year: "2026", alt: "A masked passenger seen through the window of a striped Thai train in the rain", tags: ["colour"] },
  { src: "images/bank-16.jpg", w: 2000, h: 1498, shutter: "1/110s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: a man leaning out of a painted bus window, looking back", tags: ["bw"] },
  { src: "images/bank-17.jpg", w: 2000, h: 1333, shutter: "1/1000s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: two women looking up beside a parked coach", tags: ["bw"] },
  { src: "images/bank-18.jpg", w: 2000, h: 1333, shutter: "1/80s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: an older woman with a nose ring looking out of a bus window", tags: ["bw"] },
  { src: "images/bank-19.jpg", w: 2000, h: 1333, shutter: "1/800s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: a girl leaning out of a bus window, her hand's shadow on the side", tags: ["bw"] },
  { src: "images/bank-20.jpg", w: 2000, h: 1500, shutter: "1/30s", aperture: "f/8", iso: "400", year: "2026", alt: "Black and white: two kids pressed against a glass window, smiling", tags: ["bw"] },
  { src: "images/bank-21.jpg", w: 2000, h: 1617, shutter: "1/1000s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: a man resting his arm in an open bus window", tags: ["bw"] },
  { src: "images/bank-22.jpg", w: 2000, h: 1385, shutter: "1/400s", aperture: "f/6.3", iso: "400", year: "2026", alt: "Black and white: a blurred passenger behind a misted train window", tags: ["bw"] },
  { src: "images/bank-23.jpg", w: 2000, h: 1500, alt: "Black and white: a man glancing back in front of train coach 138117", tags: ["bw"] },
  { src: "images/bank-24.jpg", w: 2000, h: 2000, shutter: "1/60s", aperture: "f/2.8", iso: "400", year: "2024", alt: "Black and white: someone sitting in a window, lit from behind, in a dark room", tags: ["bw"] },
  { src: "images/bank-25.jpg", w: 1500, h: 2000, shutter: "1/100s", aperture: "f/1.9", iso: "394", year: "2025", alt: "A dog resting its head on a striped red, yellow and blue rug", tags: ["colour"] },
  { src: "images/bank-26.jpg", w: 2000, h: 1428, shutter: "1/60s", aperture: "f/2.8", iso: "80", year: "2025", alt: "Black and white: one man stretching, another on his phone, against a stained wall", tags: ["bw"] },
  { src: "images/bank-27.jpg", w: 2000, h: 1999, shutter: "1/640s", aperture: "f/4", iso: "640", year: "2024", alt: "Black and white: a man crouched on the riverbank among pigeons, a jetty behind", tags: ["bw"] },
  { src: "images/bank-28.jpg", w: 2000, h: 2000, shutter: "1/35s", aperture: "f/1.9", iso: "417", year: "2024", alt: "Black and white: a metro worker resting on a bench at night by the construction wall", tags: ["bw"] },
  { src: "images/bank-29.jpg", w: 2000, h: 2000, shutter: "1/20s", aperture: "f/1.9", iso: "515", year: "2024", alt: "Two figures with umbrellas under a street lamp in thick night fog", tags: ["bw"] },
  { src: "images/bank-30.jpg", w: 2000, h: 1500, alt: "A wider view of two figures with umbrellas under a street lamp in night fog", tags: ["bw"] },
  { src: "images/bank-31.jpg", w: 2000, h: 1124, shutter: "1/2500s", aperture: "f/2.8", iso: "80", year: "2024", alt: "Fog rolling over a hillside, electricity poles fading into it", tags: ["bw"] },
  { src: "images/bank-32.jpg", w: 1879, h: 2000, shutter: "1/8000s", aperture: "f/5", iso: "1000", year: "2024", alt: "A man in white sitting beneath scalloped arches, in sepia", tags: ["bw"] },
  { src: "images/bank-33.jpg", w: 2000, h: 1127, shutter: "1/5000s", aperture: "f/5", iso: "1000", year: "2024", alt: "A man sitting alone on the mosque steps, people gathered by the arch above", tags: ["bw"] },
  { src: "images/bank-34.jpg", w: 2000, h: 1077, shutter: "1/6400s", aperture: "f/5.6", iso: "1000", year: "2024", alt: "Black and white: a woman in sunglasses and a head scarf, a dome framed in the arch behind", tags: ["bw"] },
  { src: "images/bank-35.jpg", w: 2000, h: 2000, shutter: "1/250s", aperture: "f/5.5", iso: "400", year: "2023", alt: "Black and white: a man's silhouette against a towering cloud", tags: ["bw"] },
  { src: "images/bank-36.jpg", w: 2000, h: 2000, shutter: "1/25s", aperture: "f/1.9", iso: "2003", year: "2024", alt: "Black and white: women at a bus window watching a cyclist pass in the rain at night", tags: ["bw"] },
  { src: "images/bank-37.jpg", w: 2000, h: 2000, shutter: "1/290s", aperture: "f/1.9", iso: "50", year: "2025", alt: "A small boy reaching up to knock on huge blue wooden doors", tags: ["colour"] },
  { src: "images/bank-38.jpg", w: 2000, h: 1999, shutter: "1/50s", aperture: "f/1.9", iso: "100", year: "2025", alt: "A man sitting by blue shutters, a ginger dog standing in front", tags: ["colour"] },
  { src: "images/bank-39.jpg", w: 2000, h: 1500, alt: "People gathered at a river's edge at dusk, water rushing over a weir", tags: ["colour"] },
  { src: "images/bank-40.jpg", w: 2000, h: 1124, shutter: "1/640s", aperture: "f/7.1", iso: "200", year: "2025", alt: "A figure reaching across stacks of hay, silhouetted against a pale sky", tags: ["bw"] },
  { src: "images/bank-41.jpg", w: 2000, h: 791, shutter: "1/160s", aperture: "f/6.3", iso: "200", year: "2023", alt: "The Victoria Memorial's dome over a misty field of people", tags: ["colour"] },
  { src: "images/bank-42.jpg", w: 2000, h: 1124, shutter: "1/500s", aperture: "f/2.8", iso: "80", year: "2024", alt: "A silhouette in profile against thick orange fog and prayer flags", tags: ["colour"] },
  { src: "images/bank-43.jpg", w: 2000, h: 1124, shutter: "1/60s", aperture: "f/2.8", iso: "200", year: "2024", alt: "A woman in a hood smoking, looking up at a misty pine forest, in sepia", tags: ["bw"] },
  { src: "images/bank-44.jpg", w: 2000, h: 1125, shutter: "1/14400s", aperture: "f/1.7", iso: "100", year: "2022", alt: "Bathers in a bright blue sea, waves breaking over the rocks", tags: ["colour"] },
  { src: "images/bank-45.jpg", w: 2000, h: 1500, alt: "People at a café window looking out at a misty hill street", tags: ["colour"] },
  { src: "images/bank-46.jpg", w: 2000, h: 1999, shutter: "1/80s", aperture: "f/4", iso: "640", year: "2024", alt: "Black and white: an old man smoking by a pole as another man walks past the flower stalls", tags: ["bw"] },
  { src: "images/bank-47.jpg", w: 2000, h: 1124, shutter: "1/125s", aperture: "f/3.5", iso: "80", year: "2025", alt: "Black and white: a man resting among bamboo scaffolding", tags: ["bw"] },
  { src: "images/bank-48.jpg", w: 2000, h: 1059, shutter: "1/60s", aperture: "f/2.9", iso: "100", year: "2025", alt: "Black and white: an old woman at a loom, framed between two hands", tags: ["bw"] },
  { src: "images/bank-49.jpg", w: 2000, h: 1913, shutter: "1/15s", aperture: "f/1.9", iso: "640", year: "2026", alt: "A pink-lit building at night, one figure standing by a lit window", tags: ["colour", "architecture"] },
  { src: "images/bank-50.jpg", w: 1244, h: 1242, shutter: "1/50s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: a dark stormy sea, a city skyline low on the horizon", tags: ["bw"] },
  { src: "images/bank-51.jpg", w: 1498, h: 2000, shutter: "1/10s", aperture: "f/1.9", iso: "1249", year: "2026", alt: "Night clouds piled over the sea, moonlit waves breaking on the shore", tags: ["colour"] },
  { src: "images/bank-52.jpg", w: 2000, h: 2000, shutter: "1/500s", aperture: "f/1.9", iso: "50", year: "2026", alt: "The moon over the sea at dusk, a small ship on the horizon", tags: ["colour"] },
  { src: "images/bank-53.jpg", w: 1383, h: 1383, shutter: "1/400s", aperture: "f/1.9", iso: "50", year: "2026", alt: "The moon above red-lit clouds in a dark blue sky", tags: ["colour"] },
  { src: "images/bank-54.jpg", w: 2000, h: 1498, shutter: "1/25s", aperture: "f/1.9", iso: "3200", year: "2026", alt: "Two people sitting on a dark beach, city towers lit up beyond", tags: ["colour"] },
  { src: "images/bank-55.jpg", w: 1498, h: 2000, shutter: "2.5s", aperture: "f/1.9", iso: "50", year: "2026", alt: "Black and white: palm fronds blurred against the night sky", tags: ["bw", "slow"] },
  { src: "images/bank-56.jpg", w: 2000, h: 1125, shutter: "1/1400s", aperture: "f/1.7", iso: "100", year: "2023", alt: "Black and white: a woman shading her eyes as autos wait behind her", tags: ["bw"] },
  { src: "images/bank-58.jpg", w: 2000, h: 1067, shutter: "1/40s", aperture: "f/8", iso: "100", year: "2026", alt: "Black and white: a man in a white shawl sitting in an arched niche", tags: ["bw", "architecture"] },
  { src: "images/bank-59.jpg", w: 2000, h: 1333, shutter: "1/160s", aperture: "f/8", iso: "400", year: "2026", alt: "Black and white: feet and a reflection crossing a puddle", tags: ["bw"] },
  { src: "images/bank-60.jpg", w: 2000, h: 1333, shutter: "1/320s", aperture: "f/8", iso: "400", year: "2026", alt: "Black and white: a man crouched at the water's edge on the ghat steps", tags: ["bw"] },
  { src: "images/bank-61.jpg", w: 2000, h: 2000, shutter: "1/2500s", aperture: "f/5", iso: "1000", year: "2024", alt: "Black and white: men carrying a Durga idol on their shoulders", tags: ["bw"] },
  { src: "images/bank-62.jpg", w: 2000, h: 1500, shutter: "1/80s", aperture: "f/1.9", iso: "320", year: "2024", alt: "A seller under a single bulb among plastic goods at a night market", tags: ["colour"] },
  { src: "images/bank-63.jpg", w: 1879, h: 1879, shutter: "1/500s", aperture: "f/14", iso: "250", year: "2023", alt: "Black and white: a boat on a moonlit river", tags: ["bw"] },
  { src: "images/bank-64.jpg", w: 2000, h: 1500, shutter: "1/50s", aperture: "f/1.7", iso: "141", year: "2022", alt: "Tower blocks with lit windows under an orange sky", tags: ["colour", "architecture"] },
  { src: "images/bank-65.jpg", w: 2000, h: 2000, shutter: "1/50s", aperture: "f/1.7", iso: "83", year: "2022", alt: "A lattice radio tower with a red light in green haze", tags: ["colour", "architecture"] },
  { src: "images/bank-66.jpg", w: 2000, h: 2000, shutter: "1/340s", aperture: "f/1.9", iso: "50", year: "2024", alt: "A figure seen through a hanging cloth, an arch behind, in sepia", tags: ["bw"] },
];

// ---------- PHOTO WALKS (we'll work on this section later) ----------
const WALK_STORIES = [
  {
    src: "https://picsum.photos/id/1067/900/600",
    title: "Waiting for the 3C/1",
    walk: "North Kolkata Lanes", date: "Nov 2026",
    person: "Example walker",
    why: "Why they came on the walk.",
    thought: "What I was thinking when I took this.",
  },
];

const WALKS = [
  {
    name: "North Kolkata Lanes", city: "Kolkata",
    img: "https://picsum.photos/id/1048/900/600",
    duration: "≈ 4 hours", price: "₹1,500 / person",
    route: "Shobhabazar → Kumartuli → Ahiritola Ghat → College Street",
    blurb: "Old mansions, the potters' quarter where Durga idols are made by hand, a ferry across the Hooghly, and the book stalls of Boi Para.",
  },
  {
    name: "Bridge & Flowers at Dawn", city: "Kolkata",
    img: "https://picsum.photos/id/1078/900/600",
    duration: "≈ 3 hours, starts ~5:30am", price: "₹1,200 / person",
    route: "Mullick Ghat Flower Market → Howrah Bridge → the ghats",
    blurb: "The flower market under Howrah Bridge at its busiest, and the city waking up.",
  },
  {
    name: "Shantiniketan Day", city: "Shantiniketan",
    img: "https://picsum.photos/id/1036/900/600",
    duration: "Full day (best on a Saturday)", price: "₹2,500 / person + train fare",
    route: "Train from Howrah → Visva-Bharati → Khoai → Sonajhuri Haat",
    blurb: "Tagore's university town, red-earth Khoai, and the Saturday haat. We go by local train.",
  },
];
