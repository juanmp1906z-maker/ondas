# Ondas — red social

Red social completa hecha con Node.js. La base de datos es **Turso** (libSQL, compatible con SQLite, con plan gratuito en la nube). Si no configuras Turso, usa un archivo local (`data/ondas.db`) con el mismo código.

## Arrancar

```powershell
npm install
npm start
```

## Conectar la base de datos gratis en la nube (Turso)

1. Crea una cuenta gratuita en https://turso.tech (puedes entrar con GitHub).
2. En el panel, crea una base de datos (por ejemplo `ondas`) y elige la región más cercana.
3. Copia la **URL** de la base de datos (empieza por `libsql://`).
4. Crea un **token** de acceso para esa base de datos y cópialo.
5. Copia `.env.example` como `.env` y pega los dos valores:
   ```
   TURSO_DATABASE_URL=libsql://ondas-tu-usuario.turso.io
   TURSO_AUTH_TOKEN=eyJ...
   ```
6. Reinicia con `npm start`. En la consola verás `Base de datos: Turso (nube)`. Las tablas y los datos de ejemplo se crean solos la primera vez.

El archivo `.env` no se debe compartir ni subir a GitHub (ya está en `.gitignore`).

## Estudiar: simulador para el ingreso a la ULEAM

Sección **Estudiar** (menú lateral) para preparar la evaluación de ingreso de la ULEAM, basada en el temario oficial del instructivo 2026-1.

- **Perfil**: "Soy estudiante" → carrera del campo Salud y Bienestar (Medicina, Enfermería, Odontología…), fecha del examen y horas diarias.
- **Temario**: 37 temas — Biología (11), Química (9), Razonamiento verbal (5), Razonamiento numérico (7) y Matemática de refuerzo (5).
- **4 niveles por tema**: General, Semidetallado, Detallado y Muy detallado.
- **Cuestionarios**: 340 preguntas de opción múltiple con explicación; un tema se aprueba con 70 %.
- **Cronograma** automático hasta la fecha del examen, con semanas finales de repaso y simulacros.
- **Simulacro**: 80 preguntas (10 RV, 10 RN, 30 Biología, 30 Química), 120 minutos, puntaje sobre 1000 (11 y 13 puntos por pregunta, como el examen real).
- **Progreso** guardado en la base de datos: niveles leídos, mejores notas, intentos y puntaje estimado.

- **Preguntas de exámenes oficiales** (`#/estudio/oficiales`, `public/estudio/examenes.js`): 63 preguntas publicadas por las propias instituciones — los 21 ejemplos oficiales del instructivo ULEAM (2024-2026) y 42 del examen de admisión de Biología de ESPOL (2011, repositorio institucional). También se integran en los cuestionarios de cada tema y en el simulacro. No se usan "preguntas filtradas": el instructivo ULEAM prohíbe difundir el contenido del examen.
- **Biblioteca** (`#/estudio/biblioteca`): 21 libros y guías oficiales o de licencia abierta (textos Biología 1-3 BGU y guías 2023 del Ministerio, OpenStax Química 2ed, guías de admisión ULEAM, UNL y ESPOL, libros de LibreTexts). Cada tema enlaza a las páginas exactas donde profundizar.
- Los temas se contrastaron con esos libros (`public/estudio/ampliaciones.js`): se añadieron secciones y 34 preguntas sobre lo que los textos oficiales tratan y faltaba.

Copias locales de los PDF: carpeta `biblioteca/` (≈ 940 MB, fuera de Git; abre `biblioteca/INDICE.html`). Para volver a descargarlas usa las URLs de `biblioteca/fuentes.txt`.

El contenido está en `public/estudio/*.js` (un archivo por materia). Es contenido original; las preguntas son de práctica con el estilo de los ejemplos oficiales.

## Publicar en internet (Render, gratis)

1. Sube este proyecto a un repositorio de GitHub (el `.env` no se sube).
2. Entra en https://render.com con tu cuenta de GitHub.
3. **New → Blueprint**, elige el repositorio. Render lee `render.yaml`.
4. Cuando lo pida, pega `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` (los mismos del `.env`).
5. Al terminar tendrás un enlace tipo `https://ondas-xxxx.onrender.com`. Cada `git push` vuelve a publicar.

En el plan gratuito el servidor se duerme tras 15 min sin visitas: la primera visita después tarda ~1 minuto en cargar.
Las imágenes se guardan en Turso, así que no se pierden al reiniciar.

## Seguridad del inicio de sesión

- Contraseñas cifradas con scrypt y sal única; comparación en tiempo constante
- Sesión en cookie `HttpOnly` + `SameSite=Lax`, caduca a los 30 días; cambiar la contraseña cierra las demás sesiones
- Límite de intentos de inicio de sesión y registro por IP
- Registro: mínimo 8 caracteres con letras y números, confirmación de contraseña, comprobación en vivo de si el usuario está libre e indicador de seguridad de la contraseña
Abre http://localhost:3000 e inicia sesión con la cuenta demo (**demo** / **demo1234**), o crea tu propia cuenta.
Todas las cuentas de ejemplo (lucia, mateo, valen, diego, sofia, demo) usan la contraseña `demo1234`.

- `npm run dev`: reinicia el servidor solo cuando cambias el código.
- `npm run reset`: borra la base de datos y las imágenes subidas (con el servidor apagado). Al arrancar de nuevo se vuelven a crear los datos de ejemplo.

