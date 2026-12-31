/* Crea public/juegos/futbol/jugadores.js: 44 selecciones × 18 futbolistas inventados. Uso: node herramientas/crear-jugadores.mjs
   Los nombres son combinaciones al azar; los números siguen los patrones de cada puesto y estilo, sin copiar a ninguna persona. */
import fs from 'node:fs';
import { CLAVES, ESTILOS, ESTILO_DE, fam, mediaEn, LUGARES } from '../public/juegos/futbol/atributos.js';
const src = fs.readFileSync(new URL('../public/juegos/futbol/equipos.js', import.meta.url), 'utf8');
const Z = Object.fromEntries([...src.matchAll(/^\s{2}(\w{3,4}): '([^']+)',$/gm)].map(m => [m[1], m[2].split(' ')]));
const T = [...src.matchAll(/^\s{2}\['([A-Z]{3})', '([^']+)', \[(\d+), (\d+), (\d+)\].*'(\w{3,4})', \[([\d.]+), ([\d.]+)\]\],$/gm)].map((m, i) => ({ i, cod: m[1], m: [+m[3], +m[4], +m[5]], z: m[6], p: [+m[7], +m[8]] }));
if (T.length !== 44 || Object.keys(Z).length !== 18) throw new Error(`equipos ${T.length}, zonas ${Object.keys(Z).length}`);
const N = {
  and: 'Yandri Elkin Jhosep Darwin Wilmer Ariel Dairon Maikol Edison Byron Jandry Kerly Erick Steven Holger Freddy Anderson Neiser Jostin Romario Dilan Yeison', sur: 'Lázaro Gonzalo Ramiro Facundo Bautista Ezequiel Nahuel Tobías Joaquín Valentín Agustín Marcos Ignacio Thiago Leandro Santino Bruno Elías Franco Ulises Dante Gael',
  bra: 'Caio Davi Renan Iago Murilo Breno Otávio Valdir Danilo Kauê Ícaro Raul Wesley Everton Luan Jean Alan Yuri Heitor Nathan Tiago Cauã', mex: 'Eliseo Iker Uriel Osvaldo Rodrigo Omar Kevin Julián Aldo Isaac Hugo Jair Efraín Gibrán Néstor Saúl Axel Rubén Orlando Fidel Noé Heriberto',
  ang: 'Callum Rhys Owen Miles Tyler Jordan Marcus Ellis Nathan Kieran Dominic Lewis Aaron Joel Toby Dexter Isaiah Micah Jaden Corey Finn Louis', esp: 'Aitor Urko Pol Nil Hugo Iván Adrià Rubén Asier Biel Marc Jon Óscar Raúl Víctor Joel Gorka Ander Saúl Izan Teo Nacho',
  fra: 'Loïc Elio Mathis Idriss Yanis Rayan Corentin Maxence Tidiane Bastien Kévan Noé Ilan Moussa Quentin Axel Lenny Malo Sofiane Romain Théo Djibril', ger: 'Jannik Tobias Moritz Fabian Emre Niklas Leon Jonas Malik Felix Til Marlon Kilian Simon Lennart Robin Dennis Yannik Paul Nico Oskar Luca',
  ita: 'Matteo Alessio Davide Nicolò Riccardo Samuele Gianluca Emanuele Pietro Edoardo Fabio Tommaso Simone Michele Cristian Raffaele Leonardo Andrea Diego Elia Mirko Filippo', por: 'Rúben Tomás Gonçalo Duarte Afonso Martim Nélson Ramiro Vasco Hélder Dinis Rodrigo Ivo Telmo Sandro Xavier Fábio Tiago Edgar Hugo Simão Lourenço',
  hol: 'Sven Bram Thijs Jesse Kees Ruben Daan Joost Milan Lars Tijn Jurre Sem Niels Wout Kobe Senne Arne Dries Ilias Jordy Quinten', esl: 'Lovro Marko Ante Filip Dario Tomasz Jakub Kamil Mateusz Andrij Oleh Roman Taras Maksym Petar Dominik Josip Karol Bartek Igor Stipe Nikola',
  nord: 'Emil Oskar Mikkel Sander Elias Anton Viktor Isak Jonas Rasmus Magnus Axel Henrik Albin Noah Erlend Kasper Gustav Sivert Malte Ludvig Birk', tur: 'Emre Kaan Berkay Ozan Yusuf Kerem Umut Burak Efe Tolga Mert Enes Furkan Barış Çağlar Onur Halil Deniz Cenk Ömer Taylan Alper',
  mag: 'Ayoub Bilal Yassine Anis Hamza Nassim Walid Karim Sofiane Zakaria Mehdi Ilyes Tarek Amine Ismail Rami Ziad Marwan Oussama Taha Adel Fares', afr: 'Mamadou Ibrahima Cheikh Oumar Kwame Kofi Emeka Chidi Tunde Seydou Abdoulaye Yaya Moussa Kwabena Ikenna Samba Landing Blaise Serge Aziz Emmanuel Franck',
  asi: 'Haruki Daichi Ren Sota Yuto Kaito Riku Takumi Shun Hayato Kenta Ryo Naoki Yuma Koki Tsubasa Kosei Itsuki Sho Asahi Minato Reo', cor: 'Jae Dong Hyun Woo Sang Tae Young Chan Ji Beom Seok Geun Won Kyu Hwan Hoon Ik Yong Bin Chul Gun Seung',
};
const az = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* diferencia de cada cualidad con la media, según el puesto. Orden: las de campo de CLAVES */
const B = {
  POR: 'ace-34 vel-32 pos-66 def-66 pot-34 lej-64 vol-66 pen-52 vis-34 cen-62 fal-62 cor-38 lar-34 efe-62 agi-26 equ-32 rea-2 con-46 reg-62 com-18 int-54 cab-60 mar-58 ent-60 bar-62 sal-10 res-40 fue-16 agr-44 est0 man0 saq-4 ref1 col0',
  DFC: 'ace-14 vel-9 pos-42 def-40 pot-18 lej-36 vol-40 pen-34 vis-26 cen-30 fal-38 cor-8 lar-12 efe-36 agi-19 equ-16 rea-2 con-11 reg-20 com-3 int1 cab2 mar2 ent2 bar0 sal1 res-6 fue4 agr1',
  LAT: 'ace3 vel4 pos-16 def-28 pot-12 lej-22 vol-32 pen-28 vis-10 cen1 fal-20 cor0 lar-6 efe-10 agi-2 equ-3 rea-1 con0 reg-3 com-5 int0 cab-10 mar0 ent1 bar1 sal-4 res4 fue-7 agr-2',
  MCD: 'ace-9 vel-9 pos-14 def-22 pot-4 lej-10 vol-20 pen-18 vis-2 cen-10 fal-14 cor3 lar2 efe-10 agi-8 equ-6 rea0 con1 reg-4 com2 int1 cab-6 mar0 ent2 bar-2 sal-4 res3 fue1 agr3',
  MC: 'ace-7 vel-7 pos-4 def-10 pot-2 lej-3 vol-12 pen-10 vis2 cen-3 fal-6 cor3 lar2 efe-3 agi-2 equ-2 rea0 con2 reg0 com2 int-5 cab-16 mar-9 ent-6 bar-12 sal-10 res2 fue-7 agr-6',
  MCO: 'ace0 vel-2 pos0 def-4 pot-3 lej-1 vol-6 pen-5 vis2 cen-2 fal-3 cor1 lar-4 efe0 agi3 equ3 rea0 con2 reg2 com1 int-30 cab-24 mar-34 ent-30 bar-36 sal-14 res-5 fue-16 agr-22',
  EXT: 'ace7 vel7 pos-1 def-4 pot-3 lej-4 vol-7 pen-7 vis-3 cen0 fal-6 cor-2 lar-8 efe-2 agi6 equ3 rea-1 con1 reg3 com-3 int-36 cab-24 mar-38 ent-34 bar-40 sal-12 res-1 fue-17 agr-22',
  DC: 'ace1 vel1 pos3 def3 pot2 lej-4 vol-1 pen-1 vis-9 cen-16 fal-14 cor-6 lar-18 efe-8 agi-2 equ-2 rea1 con0 reg-2 com2 int-42 cab0 mar-42 ent-44 bar-48 sal0 res-4 fue0 agr-12',
};
const alt = { POR: 190, DFC: 187, LAT: 177, MCD: 182, MC: 179, MCO: 176, EXT: 175, DC: 183 };
const LINEA = p => p === 'POR' || p === 'DFC' || p === 'LI' || p === 'LD' ? 2 : /^M/.test(p) && p !== 'MI' && p !== 'MD' ? 1 : 0;
const BANCA = ['POR', 'DFC', 'LD', 'MCD', 'MC', 'EI', 'DC'], FORM = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2'];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), usados = new Set();
const filas = T.map(t => {
  const r = az(t.i * 104729 + 71), g = () => (r() + r() + r() - 1.5) * 1.15, [a, m, d] = t.m, forma = FORM[a > d + 2 ? 0 : d > a + 2 ? 4 : t.i % 4], sitios = [...LUGARES[forma], ...BANCA], ap = [...Z[t.z]].sort(() => r() - .5), nm = N[t.z].split(' ').sort(() => r() - .5), dors = new Set(), prev = {};
  const estrella = [a, m, d].indexOf(Math.max(a, m, d)); let puesta = false;
  const jug = sitios.map((p, k) => {
    const f = fam(p), li = LINEA(p), sup = k > 10, L = ESTILO_DE[f]; let e; do e = L[r() * L.length | 0]; while (prev[f] === e && L.length > 1); prev[f] = e; let ov = t.m[li] + g() * 3.4 + (sup ? -5.5 : .5); if (!sup && !puesta && (estrella === 0 ? ['DC', 'EI', 'ED'].includes(p) : estrella === 1 ? /^M/.test(p) : p === 'DFC' || p === 'POR') && r() < .6) { ov += 4; puesta = true; } ov = cl(ov, 60, 91);
    const A = {}, b = Object.fromEntries(B[f].split(' ').map(x => { const q = x.match(/^([a-z]+)(-?\d+)$/); return [q[1], +q[2]]; })), es = ESTILOS[e][2]; for (const c of CLAVES) A[c] = b[c] === undefined ? 6 + r() * 10 : ov + b[c] + (es[c] || 0) * 1.35 + g() * 4;
    /* ajusta para que la media del puesto salga justa, sin tocar lo que no pinta nada en él */
    for (let n = 0; n < 6; n++) { const q = ov - mediaEn(A, p); if (Math.abs(q) < .5) break; for (const c of CLAVES) if (b[c] !== undefined && b[c] > -30) A[c] = Math.min(96, A[c] + q); } for (const c of CLAVES) A[c] = Math.round(cl(A[c], 5, 97));
    const cm = Math.round(alt[f] + g() * 7 + ({ torre: 5, gigante: 5, ariete: 5, mago: -5, rayo: -3, regateador: -4, muro: 2, ancla: 4 }[e] || 0)), kg = Math.round((cm - 100) * .86 + (A.fue - 65) * .16 + g() * 2.5), zur = p === 'LI' || p === 'MI' ? r() < .8 : p === 'EI' ? (e === 'cambiado' ? false : r() < .6) : p === 'ED' ? e === 'cambiado' || r() < .15 : r() < .2;
    const pr = { POR: [1, 12, 22], DFC: [3, 4, 5, 14, 24], LAT: [2, 6, 13, 16, 15], MCD: [5, 6, 8, 16, 18], MC: [8, 10, 18, 20, 21], MCO: [10, 20, 21], EXT: [7, 11, 17, 19, 23], DC: [9, 11, 19, 25, 10] }[f]; let n = pr.find(x => !dors.has(x)); for (let x = 2; n === undefined; x++) if (!dors.has(x)) n = x; dors.add(n);
    let no = nm[k]; for (let q = 18; usados.has(no + ap[k]) && q < nm.length; q++) no = nm[q]; usados.add(no + ap[k]);
    return [no, ap[k].replace('_', ' '), n, p, e, Math.round(cl(26.5 + g() * 6 + (f === 'POR' || f === 'DFC' ? 1.5 : 0), 18, 38)), cm, kg, zur ? 'I' : 'D', cl(Math.round(2.9 + g() * 1.4), 1, 5), cl(Math.round((A.reg - 45) / 11 + g() * .5), 1, 5), +(t.p[0] + (t.p[1] - t.p[0]) * r()).toFixed(2), +r().toFixed(3), CLAVES.map(c => String(A[c]).padStart(2, '0')).join('')];
  });
  return ` ${t.cod}: { forma: '${forma}', jug: [\n${jug.map(j => '  ' + JSON.stringify(j)).join(',\n')},\n ] },`;
});
fs.writeFileSync(new URL('../public/juegos/futbol/jugadores.js', import.meta.url), `/* Mundial Ondas · base de datos de futbolistas (${T.length} selecciones × 18 = ${T.length * 18}). Todos son inventados.
   La crea herramientas/crear-jugadores.mjs. Cada fila: nombre, apellido, dorsal, puesto, estilo, edad, altura (cm), peso (kg), pie, pierna mala (1-5), filigranas (1-5), piel, peinado
   y sus cualidades, dos cifras por cada una, en el orden de CLAVES (atributos.js): ${CLAVES.join(' ')} */
export const PLANTILLAS = {\n${filas.join('\n')}\n};\n`);
console.log('jugadores', T.length * 18);
