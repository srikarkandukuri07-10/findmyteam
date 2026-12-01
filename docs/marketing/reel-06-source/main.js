import { render, setVoice, events, buildScenes, TL } from './film.js';
import * as F from './film.js';
const g = document.getElementById('c').getContext('2d');
await Promise.all(['600 40px Manrope', '800 40px Manrope', 'italic 400 40px Serif', '600 40px Mono', '800 40px Mono'].map(f => document.fonts.load(f)));
const j = async u => (await fetch(u)).json();
setVoice(await j('vo/dur.json'), await j('vo/words_final.json')); buildScenes();
window.DUR = F.DUR; window.EV = events(); window.TL = TL;
window.render = t => render(g, t);
window.READY = true;