## Funciones

- Registro, inicio de sesión y cierre de sesión (contraseñas cifradas con scrypt, sesión en cookie HttpOnly)
- Feed con pestañas **Siguiendo** y **Para ti**, con paginación
- Publicaciones con texto (hasta 500 caracteres), imagen, emojis, #hashtags, @menciones y enlaces
- Me gusta, comentarios, guardados, compartir o copiar enlace, borrar tus publicaciones
- Perfiles con foto, portada, biografía, ubicación y web; pestañas de publicaciones, fotos y me gusta
- Seguir y dejar de seguir, con listas de seguidores y seguidos
- Explorar: populares, búsqueda de personas y publicaciones, hashtags
- Tendencias y sugerencias de a quién seguir
- Notificaciones (me gusta, comentarios, seguidores, menciones) con contador
- Mensajes directos que se actualizan solos cada 3 segundos
- Ajustes: tema claro, oscuro o del sistema, y cambio de contraseña
- Diseño adaptable a móvil (barra inferior y botón flotante para publicar)

## Estructura

```
server.js          API REST, base de datos y datos de ejemplo
public/index.html  página base
public/styles.css  diseño (variables de color, modo oscuro, adaptable)
public/app.js      aplicación de una sola página (rutas con #)
data/ondas.db      base de datos SQLite (se crea sola)
uploads/           imágenes subidas
```

## CORPUS · Atlas 3D del cuerpo humano (Estudiar → Atlas 3D)

Visor Three.js (`public/anatomia/visor.js`) con modelos anatómicos reales:

- **BodyParts3D 4.0**, © The Database Center for Life Science, licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  (Mitsuhashi et al., 2009, https://doi.org/10.1093/nar/gkn613), a partir del empaquetado del proyecto human-atlas.
- **Pulmones**: HuBMAP CCF 3D Reference Organs v1.2 (CC BY 4.0), alineados al árbol bronquial.
- La glándula tiroides no está en la base de datos y se dibuja con un modelo simplificado.

`public/anatomia/modelos/` contiene un paquete comprimido por sistema (posiciones cuantizadas a 16 bits, normales a 8 bits)
y `manifiesto.json` con el nombre de cada pieza en español e inglés y la ficha a la que pertenece. Los sistemas marcados
por defecto se descargan al abrir; arterias, venas, músculos y ojos/oído se descargan al activarlos.
Las fichas detalladas están en `public/anatomia/fichas-*.js`.

## Laboratorio virtual (`#/lab`)

Código en `public/lab/` (módulos ES cargados bajo demanda):

- **Química** (`quimica.js`): balanceo exacto por el método algebraico (espacio nulo con fracciones BigInt; admite
  paréntesis, hidratos e iones), tipo de reacción, masa molar y composición, estequiometría con reactivo limitante y
  rendimiento, y simulador de cinética/equilibrio (RK4) con Le Châtelier.
- **Matemática** (`ejercicios.js` + math.js): graficador con derivada simbólica, raíces, extremos e integral (Simpson);
  resolución paso a paso de ecuaciones y sistemas (Cramer); generador de ejercicios de razonamiento numérico.
- **Reactores** (`modelos.js`): batch, CSTR (transitorio, multiplicidad adiabática G/R), PFR y comparación con la curva
  de Levenspiel, con Arrhenius y balance de energía adiabático. Basado en B. Andersson, *Chemical Reaction Engineering*
  (Chalmers, 2026, CC BY-NC-SA 4.0).
- **Bioprocesos**: biorreactor en lote, lote alimentado y quimiostato con Monod, Luedeking-Piret, mantenimiento,
  inhibición por producto y oxígeno (kLa); curva de estado estacionario del quimiostato y lavado.

Librerías incluidas en `public/vendor/`: math.js 13.2 (Apache-2.0) y Chart.js 4.4 (MIT).

### Electrónica, física y simulador físico (`#/lab/electronica`, `#/lab/fisica`, `#/lab/simulador`)

- **Electrónica** (`public/lab/electronica/`): editor de circuitos con protoboard, cables y 40+ componentes visuales de
  [@wokwi/elements](https://github.com/wokwi/wokwi-elements) (MIT) más componentes propios (protoboard, NodeMCU ESP8266,
  batería, motor, condensador, diodo, transistor). `circuito.js` resuelve el circuito por análisis nodal (diodos/LED,
  condensadores, transistores, PWM real por sub-pasos) y detecta cortocircuitos y LED quemados. `arduino.js` traduce el
  sketch de Arduino a JavaScript y simula Arduino Uno/Nano/Mega, ESP32 y ESP8266 con sus librerías habituales (Servo, DHT,
  LiquidCrystal_I2C, NeoPixel, SSD1306, Stepper, WiFi, HTTPClient con internet real), y emula un ATmega328P real con
  [avr8js](https://github.com/wokwi/avr8js) (MIT) si se carga un `.hex`. 15 proyectos de ejemplo en `ejemplos.js`.
- **Física** (`fisica.js`): 10 experimentos guiados con registro de datos y ajuste por mínimos cuadrados.
- **Simulador físico** (`sandbox.js`): caja de arena 2D con [matter.js](https://brm.io/matter-js/) (MIT) y 10 escenas.
