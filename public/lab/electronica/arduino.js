/* Ejecución de programas en las placas simuladas.
   1) Intérprete: traduce el sketch de Arduino (C++) a JavaScript asíncrono y lo ejecuta con una API compatible
      (pinMode, digitalWrite, analogRead, Serial, Servo, DHT, LiquidCrystal_I2C, Adafruit_NeoPixel, Adafruit_SSD1306,
      Stepper, NewPing, RTClib, HX711, Adafruit_MPU6050, WiFi y HTTPClient de ESP32/ESP8266…).
   2) Emulación real del ATmega328P (Arduino Uno/Nano) con avr8js a partir de un .hex compilado. */

export const PLACAS = {
  uno: { tag: 'wokwi-arduino-uno', nombre: 'Arduino Uno R3', mcu: 'ATmega328P · 16 MHz', vcc: 5, adc: 10, led: 13, sda: 'A4', scl: 'A5', pwm: [3, 5, 6, 9, 10, 11], avr: true,
    pines: { ...Object.fromEntries([...Array(14).keys()].map(i => [String(i), i])), A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19 } },
  nano: { tag: 'wokwi-arduino-nano', nombre: 'Arduino Nano', mcu: 'ATmega328P · 16 MHz', vcc: 5, adc: 10, led: 13, sda: 'A4', scl: 'A5', pwm: [3, 5, 6, 9, 10, 11], avr: true,
    pines: { ...Object.fromEntries([...Array(14).keys()].map(i => [String(i), i])), A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, A6: 20, A7: 21 } },
  mega: { tag: 'wokwi-arduino-mega', nombre: 'Arduino Mega 2560', mcu: 'ATmega2560 · 16 MHz', vcc: 5, adc: 10, led: 13, sda: '20', scl: '21', pwm: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44, 45, 46],
    pines: { ...Object.fromEntries([...Array(54).keys()].map(i => [String(i), i])), ...Object.fromEntries([...Array(16).keys()].map(i => ['A' + i, 54 + i])), SDA: 20, SCL: 21 } },
  esp32: { tag: 'wokwi-esp32-devkit-v1', nombre: 'ESP32 DevKit V1 (ESP32-WROOM-32)', mcu: 'Xtensa LX6 doble núcleo · 240 MHz · WiFi + Bluetooth', vcc: 3.3, adc: 12, led: 2, sda: 'D21', scl: 'D22', pwm: 'todos', wifi: true,
    pines: { ...Object.fromEntries([2, 4, 5, 12, 13, 14, 15, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35].map(n => ['D' + n, n])), VP: 36, VN: 39, RX2: 16, TX2: 17, RX0: 3, TX0: 1 },
    analogicos: { A0: 36, A3: 39, A4: 32, A5: 33, A6: 34, A7: 35 } },
  esp8266: { tag: 'ondas-nodemcu', nombre: 'NodeMCU ESP8266 (ESP-12E)', mcu: 'Tensilica L106 · 80 MHz · WiFi', vcc: 3.3, adc: 10, led: 2, sda: 'D2', scl: 'D1', pwm: 'todos', wifi: true,
    pines: { D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15, RX: 3, TX: 1, A0: 17 } },
};
const VOLATIL = 'int|long|short|byte|char|bool|boolean|float|double|String|word|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|unsigned|signed|auto';
const ENTEROS = /^(int|long|short|byte|word|size_t|u?int\d+_t|unsigned|signed|char)$/;
const CLASES = 'Servo|LiquidCrystal_I2C|LiquidCrystal|DHT|Adafruit_NeoPixel|Adafruit_SSD1306|Stepper|NewPing|RTC_DS1307|RTC_DS3231|DateTime|HX711|Adafruit_MPU6050|sensors_event_t|HTTPClient|WiFiClient|Preferences';
const ASYNC_GLOBAL = ['delay', 'delayMicroseconds', 'pulseIn', 'yield'];
const ASYNC_METODO = ['step', 'GET', 'POST', 'getString'];

