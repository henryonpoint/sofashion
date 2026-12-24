// Writes the posters as things to hang: src/data/items-posters.json and colors-posters.json. Run: node tools/posters-items.cjs
// The pictures themselves come from tools/posters.cjs, which has to run first when a poster is new.
const fs = require('fs');
/** What a poster hangs in, for each color choice: frames first, then washi tape and clips. The first frame differs, so a shelf of them is not all black. */
const F = { black: '#211e20', oak: '#c99f68/wood', white: '#f7f3ea', gold: '#c7a04f/metal', walnut: '#6a4129/wood' }; const LOOSE = [['#f0b3ae', 'tape'], ['#f2d072', 'tape'], ['#2a2729', 'clip']];
const sets = {}; const hung = [...Object.keys(F).map(() => 'frame'), ...LOOSE.map((l) => l[1])]; for (const first of ['black', 'oak', 'white', 'gold']) sets[`poster-${first}`] = [first, ...Object.keys(F).filter((k) => k !== first)].map((k) => [F[k]]).concat(LOOSE.map(([c]) => [c]));
const SIZE = { L: [0.7, 1], M: [0.53, 0.75], S: [0.42, 0.59], W: [1, 0.7], V: [0.76, 0.54] };
// id, name, size, frame in the picture, price (0 is free), styles it suits
const LIST = [
  ['amalfi', 'Amalfi lemons', 'L', 'white', 0, 'coastal palazzo beachy classic soft bleached'], ['roma', 'Rome by scooter', 'L', 'black', 0, 'palazzo retro thrifted seventies loft'], ['venezia', 'Venice gondola', 'L', 'gold', 20, 'palazzo classic luxurious paris deco'], ['como', 'Lake Como boat', 'L', 'oak', 15, 'coastal midcentury quiet palazzo classic'],
  ['cinqueterre', 'Cinque Terre harbor', 'W', 'white', 25, 'coastal palazzo beachy boho bleached'], ['toscana', 'Tuscan cypress road', 'L', 'oak', 0, 'farmhouse cottage palazzo quiet thrifted'], ['aperitivo', 'Aperitivo', 'M', 'gold', 10, 'palazzo retro deco cherry'], ['espresso', 'Espresso', 'M', 'black', 0, 'cherry retro thrifted loft palazzo modern'],
  ['paris', 'Paris at night', 'L', 'gold', 0, 'paris deco classic luxurious cherry'], ['riviera', 'Riviera parasols', 'L', 'white', 20, 'coastal beachy bleached soft pastel palazzo'], ['cabaret', 'Cabaret at the red moon', 'L', 'black', 30, 'paris thrifted cherry retro deco'], ['chat', 'Midnight cat cafe', 'M', 'black', 0, 'paris thrifted retro boho cherry loft'],
  ['champagne', 'Champagne tower', 'L', 'gold', 25, 'deco luxurious paris'], ['ballet', 'Winter ballet', 'M', 'white', 15, 'paris soft pastel classic luxurious'], ['provence', 'Provence lavender', 'L', 'oak', 0, 'cottage farmhouse paris boho pastel'], ['alpes', 'Alps by ski', 'L', 'oak', 20, 'midcentury retro thrifted classic cottage'],
  ['tangerines', 'Velvet Tangerines concert', 'L', 'black', 40, 'seventies boho thrifted retro loft'], ['magpies', 'Silver Magpies guitar', 'L', 'black', 0, 'seventies thrifted retro loft'], ['comets', 'Paisley Comets world tour', 'L', 'black', 35, 'seventies retro loft thrifted'], ['volt', 'Lightning eye', 'M', 'white', 25, 'seventies retro modern palazzo loft'],
  ['hollow', 'Rainbow Hollow festival', 'L', 'oak', 0, 'seventies boho thrifted cottage'], ['turnitup', 'Turn it up record', 'L', 'oak', 0, 'seventies midcentury retro thrifted loft modern'], ['roller', 'Roller disco', 'M', 'white', 0, 'seventies retro pastel cherry modern'],
  ['form', 'Form and color', 'M', 'black', 15, 'modern loft midcentury'], ['orbit', 'Mid-century shapes', 'L', 'oak', 0, 'midcentury modern soft quiet'], ['papier', 'Cut paper garden', 'L', 'white', 0, 'soft modern palazzo pastel bleached coastal'], ['saison', 'Fashion cover', 'L', 'black', 30, 'paris cherry luxurious soft classic deco'], ['noir', 'Pearl Street film', 'L', 'black', 25, 'loft retro cherry deco thrifted'],
  ['fig', 'Botanical fig', 'M', 'oak', 0, 'farmhouse cottage quiet paris thrifted classic boho'], ['moon', 'Phases of the moon', 'S', 'gold', 0, 'boho luxurious deco thrifted'], ['tennis', 'Tennis club', 'M', 'oak', 15, 'classic coastal midcentury retro modern'], ['newyork', 'New York skyline', 'W', 'black', 0, 'loft deco modern classic'], ['surf', 'Good Waves surf club', 'M', 'oak', 0, 'beachy bleached coastal seventies retro'], ['wave', 'Red sun and wave', 'V', 'black', 40, 'modern loft quiet boho coastal'],
];
const n3 = (v) => +v.toFixed(4); const box = (w, h, d, x, y, z, c, more = {}) => ({ s: 'box', d: [w, h, d].map(n3), p: [x, y - h / 2, z].map(n3), c, r: 0, ...more });
const art = JSON.parse(fs.readFileSync('src/data/posters.json', 'utf8')).at;
const items = LIST.map(([id, name, size, first, price, styles]) => {
  const [W, H] = SIZE[size]; const [, , pw, ph] = art[`poster-${id}`] ?? []; if (!pw) throw new Error(`No picture of ${id}`); if (Math.abs(pw / ph - W / H) > 0.03) throw new Error(`${id} has another shape than its size`);
  const b = W > 0.6 ? 0.022 : 0.018, lip = 0.005, z = 0.026; const w = W - (b - lip) * 2, h = H - (b - lip) * 2; const only = 'frame';
  const parts = [
    box(w, h, 0.004, 0, 0, 0.013, '#ffffff', { g: 'art', only }), box(w, h, 0.003, 0, 0, 0.004, '#ffffff', { g: 'art', only: 'tape clip' }),
    ...[-1, 1].map((q) => box(b, H, z, q * (W - b) / 2, 0, z / 2, 'a', { only, r: 0.003, f: 'plain' })), ...[-1, 1].map((q) => box(W - b * 2, b, z, 0, q * (H - b) / 2, z / 2, 'a', { only, r: 0.003, f: 'plain' })),
    // Strips of tape over the corners.
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => box(0.085, 0.022, 0.0015, x * (w / 2 - 0.012), y * (h / 2 - 0.012), 0.0068, 'a', { only: 'tape', e: [0, 0, x * y > 0 ? -45 : 45] })),
    // Two clips on little nails.
    ...[-1, 1].flatMap((x) => [box(0.04, 0.024, 0.016, x * w * 0.3, h / 2 - 0.004, 0.009, 'a', { only: 'clip', r: 0.003 }), { s: 'torus', d: [0.011, 0.0022], p: [n3(x * w * 0.3), n3(h / 2 + 0.017), 0.009], c: 'a', only: 'clip', f: 'metal', n: 12 }, { s: 'ball', d: [0.0045, 0.0045, 0.0045], p: [n3(x * w * 0.3), n3(h / 2 + 0.021), 0.011], c: '#d9c08a', only: 'clip', n: 8 }]),
  ];
  return { id: `poster-${id}`, name, cat: 'wall', styles: styles.split(' '), place: 'wall', size: [W, H, 0.03], cols: `poster-${first}`, hung, tap: 'wobble', ...(price ? { price } : {}), parts };
});
for (const k of Object.keys(art)) if (!items.some((i) => i.id === k)) throw new Error(`${k} is not for hanging yet`);
fs.writeFileSync('src/data/items-posters.json', `[\n${items.map((i) => JSON.stringify(i)).join(',\n')}\n]\n`); fs.writeFileSync('src/data/colors-posters.json', `${JSON.stringify(sets)}\n`);
console.log(items.length, 'posters,', items.filter((i) => !i.price).length, 'free');
