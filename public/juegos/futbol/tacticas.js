/* Mundial Ondas · estrategias. El motor lee estos números; la pizarra los edita. 0 = menos, 1 = normal, 2 = más */
export const BASE = { men: 1, pre: 1, lin: 1, anc: 1, rit: 1, mar: 0, ban: 0 };
export const PLANES = [
  ['equi', 'Equilibrado', 'Bloque medio, sin riesgos', {}],
  ['pose', 'Posesión', 'Pases cortos, equipo ancho y paciente', { rit: 0, anc: 2, lin: 2 }],
  ['pres', 'Presión alta', 'Dos salen a morder arriba con la línea adelantada', { pre: 2, lin: 2, men: 2 }],
  ['cont', 'Contraataque', 'Espera atrás y sale en vertical', { pre: 0, lin: 0, rit: 2 }],
  ['band', 'Por las bandas', 'Abre el campo y centra', { anc: 2, ban: 1, rit: 1 }],
  ['ataq', 'Todo al ataque', 'Más gente arriba, menos atrás', { men: 2, pre: 2, rit: 2, lin: 2 }],
  ['cerr', 'Cerrojo', 'Bloque bajo, marca al hombre y pocos espacios', { men: 0, pre: 0, lin: 0, anc: 0, mar: 1 }],
];
export const AJUSTES = [['men', 'Mentalidad', ['Defensiva', 'Equilibrada', 'Ofensiva']], ['pre', 'Presión', ['Esperar', 'Media', 'Alta']], ['lin', 'Línea defensiva', ['Atrás', 'Media', 'Adelantada']], ['anc', 'Amplitud', ['Por dentro', 'Normal', 'Abierta']], ['rit', 'Ritmo de pase', ['Paciente', 'Normal', 'Directo']], ['mar', 'Marca', ['En zona', 'Al hombre']], ['ban', 'Centros', ['Pocos', 'Muchos']]];
export const limpia = t => { const r = { ...BASE }; if (t && typeof t === 'object') for (const [k, , o] of AJUSTES) if (Number.isInteger(t[k]) && t[k] >= 0 && t[k] < o.length) r[k] = t[k]; return r; };
export const plan = id => limpia((PLANES.find(p => p[0] === id) || PLANES[0])[3]);
export const nombrePlan = t => (PLANES.find(p => AJUSTES.every(([k]) => plan(p[0])[k] === t[k])) || [0, 'Propia'])[1];
/* cada selección trae su manera de jugar, según lo que tiene */
export const deEquipo = e => { const d = e.atq - e.def, ex = e.jug ? e.jug.filter(j => /^(EI|ED|MI|MD)$/.test(j.pos)).length : 0; return plan(e.media >= 85 ? (e.i % 2 ? 'pose' : 'pres') : d <= -2 ? (e.media < 77 ? 'cerr' : 'cont') : ex >= 2 && e.i % 3 === 0 ? 'band' : d >= 3 ? 'pres' : ['equi', 'cont', 'pose'][e.i % 3]); };
/* la máquina cambia de plan según el marcador y el minuto */
export const reacciona = (t, dif, min) => min > 70 && dif < 0 ? plan('ataq') : min > 78 && dif > 0 ? plan('cerr') : min > 55 && dif < -1 ? plan('pres') : t;
