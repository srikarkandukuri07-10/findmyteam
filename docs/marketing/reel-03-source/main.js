import * as T from './toon.js';
import { render, setDurs, events, TL } from './film.js';
import * as F from './film.js';
const cv = document.getElementById('c'), g = cv.getContext('2d'); T.init(cv);
await Promise.all(['800 40px "Baloo 2"', '400 40px "Titan One"', '400 40px VT323'].map(f => document.fonts.load(f)));
setDurs(await (await fetch('vo/dur.json')).json());
window.DUR = F.DUR; window.EV = events(); window.TL = TL;
window.render = t => render(g, t);
window.READY = true;
