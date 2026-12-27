// Which place is open. Add a folder beside packs/pune, list it here, and open the page with ?pack=its-name.
const PACKS = ['pune'], asked = new URLSearchParams(location.search).get('pack'), id = PACKS.includes(asked) ? asked : 'pune';
const [p, w] = await Promise.all([import(`./${id}/pack.js`), import(`./${id}/wardrobe.js`)]);
export const DIR = `packs/${id}/`, pack = p.default, ERAS = p.ERAS, { DRESS, SARI, TRAFFIC } = w;
