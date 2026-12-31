/* Mundial Ondas · selecciones. Los jugadores son inventados: ningún nombre corresponde a un futbolista real. */
import { PLANTILLAS } from './jugadores.js';
import { deEquipo } from './tacticas.js';
import { CLAVES, GRUPOS, GRUPOS_P, mediaEn, grupo, virtudes } from './atributos.js';
const TAU = Math.PI * 2;
/* ---------- banderas dibujadas (Windows no muestra las banderas emoji) ---------- */
const H = (...c) => g => { const t = c.reduce((s, x) => s + (x[1] || 1), 0); let y = 0; for (const x of c) { const h = 40 * (x[1] || 1) / t; g.fillStyle = x[0]; g.fillRect(0, y, 60, h + .5); y += h; } };
const V = (...c) => g => { const t = c.reduce((s, x) => s + (x[1] || 1), 0); let y = 0; for (const x of c) { const h = 60 * (x[1] || 1) / t; g.fillStyle = x[0]; g.fillRect(y, 0, h + .5, 40); y += h; } };
const Y = (...f) => g => f.forEach(x => x(g));
const pol = (c, ...p) => g => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const cir = (c, x, y, r) => g => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const est = (c, x, y, r, a = 0) => g => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .4 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fill(); };
const rec = (c, x, y, w, h) => g => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const lin = (c, w, ...p) => g => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 4) { g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); } g.stroke(); };
const nor = (f, a, b) => Y(rec(f, 0, 0, 60, 40), rec(a, 16, 0, 10, 40), rec(a, 0, 15, 60, 10), rec(b, 18.5, 0, 5, 40), rec(b, 0, 17.5, 60, 5));
const sol = (x, y, r) => Y(g => { g.strokeStyle = '#e8a51c'; g.lineWidth = .7; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(i * TAU / 16) * r * 1.8, y + Math.sin(i * TAU / 16) * r * 1.8); g.stroke(); } }, cir('#f6b40e', x, y, r));

