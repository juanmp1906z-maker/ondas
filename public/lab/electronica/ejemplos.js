/* Proyectos de ejemplo del laboratorio de electrónica. */
import { PB } from './componentes.js';
const P = 2.54 * 3.7795;
const FILA = { 'T-': 1, 'T+': 2, a: 4.5, b: 5.5, c: 6.5, d: 7.5, e: 8.5, f: 11, g: 12, h: 13, i: 14, j: 15, 'B-': 17.5, 'B+': 18.5 };
const hoyo = (bx, by, fila, col) => [bx + PB.x0 + (col - 1) * P, by + (FILA[fila] + 0.5) * P];
const W = (a, b, color = '#2e7d32') => ({ a, b, color });
const ROJO = '#d32f2f', NEGRO = '#212121', AZUL = '#1565c0', AMAR = '#f9a825', VERDE = '#2e7d32', MOR = '#6a1b9a', NAR = '#ef6c00';
const led = (id, x, y, color = 'red') => ({ id, tipo: 'led', x, y, props: { color } });
const res = (id, x, y, valor = 220, rot = 0) => ({ id, tipo: 'resistor', x, y, rot, props: { valor } });

// 1. Parpadeo en protoboard: el LED y la resistencia quedan insertados por posición.
const [cx, cy] = hoyo(0, 0, 'e', 10), [rx, ry] = hoyo(0, 0, 'a', 11);
export const EJEMPLOS = [
  { nombre: '1 · Parpadeo de un LED en protoboard (Uno)', comps: [
    { id: 'uno', tipo: 'uno', x: 10, y: 250 }, { id: 'pb', tipo: 'protoboard', x: 0, y: 0 },
    led('led1', cx - 15, cy - 42), res('r1', rx, ry - 6, 220)],
    cables: [W('uno:13', 'pb:b17', AMAR), W('uno:GND.1', 'pb:T-3', NEGRO), W('pb:c10', 'pb:T-10', NEGRO)],
    codigo: `// Parpadeo: el "Hola mundo" de la electrónica
// LED en la columna 10-11, resistencia de 220 Ω entre las columnas 11 y 17.
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LED, HIGH);   // 5 V en el pin 13
  Serial.println("LED encendido");
  delay(1000);
  digitalWrite(LED, LOW);    // 0 V
  Serial.println("LED apagado");
  delay(1000);
}
` },
  { nombre: '2 · Semáforo (Uno)', comps: [
    { id: 'uno', tipo: 'uno', x: 0, y: 160 }, led('rojo', 150, -40, 'red'), led('amar', 200, -40, 'yellow'), led('verde', 250, -40, 'green'),
    res('r1', 120, 60), res('r2', 170, 90), res('r3', 220, 120)],
    cables: [W('uno:12', 'r1:1', ROJO), W('r1:2', 'rojo:A', ROJO), W('uno:11', 'r2:1', AMAR), W('r2:2', 'amar:A', AMAR), W('uno:10', 'r3:1', VERDE), W('r3:2', 'verde:A', VERDE),
      W('rojo:C', 'uno:GND.1', NEGRO), W('amar:C', 'uno:GND.1', NEGRO), W('verde:C', 'uno:GND.1', NEGRO)],
    codigo: `// Semáforo con tres LED y resistencias de 220 Ω
const int ROJO = 12, AMARILLO = 11, VERDE = 10;

void setup() {
  pinMode(ROJO, OUTPUT); pinMode(AMARILLO, OUTPUT); pinMode(VERDE, OUTPUT);
  Serial.begin(9600);
}

void luz(int pin, int ms, String nombre) {
  digitalWrite(pin, HIGH);
  Serial.println(nombre);
  delay(ms);
  digitalWrite(pin, LOW);
}

void loop() {
  luz(VERDE, 3000, "Siga");
  for (int i = 0; i < 3; i++) {      // verde intermitente
    digitalWrite(VERDE, HIGH); delay(300);
    digitalWrite(VERDE, LOW);  delay(300);
  }
  luz(AMARILLO, 1000, "Precaución");
  luz(ROJO, 3000, "Alto");
}
` },
  { nombre: '3 · Botón que enciende un LED (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 160 }, { id: 'btn', tipo: 'boton', x: 60, y: -20 }, led('led1', 220, -40, 'green'), res('r1', 190, 60)],
    cables: [W('uno:2', 'btn:1.l', AZUL), W('btn:2.r', 'uno:GND.1', NEGRO), W('uno:13', 'r1:1', AMAR), W('r1:2', 'led1:A', AMAR), W('led1:C', 'uno:GND.1', NEGRO)],
    codigo: `// Botón con resistencia pull-up interna: sin pulsar = HIGH, pulsado = LOW
const int BOTON = 2, LED = 13;
int pulsaciones = 0;
int anterior = HIGH;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int estado = digitalRead(BOTON);
  digitalWrite(LED, estado == LOW ? HIGH : LOW);
  if (estado == LOW && anterior == HIGH) {   // flanco: se acaba de pulsar
    pulsaciones++;
    Serial.print("Pulsaciones: ");
    Serial.println(pulsaciones);
  }
  anterior = estado;
  delay(20);   // antirrebote
}
` },
  { nombre: '4 · Potenciómetro, PWM y graficador (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 160 }, { id: 'pot', tipo: 'pot', x: 40, y: -40 }, led('led1', 230, -40, 'blue'), res('r1', 200, 60)],
    cables: [W('pot:VCC', 'uno:5V', ROJO), W('pot:GND', 'uno:GND.2', NEGRO), W('pot:SIG', 'uno:A0', AZUL), W('uno:9', 'r1:1', AMAR), W('r1:2', 'led1:A', AMAR), W('led1:C', 'uno:GND.1', NEGRO)],
    codigo: `// Lee un potenciómetro (divisor de voltaje) y regula el brillo con PWM.
// Abre la pestaña "Serie" y activa el graficador. Gira la perilla mientras simulas.
void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  int lectura = analogRead(A0);              // 0 … 1023
  float voltaje = lectura * 5.0 / 1023.0;    // 0 … 5 V
  int brillo = map(lectura, 0, 1023, 0, 255);
  analogWrite(9, brillo);                    // PWM en el pin 9
  Serial.print("lectura:"); Serial.print(lectura);
  Serial.print(" voltaje:"); Serial.println(voltaje, 2);
  delay(100);
}
` },
  { nombre: '5 · Servomotor controlado por potenciómetro (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 170 }, { id: 'pot', tipo: 'pot', x: 20, y: -40 }, { id: 'srv', tipo: 'servo', x: 170, y: -60 }],
    cables: [W('pot:VCC', 'uno:5V', ROJO), W('pot:GND', 'uno:GND.2', NEGRO), W('pot:SIG', 'uno:A0', AZUL), W('srv:V+', 'uno:5V', ROJO), W('srv:GND', 'uno:GND.1', NEGRO), W('srv:PWM', 'uno:9', NAR)],
    codigo: `#include <Servo.h>
Servo brazo;

void setup() {
  brazo.attach(9);
  Serial.begin(9600);
}

void loop() {
  int angulo = map(analogRead(A0), 0, 1023, 0, 180);
  brazo.write(angulo);
  Serial.print("angulo:");
  Serial.println(angulo);
  delay(30);
}
` },
  { nombre: '6 · Alarma de distancia con HC-SR04 y buzzer (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 170 }, { id: 'us', tipo: 'ultrasonico', x: 30, y: -80, props: { distance: 60 } }, { id: 'bz', tipo: 'buzzer', x: 230, y: -60 }, led('led1', 300, -40, 'red'), res('r1', 270, 70)],
    cables: [W('us:VCC', 'uno:5V', ROJO), W('us:GND', 'uno:GND.2', NEGRO), W('us:TRIG', 'uno:9', AZUL), W('us:ECHO', 'uno:10', VERDE), W('bz:1', 'uno:8', NAR), W('bz:2', 'uno:GND.1', NEGRO), W('uno:13', 'r1:1', AMAR), W('r1:2', 'led1:A', AMAR), W('led1:C', 'uno:GND.1', NEGRO)],
    codigo: `// Sensor de estacionamiento: el pitido se acelera al acercarse.
// Selecciona el sensor y mueve el control "Distancia" durante la simulación.
const int TRIG = 9, ECHO = 10, BUZZER = 8, LED = 13;

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);   // pulso de disparo
  digitalWrite(TRIG, LOW);
  long duracion = pulseIn(ECHO, HIGH);              // µs de ida y vuelta
  float cm = duracion * 0.0343 / 2;                 // velocidad del sonido 343 m/s
  Serial.print("distancia:"); Serial.println(cm);
  if (cm < 50) {
    digitalWrite(LED, HIGH);
    tone(BUZZER, 1000, 80);
    delay(map(cm, 2, 50, 60, 600));
  } else {
    digitalWrite(LED, LOW);
    noTone(BUZZER);
    delay(200);
  }
}
` },
  { nombre: '7 · Estación meteorológica DHT22 + LCD I2C (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 190 }, { id: 'dht', tipo: 'dht22', x: 20, y: -100 }, { id: 'lcd', tipo: 'lcd', x: 120, y: -100 }],
    cables: [W('dht:VCC', 'uno:5V', ROJO), W('dht:GND', 'uno:GND.2', NEGRO), W('dht:SDA', 'uno:2', VERDE), W('lcd:VCC', 'uno:5V', ROJO), W('lcd:GND', 'uno:GND.1', NEGRO), W('lcd:SDA', 'uno:A4', AZUL), W('lcd:SCL', 'uno:A5', AMAR)],
    codigo: `#include <DHT.h>
#include <LiquidCrystal_I2C.h>

DHT dht(2, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  dht.begin();
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  lcd.setCursor(0, 0);
  lcd.print("Temp: "); lcd.print(t, 1); lcd.print(" C  ");
  lcd.setCursor(0, 1);
  lcd.print("Humedad: "); lcd.print(h, 0); lcd.print(" %  ");
  Serial.print("temperatura:"); Serial.print(t);
  Serial.print(" humedad:"); Serial.println(h);
  delay(1000);
}
` },
  { nombre: '8 · Anillo NeoPixel arcoíris (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 200 }, { id: 'ring', tipo: 'anillo', x: 70, y: -60 }],
    cables: [W('ring:VCC', 'uno:5V', ROJO), W('ring:GND', 'uno:GND.1', NEGRO), W('ring:DIN', 'uno:6', VERDE)],
    codigo: `#include <Adafruit_NeoPixel.h>
#define PIN 6
#define N 16
Adafruit_NeoPixel anillo(N, PIN, NEO_GRB + NEO_KHZ800);
long tono = 0;

void setup() {
  anillo.begin();
  anillo.setBrightness(180);
}

void loop() {
  for (int i = 0; i < N; i++) {
    anillo.setPixelColor(i, anillo.ColorHSV(tono + i * 65536 / N));
  }
  anillo.show();
  tono += 1024;
  delay(30);
}
` },
  { nombre: '9 · ESP32: clima REAL de Portoviejo por WiFi en OLED', comps: [{ id: 'esp', tipo: 'esp32', x: 0, y: 40 }, { id: 'oled', tipo: 'oled', x: 180, y: 0 }],
    cables: [W('oled:VIN', 'esp:3V3', ROJO), W('oled:GND', 'esp:GND.1', NEGRO), W('oled:DATA', 'esp:D21', AZUL), W('oled:CLK', 'esp:D22', AMAR)],
    codigo: `// El ESP32 simulado se conecta a internet de verdad (vía tu navegador)
// y consulta la API abierta de Open-Meteo.
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pantalla.clearDisplay();
  pantalla.setTextColor(SSD1306_WHITE);
  pantalla.setCursor(0, 0);
  pantalla.println("Conectando WiFi...");
  pantalla.display();
  WiFi.begin("Wokwi-GUEST", "");
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print("."); }
  Serial.print("\\nConectado. IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  HTTPClient http;
  http.begin("https://api.open-meteo.com/v1/forecast?latitude=-1.05&longitude=-80.45&current=temperature_2m,relative_humidity_2m,wind_speed_10m");
  int codigo = http.GET();
  if (codigo == 200) {
    String json = http.getString();
    int i = json.lastIndexOf("temperature_2m");
    float temp = json.substring(json.indexOf(":", i) + 1).toFloat();
    int j = json.lastIndexOf("relative_humidity_2m");
    int hum = json.substring(json.indexOf(":", j) + 1).toInt();
    Serial.printf("Portoviejo: %.1f C, humedad %d %%\\n", temp, hum);
    pantalla.clearDisplay();
    pantalla.setTextSize(1); pantalla.setCursor(0, 0); pantalla.println("Portoviejo ahora:");
    pantalla.setTextSize(3); pantalla.setCursor(0, 18); pantalla.print(temp, 1); pantalla.print("C");
    pantalla.setTextSize(1); pantalla.setCursor(0, 52); pantalla.print("Humedad: "); pantalla.print(hum); pantalla.print(" %");
    pantalla.display();
  } else {
    Serial.println("Error HTTP " + String(codigo));
  }
  http.end();
  delay(60000);
}
` },
  { nombre: '10 · ESP32: termostato con DHT22, LED PWM y alarma', comps: [{ id: 'esp', tipo: 'esp32', x: 0, y: 40 }, { id: 'dht', tipo: 'dht22', x: 180, y: -40, props: { temperature: 31, humidity: 55 } }, led('led1', 250, 60, 'red'), res('r1', 210, 150), { id: 'bz', tipo: 'buzzer', x: 300, y: 120 }],
    cables: [W('dht:VCC', 'esp:3V3', ROJO), W('dht:GND', 'esp:GND.1', NEGRO), W('dht:SDA', 'esp:D15', VERDE), W('esp:D2', 'r1:1', AMAR), W('r1:2', 'led1:A', AMAR), W('led1:C', 'esp:GND.1', NEGRO), W('bz:1', 'esp:D4', NAR), W('bz:2', 'esp:GND.1', NEGRO)],
    codigo: `#include <DHT.h>
DHT dht(15, DHT22);
const int LED = 2, BUZZER = 4;
const float LIMITE = 30.0;

void setup() {
  Serial.begin(115200);
  dht.begin();
  ledcAttachPin(LED, 0);       // canal PWM 0 del ESP32
  ledcSetup(0, 5000, 8);
}

void loop() {
  float t = dht.readTemperature();
  int brillo = constrain(map(t, 20, 40, 0, 255), 0, 255);
  ledcWrite(0, brillo);
  if (t > LIMITE) tone(BUZZER, 2000, 150); else noTone(BUZZER);
  Serial.printf("temperatura:%.1f brillo:%d\\n", t, brillo);
  delay(500);
}
` },
  { nombre: '11 · NodeMCU ESP8266: luz automática con LDR y WiFi', comps: [{ id: 'nm', tipo: 'esp8266', x: 0, y: 30 }, { id: 'ldr', tipo: 'ldr', x: 170, y: -40, props: { lux: 30 } }, led('led1', 200, 90, 'white'), res('r1', 170, 190, 100)],
    cables: [W('ldr:VCC', 'nm:3V3', ROJO), W('ldr:GND', 'nm:GND.3', NEGRO), W('ldr:AO', 'nm:A0', AZUL), W('nm:D5', 'r1:1', AMAR), W('r1:2', 'led1:A', AMAR), W('led1:C', 'nm:GND.4', NEGRO)],
    codigo: `// Lámpara que se enciende de noche. Cambia la iluminación del sensor.
#include <ESP8266WiFi.h>
const int LAMPARA = D5;

void setup() {
  Serial.begin(115200);
  pinMode(LAMPARA, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  WiFi.begin("Casa", "clave123");
  while (WiFi.status() != WL_CONNECTED) { delay(300); digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN)); }
  Serial.print("WiFi listo, IP ");
  Serial.println(WiFi.localIP());
}

void loop() {
  int luz = analogRead(A0);     // más alto = más oscuro en este módulo
  bool deNoche = luz > 600;
  digitalWrite(LAMPARA, deNoche ? HIGH : LOW);
  Serial.print("lectura:"); Serial.println(luz);
  delay(300);
}
` },
  { nombre: '12 · Ley de Ohm con batería (sin placa)', comps: [{ id: 'bat', tipo: 'bateria', x: 0, y: 40, props: { voltaje: 9 } }, { id: 'sw', tipo: 'interruptor', x: 110, y: 0 }, res('r1', 180, 10, 470), led('led1', 290, -20, 'green')],
    cables: [W('bat:+', 'sw:1', ROJO), W('sw:2', 'r1:1', ROJO), W('r1:2', 'led1:A', AMAR), W('led1:C', 'bat:-', NEGRO)],
    codigo: '// Este circuito no usa placa: pulsa ▶ Simular, activa el interruptor\n// y selecciona la resistencia o el LED para ver voltaje y corriente.\n// I = (9 V − 2,2 V) / 470 Ω ≈ 14 mA\n' },
  { nombre: '13 · Transistor NPN que controla un motor DC (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 200 }, { id: 'pot', tipo: 'pot', x: -10, y: -60 }, res('rb', 120, 40, 1000), { id: 'q1', tipo: 'transistor', x: 220, y: 20 }, { id: 'm', tipo: 'motor', x: 260, y: -110 }, { id: 'd1', tipo: 'diodo', x: 340, y: -70 }, { id: 'bat', tipo: 'bateria', x: 380, y: 40, props: { voltaje: 9 } }],
    cables: [W('pot:VCC', 'uno:5V', ROJO), W('pot:GND', 'uno:GND.2', NEGRO), W('pot:SIG', 'uno:A0', AZUL), W('uno:9', 'rb:1', AMAR), W('rb:2', 'q1:B', AMAR), W('q1:E', 'uno:GND.1', NEGRO), W('q1:C', 'm:2', MOR), W('m:1', 'bat:+', ROJO), W('bat:-', 'uno:GND.1', NEGRO), W('d1:A', 'm:2', MOR), W('d1:C', 'm:1', ROJO)],
    codigo: `// El pin del Arduino no puede mover un motor (máx. 40 mA):
// el transistor amplifica la corriente (Ic = β·Ib) y la batería aporta la energía.
// El diodo protege al transistor del pico de tensión del motor (diodo "flyback").
void setup() { pinMode(9, OUTPUT); Serial.begin(9600); }

void loop() {
  int velocidad = map(analogRead(A0), 0, 1023, 0, 255);
  analogWrite(9, velocidad);
  Serial.print("pwm:"); Serial.println(velocidad);
  delay(100);
}
` },
  { nombre: '14 · Contador con display de 7 segmentos (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 180 }, { id: 'seg', tipo: 'seg7', x: 120, y: -60 }],
    cables: [W('seg:A', 'uno:2', VERDE), W('seg:B', 'uno:3', VERDE), W('seg:C', 'uno:4', VERDE), W('seg:D', 'uno:5', VERDE), W('seg:E', 'uno:6', VERDE), W('seg:F', 'uno:7', VERDE), W('seg:G', 'uno:8', VERDE), W('seg:COM.1', 'uno:GND.1', NEGRO)],
    codigo: `// Cuenta de 0 a 9. Cada fila indica los segmentos a, b, c, d, e, f, g.
byte digitos[10][7] = {
  {1,1,1,1,1,1,0}, {0,1,1,0,0,0,0}, {1,1,0,1,1,0,1}, {1,1,1,1,0,0,1}, {0,1,1,0,0,1,1},
  {1,0,1,1,0,1,1}, {1,0,1,1,1,1,1}, {1,1,1,0,0,0,0}, {1,1,1,1,1,1,1}, {1,1,1,1,0,1,1}
};

void setup() {
  for (int p = 2; p <= 8; p++) pinMode(p, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int n = 0; n < 10; n++) {
    for (int s = 0; s < 7; s++) digitalWrite(s + 2, digitos[n][s]);
    Serial.println(n);
    delay(800);
  }
}
` },
  { nombre: '15 · Carga y descarga de un condensador (Uno)', comps: [{ id: 'uno', tipo: 'uno', x: 0, y: 180 }, res('r1', 90, 20, 10000), { id: 'cap', tipo: 'condensador', x: 220, y: -20, props: { uF: 100 } }],
    cables: [W('uno:8', 'r1:1', AMAR), W('r1:2', 'cap:+', AZUL), W('cap:+', 'uno:A0', AZUL), W('cap:-', 'uno:GND.1', NEGRO)],
    codigo: `// Circuito RC: τ = R·C = 10 kΩ · 100 µF = 1 s.
// Activa el graficador para ver la curva exponencial de carga y descarga.
void setup() { pinMode(8, OUTPUT); Serial.begin(9600); }

void loop() {
  digitalWrite(8, HIGH);                 // carga
  for (int i = 0; i < 50; i++) { Serial.print("voltaje:"); Serial.println(analogRead(A0) * 5.0 / 1023); delay(100); }
  digitalWrite(8, LOW);                  // descarga
  for (int i = 0; i < 50; i++) { Serial.print("voltaje:"); Serial.println(analogRead(A0) * 5.0 / 1023); delay(100); }
}
` },
];
