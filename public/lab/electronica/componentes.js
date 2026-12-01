/* Catálogo de componentes del laboratorio de electrónica.
   Visuales: @wokwi/elements (MIT) + componentes propios de Ondas (protoboard, NodeMCU, batería, motor, condensador,
   diodo, transistor). Cada componente define su modelo eléctrico (elementos para circuito.js) y cómo se actualiza. */
const MM = 3.7795; // px por mm (como wokwi-elements)
const P = 2.54 * MM; // paso de 0,1" = 9,6 px

/* ---------- elementos propios ---------- */
function definir(tag, clase) { if (!customElements.get(tag)) customElements.define(tag, clase); }
class Base extends HTMLElement {
  connectedCallback() { if (!this.shadowRoot) { this.attachShadow({ mode: 'open' }); } this.render(); }
  set props(v) { this._p = v; if (this.shadowRoot) this.render(); }
  get props() { return this._p || {}; }
}
// Protoboard de 30 columnas: filas a–e y f–j unidas por columna; 4 rieles de alimentación.
export const PB = { cols: 30, x0: 2.2 * P, filas: 'abcdefghij' };
const pbY = { 'T-': 1, 'T+': 2, a: 4.5, b: 5.5, c: 6.5, d: 7.5, e: 8.5, f: 11, g: 12, h: 13, i: 14, j: 15, 'B-': 17.5, 'B+': 18.5 };
definir('ondas-protoboard', class extends Base {
  get pinInfo() {
    const r = [];
    for (let c = 1; c <= PB.cols; c++) for (const f of Object.keys(pbY)) r.push({ name: `${f}${c}`, x: PB.x0 + (c - 1) * P, y: (pbY[f] + 0.5) * P, signals: [] });
    return r;
  }
  render() {
    const w = PB.x0 * 2 + (PB.cols - 1) * P, h = 20 * P;
    let hoyos = '';
    for (const p of this.pinInfo) hoyos += `<rect x="${p.x - 2.6}" y="${p.y - 2.6}" width="5.2" height="5.2" rx="1" fill="#3b3b3b"/>`;
    const riel = (y, c) => `<line x1="${PB.x0 - 6}" y1="${y}" x2="${w - PB.x0 + 6}" y2="${y}" stroke="${c}" stroke-width="1.2"/>`;
    const nums = [...Array(PB.cols).keys()].filter(c => (c + 1) % 5 === 0 || c === 0).map(c => `<text x="${PB.x0 + c * P}" y="${3.6 * P}" font-size="6" text-anchor="middle" fill="#888">${c + 1}</text>`).join('');
    const letras = Object.keys(pbY).filter(k => k.length === 1).map(k => `<text x="${PB.x0 - 9}" y="${(pbY[k] + 0.5) * P + 2}" font-size="6" fill="#888">${k}</text>`).join('');
    this.shadowRoot.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="6" fill="#f3f1ea" stroke="#d6d2c4"/>
      <rect x="0" y="${9.6 * P}" width="${w}" height="${0.8 * P}" fill="#e2ddd0"/>
      ${riel(0.5 * P, '#2a62d9')}${riel(3.0 * P, '#d92a2a')}${riel(17 * P, '#2a62d9')}${riel(19.5 * P, '#d92a2a')}${nums}${letras}${hoyos}</svg>`;
  }
});
// NodeMCU v3 (ESP8266, ESP-12E)
const NODEMCU_IZQ = ['A0', 'RSV', 'RSV.2', 'SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK', 'GND.1', '3V3.1', 'EN', 'RST', 'GND.2', 'VIN'];
const NODEMCU_DER = ['D0', 'D1', 'D2', 'D3', 'D4', '3V3.2', 'GND.3', 'D5', 'D6', 'D7', 'D8', 'RX', 'TX', 'GND.4', '3V3'];
definir('ondas-nodemcu', class extends Base {
  get pinInfo() { return [...NODEMCU_IZQ.map((n, i) => ({ name: n, x: 1.2 * P, y: (2 + i) * P, signals: [] })), ...NODEMCU_DER.map((n, i) => ({ name: n, x: 11.4 * P, y: (2 + i) * P, signals: [] }))]; }
  set led(v) { this._led = v; this.render(); } get led() { return this._led; }
  render() {
    const w = 12.6 * P, h = 18 * P;
    const pin = (x, y, n, izq) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#c9a43a" stroke="#7a6320"/><text x="${izq ? x + 6 : x - 6}" y="${y + 2}" font-size="5.2" fill="#e6e6e6" text-anchor="${izq ? 'start' : 'end'}">${n.replace(/\.\d$/, '')}</text>`;
    this.shadowRoot.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="5" fill="#1c1c1c"/>
      <rect x="${2.7 * P}" y="4" width="${7.2 * P}" height="${5.2 * P}" rx="2" fill="#2b2b2b" stroke="#555"/>
      <rect x="${3.1 * P}" y="8" width="${6.4 * P}" height="${3.6 * P}" fill="#b5b5b5"/><text x="${w / 2}" y="${2.7 * P}" font-size="7" text-anchor="middle" fill="#333" font-weight="bold">ESP8266</text><text x="${w / 2}" y="${3.6 * P}" font-size="5" text-anchor="middle" fill="#333">ESP-12E</text>
      <path d="M${3.3 * P} ${4.9 * P}h${5.8 * P}" stroke="#d4af37" stroke-width="2" stroke-dasharray="3 2"/>
      <circle cx="${8.6 * P}" cy="${6.4 * P}" r="3" fill="${this._led ? '#4da3ff' : '#123'}" ${this._led ? 'filter="drop-shadow(0 0 4px #4da3ff)"' : ''}/>
      <text x="${w / 2}" y="${9 * P}" font-size="7" text-anchor="middle" fill="#fff" font-weight="bold">NodeMCU</text><text x="${w / 2}" y="${10 * P}" font-size="5" text-anchor="middle" fill="#9ad">v3 · CH340</text>
      <rect x="${4.6 * P}" y="${15.6 * P}" width="${3.4 * P}" height="${2.4 * P}" rx="1" fill="#999"/>
      ${NODEMCU_IZQ.map((n, i) => pin(1.2 * P, (2 + i) * P, n, true)).join('')}${NODEMCU_DER.map((n, i) => pin(11.4 * P, (2 + i) * P, n, false)).join('')}</svg>`;
  }
});
definir('ondas-bateria', class extends Base {
  get pinInfo() { return [{ name: '+', x: 6 * P, y: 0, signals: [] }, { name: '-', x: 2 * P, y: 0, signals: [] }]; }
  render() {
    const v = this.props.voltaje ?? 9;
    this.shadowRoot.innerHTML = `<svg width="${8 * P}" height="${11 * P}" viewBox="0 0 ${8 * P} ${11 * P}"><rect x="2" y="${1.4 * P}" width="${8 * P - 4}" height="${9.5 * P}" rx="5" fill="#222"/><rect x="2" y="${4 * P}" width="${8 * P - 4}" height="${3.8 * P}" fill="#e8b628"/>
      <rect x="${1.4 * P}" y="${0.3 * P}" width="${1.2 * P}" height="${1.2 * P}" fill="#aaa"/><rect x="${5.4 * P}" y="${0.3 * P}" width="${1.2 * P}" height="${1.2 * P}" rx="5" fill="#aaa"/>
      <text x="${4 * P}" y="${6.4 * P}" font-size="13" font-weight="bold" text-anchor="middle" fill="#222">${v} V</text><text x="${6 * P}" y="${3 * P}" font-size="10" text-anchor="middle" fill="#fff">+</text><text x="${2 * P}" y="${3 * P}" font-size="11" text-anchor="middle" fill="#fff">−</text></svg>`;
  }
});
definir('ondas-motor', class extends Base {
  get pinInfo() { return [{ name: '1', x: 2 * P, y: 9 * P, signals: [] }, { name: '2', x: 5 * P, y: 9 * P, signals: [] }]; }
  set velocidad(v) { this._v = v; const a = this.shadowRoot?.querySelector('.helice'); if (a) a.style.animationDuration = v > 0.02 ? `${Math.max(0.05, 0.6 / v)}s` : '0s'; if (a) a.style.animationPlayState = Math.abs(v) > 0.02 ? 'running' : 'paused'; }
  render() {
    this.shadowRoot.innerHTML = `<style>.helice{transform-origin:${3.5 * P}px ${3.6 * P}px;animation:g 1s linear infinite;animation-play-state:paused}@keyframes g{to{transform:rotate(360deg)}}</style>
      <svg width="${7 * P}" height="${9.4 * P}" viewBox="0 0 ${7 * P} ${9.4 * P}"><rect x="${0.8 * P}" y="${3.4 * P}" width="${5.4 * P}" height="${5 * P}" rx="6" fill="#9aa3ad" stroke="#5c646c"/><rect x="${1.5 * P}" y="${8.2 * P}" width="${4 * P}" height="${0.6 * P}" fill="#d9a441"/>
      <g class="helice"><path d="M${3.5 * P} ${3.6 * P}l-4 -${3 * P}h8z" fill="#e8456b"/><path d="M${3.5 * P} ${3.6 * P}l${2.6 * P} ${1.5 * P}-4 6z" fill="#e8456b"/><path d="M${3.5 * P} ${3.6 * P}l-${2.6 * P} ${1.5 * P} 4 6z" fill="#e8456b"/><circle cx="${3.5 * P}" cy="${3.6 * P}" r="4" fill="#333"/></g>
      <text x="${3.5 * P}" y="${7 * P}" font-size="7" text-anchor="middle" fill="#222">M</text></svg>`;
    this.velocidad = this._v || 0;
  }
});
const dosPatas = (dibujo, w, h, nombres = ['1', '2'], sep = 3) => class extends Base {
  get pinInfo() { return [{ name: nombres[0], x: (w / P / 2 - sep / 2) * P, y: h, signals: [] }, { name: nombres[1], x: (w / P / 2 + sep / 2) * P, y: h, signals: [] }]; }
  render() { this.shadowRoot.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dibujo(this.props, w, h)}</svg>`; }
};
definir('ondas-condensador', dosPatas((p, w, h) => `<line x1="${w / 2 - 1.5 * P}" y1="${h - 3 * P}" x2="${w / 2 - 1.5 * P}" y2="${h}" stroke="#999" stroke-width="1.5"/><line x1="${w / 2 + 1.5 * P}" y1="${h - 3 * P}" x2="${w / 2 + 1.5 * P}" y2="${h}" stroke="#999" stroke-width="1.5"/>
  <rect x="${w / 2 - 2.4 * P}" y="2" width="${4.8 * P}" height="${h - 3 * P}" rx="5" fill="#2a4fa0"/><rect x="${w / 2 + 1.3 * P}" y="2" width="${1.1 * P}" height="${h - 3 * P}" fill="#9fb4e0"/><text x="${w / 2 - 0.3 * P}" y="${h / 2 - 2}" font-size="7" text-anchor="middle" fill="#fff">${p.uF ?? 100}µF</text><text x="${w / 2 + 1.85 * P}" y="${h / 2}" font-size="8" text-anchor="middle" fill="#123">−</text>`, 6 * P, 9 * P, ['+', '-']));
definir('ondas-diodo', dosPatas((p, w, h) => `<path d="M${w / 2 - 1.5 * P} ${h}V${h / 2}H${w / 2 + 1.5 * P}V${h}" fill="none" stroke="#999" stroke-width="1.5"/><rect x="${w / 2 - 1.5 * P}" y="${h / 2 - 5}" width="${3 * P}" height="10" rx="4" fill="#222"/><rect x="${w / 2 + 0.6 * P}" y="${h / 2 - 5}" width="4" height="10" fill="#ccc"/><text x="${w / 2}" y="${h / 2 - 8}" font-size="6" text-anchor="middle" fill="#888">1N4007</text>`, 5 * P, 4 * P, ['A', 'C']));
definir('ondas-transistor', class extends Base {
  get pinInfo() { return [{ name: 'E', x: 1 * P, y: 7 * P, signals: [] }, { name: 'B', x: 2 * P, y: 7 * P, signals: [] }, { name: 'C', x: 3 * P, y: 7 * P, signals: [] }]; }
  render() { this.shadowRoot.innerHTML = `<svg width="${4 * P}" height="${7 * P}" viewBox="0 0 ${4 * P} ${7 * P}">${[1, 2, 3].map(i => `<line x1="${i * P}" y1="${3.4 * P}" x2="${i * P}" y2="${7 * P}" stroke="#999" stroke-width="1.5"/>`).join('')}<path d="M${0.4 * P} ${3.6 * P}V${1.4 * P}a${1.6 * P} ${1.6 * P} 0 0 1 ${3.2 * P} 0V${3.6 * P}z" fill="#222"/><text x="${2 * P}" y="${2.7 * P}" font-size="5" text-anchor="middle" fill="#ddd">2N2222</text><text x="${2 * P}" y="${3.4 * P}" font-size="4.5" text-anchor="middle" fill="#999">E B C</text></svg>`; }
});

/* ---------- catálogo ---------- */
const colorLed = { red: 1.8, orange: 2.0, yellow: 2.1, green: 2.2, blue: 3.0, white: 3.0, purple: 3.0 };
const fuente = (a, b, V, R = 50) => ({ t: 'V', a, b, V, R });
const vccDe = (c, ctx) => Math.max(0, ctx.v(c, 'VCC') - ctx.v(c, 'GND'));
const sensorModulo = (ao, doPin, valor) => (c, ctx) => {
  const vcc = vccDe(c, ctx) || 0, f = valor(c.props);
  return [fuente(ao, 'GND', vcc * f, 100), ...(doPin ? [fuente(doPin, 'GND', f > (c.props.umbral ?? 0.5) ? 0 : vcc, 100)] : []), { t: 'R', a: 'VCC', b: 'GND', R: 2000 }];
};
export const CATALOGO = {
  // ---- placas
  uno: { tag: 'wokwi-arduino-uno', nombre: 'Arduino Uno R3', cat: 'Placas', placa: 'uno' },
  nano: { tag: 'wokwi-arduino-nano', nombre: 'Arduino Nano', cat: 'Placas', placa: 'nano' },
  mega: { tag: 'wokwi-arduino-mega', nombre: 'Arduino Mega 2560', cat: 'Placas', placa: 'mega' },
  esp32: { tag: 'wokwi-esp32-devkit-v1', nombre: 'ESP32 DevKit V1 (WROOM-32)', cat: 'Placas', placa: 'esp32' },
  esp8266: { tag: 'ondas-nodemcu', nombre: 'NodeMCU ESP8266', cat: 'Placas', placa: 'esp8266' },
  // ---- básicos
  protoboard: { tag: 'ondas-protoboard', nombre: 'Protoboard', cat: 'Básicos', info: 'Las 5 perforaciones de cada columna (a–e y f–j) están unidas; los rieles + y − recorren todo el largo. Suelta componentes encima para insertarlos.' },
  bateria: { tag: 'ondas-bateria', nombre: 'Batería / fuente DC', cat: 'Básicos', props: { voltaje: 9 }, editar: [['voltaje', 'Voltaje (V)', [1.5, 3, 3.7, 5, 6, 9, 12]]], modelo: c => [fuente('+', '-', c.props.voltaje, 0.3)], tierra: '-' },
  resistor: { tag: 'wokwi-resistor', nombre: 'Resistencia', cat: 'Básicos', props: { valor: 220 }, editar: [['valor', 'Resistencia (Ω)', [10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000]]],
    aplicar: (el, p) => { el.value = String(p.valor); }, modelo: c => [{ t: 'R', a: '1', b: '2', R: c.props.valor }] },
  led: { tag: 'wokwi-led', nombre: 'LED', cat: 'Básicos', props: { color: 'red' }, editar: [['color', 'Color', ['red', 'orange', 'yellow', 'green', 'blue', 'white', 'purple']]], aplicar: (el, p) => { el.color = p.color; },
    modelo: c => [{ t: 'D', a: 'A', b: 'C', Vf: colorLed[c.props.color] || 2, Rs: 12, id: c.id }], led: true,
    visual: (c, el, r) => { const i = r.i('D'); el.value = i > 0.0004; el.brightness = Math.min(1, i / 0.012); } },
  rgb: { tag: 'wokwi-rgb-led', nombre: 'LED RGB (cátodo común)', cat: 'Básicos',
    modelo: c => [{ t: 'D', a: 'R', b: 'COM', Vf: 1.9, Rs: 12, id: c.id + 'r' }, { t: 'D', a: 'G', b: 'COM', Vf: 2.8, Rs: 12, id: c.id + 'g' }, { t: 'D', a: 'B', b: 'COM', Vf: 2.9, Rs: 12, id: c.id + 'b' }],
    visual: (c, el, r) => { el.ledRed = Math.min(1, r.i('D', 0) / 0.01); el.ledGreen = Math.min(1, r.i('D', 1) / 0.01); el.ledBlue = Math.min(1, r.i('D', 2) / 0.01); } },
  boton: { tag: 'wokwi-pushbutton', nombre: 'Pulsador', cat: 'Básicos', props: { pulsado: false }, interactivo: 'boton',
    modelo: c => [{ t: 'R', a: '1.l', b: '1.r', R: 0.01 }, { t: 'R', a: '2.l', b: '2.r', R: 0.01 }, ...(c.props.pulsado ? [{ t: 'R', a: '1.l', b: '2.l', R: 0.02 }] : [])] },
  interruptor: { tag: 'wokwi-slide-switch', nombre: 'Interruptor deslizante', cat: 'Básicos', props: { pos: 0 }, interactivo: 'switch',
    modelo: c => [{ t: 'R', a: '2', b: c.props.pos ? '3' : '1', R: 0.02 }] },
  pot: { tag: 'wokwi-potentiometer', nombre: 'Potenciómetro 10 kΩ', cat: 'Básicos', props: { pos: 50 }, interactivo: 'pot',
    modelo: c => { const f = Math.min(0.999, Math.max(0.001, c.props.pos / 100)); return [{ t: 'R', a: 'VCC', b: 'SIG', R: 10000 * (1 - f) }, { t: 'R', a: 'SIG', b: 'GND', R: 10000 * f }]; } },
  potlineal: { tag: 'wokwi-slide-potentiometer', nombre: 'Potenciómetro deslizante', cat: 'Básicos', props: { pos: 50 }, interactivo: 'pot',
    modelo: c => { const f = Math.min(0.999, Math.max(0.001, c.props.pos / 100)); return [{ t: 'R', a: 'VCC', b: 'SIG', R: 10000 * (1 - f) }, { t: 'R', a: 'SIG', b: 'GND', R: 10000 * f }]; } },
  condensador: { tag: 'ondas-condensador', nombre: 'Condensador electrolítico', cat: 'Básicos', props: { uF: 100 }, editar: [['uF', 'Capacidad (µF)', [1, 10, 47, 100, 470, 1000, 2200]]], modelo: c => [{ t: 'C', a: '+', b: '-', C: c.props.uF * 1e-6, id: c.id }] },
  diodo: { tag: 'ondas-diodo', nombre: 'Diodo rectificador 1N4007', cat: 'Básicos', modelo: c => [{ t: 'D', a: 'A', b: 'C', Vf: 0.7, Rs: 0.5, id: c.id }] },
  transistor: { tag: 'ondas-transistor', nombre: 'Transistor NPN 2N2222', cat: 'Básicos', props: { beta: 150 }, transistor: true,
    modelo: c => [{ t: 'D', a: 'B', b: 'E', Vf: 0.7, Rs: 50, id: c.id + 'be' }, { t: 'R', a: 'C', b: 'E', R: c.rce ?? 1e9 }] },
  // ---- actuadores
  servo: { tag: 'wokwi-servo', nombre: 'Servomotor SG90', cat: 'Actuadores', datos: 'PWM', modelo: () => [{ t: 'R', a: 'V+', b: 'GND', R: 500 }] },
  buzzer: { tag: 'wokwi-buzzer', nombre: 'Zumbador (buzzer)', cat: 'Actuadores', datos: '1', modelo: () => [{ t: 'R', a: '1', b: '2', R: 60 }] },
  motor: { tag: 'ondas-motor', nombre: 'Motor DC', cat: 'Actuadores', modelo: () => [{ t: 'R', a: '1', b: '2', R: 15 }], visual: (c, el, r) => { el.velocidad = r.v('R') / 5; } },
  stepper: { tag: 'wokwi-stepper-motor', nombre: 'Motor paso a paso', cat: 'Actuadores', datos: 'A+' },
  rele: { tag: 'wokwi-ks2e-m-dc5', nombre: 'Relé 5 V (2 polos)', cat: 'Actuadores', modelo: c => [{ t: 'R', a: 'COIL1', b: 'COIL2', R: 70 }, { t: 'R', a: 'P1', b: c.activo ? 'NO1' : 'NC1', R: 0.05 }, { t: 'R', a: 'P2', b: c.activo ? 'NO2' : 'NC2', R: 0.05 }],
    visual: (c, el, r) => { const on = Math.abs(r.i('R', 0)) > 0.035; if (on !== !!c.activo) { c.activo = on; r.repetir(); } } },
  // ---- pantallas y luces
  lcd: { tag: 'wokwi-lcd1602', nombre: 'Pantalla LCD 16×2 (I2C)', cat: 'Pantallas', aplicar: el => { el.pins = 'i2c'; }, datos: 'SDA', modelo: () => [{ t: 'R', a: 'VCC', b: 'GND', R: 2000 }] },
  oled: { tag: 'wokwi-ssd1306', nombre: 'Pantalla OLED SSD1306', cat: 'Pantallas', datos: 'DATA', modelo: () => [{ t: 'R', a: 'VIN', b: 'GND', R: 3000 }] },
  seg7: { tag: 'wokwi-7segment', nombre: 'Display 7 segmentos (cátodo común)', cat: 'Pantallas', modelo: c => ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'].map((s, i) => ({ t: 'D', a: s, b: 'COM.1', Vf: 1.8, Rs: 120, id: c.id + s })), // módulo con resistencias integradas
    aplicar: el => { el.color = '#ff3030'; }, visual: (c, el, r) => { el.values = [0, 1, 2, 3, 4, 5, 6, 7].map(i => (r.i('D', i) > 0.0005 ? 1 : 0)); } },
  barra: { tag: 'wokwi-led-bar-graph', nombre: 'Barra de 10 LED', cat: 'Pantallas', modelo: c => [...Array(10).keys()].map(i => ({ t: 'D', a: 'A' + (i + 1), b: 'C' + (i + 1), Vf: 1.9, Rs: 15, id: c.id + i })),
    visual: (c, el, r) => { el.values = [...Array(10).keys()].map(i => (r.i('D', i) > 0.0005 ? 1 : 0)); } },
  neopixel: { tag: 'wokwi-neopixel', nombre: 'NeoPixel WS2812', cat: 'Pantallas', datos: 'DIN' },
  anillo: { tag: 'wokwi-led-ring', nombre: 'Anillo NeoPixel (16)', cat: 'Pantallas', datos: 'DIN', aplicar: el => { el.pixels = 16; } },
  matriz: { tag: 'wokwi-neopixel-matrix', nombre: 'Matriz NeoPixel 8×8', cat: 'Pantallas', datos: 'DIN', aplicar: el => { el.rows = 8; el.cols = 8; } },
  // ---- sensores
  dht22: { tag: 'wokwi-dht22', nombre: 'Sensor DHT22 (temperatura y humedad)', cat: 'Sensores', datos: 'SDA', props: { temperature: 24, humidity: 60 }, controles: [['temperature', 'Temperatura (°C)', -40, 80, 0.5], ['humidity', 'Humedad (%)', 0, 100, 1]] },
  ultrasonico: { tag: 'wokwi-hc-sr04', nombre: 'Ultrasónico HC-SR04', cat: 'Sensores', datos: 'ECHO', props: { distance: 100 }, controles: [['distance', 'Distancia (cm)', 2, 400, 1]] },
  pir: { tag: 'wokwi-pir-motion-sensor', nombre: 'Sensor de movimiento PIR', cat: 'Sensores', props: { movimiento: false }, controles: [['movimiento', 'Movimiento detectado', 'bool']], modelo: (c, ctx) => [fuente('OUT', 'GND', c.props.movimiento ? vccDe(c, ctx) : 0, 100), { t: 'R', a: 'VCC', b: 'GND', R: 5000 }] },
  ldr: { tag: 'wokwi-photoresistor-sensor', nombre: 'Sensor de luz (fotorresistencia)', cat: 'Sensores', props: { lux: 500 }, controles: [['lux', 'Iluminación (lux)', 0.1, 100000, 'log']],
    modelo: sensorModulo('AO', 'DO', p => { const R = 50000 * Math.pow(Math.max(p.lux, 0.1) / 10, -0.7); return R / (R + 10000); }), visual: (c, el, r) => { el.ledPower = true; el.ledDO = c.props.lux > 200; } },
  ntc: { tag: 'wokwi-ntc-temperature-sensor', nombre: 'Termistor NTC 10 kΩ', cat: 'Sensores', props: { temperatura: 25 }, controles: [['temperatura', 'Temperatura (°C)', -24, 80, 0.5]],
    modelo: sensorModulo('OUT', null, p => { const R = Math.exp(3950 * (1 / (p.temperatura + 273.15) - 1 / 298.15)); return R / (R + 1); }) },
  joystick: { tag: 'wokwi-analog-joystick', nombre: 'Joystick analógico', cat: 'Sensores', props: { x: 50, y: 50, pulsado: false }, controles: [['x', 'Eje X (%)', 0, 100, 1], ['y', 'Eje Y (%)', 0, 100, 1], ['pulsado', 'Botón presionado', 'bool']],
    modelo: (c, ctx) => { const v = vccDe(c, ctx); return [fuente('HORZ', 'GND', v * c.props.x / 100, 200), fuente('VERT', 'GND', v * c.props.y / 100, 200), ...(c.props.pulsado ? [{ t: 'R', a: 'SEL', b: 'GND', R: 1 }] : []), { t: 'R', a: 'VCC', b: 'GND', R: 10000 }]; } },
  gas: { tag: 'wokwi-gas-sensor', nombre: 'Sensor de gas MQ-2', cat: 'Sensores', props: { ppm: 200, umbral: 0.5 }, controles: [['ppm', 'Concentración de gas (ppm)', 0, 10000, 'log']], modelo: sensorModulo('AOUT', 'DOUT', p => Math.min(1, Math.log10(Math.max(p.ppm, 1)) / 4)) },
  llama: { tag: 'wokwi-flame-sensor', nombre: 'Sensor de llama', cat: 'Sensores', props: { llama: 0 }, controles: [['llama', 'Intensidad de llama (%)', 0, 100, 1]], modelo: sensorModulo('AOUT', 'DOUT', p => 1 - p.llama / 100) },
  sonido: { tag: 'wokwi-small-sound-sensor', nombre: 'Sensor de sonido', cat: 'Sensores', props: { db: 40 }, controles: [['db', 'Nivel de sonido (dB)', 30, 120, 1]], modelo: sensorModulo('AOUT', 'DOUT', p => (p.db - 30) / 90) },
  inclinacion: { tag: 'wokwi-tilt-switch', nombre: 'Sensor de inclinación', cat: 'Sensores', props: { inclinado: false }, controles: [['inclinado', 'Inclinado', 'bool']], modelo: (c, ctx) => [fuente('OUT', 'GND', c.props.inclinado ? vccDe(c, ctx) : 0, 100)] },
  pulso: { tag: 'wokwi-heart-beat-sensor', nombre: 'Sensor de pulso cardíaco', cat: 'Sensores', props: { bpm: 72 }, controles: [['bpm', 'Pulso (lpm)', 40, 180, 1]], modelo: (c, ctx) => { const fase = (performance.now() / 1000 * c.props.bpm / 60) % 1; return [fuente('OUT', 'GND', fase < 0.12 ? vccDe(c, ctx) : 0, 100)]; }, animado: true },
  mpu6050: { tag: 'wokwi-mpu6050', nombre: 'Acelerómetro/giroscopio MPU6050', cat: 'Sensores', datos: 'SDA', props: { accelX: 0, accelY: 0, accelZ: 1, rotationX: 0, rotationY: 0, rotationZ: 0, temperature: 24 }, controles: [['accelX', 'Aceleración X (g)', -2, 2, 0.05], ['accelY', 'Aceleración Y (g)', -2, 2, 0.05], ['accelZ', 'Aceleración Z (g)', -2, 2, 0.05], ['rotationX', 'Giro X (°/s)', -250, 250, 1], ['rotationZ', 'Giro Z (°/s)', -250, 250, 1]] },
  rtc: { tag: 'wokwi-ds1307', nombre: 'Reloj de tiempo real DS1307', cat: 'Sensores', datos: 'SDA' },
  balanza: { tag: 'wokwi-hx711', nombre: 'Celda de carga + HX711', cat: 'Sensores', props: { peso: 0 }, controles: [['peso', 'Peso (kg)', 0, 50, 0.1]] },
};
export const CATEGORIAS = ['Placas', 'Básicos', 'Sensores', 'Actuadores', 'Pantallas'];
export const INTERNOS_PROTO = (redes, id) => { // conexiones internas de la protoboard
  for (let c = 1; c <= PB.cols; c++) {
    for (const f of 'bcde') redes.unir(`${id}:a${c}`, `${id}:${f}${c}`);
    for (const f of 'ghij') redes.unir(`${id}:f${c}`, `${id}:${f}${c}`);
    if (c > 1) for (const r of ['T+', 'T-', 'B+', 'B-']) redes.unir(`${id}:${r}1`, `${id}:${r}${c}`);
  }
};