/* cod, nombre, media [ataque, medio, defensa], bandera, local [camiseta, detalle, short, medias, patrón], visita, apellidos, tonos de piel [min,max] */
const Z = {
  and: 'Zambrano Cedeño Quishpe Macías Loor Arroyo Vera Chalá Mero Intriago Delgado Bravo Alcívar Espinales Ponce Rezabala Guamán Vélez',
  sur: 'Ferreyra Quiroga Ledesma Bustos Ibarra Coria Sosa Maidana Roldán Peralta Vallejos Acuña Benegas Olmos Cardozo Farías Rivas Montiel',
  bra: 'Tavares Moura Queiroz Batista Nogueira Freitas Teles Macedo Cunha Brandão Leal Serpa Pontes Vidal Barros Sales Rangel Dantas',
  mex: 'Aguilar Cervantes Montaño Rentería Lozoya Zamora Villegas Trejo Barrera Carrillo Solano Mora Quesada Arce Umaña Salas Vega Rojas',
  ang: 'Harlow Whitby Mercer Dalton Kingsley Barlow Ashford Pryor Thorne Colby Radley Sutton Hale Brixton Marsh Elwood Fenton Gray',
  esp: 'Larrea Montoro Aranda Beltrán Segura Cuesta Iglesias Prado Soler Valero Ortuño Baena Casas Marín Robles Pastor Lucena Rey',
  fra: 'Delorme Marchand Lefort Garnier Diabira Roussel Fontaine Mercier Keïran Boulard Vasseur Noir Lacroix Perrin Traval Bonnet Chastel Duval',
  ger: 'Brandt Vogler Kessler Reinhardt Lindner Falk Steinbach Hartwig Dietz Ahlers Bergmann Kramer Seidel Voss Winter Thoma Eckert Roth',
  ita: 'Bellandi Moretti Santoro Ferrante Galli Rinaldi Conti Marchetti Lombardi Serra Barone Vitale Fabbri Leone Gentile Pellegri Costa Riva',
  por: 'Figueira Carvalhal Seixas Moniz Lobato Antunes Valente Paiva Matias Sequeira Baptista Correia Nóbrega Falcão Rocha Amaral Prates Lima',
  hol: 'Verhoeven Dijkman Vermeer Hoekstra Smits Kuipers Bakker Visser Meijer Mulder Brouwer Postma Claes Janssens Maes Peeters Wouters Goossens',
  esl: 'Kovač Marić Horvat Babić Novak Jurić Zorić Vuković Petrak Lisiak Wolski Zielak Bondar Melnyk Kravets Dudek Sikora Pavlić',
  nord: 'Lindqvist Nyholm Dahl Berglund Sørby Holt Ekström Halvorsen Lund Strand Vik Nygaard Thorsen Aas Friis Kjær Brandvold Solberg',
  tur: 'Yıldırım Aksoy Demirel Korkmaz Şahin Aydın Kaplan Tekin Uslu Polat Ergin Bulut Karaca Doğan Koçak Sezer Taş Önal',
  mag: 'Benkirane Alaoui Tazi Berrada Fassi Chraibi Sabri Mansouri Haddad Zerouali Jaziri Khelifi Trabelsi Farouk Saleh Nabil Gamal Mounir',
  afr: 'Diallo Sarr Ndiaye Fofana Koné Traoré Mensah Boateng Okafor Adeyemi Eze Balogun Asante Owusu Mbarga Ekambi Nkolo Tchami',
  asi: 'Takeda Morimoto Ishii Nakagawa Fujita Sakai Hayashi Okada Matsui Uchida Kuroda Shimizu Noda Aoki Hirano Maeda Endo Ueno',
  cor: 'Kim_Ha Lee_Jun Park_Seo Choi_Min Jung_Ho Kang_Do Yoon_Tae Lim_Jae Han_Woo Seo_Bin Shin_Ki Kwon_Hu Oh_Sung Bae_Jin Moon_Il Ryu_Dam Nam_Gi Ahn_Rok',
};
const T = [
  ['ECU', 'Ecuador', [81, 83, 84], Y(H(['#ffdd00', 2], ['#034ea2'], ['#ed1c24']), cir('#7a5a2a', 30, 20, 6), cir('#7ab8dd', 30, 21, 4)), ['#ffd51e', '#17408f', '#17408f', '#d8232c', 'liso'], ['#17408f', '#ffd51e', '#ffffff', '#17408f', 'liso'], 'and', [.35, 1]],
  ['ARG', 'Argentina', [90, 87, 85], Y(H(['#74acdf'], ['#fff'], ['#74acdf']), sol(30, 20, 3.4)), ['#ffffff', '#74b5e6', '#1b1f2e', '#ffffff', 'rayas'], ['#2b2f6b', '#74b5e6', '#2b2f6b', '#2b2f6b', 'liso'], 'sur', [.05, .45]],
  ['BRA', 'Brasil', [90, 86, 85], Y(rec('#009c3b', 0, 0, 60, 40), pol('#ffdf00', 30, 4, 55, 20, 30, 36, 5, 20), cir('#002776', 30, 20, 9), lin('#fff', 1.6, 21.5, 18, 38.5, 22)), ['#ffdc02', '#0a8f3c', '#1d4fa8', '#ffffff', 'liso'], ['#1d4fa8', '#ffdc02', '#ffffff', '#1d4fa8', 'liso'], 'bra', [.25, 1]],
  ['URU', 'Uruguay', [84, 84, 84], Y(rec('#fff', 0, 0, 60, 40), ...[1, 3, 5, 7].map(i => rec('#0038a8', 0, i * 4.44, 60, 4.44)), rec('#fff', 0, 0, 22, 22), sol(11, 11, 4)), ['#6db6e8', '#ffffff', '#15181f', '#15181f', 'liso'], ['#ffffff', '#6db6e8', '#6db6e8', '#ffffff', 'liso'], 'sur', [.1, .7]],
  ['COL', 'Colombia', [84, 83, 81], H(['#fcd116', 2], ['#003893'], ['#ce1126']), ['#fbd30b', '#12306f', '#12306f', '#d0212c', 'liso'], ['#1c2f63', '#f0503c', '#1c2f63', '#1c2f63', 'liso'], 'and', [.3, 1]],
  ['CHI', 'Chile', [77, 77, 76], Y(H(['#fff'], ['#d52b1e']), rec('#0039a6', 0, 0, 20, 20), est('#fff', 10, 10, 6)), ['#d42a2a', '#ffffff', '#1a3d8f', '#ffffff', 'liso'], ['#ffffff', '#d42a2a', '#ffffff', '#1a3d8f', 'liso'], 'sur', [.2, .6]],
  ['PER', 'Perú', [75, 76, 76], V(['#d91023'], ['#fff'], ['#d91023']), ['#ffffff', '#d5202c', '#ffffff', '#ffffff', 'banda'], ['#d5202c', '#ffffff', '#d5202c', '#d5202c', 'banda'], 'and', [.3, .9]],
  ['PAR', 'Paraguay', [77, 77, 80], Y(H(['#d52b1e'], ['#fff'], ['#0038a8']), cir('#2f7d3a', 30, 20, 4.6), cir('#fff', 30, 20, 3.2), est('#f2c200', 30, 20, 2.4)), ['#ffffff', '#d2232f', '#1d3f94', '#1d3f94', 'rayas'], ['#1d3f94', '#ffffff', '#1d3f94', '#1d3f94', 'liso'], 'sur', [.2, .6]],
  ['BOL', 'Bolivia', [72, 72, 71], H(['#d52b1e'], ['#f9e300'], ['#007934']), ['#1f8a46', '#ffffff', '#ffffff', '#1f8a46', 'liso'], ['#ffffff', '#1f8a46', '#1f8a46', '#ffffff', 'liso'], 'and', [.4, .7]],
  ['VEN', 'Venezuela', [77, 76, 75], Y(H(['#ffcc00'], ['#00247d'], ['#cf142b']), ...[-3, -2, -1, 0, 1, 2, 3].map(i => est('#fff', 30 + i * 4.2, 18.6 + i * i * .42, 1.8))), ['#8c1d35', '#e9c34a', '#8c1d35', '#8c1d35', 'liso'], ['#f4f1e6', '#8c1d35', '#f4f1e6', '#f4f1e6', 'liso'], 'and', [.3, .9]],
  ['MEX', 'México', [79, 79, 79], Y(V(['#006847'], ['#fff'], ['#ce1126']), cir('#8a6a34', 30, 20, 5), cir('#5d8a4a', 30, 22, 3)), ['#0d7050', '#ffffff', '#ffffff', '#cf2030', 'liso'], ['#f3ece0', '#8c2236', '#8c2236', '#f3ece0', 'liso'], 'mex', [.25, .7]],
  ['USA', 'Estados Unidos', [80, 80, 79], Y(rec('#fff', 0, 0, 60, 40), ...[0, 2, 4, 6, 8, 10, 12].map(i => rec('#b22234', 0, i * 3.077, 60, 3.077)), rec('#3c3b6e', 0, 0, 26, 21.5), g => { for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) cir('#fff', 3 + x * 4, 2.8 + y * 4, .9)(g); }), ['#ffffff', '#c22a3b', '#25306a', '#ffffff', 'liso'], ['#25306a', '#c22a3b', '#25306a', '#25306a', 'mitad'], 'ang', [.05, .95]],
  ['CAN', 'Canadá', [79, 78, 77], Y(V(['#d52b1e'], ['#fff', 2], ['#d52b1e']), pol('#d52b1e', 30, 8, 32.5, 13, 36, 11.5, 35, 18, 39, 16, 38.5, 20, 40, 21, 34, 26, 34.5, 28, 30.7, 27.4, 30.7, 33, 29.3, 33, 29.3, 27.4, 25.5, 28, 26, 26, 20, 21, 21.5, 20, 21, 16, 25, 18, 24, 11.5, 27.5, 13)), ['#cf2230', '#ffffff', '#cf2230', '#cf2230', 'liso'], ['#ffffff', '#cf2230', '#ffffff', '#ffffff', 'liso'], 'ang', [.05, .95]],
  ['CRC', 'Costa Rica', [74, 74, 75], H(['#002b7f'], ['#fff'], ['#ce1126', 2], ['#fff'], ['#002b7f']), ['#cf1f2f', '#1b3a86', '#1b3a86', '#ffffff', 'liso'], ['#ffffff', '#1b3a86', '#ffffff', '#ffffff', 'liso'], 'mex', [.2, .8]],
  ['PAN', 'Panamá', [74, 75, 74], Y(rec('#fff', 0, 0, 60, 40), rec('#d21034', 30, 0, 30, 20), rec('#005293', 0, 20, 30, 20), est('#005293', 15, 10, 6), est('#d21034', 45, 30, 6)), ['#d32232', '#ffffff', '#d32232', '#d32232', 'liso'], ['#ffffff', '#2150a0', '#ffffff', '#ffffff', 'liso'], 'mex', [.45, 1]],
  ['JAM', 'Jamaica', [75, 73, 73], Y(pol('#000', 0, 0, 30, 20, 0, 40), pol('#000', 60, 0, 30, 20, 60, 40), pol('#009b3a', 0, 0, 60, 0, 30, 20), pol('#009b3a', 0, 40, 60, 40, 30, 20), lin('#fed100', 6, 0, 0, 60, 40, 0, 40, 60, 0)), ['#f7cf16', '#138a43', '#14161a', '#f7cf16', 'liso'], ['#138a43', '#f7cf16', '#138a43', '#138a43', 'liso'], 'ang', [.7, 1]],
  ['ESP', 'España', [90, 90, 87], Y(H(['#aa151b'], ['#f1bf00', 2], ['#aa151b']), rec('#aa151b', 14, 14, 8, 11), rec('#f1bf00', 16, 16, 4, 4)), ['#cf1427', '#f4c51d', '#1c2a5e', '#cf1427', 'liso'], ['#f2edcf', '#c01c30', '#f2edcf', '#f2edcf', 'liso'], 'esp', [.05, .6]],
  ['FRA', 'Francia', [91, 88, 88], V(['#0055a4'], ['#fff'], ['#ef4135']), ['#20356f', '#d8b36a', '#ffffff', '#d2283a', 'liso'], ['#ffffff', '#20356f', '#ffffff', '#ffffff', 'liso'], 'fra', [.1, 1]],
  ['ENG', 'Inglaterra', [89, 88, 85], Y(rec('#fff', 0, 0, 60, 40), rec('#ce1124', 25.5, 0, 9, 40), rec('#ce1124', 0, 15.5, 60, 9)), ['#ffffff', '#1f2f66', '#1f2f66', '#ffffff', 'liso'], ['#b9222f', '#ffffff', '#ffffff', '#b9222f', 'liso'], 'ang', [.05, .95]],
  ['GER', 'Alemania', [86, 87, 84], H(['#000'], ['#dd0000'], ['#ffce00']), ['#ffffff', '#17191f', '#17191f', '#ffffff', 'mitad'], ['#a3206f', '#f2a5c9', '#a3206f', '#a3206f', 'liso'], 'ger', [.05, .75]],
  ['ITA', 'Italia', [84, 85, 87], V(['#009246'], ['#fff'], ['#ce2b37']), ['#1660b8', '#ffffff', '#ffffff', '#1660b8', 'liso'], ['#ffffff', '#1660b8', '#1660b8', '#ffffff', 'liso'], 'ita', [.05, .4]],
  ['POR', 'Portugal', [88, 88, 86], Y(V(['#006600', 2], ['#ff0000', 3]), cir('#ffcc00', 24, 20, 7), rec('#fff', 21, 16, 6, 7), rec('#003399', 23, 18, 2, 3)), ['#b8152b', '#12683d', '#12683d', '#b8152b', 'liso'], ['#eef0ea', '#2b8f83', '#eef0ea', '#eef0ea', 'liso'], 'por', [.1, .8]],
  ['NED', 'Países Bajos', [85, 86, 88], H(['#ae1c28'], ['#fff'], ['#21468b']), ['#f36b1c', '#1a1c22', '#ffffff', '#f36b1c', 'liso'], ['#1f3c86', '#f36b1c', '#1f3c86', '#1f3c86', 'liso'], 'hol', [.05, 1]],
  ['BEL', 'Bélgica', [85, 84, 81], V(['#000'], ['#fae042'], ['#ed2939']), ['#b01b2a', '#e5bd3b', '#17191f', '#b01b2a', 'liso'], ['#a7d3ea', '#5a3a28', '#5a3a28', '#a7d3ea', 'liso'], 'hol', [.05, .95]],
  ['CRO', 'Croacia', [82, 86, 83], Y(H(['#ff0000'], ['#fff'], ['#171796']), g => { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) rec((x + y) % 2 ? '#fff' : '#e8112d', 23 + x * 2.8, 12 + y * 3, 2.8, 3)(g); }), ['#ffffff', '#d81e2c', '#ffffff', '#24479e', 'cuadros'], ['#1c2c5c', '#4a6fc0', '#1c2c5c', '#1c2c5c', 'cuadros'], 'esl', [.05, .3]],
  ['SUI', 'Suiza', [81, 82, 83], Y(rec('#d52b1e', 0, 0, 60, 40), rec('#fff', 26, 8, 8, 24), rec('#fff', 18, 16, 24, 8)), ['#cf2330', '#ffffff', '#ffffff', '#cf2330', 'liso'], ['#ffffff', '#cf2330', '#cf2330', '#ffffff', 'liso'], 'ger', [.05, .85]],
  ['DEN', 'Dinamarca', [81, 82, 82], Y(rec('#c60c30', 0, 0, 60, 40), rec('#fff', 17, 0, 7, 40), rec('#fff', 0, 16.5, 60, 7)), ['#c61f33', '#ffffff', '#ffffff', '#c61f33', 'liso'], ['#ffffff', '#c61f33', '#c61f33', '#ffffff', 'liso'], 'nord', [.05, .5]],
  ['SWE', 'Suecia', [83, 79, 79], Y(rec('#006aa7', 0, 0, 60, 40), rec('#fecc00', 17, 0, 8, 40), rec('#fecc00', 0, 16, 60, 8)), ['#f8cf21', '#1c5ea8', '#1c5ea8', '#f8cf21', 'liso'], ['#1c3f7c', '#f8cf21', '#1c3f7c', '#1c3f7c', 'liso'], 'nord', [.05, .7]],
  ['NOR', 'Noruega', [87, 82, 79], nor('#ba0c2f', '#fff', '#00205b'), ['#c4182f', '#1a2a5e', '#ffffff', '#1a2a5e', 'liso'], ['#ffffff', '#c4182f', '#1a2a5e', '#ffffff', 'liso'], 'nord', [.05, .5]],
  ['POL', 'Polonia', [79, 77, 77], H(['#fff'], ['#dc143c']), ['#ffffff', '#d0213b', '#d0213b', '#ffffff', 'liso'], ['#d0213b', '#ffffff', '#ffffff', '#d0213b', 'liso'], 'esl', [.05, .25]],
  ['AUT', 'Austria', [80, 81, 81], H(['#ed2939'], ['#fff'], ['#ed2939']), ['#d3222f', '#ffffff', '#ffffff', '#d3222f', 'liso'], ['#cfe9e4', '#20242c', '#20242c', '#cfe9e4', 'liso'], 'ger', [.05, .6]],
  ['TUR', 'Turquía', [82, 83, 79], Y(rec('#e30a17', 0, 0, 60, 40), cir('#fff', 22, 20, 10), cir('#e30a17', 24.8, 20, 8), est('#fff', 37, 20, 5, -.3)), ['#d81f2a', '#ffffff', '#d81f2a', '#d81f2a', 'liso'], ['#ffffff', '#d81f2a', '#ffffff', '#ffffff', 'liso'], 'tur', [.15, .45]],
  ['UKR', 'Ucrania', [80, 79, 78], H(['#0057b7'], ['#ffd700']), ['#ffdb1c', '#1d61b4', '#ffdb1c', '#ffdb1c', 'liso'], ['#1d61b4', '#ffdb1c', '#1d61b4', '#1d61b4', 'liso'], 'esl', [.05, .2]],
  ['MAR', 'Marruecos', [84, 83, 85], Y(rec('#c1272d', 0, 0, 60, 40), g => { g.strokeStyle = '#006233'; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; g.lineTo(30 + Math.cos(a) * 9, 20.5 + Math.sin(a) * 9); } g.stroke(); }), ['#c0212c', '#0f6a3b', '#0f6a3b', '#c0212c', 'liso'], ['#ffffff', '#c0212c', '#ffffff', '#ffffff', 'liso'], 'mag', [.25, .7]],
  ['SEN', 'Senegal', [83, 81, 82], Y(V(['#00853f'], ['#fdef42'], ['#e31b23']), est('#00853f', 30, 20, 6)), ['#ffffff', '#16864a', '#ffffff', '#ffffff', 'liso'], ['#16864a', '#f5dd3a', '#16864a', '#16864a', 'liso'], 'afr', [.85, 1]],
  ['NGA', 'Nigeria', [83, 79, 77], V(['#008751'], ['#fff'], ['#008751']), ['#1c9a58', '#ffffff', '#ffffff', '#1c9a58', 'rayas'], ['#ffffff', '#1c9a58', '#ffffff', '#ffffff', 'liso'], 'afr', [.85, 1]],
  ['GHA', 'Ghana', [79, 78, 76], Y(H(['#ce1126'], ['#fcd116'], ['#006b3f']), est('#000', 30, 20, 6)), ['#ffffff', '#15171c', '#ffffff', '#ffffff', 'liso'], ['#d9a617', '#c0212c', '#c0212c', '#d9a617', 'liso'], 'afr', [.85, 1]],
  ['CMR', 'Camerún', [79, 78, 78], Y(V(['#007a5e'], ['#ce1126'], ['#fcd116']), est('#fcd116', 30, 20, 6)), ['#17855a', '#f2ca27', '#c8202e', '#f2ca27', 'liso'], ['#f4f1e4', '#17855a', '#f4f1e4', '#f4f1e4', 'liso'], 'afr', [.85, 1]],
  ['CIV', 'Costa de Marfil', [82, 81, 80], V(['#f77f00'], ['#fff'], ['#009e60']), ['#f58220', '#ffffff', '#f58220', '#f58220', 'liso'], ['#ffffff', '#1a9a63', '#ffffff', '#ffffff', 'liso'], 'afr', [.85, 1]],
  ['EGY', 'Egipto', [82, 77, 77], Y(H(['#ce1126'], ['#fff'], ['#000']), pol('#c09300', 30, 14.5, 33, 17, 32.4, 25, 27.6, 25, 27, 17)), ['#c81f2d', '#ffffff', '#ffffff', '#15171c', 'liso'], ['#ffffff', '#c81f2d', '#15171c', '#ffffff', 'liso'], 'mag', [.35, .75]],
  ['TUN', 'Túnez', [75, 76, 77], Y(rec('#e70013', 0, 0, 60, 40), cir('#fff', 30, 20, 10), cir('#e70013', 30, 20, 7), cir('#fff', 32, 20, 5.6), est('#e70013', 32, 20, 3.8, -.3)), ['#ffffff', '#d21f2f', '#ffffff', '#ffffff', 'liso'], ['#d21f2f', '#ffffff', '#d21f2f', '#d21f2f', 'liso'], 'mag', [.3, .7]],
  ['JPN', 'Japón', [83, 83, 82], Y(rec('#fff', 0, 0, 60, 40), cir('#bc002d', 30, 20, 11)), ['#22408f', '#ffffff', '#ffffff', '#22408f', 'liso'], ['#ffffff', '#c0243a', '#22408f', '#ffffff', 'liso'], 'asi', [.1, .3]],
  ['KOR', 'Corea del Sur', [83, 79, 79], Y(rec('#fff', 0, 0, 60, 40), cir('#cd2e3a', 30, 20, 9), g => { g.save(); g.translate(30, 20); g.rotate(.55); g.fillStyle = '#0047a0'; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI); g.fill(); cir('#cd2e3a', -4.5, 0, 4.5)(g); cir('#0047a0', 4.5, 0, 4.5)(g); g.restore(); }, lin('#111', 1.4, 9, 11, 14, 5, 11.5, 13, 16.5, 7, 46, 5, 51, 11, 43.5, 7, 48.5, 13, 9, 29, 14, 35, 11.5, 27, 16.5, 33, 46, 35, 51, 29, 43.5, 33, 48.5, 27)), ['#dd2f40', '#1a1d26', '#1a1d26', '#dd2f40', 'liso'], ['#1a1d26', '#dd2f40', '#1a1d26', '#1a1d26', 'liso'], 'cor', [.1, .3]],
  ['AUS', 'Australia', [76, 76, 78], Y(rec('#00247d', 0, 0, 60, 40), lin('#fff', 3.6, 0, 0, 30, 20, 0, 20, 30, 0), rec('#fff', 12, 0, 6, 20), rec('#fff', 0, 7, 30, 6), rec('#cf142b', 13.4, 0, 3.2, 20), rec('#cf142b', 0, 8.4, 30, 3.2), est('#fff', 15, 30, 5), est('#fff', 45, 7, 2.6), est('#fff', 45, 33, 2.8), est('#fff', 38, 18, 2.6), est('#fff', 52, 15, 2.6)), ['#f7c325', '#13683f', '#13683f', '#ffffff', 'liso'], ['#12343a', '#f7c325', '#12343a', '#12343a', 'liso'], 'ang', [.05, .6]],
];
/* cada jugador sale de la base de datos: datos personales, 31 cualidades (a), media en su puesto, estilo y virtudes */
const lee = (f, t, k) => { const a = {}; CLAVES.forEach((c, i) => a[c] = +f[13].substr(i * 2, 2)); const [no, ap, dor, pos, est, edad, cm, kg, pie, pm, fil, piel, pelo] = f, g = pos === 'POR' ? GRUPOS_P : GRUPOS; return { id: t + dor, eq: t, no, nombre: ap, completo: no + ' ' + ap, dor, pos, est, edad, cm, kg, pie, pm, fil, piel, pelo, alto: cm / 183, asia: PLANTILLAS[t].asia, a, media: mediaEn(a, pos), seis: Object.fromEntries(Object.entries(g).map(([q, v]) => [q, grupo(a, v[1])])), virt: virtudes(a) }; };
const VEC = { POR: ['POR'], LI: ['LI', 'LD', 'DFC', 'MI'], LD: ['LD', 'LI', 'DFC', 'MD'], DFC: ['DFC', 'MCD', 'LD', 'LI'], MCD: ['MCD', 'MC', 'DFC'], MC: ['MC', 'MCD', 'MCO'], MCO: ['MCO', 'MC', 'DC', 'EI', 'ED'], MI: ['MI', 'EI', 'MD', 'LI'], MD: ['MD', 'ED', 'MI', 'LD'], EI: ['EI', 'MI', 'ED', 'DC'], ED: ['ED', 'MD', 'EI', 'DC'], DC: ['DC', 'MCO', 'EI', 'ED'] };
/* qué tan bien rinde en un puesto que no es el suyo */
export const rinde = (j, p) => { const k = (VEC[p] || []).indexOf(j.pos); if (j.pos === p) return j.media; if (j.pos === 'POR' || p === 'POR') return Math.min(25, mediaEn(j.a, p)); return Math.round(mediaEn(j.a, p) - (k < 0 ? 8 : k)); };
const conTac = e => ({ ...e, tac: deEquipo(e) });
export const EQUIPOS = T.map((t, i) => {
  const [a, m, d] = t[2], P = PLANTILLAS[t[0]]; P.asia = t[6] === 'asi' || t[6] === 'cor'; const l = P.jug.map((f, k) => lee(f, t[0], k));
  return conTac({ i, cod: t[0], nombre: t[1], atq: a, med: m, def: d, media: Math.round((a + m + d) / 3), bandera: t[3], local: t[4], visita: t[5], forma: P.forma, jug: l.slice(0, 11), banca: l.slice(11) });
});
/* la alineación que guardó la persona (orden de dorsales), solo para partidos en este dispositivo */
export function alinea(e, orden) { const l = [...e.jug, ...e.banca]; if (!Array.isArray(orden) || orden.length !== 18 || new Set(orden).size !== 18) return e; const n = orden.map(d => l.find(j => j.dor === d)); return n.every(Boolean) && n[0].pos === 'POR' ? { ...e, jug: n.slice(0, 11), banca: n.slice(11) } : e; }
export const porCod = c => EQUIPOS.find(e => e.cod === c) || EQUIPOS[0];
export function pintaBandera(cv, e) { const g = cv.getContext('2d'); g.setTransform(cv.width / 60, 0, 0, cv.height / 40, 0, 0); e.bandera(g); const s = g.createLinearGradient(0, 0, 60, 40); s.addColorStop(0, 'rgba(255,255,255,.2)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = s; g.fillRect(0, 0, 60, 40); return cv; }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const dist = (a, b) => { a = rgb(a); b = rgb(b); return Math.hypot((a[0] - b[0]) * .8, a[1] - b[1], (a[2] - b[2]) * .7); };
/* uniformes que se distingan bien en la cancha */
export function uniformes(a, b) {
  const ka = a.local; let kb = b.local, m = -1; for (const k of [b.local, b.visita]) { const d = dist(ka[0], k[0]) + dist(ka[2], k[2]) * .15 + (k === b.local ? 25 : 0); if (d > m) { m = d; kb = k; } }
  const por = ['#c9ee3a', '#ff8a3c', '#35c3c9', '#8f63d8', '#e85aa6'].sort((x, y) => Math.min(dist(y, ka[0]), dist(y, kb[0])) - Math.min(dist(x, ka[0]), dist(x, kb[0])));
  return [ka, kb, por[0], por[1]];
}