/* ---------- traductor C++ (subconjunto Arduino) → JavaScript ---------- */
export function traducir(codigo) {
  // 1. comentarios fuera (respetando cadenas)
  let s = codigo.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, cad) => cad || ' ');
  const librerias = [...s.matchAll(/#include\s*[<"]([^>"]+)[>"]/g)].map(m => m[1]);
  s = s.replace(/#include[^\n]*/g, '').replace(/#define\s+(\w+)\s+([^\n]+)/g, 'const $1 = $2;').replace(/#define\s+(\w+)\s*$/gm, 'const $1 = 1;').replace(/#(ifdef|ifndef|endif|else|if|pragma)[^\n]*/g, '');
  s = s.replace(/\bPROGMEM\b|\bconst\s+(?=char\s*\*)|\bvolatile\b|\bstatic\b|\binline\b|\bIRAM_ATTR\b|\bICACHE_RAM_ATTR\b/g, '').replace(/\bF\(\s*("(?:\\.|[^"\\])*")\s*\)/g, '$1');
  s = s.replace(/sizeof\s*\(\s*(\w+)\s*\)\s*\/\s*sizeof\s*\(\s*\1\s*\[\s*0\s*\]\s*\)/g, '$1.length').replace(/sizeof\s*\(\s*(\w+)\s*\)/g, '__sizeof($1)');
  s = s.replace(/\((?:unsigned\s+)?(int|long|byte|uint8_t|uint16_t|uint32_t|int16_t|int32_t|char|word)\)\s*(\w+(?:\.\w+)?(?:\[[^\]]*\])?(?:\([^()]*\))?)/g, '__int($2)').replace(/\((float|double)\)\s*/g, '');
  // en C un carácter es un número: se convierte cuando se compara (Serial.read() devuelve códigos)
  const cod = c => (c.startsWith('\\') ? ({ n: 10, r: 13, t: 9, 0: 0, '\\': 92, "'": 39 }[c[1]] ?? c.charCodeAt(1)) : c.charCodeAt(0));
  s = s.replace(/(==|!=|>=|<=|[<>])\s*'(\\?.)'/g, (m, op, c) => `${op} ${cod(c)}`).replace(/'(\\?.)'\s*(==|!=)/g, (m, c, op) => `${cod(c)} ${op}`).replace(/\bcase\s+'(\\?.)'\s*:/g, (m, c) => `case ${cod(c)}:`);
  s = s.replace(/\.length\(\)/g, '.length').replace(/->/g, '.').replace(/\bNULL\b/g, 'null').replace(/(\w+)\s*\(\s*&(\w)/g, '$1($2').replace(/,\s*&(\w)/g, ', $1');
  // 2. funciones del usuario: TIPO nombre(params) {  →  async function nombre(params) {
  const funciones = [];
  const tipoRe = `(?:(?:const|unsigned|signed|long|static)\\s+)*(?:void|${VOLATIL})\\s*[*&]?`;
  s = s.replace(new RegExp(`(^|[;}\\n])\\s*${tipoRe}\\s+(\\w+)\\s*\\(([^()]*)\\)\\s*;`, 'g'), '$1'); // prototipos
  s = s.replace(new RegExp(`(^|[;}\\n])(\\s*)${tipoRe}\\s+(\\w+)\\s*\\(([^()]*)\\)\\s*\\{`, 'g'), (m, a, esp, nombre, params) => {
    if (['if', 'for', 'while', 'switch'].includes(nombre)) return m;
    funciones.push(nombre);
    const ps = params.trim() === 'void' ? '' : params.split(',').map(p => p.trim()).filter(Boolean).map(p => { const mm = p.replace(/=.*$/, '').match(/(\w+)\s*(\[\s*\])?\s*$/); const def = p.includes('=') ? ' = ' + p.split('=').slice(1).join('=').trim() : ''; return (mm ? mm[1] : 'x') + def; }).join(', ');
    return `${a}${esp}async function ${nombre}(${ps}) {`;
  });
  // 3. declaraciones de variables y objetos (separadas por comas al nivel superior)
  const enteras = new Set();
  s = declaraciones(s, enteras);
  // 4. asignaciones a variables enteras: truncan como en C
  // (las declaraciones ya traducidas vienen marcadas con \u0002…\u0003 y no se tocan aquí)
  const fuera = f => s.split(/(\u0002[^\u0003]*\u0003)/).map(seg => (seg.startsWith('\u0002') ? seg : f(seg))).join('');
  for (const v of enteras) s = fuera(seg => seg.replace(new RegExp(`(^|[^\\w.\\]])(${v})\\s*(\\+|-|\\*|\\/|%)?=(?!=)\\s*([^;]+);`, 'g'), (m, a, n, op, ex) => `${a}${n} = __int(${op ? `${n} ${op} (${ex})` : ex});`));
  s = s.replace(/[\u0002\u0003]/g, '');
  // 5. await en llamadas asíncronas
  for (const f of [...funciones, ...ASYNC_GLOBAL]) s = s.replace(new RegExp(`(?<![\\w.]|function\\s)${f}\\s*\\(`, 'g'), `await ${f}(`);
  for (const f of ASYNC_METODO) s = s.replace(new RegExp(`([\\w\\]\\)]+)\\.${f}\\s*\\(`, 'g'), `await $1.${f}(`);
  // 6. ceder el control dentro de los bucles para no congelar la página
  s = ceder(s);
  return { js: s, librerias, funciones };
}

function declaraciones(s, enteras) {
  const re = new RegExp(`(^|[;{}\\n(])(\\s*)((?:const\\s+)?(?:(?:unsigned|signed|long|short)\\s+)*(?:${VOLATIL}|${CLASES})\\b\\s*\\*?)\\s+(?=[A-Za-z_])`, 'g');
  let out = '', ultimo = 0, m;
  while ((m = re.exec(s))) {
    const inicio = m.index + m[1].length + m[2].length;
    // fin de la sentencia: ';' en profundidad 0
    let j = re.lastIndex, prof = 0, enCad = null;
    for (; j < s.length; j++) {
      const c = s[j];
      if (enCad) { if (c === '\\') j++; else if (c === enCad) enCad = null; continue; }
      if (c === '"' || c === "'") enCad = c;
      else if ('([{'.includes(c)) prof++;
      else if (')]}'.includes(c)) { if (prof === 0) break; prof--; }
      else if (c === ';' && prof === 0) break;
    }
    const cuerpo = s.slice(re.lastIndex, j);
    if (/^\s*\w+\s*\(/.test(cuerpo) && !new RegExp(`^(${CLASES})`).test(m[3].trim()) && !/=/.test(cuerpo.split('(')[0])) { continue; } // es otra cosa (p. ej. llamada)
    const tipo = m[3].replace(/\bconst\b/, '').trim(), esConst = /\bconst\b/.test(m[3]);
    const esClase = new RegExp(`^(${CLASES})$`).test(tipo.replace(/\*$/, '').trim());
    const esEntero = ENTEROS.test(tipo.split(/\s+/).pop()) || /^(unsigned|long|short)/.test(tipo);
    const partes = dividir(cuerpo).map(p => {
      p = p.trim(); let mm;
      if ((mm = p.match(/^(\w+)\s*\[([^\]]*)\](?:\s*\[([^\]]*)\])?\s*(?:=\s*([\s\S]+))?$/))) { // arreglos
        const [, n, t1, t2, ini] = mm;
        if (ini) { const v = ini.trim(); return `${n} = ${v.startsWith('"') ? `Array.from(${v})` : v.replace(/\{/g, '[').replace(/\}/g, ']')}`; }
        return t2 ? `${n} = Array.from({length: ${t1}}, () => new Array(${t2}).fill(0))` : `${n} = new Array(${t1}).fill(${tipo === 'String' ? "''" : 0})`;
      }
      if ((mm = p.match(/^(\w+)\s*\(([\s\S]*)\)$/)) && esClase) return `${mm[1]} = new ${tipo}(${mm[2]})`;
      if ((mm = p.match(/^(\w+)\s*=\s*(\w+)\s*\(([\s\S]*)\)$/)) && esClase && mm[2] === tipo) return `${mm[1]} = new ${tipo}(${mm[3]})`;
      if ((mm = p.match(/^(\w+)\s*=\s*([\s\S]+)$/))) { if (esEntero) enteras.add(mm[1]); return `${mm[1]} = ${esEntero ? `__int(${mm[2]})` : mm[2]}`; }
      if ((mm = p.match(/^(\w+)$/))) { if (esEntero) enteras.add(mm[1]); return `${mm[1]} = ${esClase ? `new ${tipo}()` : tipo === 'String' ? "''" : /bool/.test(tipo) ? 'false' : '0'}`; }
      return p;
    });
    out += s.slice(ultimo, inicio) + `\u0002${esConst ? 'const' : 'let'} ${partes.join(', ')}\u0003`;
    ultimo = j; re.lastIndex = j;
  }
  return out + s.slice(ultimo);
}
function dividir(txt) {
  const r = []; let prof = 0, cad = null, cur = '';
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (cad) { cur += c; if (c === '\\') { cur += txt[++i]; } else if (c === cad) cad = null; continue; }
    if (c === '"' || c === "'") cad = c;
    if ('([{'.includes(c)) prof++; else if (')]}'.includes(c)) prof--;
    if (c === ',' && prof === 0) { r.push(cur); cur = ''; } else cur += c;
  }
  if (cur.trim()) r.push(cur); return r;
}
function ceder(s) {
  let out = '', i = 0;
  const re = /\b(for|while)\s*\(|\bdo\s*\{/g; let m;
  while ((m = re.exec(s))) {
    if (m[0].startsWith('do')) { out += s.slice(i, re.lastIndex) + ' await __y();'; i = re.lastIndex; continue; }
    let j = re.lastIndex, prof = 1; for (; j < s.length && prof; j++) { if (s[j] === '(') prof++; else if (s[j] === ')') prof--; }
    const resto = s.slice(j); const mm = resto.match(/^\s*\{/);
    if (mm) { out += s.slice(i, j + mm[0].length) + ' await __y();'; i = j + mm[0].length; re.lastIndex = i; }
    else if (/^\s*;/.test(resto)) { out += s.slice(i, j) + ' { await __y(); }'; i = j + resto.match(/^\s*;/)[0].length; re.lastIndex = i; }
    else { const fin = resto.indexOf(';'); out += s.slice(i, j) + ' { await __y(); ' + resto.slice(0, fin + 1) + ' }'; i = j + fin + 1; re.lastIndex = i; }
  }
  return out + s.slice(i);
}

/* ---------- utilidades del entorno Arduino ---------- */
if (!String.prototype.toInt) {
  Object.defineProperties(String.prototype, {
    toInt: { value() { return parseInt(this, 10) || 0; } }, toFloat: { value() { return parseFloat(this) || 0; } },
    equals: { value(o) { return String(this) === String(o); } }, c_str: { value() { return String(this); } },
    equalsIgnoreCase: { value(o) { return String(this).toLowerCase() === String(o).toLowerCase(); } },
  });
}
const sprintf = (f, ...a) => { let i = 0; return String(f).replace(/%(-?\d*)(?:\.(\d+))?([dislfuxXcs%])/g, (m, w, p, t) => { if (t === '%') return '%'; const v = a[i++]; let r = t === 'f' ? Number(v).toFixed(p ? +p : 6) : t === 'x' ? (v >>> 0).toString(16) : t === 'X' ? (v >>> 0).toString(16).toUpperCase() : t === 'c' ? String.fromCharCode(v) : ['d', 'i', 'l', 'u'].includes(t) ? String(Math.trunc(v)) : String(v); if (w) r = +w < 0 ? r.padEnd(-w) : r.padStart(+w); return r; }); };
class Detener extends Error {}
const BASES = { DEC: { base: 10 }, HEX: { base: 16 }, BIN: { base: 2 }, OCT: { base: 8 } };

/* ---------- intérprete ---------- */
export class Interprete {
  constructor(placa, h) {
    this.P = PLACAS[placa]; this.placa = placa; this.h = h; this.pines = {}; this.servos = {}; this.tonos = {}; this.vivo = false; this.vel = 1;
    this.rxBuf = ''; this.interrupciones = []; this.trig = {}; this.wifiT = null; this.pulsos = {};
  }
  num(p) { // número de GPIO a partir de un identificador
    if (typeof p === 'number') return p;
    const s = String(p); return this.P.pines[s] ?? this.P.analogicos?.[s] ?? (isFinite(+s) ? +s : NaN);
  }
  estadoPin(n) { return this.pines[n] || { modo: 'IN', v: 0 }; }
  async iniciar(codigo) {
    const { js } = traducir(codigo);
    this.js = js;
    const api = this.api();
    let mod;
    try { mod = new Function('api', `with (api) {\n${js}\n;return { setup: typeof setup === 'function' ? setup : null, loop: typeof loop === 'function' ? loop : null }; }`)(api); }
    catch (e) { throw new Error('Error de sintaxis: ' + e.message); }
    this.vivo = true; this.t0 = performance.now(); this.tv = 0; this.ultimoCeder = performance.now();
    try {
      if (mod.setup) await mod.setup();
      while (this.vivo) { if (mod.loop) await mod.loop(); else await this.dormir(50); await this.ceder(true); }
    } catch (e) { if (!(e instanceof Detener)) { this.vivo = false; throw e; } }
  }
  detener() { this.vivo = false; for (const k of Object.keys(this.tonos)) this.h.tono(+k, 0); }
  ahora() { return (performance.now() - this.t0) * this.vel; }
  async ceder(forzar) {
    if (!this.vivo) throw new Detener();
    const t = performance.now();
    if (forzar || t - this.ultimoCeder > 12) { this.ultimoCeder = t; this.revisarInterrupciones(); await new Promise(r => setTimeout(r, 0)); if (!this.vivo) throw new Detener(); }
  }
  async dormir(ms) {
    const fin = performance.now() + ms / this.vel;
    while (performance.now() < fin) { if (!this.vivo) throw new Detener(); await new Promise(r => setTimeout(r, Math.min(16, fin - performance.now()))); this.revisarInterrupciones(); }
    if (!this.vivo) throw new Detener();
  }
  revisarInterrupciones() {
    for (const it of this.interrupciones) {
      const v = this.h.leerDigital(it.pin) ? 1 : 0;
      if (it.prev !== undefined && v !== it.prev && (it.modo === 'CHANGE' || (it.modo === 'RISING' && v) || (it.modo === 'FALLING' && !v))) { try { it.fn(); } catch { /* */ } }
      it.prev = v;
    }
  }
  api() {
    const yo = this, P = this.P, h = this.h, maxAdc = (1 << P.adc) - 1;
    const pinOf = p => yo.num(p);
    const salida = () => h.cambio();
    class Servo { attach(p) { this.p = pinOf(p); } write(a) { if (this.p != null) { yo.servos[this.p] = Math.max(0, Math.min(180, a)); h.servo(this.p, yo.servos[this.p]); } } writeMicroseconds(us) { this.write((us - 544) / (2400 - 544) * 180); } read() { return yo.servos[this.p] ?? 90; } attached() { return this.p != null; } detach() { this.p = null; } }
    class LCD {
      constructor(a, c = 16, r = 2) { if (typeof a !== 'number' || a < 8) { c = 16; r = 2; } this.c = typeof c === 'number' && c > 4 ? c : 16; this.r = typeof r === 'number' && r < 5 ? r : 2; this.limpiar(); this.x = 0; this.y = 0; this.luz = true; }
      limpiar() { this.buf = Array.from({ length: this.r }, () => ' '.repeat(this.c)); }
      pintar() { h.lcd(this.buf.map(l => l.slice(0, this.c)), this.luz, this.c, this.r); }
      init() { this.pintar(); } begin(c, r) { if (c) { this.c = c; this.r = r; this.limpiar(); } this.pintar(); } backlight() { this.luz = true; this.pintar(); } noBacklight() { this.luz = false; this.pintar(); }
      clear() { this.limpiar(); this.x = this.y = 0; this.pintar(); } home() { this.x = this.y = 0; } setCursor(x, y) { this.x = x; this.y = y; }
      print(v, base) { let t = fmtNum(v, base); for (const ch of t) { if (this.y < this.r && this.x < this.c) { const l = this.buf[this.y]; this.buf[this.y] = l.slice(0, this.x) + ch + l.slice(this.x + 1); } this.x++; } this.pintar(); return t.length; }
      write(c) { return this.print(typeof c === 'number' ? String.fromCharCode(c) : c); } cursor() {} noCursor() {} blink() {} noBlink() {} display() {} noDisplay() {} createChar() {} scrollDisplayLeft() {} scrollDisplayRight() {}
    }
    class LiquidCrystal_I2C extends LCD {} class LiquidCrystal extends LCD { constructor() { super(0, 16, 2); } }
    class DHT { constructor(p, t) { this.p = pinOf(p); this.t = t; } begin() {} readTemperature(f) { const c = h.sensor(this.p, 'dht22')?.temperature; return c == null ? NaN : f ? c * 9 / 5 + 32 : c; } readHumidity() { const c = h.sensor(this.p, 'dht22')?.humidity; return c == null ? NaN : c; } computeHeatIndex(t, hu) { return t; } }
    class Adafruit_NeoPixel {
      constructor(n = 8, p = 6) { this.n = n; this.p = pinOf(p); this.px = new Array(n).fill(0); this.b = 255; }
      begin() {} show() { h.neopixel(this.p, this.px.map(c => [(c >> 16 & 255) * this.b / 255, (c >> 8 & 255) * this.b / 255, (c & 255) * this.b / 255])); }
      setPixelColor(i, r, g, b) { if (i >= 0 && i < this.n) this.px[i] = g === undefined ? r : (r << 16) | (g << 8) | b; } getPixelColor(i) { return this.px[i]; }
      clear() { this.px.fill(0); } fill(c = 0, a = 0, n) { for (let i = a; i < (n ? a + n : this.n); i++) this.px[i] = c; } setBrightness(b) { this.b = b; } numPixels() { return this.n; }
      static Color(r, g, b) { return (r << 16) | (g << 8) | b; } Color(r, g, b) { return (r << 16) | (g << 8) | b; }
      static ColorHSV(hue, s = 255, v = 255) { return hsv(hue, s, v); } ColorHSV(hue, s = 255, v = 255) { return hsv(hue, s, v); } static gamma32(c) { return c; } gamma32(c) { return c; }
    }
    class Adafruit_SSD1306 {
      constructor(w = 128, hh = 64) { this.w = w; this.hh = hh; this.cv = document.createElement('canvas'); this.cv.width = 128; this.cv.height = 64; this.g = this.cv.getContext('2d'); this.ts = 1; this.x = 0; this.y = 0; this.col = 1; this.clearDisplay(); }
      begin() { return true; } clearDisplay() { this.g.fillStyle = '#000'; this.g.fillRect(0, 0, 128, 64); this.x = this.y = 0; } display() { h.oled(this.g.getImageData(0, 0, 128, 64)); }
      setTextSize(s) { this.ts = s; } setTextColor(c) { this.col = c; } setCursor(x, y) { this.x = x; this.y = y; } cp437() {} setRotation() {} invertDisplay() {} dim() {}
      color(c = 1) { return c ? '#fff' : '#000'; }
      print(v, base) { const t = fmtNum(v, base); this.g.font = `${8 * this.ts}px monospace`; this.g.textBaseline = 'top'; this.g.fillStyle = this.color(this.col); for (const ch of t) { if (ch === '\n') { this.x = 0; this.y += 8 * this.ts; continue; } this.g.fillText(ch, this.x, this.y); this.x += 6 * this.ts; } }
      println(v = '', b) { this.print(v, b); this.x = 0; this.y += 8 * this.ts; }
      drawPixel(x, y, c = 1) { this.g.fillStyle = this.color(c); this.g.fillRect(x, y, 1, 1); }
      drawLine(a, b, c, d, k = 1) { this.g.strokeStyle = this.color(k); this.g.lineWidth = 1; this.g.beginPath(); this.g.moveTo(a + 0.5, b + 0.5); this.g.lineTo(c + 0.5, d + 0.5); this.g.stroke(); }
      drawRect(x, y, w, hh, c = 1) { this.g.strokeStyle = this.color(c); this.g.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1); } fillRect(x, y, w, hh, c = 1) { this.g.fillStyle = this.color(c); this.g.fillRect(x, y, w, hh); }
      drawCircle(x, y, r, c = 1) { this.g.strokeStyle = this.color(c); this.g.beginPath(); this.g.arc(x, y, r, 0, 7); this.g.stroke(); } fillCircle(x, y, r, c = 1) { this.g.fillStyle = this.color(c); this.g.beginPath(); this.g.arc(x, y, r, 0, 7); this.g.fill(); }
      drawRoundRect(x, y, w, hh, r, c) { this.drawRect(x, y, w, hh, c); } drawTriangle(a, b, c, d, e, f, k = 1) { this.g.strokeStyle = this.color(k); this.g.beginPath(); this.g.moveTo(a, b); this.g.lineTo(c, d); this.g.lineTo(e, f); this.g.closePath(); this.g.stroke(); }
      width() { return 128; } height() { return 64; }
    }
    class Stepper { constructor(pasos, ...p) { this.pasos = pasos; this.p = pinOf(p[0]); this.rpm = 10; } setSpeed(r) { this.rpm = r; } async step(n) { const dt = 60000 / (this.pasos * Math.max(this.rpm, 0.1)); for (let i = 0; i < Math.abs(n); i++) { h.paso(this.p, Math.sign(n) * 360 / this.pasos); await yo.dormir(dt); } } }
    class NewPing { constructor(t, e, max = 400) { this.t = pinOf(t); this.e = pinOf(e); this.max = max; } ping_cm() { const d = h.sensor(this.e, 'hc-sr04')?.distance; return d == null || d > this.max ? 0 : Math.round(d); } ping() { return this.ping_cm() * 57; } ping_in() { return Math.round(this.ping_cm() / 2.54); } }
    class DateTime { constructor(y, mo, d, hh = 0, mi = 0, se = 0) { const f = y instanceof Date ? y : typeof y === 'string' ? new Date() : new Date(y ?? Date.now(), (mo ?? 1) - 1, d ?? 1, hh, mi, se); this.f = f; } year() { return this.f.getFullYear(); } month() { return this.f.getMonth() + 1; } day() { return this.f.getDate(); } hour() { return this.f.getHours(); } minute() { return this.f.getMinutes(); } second() { return this.f.getSeconds(); } dayOfTheWeek() { return this.f.getDay(); } unixtime() { return Math.floor(this.f / 1000); } timestamp() { return this.f.toISOString(); } }
    class RTC_DS1307 { begin() { return !!h.sensor(null, 'ds1307'); } isrunning() { return true; } adjust() {} now() { return new DateTime(new Date()); } lostPower() { return false; } }
    class HX711 { begin() {} set_scale() {} tare() {} is_ready() { return true; } read() { return Math.round((h.sensor(null, 'hx711')?.peso ?? 0) * 420); } get_units() { return h.sensor(null, 'hx711')?.peso ?? 0; } get_value() { return this.read(); } power_up() {} power_down() {} }
    class sensors_event_t { constructor() { this.acceleration = { x: 0, y: 0, z: 0 }; this.gyro = { x: 0, y: 0, z: 0 }; this.temperature = 0; } }
    class Adafruit_MPU6050 { begin() { return !!h.sensor(null, 'mpu6050'); } setAccelerometerRange() {} setGyroRange() {} setFilterBandwidth() {} getEvent(a, g, t) { const m = h.sensor(null, 'mpu6050') || {}; if (a) a.acceleration = { x: m.accelX ?? 0, y: m.accelY ?? 0, z: (m.accelZ ?? 1) * 9.81 }; if (a) { a.acceleration.x *= 9.81; a.acceleration.y *= 9.81; } if (g) g.gyro = { x: (m.rotationX ?? 0) * Math.PI / 180, y: (m.rotationY ?? 0) * Math.PI / 180, z: (m.rotationZ ?? 0) * Math.PI / 180 }; if (t) t.temperature = m.temperature ?? 24; return true; } }
    class HTTPClient { begin(u) { this.u = u; return true; } addHeader() {} async GET() { if (!yo.wifiOk()) return -1; try { const r = await fetch(this.u); this.body = await r.text(); return r.status; } catch { this.body = ''; return -1; } } async POST(b) { if (!yo.wifiOk()) return -1; try { const r = await fetch(this.u, { method: 'POST', body: b }); this.body = await r.text(); return r.status; } catch { return -1; } } async getString() { return this.body || ''; } end() {} }
    class WiFiClient {} class Preferences { begin() {} putInt(k, v) { try { localStorage.setItem('lab-pref-' + k, v); } catch { /* */ } } getInt(k, d = 0) { try { return +(localStorage.getItem('lab-pref-' + k) ?? d); } catch { return d; } } putString(k, v) { this.putInt(k, v); } getString(k, d = '') { try { return localStorage.getItem('lab-pref-' + k) ?? d; } catch { return d; } } end() {} }
    // print(x, HEX/BIN/OCT/DEC) cambia la base; print(x, 3) con un número indica decimales (como con un float en Arduino)
    const fmtNum = (v, base) => { if (typeof v === 'number') { if (base === BASES.HEX) return Math.trunc(v).toString(16).toUpperCase(); if (base === BASES.BIN) return Math.trunc(v).toString(2); if (base === BASES.OCT) return Math.trunc(v).toString(8); if (base === BASES.DEC) return String(Math.trunc(v)); if (typeof base === 'number') return v.toFixed(base); return Number.isInteger(v) ? String(v) : v.toFixed(2); } if (typeof v === 'boolean') return v ? '1' : '0'; return String(v ?? ''); };
    const hsv = (hue, s, v) => { hue = ((hue % 65536) + 65536) % 65536 / 65536 * 6; const i = Math.floor(hue), f = hue - i, p = v * (1 - s / 255), q = v * (1 - s / 255 * f), t = v * (1 - s / 255 * (1 - f)); const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b); };
    const Serial = {
      begin(b) { yo.baud = b; }, end() {}, print(v, b) { h.serial(fmtNum(v, b)); }, println(v = '', b) { h.serial(fmtNum(v, b) + '\n'); }, printf(f, ...a) { h.serial(sprintf(f, ...a)); }, write(c) { h.serial(typeof c === 'number' ? String.fromCharCode(c) : String(c)); }, flush() {},
      available() { return yo.rxBuf.length; }, read() { if (!yo.rxBuf) return -1; const c = yo.rxBuf.charCodeAt(0); yo.rxBuf = yo.rxBuf.slice(1); return c; }, peek() { return yo.rxBuf ? yo.rxBuf.charCodeAt(0) : -1; },
      readString() { const s = yo.rxBuf; yo.rxBuf = ''; return s; }, readStringUntil(c) { const i = yo.rxBuf.indexOf(c); const s = i < 0 ? yo.rxBuf : yo.rxBuf.slice(0, i); yo.rxBuf = i < 0 ? '' : yo.rxBuf.slice(i + 1); return s; },
      parseInt() { const m = yo.rxBuf.match(/-?\d+/); if (!m) return 0; yo.rxBuf = yo.rxBuf.slice(m.index + m[0].length); return +m[0]; }, parseFloat() { const m = yo.rxBuf.match(/-?\d+(\.\d+)?/); if (!m) return 0; yo.rxBuf = yo.rxBuf.slice(m.index + m[0].length); return +m[0]; }, setTimeout() {},
    };
    const WiFi = {
      mode() {}, begin(ssid) { yo.ssid = ssid; yo.wifiT = yo.ahora() + 1800; h.serialSistema(`[WiFi] Conectando a «${ssid}»…\n`); }, status() { return yo.wifiOk() ? 3 : 6; }, isConnected() { return yo.wifiOk(); },
      localIP() { return yo.wifiOk() ? '192.168.1.' + (40 + (yo.placa.length * 7) % 60) : '0.0.0.0'; }, RSSI() { return yo.wifiOk() ? -48 - Math.round(Math.random() * 6) : 0; }, SSID() { return yo.ssid || ''; }, macAddress() { return '24:6F:28:A1:B2:C3'; }, disconnect() { yo.wifiT = null; }, setHostname() {}, softAP(n) { h.serialSistema(`[WiFi] Punto de acceso «${n}» creado (192.168.4.1)\n`); return true; }, softAPIP() { return '192.168.4.1'; }, scanNetworks() { return 3; }, SSID_(i) { return ['Wokwi-GUEST', 'ULEAM-Estudiantes', 'Casa'][i]; },
    };
    const api = {
      HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, INPUT_PULLDOWN: 3, CHANGE: 'CHANGE', RISING: 'RISING', FALLING: 'FALLING', LED_BUILTIN: P.led, ...BASES,
      PI: Math.PI, HALF_PI: Math.PI / 2, TWO_PI: Math.PI * 2, DEG_TO_RAD: Math.PI / 180, RAD_TO_DEG: 180 / Math.PI, true: true, false: false,
      DHT11: 11, DHT22: 22, DHT21: 21, NEO_GRB: 0, NEO_RGB: 0, NEO_KHZ800: 0, NEO_GRBW: 0, SSD1306_SWITCHCAPVCC: 2, SSD1306_WHITE: 1, SSD1306_BLACK: 0, WHITE: 1, BLACK: 0,
      WL_CONNECTED: 3, WL_DISCONNECTED: 6, WIFI_STA: 1, WIFI_AP: 2, WIFI_AP_STA: 3, HTTP_CODE_OK: 200, MPU6050_RANGE_8_G: 2, MPU6050_RANGE_500_DEG: 1, MPU6050_BAND_21_HZ: 4,
      ...Object.fromEntries(Object.entries(P.pines).filter(([k]) => /^[AD]\d+$/.test(k)).map(([k, v]) => [k, v])), ...(P.analogicos || {}),
      Serial, Serial1: Serial, Serial2: Serial, WiFi, Wire: { begin() {}, beginTransmission() {}, endTransmission() { return 0; }, write() {}, requestFrom() { return 0; }, available() { return 0; }, read() { return 0; }, setClock() {} },
      Servo, LiquidCrystal_I2C, LiquidCrystal, DHT, Adafruit_NeoPixel, Adafruit_SSD1306, Stepper, NewPing, RTC_DS1307, RTC_DS3231: RTC_DS1307, DateTime, HX711, Adafruit_MPU6050, sensors_event_t, HTTPClient, WiFiClient, Preferences, String,
      pinMode(p, m) { const n = pinOf(p); yo.pines[n] = { ...yo.estadoPin(n), modo: m === 1 ? 'OUT' : m === 2 ? 'PULLUP' : m === 3 ? 'PULLDOWN' : 'IN' }; salida(); },
      digitalWrite(p, v) { const n = pinOf(p); const e = yo.estadoPin(n); if (e.modo === 'IN' || e.modo === 'PULLUP') { yo.pines[n] = { ...e, modo: v ? 'PULLUP' : 'IN' }; } else { if (e.v > 0 && !v) yo.trig[n] = yo.ahora(); yo.pines[n] = { ...e, v: v ? 1 : 0 }; } salida(); },
      digitalRead(p) { return h.leerDigital(pinOf(p)) ? 1 : 0; },
      analogRead(p) { let n = pinOf(p); if (P.vcc === 5 && n < 14 && P.pines['A' + n] != null) n = P.pines['A' + n]; if (yo.placa === 'esp8266') n = 17; const v = h.leerVoltaje(n); const ref = yo.placa === 'esp8266' ? 3.3 : P.vcc; return Math.max(0, Math.min(maxAdc, Math.round(v / ref * maxAdc))); },
      analogReadResolution() {}, analogReadMilliVolts(p) { return Math.round(h.leerVoltaje(pinOf(p)) * 1000); }, analogSetAttenuation() {},
      analogWrite(p, v) { const n = pinOf(p); yo.pines[n] = { modo: 'OUT', v: Math.max(0, Math.min(255, v)) / 255 }; salida(); },
      ledcSetup() {}, ledcAttachPin(p, ch) { yo.canales = yo.canales || {}; yo.canales[ch] = pinOf(p); }, ledcAttach(p) { return true; }, ledcWrite(ch, v) { const n = yo.canales?.[ch] ?? pinOf(ch); yo.pines[n] = { modo: 'OUT', v: Math.max(0, Math.min(255, v)) / 255 }; salida(); }, ledcWriteTone(ch, f) { const n = yo.canales?.[ch] ?? ch; h.tono(n, f); },
      touchRead() { return 60; }, hallRead() { return 20; }, temperatureRead() { return 42; },
      async delay(ms) { await yo.dormir(Math.max(0, ms)); }, async delayMicroseconds(us) { if (us > 2000) await yo.dormir(us / 1000); else await yo.ceder(); }, async yield() { await yo.ceder(true); },
      millis() { return Math.floor(yo.ahora()); }, micros() { return Math.floor(yo.ahora() * 1000); },
      async pulseIn(p, nivel = 1, timeout = 1e6) { const n = pinOf(p); await yo.ceder(); const d = h.sensor(n, 'hc-sr04')?.distance; if (d != null && yo.disparado(n)) return Math.round(d * 58.3); return 0; },
      map(x, a, b, c, d) { return Math.trunc((x - a) * (d - c) / (b - a) + c); }, constrain(x, a, b) { return Math.min(Math.max(x, a), b); }, min: Math.min, max: Math.max, abs: Math.abs, pow: Math.pow, sqrt: Math.sqrt, sq: x => x * x,
      sin: Math.sin, cos: Math.cos, tan: Math.tan, atan2: Math.atan2, round: Math.round, floor: Math.floor, ceil: Math.ceil, log: Math.log, exp: Math.exp, isnan: Number.isNaN, isNaN: Number.isNaN, fabs: Math.abs,
      random(a, b) { if (b === undefined) { b = a; a = 0; } return Math.floor(Math.random() * (b - a)) + a; }, randomSeed() {},
      tone(p, f, dur) { const n = pinOf(p); yo.tonos[n] = f; h.tono(n, f); if (dur) setTimeout(() => { if (yo.tonos[n] === f) { delete yo.tonos[n]; h.tono(n, 0); } }, dur / yo.vel); }, noTone(p) { const n = pinOf(p); delete yo.tonos[n]; h.tono(n, 0); },
      attachInterrupt(n, fn, modo) { yo.interrupciones.push({ pin: n, fn, modo }); }, detachInterrupt(n) { yo.interrupciones = yo.interrupciones.filter(i => i.pin !== n); }, digitalPinToInterrupt(p) { return pinOf(p); }, interrupts() {}, noInterrupts() {},
      bitRead: (v, b) => (v >> b) & 1, bitSet: (v, b) => v | (1 << b), bitClear: (v, b) => v & ~(1 << b), bit: b => 1 << b, lowByte: v => v & 255, highByte: v => (v >> 8) & 255,
      sprintf: (buf, f, ...a) => sprintf(f, ...a), dtostrf: (v, w, p) => Number(v).toFixed(p).padStart(w), __int: v => (typeof v === 'number' ? (Number.isFinite(v) ? Math.trunc(v) : 0) : v), __sizeof: v => (Array.isArray(v) ? v.length * 2 : 4),
      __y: () => yo.ceder(), F: s => s, isDigit: c => /\d/.test(c), isAlpha: c => /[a-z]/i.test(c), toUpperCase: c => String(c).toUpperCase(), console: undefined, window: undefined, document: undefined,
    };
    WiFi.SSID = i => (typeof i === 'number' ? WiFi.SSID_(i) : yo.ssid || '');
    return api;
  }
  wifiOk() { return this.P.wifi && this.wifiT != null && this.ahora() >= this.wifiT; }
  disparado(ecoPin) { return Object.values(this.trig).some(t => this.ahora() - t < 1000) || true; }
}

/* ---------- emulación real AVR (ATmega328P) ---------- */
export async function crearAVR(hexTexto, h) {
  const avr = await import('/vendor/avr8js/avr8js.mjs');
  const prog = new Uint16Array(0x8000 / 2), bytes = new Uint8Array(prog.buffer);
  for (const linea of hexTexto.split(/\r?\n/)) {
    if (linea[0] !== ':') continue;
    const n = parseInt(linea.substr(1, 2), 16), dir = parseInt(linea.substr(3, 4), 16), tipo = parseInt(linea.substr(7, 2), 16);
    if (tipo === 0) for (let i = 0; i < n; i++) bytes[dir + i] = parseInt(linea.substr(9 + i * 2, 2), 16);
  }
  const cpu = new avr.CPU(prog);
  const timers = [new avr.AVRTimer(cpu, avr.timer0Config), new avr.AVRTimer(cpu, avr.timer1Config), new avr.AVRTimer(cpu, avr.timer2Config)];
  const portB = new avr.AVRIOPort(cpu, avr.portBConfig), portC = new avr.AVRIOPort(cpu, avr.portCConfig), portD = new avr.AVRIOPort(cpu, avr.portDConfig);
  const usart = new avr.AVRUSART(cpu, avr.usart0Config, 16e6), adc = new avr.AVRADC(cpu, avr.adcConfig);
  usart.onByteTransmit = b => h.serial(String.fromCharCode(b));
  const mapa = [...Array(8).keys()].map(i => [portD, i, i]).concat([...Array(6).keys()].map(i => [portB, i, 8 + i]), [...Array(6).keys()].map(i => [portC, i, 14 + i]));
  const altos = new Float64Array(20); let muestras = 0, vivo = true;
  const pines = {};
  const muestrear = () => { muestras++; for (const [port, bit, n] of mapa) { const st = port.pinState(bit); if (st === avr.PinState.High) altos[n]++; } };
  const paso = () => {
    if (!vivo) return;
    for (let k = 0; k < 6; k++) adc.channelValues[k] = h.leerVoltaje(14 + k);
    const fin = cpu.cycles + 16e6 / 60;
    while (cpu.cycles < fin) { avr.avrInstruction(cpu); cpu.tick(); if ((cpu.cycles & 1023) < 4) muestrear(); }
    for (const [port, bit, n] of mapa) {
      const st = port.pinState(bit);
      pines[n] = st === avr.PinState.Input ? { modo: 'IN', v: 0 } : st === avr.PinState.InputPullUp ? { modo: 'PULLUP', v: 0 } : { modo: 'OUT', v: muestras ? altos[n] / muestras : (st === avr.PinState.High ? 1 : 0) };
      altos[n] = 0;
    }
    muestras = 0;
    for (const [port, bit, n] of mapa) { const st = port.pinState(bit); if (st === avr.PinState.Input || st === avr.PinState.InputPullUp) port.setPin(bit, h.leerDigital(n)); }
    h.cambio();
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
  return { pines, estadoPin: n => pines[n] || { modo: 'IN', v: 0 }, detener() { vivo = false; }, enviar(t) { for (const c of t) usart.writeByte(c.charCodeAt(0)); }, timers };
}
