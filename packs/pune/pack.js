// Pune: where it is, what stood where, and when. Landmarks sit at their real coordinates.
// Lanes near Shaniwar Wada follow the old town's lines only roughly; house plots are invented and labelled so.
const O = { lon: 73.8553, lat: 18.5194 }, at = (lon, lat) => [Math.round((lon - O.lon) * 105560), Math.round((O.lat - lat) * 110660)];
const put = (fn, lon, lat, o) => { const [x, z] = at(lon, lat); return { fn, x, z, ...o }; };
export default {
  id: 'pune', name: { en: 'Pune', mr: 'पुणे' },
  bounds: { west: 73.68, east: 74.04, south: 18.38, north: 18.704 }, origin: O,
  lifespans: { 'Khadakwasla Reservoir': [1879, 9999], 'Katraj Lake': [1750, 9999], 'Peshve Udyan Lake': [1755, 1968], 'Mutha Right Bank Canal': [1875, 9999], 'Pune - Daund Railway Line': [1858, 9999], 'Mumbai–Pune Railway': [1858, 9999], 'Mumbai-Pune Railway': [1858, 9999], 'Pune - Miraj Railway Line': [1886, 9999] },
  start: { x: 51, z: -116.5, yaw: 1.8 }, early: { x: 112, z: 8, yaw: Math.PI },
  lanes: [
    // open ground before the market; Bajirao Road past Vishrambaug Wada; the way in to Pataleshwar
    { w: 30, from: 1886, pts: [[-30, 772], [240, 772]] }, { w: 14, from: 1807, pts: [[-155, 326], [-155, 900]] }, { w: 5, from: 1700, pts: [[-540, -833], [-478, -833]] },
    { w: 8, from: 150, pts: [[112, -230], [112, 330]] }, { w: 26, from: 1730, to: 1999, pts: [[-150, -114], [105, -114]] }, { w: 9, from: 2000, pts: [[-150, -163], [62, -163], [104, -122]] }, { w: 9, from: 1730, pts: [[105, -118], [230, -118]] }, { w: 6, from: 150, pts: [[112, 66], [280, 66]] },
    { w: 6, from: 1640, pts: [[-160, 170], [280, 170]] }, { w: 7, from: 1700, pts: [[-118, -200], [-118, 330]] }, { w: 5, from: 1640, pts: [[112, 250], [290, 250]] }, { w: 5, from: 1700, pts: [[112, -215], [250, -215]] }, { w: 5, from: 1730, pts: [[232, -215], [232, 330]] },
    // `foot`: where people walk at the landmarks, with no houses along it, no paving of its own and no traffic
    { foot: 1, w: 5, from: 1738, pts: [[-598, -118], [-598, 8]] }, { foot: 1, w: 5, from: 1738, pts: [[-612, -60], [-530, -60]] }, { foot: 1, w: 6, from: 1761, pts: [[62, 592], [62, 664]] }, { foot: 1, w: 6, from: 1732, pts: [[-96, -108], [96, -108]] },
    { foot: 1, w: 6, from: 1749, pts: [[-726, 2412], [-868, 2412]] }, { foot: 1, w: 5, from: 1794, pts: [[4460, 3046], [4460, 3098]] }, { foot: 1, w: 4, from: 1969, pts: [[4871, -3765], [4871, -3700]] }, { foot: 1, w: 9, from: 1895, pts: [[-1712, -478], [-1722, -412]] }, { foot: 1, w: 6, from: 1895, pts: [[-1782, -424], [-1666, -399]] },
    { foot: 1, busy: 2.5, w: 12, from: 1925, pts: [[1926, -984], [2094, -984]] }, { foot: 1, busy: 3, w: 9, from: 1925, pts: [[2010, -940], [2010, -992]] }, { foot: 1, w: 4, from: 1750, pts: [[602, 6876], [712, 6876]] },
    { foot: 1, busy: 2.5, w: 4, from: 1761, to: 1839, pts: [[-1371, 531], [-1205, 748]] }, { foot: 1, busy: 2.5, w: 5, from: 1840, pts: [[-1371, 531], [-1205, 748]] }, { foot: 1, w: 6, from: 1875, pts: [[390, -997.5], [697, -1011.5]] }, { foot: 1, w: 5, from: 1867, pts: [[3154, -2490], [3084, -2813]] },
  ],
  // what the line at the foot of the screen says when you stand near one
  spots: { omkareshwar: ['ओंकारेश्वराजवळ', 'Near Omkareshwar temple'], tulshibaug: ['तुळशीबागेत', 'At Tulshibaug'], nanawada: ['नाना वाड्याजवळ', 'Near Nana Wada'], bhidewada: ['भिडे वाड्याजवळ', 'Near Bhide Wada'], dagdusheth: ['दगडूशेठ गणपतीजवळ', 'Near Dagdusheth Ganpati'], shinde: ['शिंदे छत्रीजवळ', 'Near Shinde Chhatri'], agakhan: ['आगाखान पॅलेसजवळ', 'Near the Aga Khan Palace'], fergusson: ['फर्ग्युसन महाविद्यालयात', 'At Fergusson College'], station: ['पुणे स्टेशनजवळ', 'Near Pune station'], katraj: ['कात्रज तलावाजवळ', 'Near Katraj lake'], lakdi: ['लकडी पुलाजवळ', 'Near Lakdi Pul'], sangam: ['संगम पुलाजवळ', 'Near Sangam Bridge'], fitzgerald: ['बंड गार्डनजवळ', 'Near Bund Garden'] },
  landmarks: [
    { fn: 'shaniwarWada', x: 0, z: 0, w: 200, d: 196, from: 1732, args: ['year'], ry: 0, open: true, id: 'shaniwarwada', mown: 1925 },
    { fn: 'shaniwarPlaza', x: 0, z: -125, w: 124, d: 78, from: 1960, args: ['year'], open: 1 }, // the statue and, from about 2000, the garden and stage before the gate
    { fn: 'lalMahal', x: 137, z: 89, w: 34, d: 30, from: 1640, to: 1890 /* still 'in repair' as a store in the 1885 Gazetteer; the end date is a drawing choice */, args: ['year'], ry: Math.PI, id: 'lalmahal' }, { fn: 'lalMahal', x: 137, z: 89, w: 34, d: 30, from: 1988, args: [true], ry: Math.PI, id: 'lalmahal' },
    { fn: 'kasba', x: 200, z: 44, w: 34, d: 32, from: 1640, args: ['year'], ry: 0, id: 'kasba' },
    { fn: 'parvati', x: -869, z: 2412, w: 48, d: 48, yard: 340, from: 1749, args: ['year'], ry: Math.PI / 2, open: 1, id: 'parvati' }, put('mandai', 73.85629, 18.51291, { from: 1886, w: 78, d: 78, args: ['year'], id: 'mandai' }),
    { fn: 'pataleshwar', x: -576, z: -833, w: 72, d: 66, yard: 104, from: 750, args: ['year'], open: 1, id: 'pataleshwar' }, { fn: 'vishrambaug', x: -165, z: 616, w: 29, d: 82, from: 1807, args: ['year'], ry: Math.PI / 2, open: 1, id: 'vishrambaug' },
    // Later additions. Positions, turns and footprints are those of the OpenStreetMap outlines (see DATA-LICENSES.md); years are of building.
    { fn: 'omkareshwar', x: -655, z: -60, w: 96, d: 44, mown: 1738, from: 1738, args: ['year'], open: 1, id: 'omkareshwar' },
    { fn: 'tulshibaug', x: 25, z: 628, w: 52, d: 44, mown: 1761, from: 1761, args: ['year'], open: 1, id: 'tulshibaug' },
    { fn: 'nanaWada', x: 66, z: 128, w: 52, d: 56, from: 1780, args: ['year'], ry: Math.PI / 2, open: 1, id: 'nanawada' },
    { fn: 'bhideWada', x: 116, z: 348, w: 16, d: 16, from: 1800, args: ['year'], ry: -Math.PI / 2, open: 1, id: 'bhidewada' }, // the plot is the likely one; the wada's own year of building is not known
    { fn: 'shinde', x: 4432, z: 3072, w: 84, d: 60, yard: 104, mown: 1913, from: 1794, args: ['year'], open: 1, id: 'shinde' },
    { fn: 'agaKhan', x: 4871, z: -3647, w: 128, d: 216, yard: 250, from: 1892, args: ['year'], ry: Math.PI, open: 1, id: 'agakhan', mown: 1892 },
    { fn: 'fergusson', x: -1732, z: -373, w: 62, d: 48, yard: 240, from: 1895, args: ['year'], ry: 2.93, open: 1, id: 'fergusson' },
    { fn: 'station', x: 2010, z: -1044, w: 158, d: 104, yard: 176, mown: 1925, from: 1925, args: ['year'], open: 1, id: 'station' },
    { fn: 'dagdusheth', x: 86, z: 333, w: 34, d: 34, mown: 2005, from: 2005, args: ['year'], ry: Math.PI / 2, open: 1, id: 'dagdusheth' },
    // outside the old city only `yard` (full width) keeps houses off a landmark
    { fn: 'katrajDam', x: 672, z: 6916, w: 170, d: 14, yard: 190, from: 1750, ry: Math.PI, open: 1, id: 'katraj' },
    // bridges: the road runs along each one's own x
    { fn: 'clear', x: -792, z: 2412, w: 132, d: 11, from: 1749, open: 1 }, { fn: 'clear', x: -903, z: 2448, w: 46, d: 34, from: 1766, open: 1 }, { fn: 'clear', x: -967, z: 2522, w: 22, d: 22, from: 1766, open: 1 }, // Parvati: the stair and the other temples
    { fn: 'clear', x: 652, z: 7262, w: 290, d: 660, from: 1750, open: 1 }, // Katraj lake
    { fn: 'clear', x: 3110, z: -2655, w: 500, d: 190, from: 1867, open: 1 }, // the river at Bund Garden
    { fn: 'fitzgerald', x: 3119, z: -2651.5, w: 90, d: 363, yard: 320, from: 1867, args: ['year'], ry: 1.7856, open: 1, id: 'fitzgerald' },
    { fn: 'sangam', x: 543.5, z: -1004.5, w: 328, d: 28, from: 1875, args: ['year'], ry: 0.046, open: 1, id: 'sangam' },
    { fn: 'lakdiWood', x: -1288, z: 639.5, w: 172, d: 222, from: 1761, to: 1839, ry: -0.9183, open: 1, id: 'lakdi' }, // the wooden bridge that gave it its name; its form is assumed
    { fn: 'lakdi', x: -1288, z: 639.5, w: 172, d: 222, from: 1840, args: ['year'], ry: -0.9183, open: 1, id: 'lakdi' },
  ],
};
// One moment in each age. `house` picks how people built; `green` is how wooded the land was.
export const ERAS = [
  { id: 'stone', year: -100000, look: 100, label: { en: 'Old Stone Age', mr: 'पुराश्मयुग' }, house: null, lanes: false, green: .62, hour: 7.2, wet: .8, silent: true },
  { id: 'village', year: 200, label: { en: 'About 200 CE', mr: 'सुमारे इ.स. २००' }, house: 'hut', green: .5, hour: 16.6, wet: .45, full: .7 },
  { id: 'punaka', year: 768, label: { en: '768 CE', mr: 'इ.स. ७६८' }, house: 'hut', green: .46, hour: 7.6, wet: .5, full: .8 },
  { id: 'jijabai', year: 1640, label: { en: '1640', mr: '१६४०' }, house: 'mud', green: .34, hour: 16.4, wet: .3, full: .78 },
  { id: 'peshwa', year: 1770, label: { en: '1770', mr: '१७७०' }, house: 'wada', green: .26, hour: 8.4, wet: .35 },
  { id: 'poona', year: 1886, label: { en: '1886', mr: '१८८६' }, house: 'raj', green: .28, hour: 8.2, wet: .3 },
  { id: 'corporation', year: 1951, label: { en: '1951', mr: '१९५१' }, house: 'mid', green: .24, hour: 17.2, wet: .3 },
  { id: 'panshet', year: 1961, label: { en: '12 July 1961', mr: '१२ जुलै १९६१' }, house: 'mid', green: .24, hour: 10.5, wet: 1, storm: .7, flood: 1 },
  { id: 'nineties', year: 1995, label: { en: '1995', mr: '१९९५' }, house: 'late', green: .2, hour: 16.9, wet: .3 },
  { id: 'today', year: 2026, label: { en: '2026', mr: '२०२६' }, house: 'now', green: .17, hour: 17.2, wet: .3 },
];
