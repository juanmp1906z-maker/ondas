/* Razonamiento numérico — 10 preguntas en el examen (11 pts c/u). Sin calculadora. Contenido original de Ondas. */
(window.ESTUDIO_TEMAS = window.ESTUDIO_TEMAS || []).push(
{
  id: 'rn-01', materia: 'rn', importancia: 'alta',
  titulo: 'Operaciones básicas y fracciones',
  subtemas: ['Jerarquía de operaciones', 'Reparto equitativo', 'Fracciones de un total', 'Problemas de "lo que queda"'],
  niveles: {
    general: `
Aquí se evalúa que sepas **operar sin calculadora** y razonar con **fracciones**:
- Respetar el orden de las operaciones (paréntesis → potencias → multiplicación/división → suma/resta).
- Calcular "la fracción de una cantidad" (_3/4 de 120 = 90_).
- Resolver problemas donde se gastan partes de un total y te dicen **cuánto queda**.`,
    semi: `
### Jerarquía de operaciones
1. Paréntesis
2. Potencias y raíces
3. Multiplicaciones y divisiones (de izquierda a derecha)
4. Sumas y restas (de izquierda a derecha)

### Fracciones esenciales
- **Fracción de un número**: (a/b) de N = N ÷ b × a. → 3/4 de 120 = 120 ÷ 4 × 3 = **90**.
- **Suma** con distinto denominador: usa el mínimo común múltiplo. 2/5 + 1/3 = 6/15 + 5/15 = **11/15**.
- **Multiplicación**: numerador × numerador, denominador × denominador.
- **División**: multiplica por el inverso. (3/4) ÷ (1/2) = 3/4 × 2/1 = 3/2.

### Problemas de "lo que queda"
1. Suma las fracciones gastadas.
2. Resta de 1 → fracción que queda.
3. Esa fracción equivale al dato → divide para hallar el total.`,
    detallado: `
### 1. Jerarquía: un ejemplo completo
5 + 3 × (8 − 2)² ÷ 9
- Paréntesis: 8 − 2 = 6
- Potencia: 6² = 36
- Multiplicación y división (izq. → der.): 3 × 36 = 108; 108 ÷ 9 = 12
- Suma: 5 + 12 = **17**

### 2. Reparto equitativo
"Se reparten 540 camisetas, 600 pantalones y 210 pares de medias entre 30 niños".
- 540 ÷ 30 = 18; 600 ÷ 30 = 20; 210 ÷ 30 = 7.
- **Truco**: dividir entre 30 = dividir entre 10 y luego entre 3.

### 3. Fracciones de un total con lo que queda
"Gasta 1/3 de su sueldo en arriendo y 1/4 en comida; le quedan $500".
- Gastado: 1/3 + 1/4 = 4/12 + 3/12 = 7/12.
- Queda: 1 − 7/12 = **5/12** del sueldo = $500.
- Sueldo = 500 ÷ 5 × 12 = **$1 200**.

### 4. Fracción "del resto" (¡trampa frecuente!)
"Lee 1/4 del libro el lunes y 1/3 **de lo que queda** el martes; aún le faltan 60 páginas".
- Tras el lunes queda 3/4.
- Martes: 1/3 de 3/4 = 1/4 del libro.
- Queda: 1 − 1/4 − 1/4 = 1/2 → 60 páginas → libro = **120 páginas**.

>> Lee con lupa: "de lo que queda" ≠ "del total".`,
    muy: `
### Atajos de cálculo mental
- Multiplicar por 5 = multiplicar por 10 y dividir entre 2. (48 × 5 = 240)
- Multiplicar por 25 = × 100 ÷ 4. (36 × 25 = 900)
- Dividir entre 0,5 = multiplicar por 2.
- Dividir por una fracción a/b = multiplicar por b/a.
- Para comparar fracciones, multiplica en cruz: 3/7 vs 2/5 → 15 vs 14 → 3/7 es mayor.

### Números mixtos
2 ½ + 1 ¾ → pasa a impropias: 5/2 + 7/4 = 10/4 + 7/4 = 17/4 = **4 ¼**.

### Fracciones del tiempo y unidades
- 3/4 de hora = 45 min; 1/3 de hora = 20 min; 0,2 h = 12 min.
- 1/5 = 0,2 = 20 %; 1/8 = 0,125 = 12,5 %; 3/8 = 37,5 %.

### Capacidad (problemas de tanques)
"Un tanque a 3/5 de su capacidad tiene 120 L". → capacidad = 120 ÷ 3 × 5 = **200 L**.

### Testamentos y herencias
Si reparte 2/5 a hijos, 1/4 a esposa y 1/5 a otra persona, la parte restante es 1 − (8/20 + 5/20 + 4/20) = **3/20**. Si esos 3/20 valen X, la fortuna es X × 20 ÷ 3.

### Verifica tu respuesta
Siempre comprueba sustituyendo: si el libro tiene 120 págs → lunes 30, quedan 90; martes 30, quedan 60 ✔.

>> En el examen **no hay calculadora**: practica estas divisiones a mano hasta que sean automáticas.`,
  },
  quiz: [
    { p: '¿Cuánto es 3/4 de 120?', o: ['80', '90', '100', '60'], r: 1, e: '120 ÷ 4 = 30; 30 × 3 = 90.' },
    { p: 'Una persona gasta 1/3 de su sueldo en arriendo y 1/4 en comida. Si le quedan $500, ¿cuál es su sueldo?', o: ['$1 000', '$1 200', '$1 500', '$1 800'], r: 1, e: 'Gasta 7/12, le queda 5/12 = $500. Sueldo = 500 × 12 ÷ 5 = $1 200.' },
    { p: '2/5 + 1/3 =', o: ['3/8', '11/15', '2/15', '7/15'], r: 1, e: 'MCM = 15: 6/15 + 5/15 = 11/15.' },
    { p: 'Se reparten 1 260 libros por igual entre 35 aulas. ¿Cuántos libros recibe cada aula?', o: ['34', '36', '38', '42'], r: 1, e: '35 × 36 = 1 260.' },
    { p: 'Un tanque lleno hasta 3/5 de su capacidad contiene 120 litros. ¿Cuál es su capacidad total?', o: ['72 L', '180 L', '200 L', '240 L'], r: 2, e: '120 ÷ 3 = 40 litros por cada quinto; 40 × 5 = 200 L.' },
    { p: 'Resuelva: 5 + 3 × (8 − 2)² ÷ 9', o: ['17', '29', '12', '9'], r: 0, e: '(8−2)² = 36; 3 × 36 = 108; 108 ÷ 9 = 12; 5 + 12 = 17.' },
    { p: 'Pedro lee 1/4 de un libro el lunes y 1/3 de lo que le queda el martes. Si aún le faltan 60 páginas, ¿cuántas páginas tiene el libro?', o: ['90', '100', '120', '180'], r: 2, e: 'Martes lee 1/3 de 3/4 = 1/4. Lee en total 1/2, falta 1/2 = 60 → 120 páginas.' },
    { p: '¿Qué fracción de una hora son 45 minutos?', o: ['1/4', '2/3', '3/4', '4/5'], r: 2, e: '45/60 = 3/4.' },
    { p: '2 ½ + 1 ¾ =', o: ['3 ¼', '4 ¼', '3 ¾', '4 ½'], r: 1, e: '5/2 + 7/4 = 10/4 + 7/4 = 17/4 = 4 ¼.' },
  ],
},
{
  id: 'rn-02', materia: 'rn', importancia: 'alta',
  titulo: 'Porcentajes',
  subtemas: ['Porcentaje de una cantidad', 'Descuentos y aumentos', 'Porcentajes sucesivos', 'Hallar el valor original'],
  niveles: {
    general: `
Un **porcentaje** es una fracción con denominador 100: _25 % = 25/100 = 1/4_.
En el examen aparecen como: descuentos, aumentos de sueldo, IVA, partes de un grupo o de un recorrido.

>> Regla de oro: **x % de N = N × x ÷ 100**.`,
    semi: `
### Fórmulas clave
- **Porcentaje de un número**: 15 % de 240 = 240 × 0,15 = **36**.
- **¿Qué % es A de B?** → (A ÷ B) × 100. 18 de 72 = 0,25 → **25 %**.
- **Aumento de x %**: multiplica por (1 + x/100). $500 + 8 % = 500 × 1,08 = **$540**.
- **Descuento de x %**: multiplica por (1 − x/100). $80 − 25 % = 80 × 0,75 = **$60**.
- **Valor original** (antes de un descuento): precio final ÷ (1 − x/100).

### Equivalencias útiles
| % | Fracción | % | Fracción |
|---|---|---|---|
| 50 % | 1/2 | 20 % | 1/5 |
| 25 % | 1/4 | 10 % | 1/10 |
| 75 % | 3/4 | 12,5 % | 1/8 |
| 33,3 % | 1/3 | 40 % | 2/5 |`,
    detallado: `
### 1. Porcentajes sucesivos (trampa clásica)
Un precio sube 20 % y luego baja 20 %. ¿Vuelve al original? **No**.
- 100 → ×1,20 = 120 → ×0,80 = 96 → **pérdida de 4 %**.
- Regla: aplicar a% y luego b% equivale a multiplicar por (1 ± a/100)(1 ± b/100).

### 2. Hallar el valor original
"Pagué $63 tras un descuento del 30 %". El 63 es el **70 %** del precio.
- Precio = 63 ÷ 0,70 = **$90**.
- ✘ Error común: sumar 30 % a 63 (daría 81,9).

### 3. Partes de un total
"Un viaje: 25 % en bus, 2/5 en tren y el resto (70 km) caminando".
- Bus + tren = 0,25 + 0,40 = 0,65 → queda 0,35.
- 0,35 del total = 70 km → total = 70 ÷ 0,35 = **200 km**.

### 4. IVA en Ecuador
Desde abril de 2024 la tarifa general del IVA es **15 %**. Un producto de $40 + IVA = 40 × 1,15 = **$46**.

### 5. Grupos
Curso de 40 estudiantes, 35 % mujeres → 0,35 × 40 = 14 mujeres → **26 hombres**.`,
    muy: `
### Cálculo mental de porcentajes
- **10 %**: corre la coma un lugar (10 % de 370 = 37).
- **5 %**: la mitad del 10 % (18,5).
- **1 %**: corre la coma dos lugares (3,7).
- **15 %** = 10 % + 5 %. **25 %** = dividir entre 4. **75 %** = 3/4.
- Propiedad conmutativa: **8 % de 50 = 50 % de 8 = 4** (¡muy útil!).

### Variación porcentual
Variación % = (valor final − valor inicial) ÷ valor inicial × 100.
- De 80 a 100: +20/80 = **+25 %**.
- De 100 a 80: −20/100 = **−20 %**. (No son simétricos.)

### Porcentaje de un porcentaje
El 30 % de los estudiantes son de Medicina y de ellos el 40 % son de Manta → 0,30 × 0,40 = **12 %** del total.

### Mezclas con porcentaje
10 L de solución al 20 % de alcohol tienen 2 L de alcohol. Si agrego 10 L de agua: 2 L en 20 L = **10 %**.

### Interés simple
I = C × r × t. $1 000 al 5 % anual durante 3 años → I = 1 000 × 0,05 × 3 = **$150**.

>> Si el enunciado da un **precio final**, desconfía de la opción que simplemente suma o resta el porcentaje: normalmente hay que **dividir**.`,
  },
  quiz: [
    { p: '¿Cuánto es el 15 % de 240?', o: ['24', '32', '36', '40'], r: 2, e: '10 % = 24, 5 % = 12 → 15 % = 36.' },
    { p: 'Una camisa cuesta $80 y tiene un descuento del 25 %. ¿Cuánto se paga?', o: ['$55', '$60', '$65', '$20'], r: 1, e: '80 × 0,75 = 60.' },
    { p: 'Un precio aumenta un 20 % y luego disminuye un 20 %. Respecto al precio inicial, el precio final:', o: ['Es igual', 'Aumentó 4 %', 'Disminuyó 4 %', 'Disminuyó 2 %'], r: 2, e: '1,20 × 0,80 = 0,96 → 4 % menos.' },
    { p: '¿Qué porcentaje de 72 es 18?', o: ['18 %', '20 %', '25 %', '30 %'], r: 2, e: '18/72 = 1/4 = 25 %.' },
    { p: 'Tras un descuento del 30 % se pagaron $63. ¿Cuál era el precio original?', o: ['$81,90', '$84', '$90', '$93'], r: 2, e: '$63 es el 70 % del precio: 63 ÷ 0,7 = 90.' },
    { p: 'En un curso de 40 estudiantes, el 35 % son mujeres. ¿Cuántos hombres hay?', o: ['14', '24', '26', '28'], r: 2, e: 'Mujeres: 0,35 × 40 = 14. Hombres: 40 − 14 = 26.' },
    { p: 'Un sueldo de $500 recibe un aumento del 8 %. ¿Cuál es el nuevo sueldo?', o: ['$508', '$540', '$580', '$545'], r: 1, e: '500 × 1,08 = 540.' },
    { p: 'En un viaje se recorre el 25 % en bus, 2/5 en tren y el resto, 70 km, a pie. ¿Cuál es la distancia total?', o: ['175 km', '200 km', '210 km', '280 km'], r: 1, e: '0,25 + 0,40 = 0,65; queda 0,35 = 70 km → 70 ÷ 0,35 = 200 km.' },
    { p: 'Un producto cuesta $40 sin IVA. Con IVA del 15 %, ¿cuánto se paga?', o: ['$44', '$45', '$46', '$55'], r: 2, e: '40 × 0,15 = 6; 40 + 6 = 46.' },
  ],
},
{
  id: 'rn-03', materia: 'rn', importancia: 'alta',
  titulo: 'Regla de tres y proporcionalidad compuesta',
  subtemas: ['Regla de tres directa', 'Regla de tres inversa', 'Proporcionalidad compuesta', 'Escalas'],
  niveles: {
    general: `
- **Directa**: si una magnitud aumenta, la otra **también** (más cuadernos → más dinero).
- **Inversa**: si una aumenta, la otra **disminuye** (más obreros → menos días).
- **Compuesta**: intervienen **tres o más** magnitudes a la vez (obreros, horas, días, metros).`,
    semi: `
### Regla de tres simple directa
6 cuadernos → $9; 10 cuadernos → x
x = 10 × 9 ÷ 6 = **$15** (multiplica en cruz).

### Regla de tres simple inversa
8 obreros → 15 días; 12 obreros → x
x = 8 × 15 ÷ 12 = **10 días** (multiplica en línea).

### ¿Directa o inversa?
Pregúntate: "Si tengo **más** de esto, ¿necesito **más** o **menos** de lo otro?"
- Más → directa. Menos → inversa.

### Compuesta: método del producto constante
Para trabajos: **obreros × horas/día × días ÷ obra = constante**.`,
    detallado: `
### Proporcionalidad compuesta, paso a paso
"10 obreros, trabajando 8 h diarias, tardan 9 días en hacer una obra. ¿Cuántos obreros se necesitan para hacerla en 6 días trabajando 10 h diarias?"
- Trabajo total = 10 × 8 × 9 = **720 horas-obrero**.
- Nueva situación: n × 10 × 6 = 720 → n = 720 ÷ 60 = **12 obreros**.

### Con cantidad de obra distinta
"6 obreros, 8 h/día, 10 días → 30 m de muro. ¿Cuántos días necesitan 4 obreros, 6 h/día, para 15 m?"
- Rendimiento: 30 m ÷ (6 × 8 × 10) = 30/480 = 1/16 m por hora-obrero.
- 15 m necesitan 15 × 16 = 240 horas-obrero.
- Por día trabajan 4 × 6 = 24 → 240 ÷ 24 = **10 días**.

### Consumo (personas × días)
"12 personas comen 3 kg de arroz en 5 días. ¿Cuántos kg comen 20 personas en 6 días?"
- 3 kg ÷ (12 × 5) = 0,05 kg por persona-día.
- 20 × 6 × 0,05 = **6 kg**.

### Escalas
Escala 1 : 50 000 → 1 cm en el mapa = 50 000 cm reales = 0,5 km.
4 cm → **2 km**.`,
    muy: `
### Tabla de decisión rápida
| Magnitudes | Relación |
|---|---|
| Cantidad ↔ precio | Directa |
| Distancia ↔ combustible | Directa |
| Obreros ↔ días | Inversa |
| Velocidad ↔ tiempo | Inversa |
| Grifos ↔ tiempo de llenado | Inversa |
| Horas diarias ↔ días | Inversa |
| Obra (metros) ↔ días | Directa |

### Método general para compuesta (por "flechas")
1. Pon la incógnita y compárala con **cada** magnitud por separado.
2. Si es directa, el factor va "como está"; si es inversa, se invierte.
3. x = valor conocido × producto de factores.

Ejemplo: 5 grifos llenan un tanque en 12 h. ¿3 grifos? → inversa: x = 12 × 5/3 = **20 h**.

### Recetas y concentraciones
3 tazas de harina → 12 galletas; 30 galletas → 3 × 30/12 = **7,5 tazas**.
En medicina se usa igual: si 5 mL contienen 250 mg, 2 mL contienen 100 mg.

### Comprueba siempre el sentido
Si **más obreros** te da **más días**, revisaste mal la relación (debe ser inversa).

>> Para compuestas, el **"producto constante"** (obreros × horas × días ÷ obra) es el método más rápido y menos propenso a errores.`,
  },
  quiz: [
    { p: 'Si 6 cuadernos cuestan $9, ¿cuánto cuestan 10 cuadernos?', o: ['$12', '$13,50', '$15', '$18'], r: 2, e: 'Directa: 10 × 9 ÷ 6 = 15.' },
    { p: '8 obreros terminan una obra en 15 días. ¿Cuántos días tardarán 12 obreros?', o: ['10', '12', '20', '22,5'], r: 0, e: 'Inversa: 8 × 15 ÷ 12 = 10 días.' },
    { p: 'Un auto recorre 240 km con 20 litros. ¿Cuántos litros necesita para 360 km?', o: ['25 L', '28 L', '30 L', '32 L'], r: 2, e: 'Directa: 360 × 20 ÷ 240 = 30 L.' },
    { p: '6 obreros, trabajando 8 h diarias, construyen 30 m de muro en 10 días. ¿Cuántos días necesitarán 4 obreros trabajando 6 h diarias para construir 15 m?', o: ['8', '10', '12', '15'], r: 1, e: '30 m = 480 horas-obrero → 15 m = 240. Por día: 4 × 6 = 24 → 10 días.' },
    { p: '5 grifos llenan un tanque en 12 horas. ¿Cuánto tardarán 3 grifos iguales?', o: ['7,2 h', '15 h', '18 h', '20 h'], r: 3, e: 'Inversa: 12 × 5 ÷ 3 = 20 h.' },
    { p: '10 obreros trabajando 8 h diarias tardan 9 días. ¿Cuántos obreros se necesitan para hacerlo en 6 días trabajando 10 h diarias?', o: ['9', '10', '12', '15'], r: 2, e: '10 × 8 × 9 = 720 = n × 10 × 6 → n = 12.' },
    { p: 'Con 3 tazas de harina se hacen 12 galletas. ¿Cuántas tazas se necesitan para 30 galletas?', o: ['6', '7,5', '8', '10'], r: 1, e: '3 × 30 ÷ 12 = 7,5 tazas.' },
    { p: 'En un mapa a escala 1 : 50 000, dos ciudades están a 4 cm. ¿Cuál es la distancia real?', o: ['200 m', '2 km', '20 km', '0,2 km'], r: 1, e: '4 × 50 000 = 200 000 cm = 2 000 m = 2 km.' },
    { p: '12 personas consumen 3 kg de arroz en 5 días. ¿Cuántos kg consumirán 20 personas en 6 días?', o: ['5 kg', '6 kg', '7,2 kg', '4 kg'], r: 1, e: '3 ÷ 60 = 0,05 kg por persona-día; 20 × 6 × 0,05 = 6 kg.' },
  ],
},
{
  id: 'rn-04', materia: 'rn', importancia: 'alta',
  titulo: 'Ecuaciones lineales y planteamiento de problemas',
  subtemas: ['Traducir del lenguaje común al algebraico', 'Resolver ecuaciones de primer grado', 'Edades, mezclas y números consecutivos'],
  niveles: {
    general: `
Una **ecuación lineal** tiene la incógnita con exponente 1 (por ejemplo _2x + 5 = 35_).
En el examen te piden: **plantear** la ecuación de un problema o **resolverla**.

>> El paso más importante es **traducir el texto a símbolos** correctamente.`,
    semi: `
### Diccionario español → álgebra
| Texto | Expresión |
|---|---|
| El doble de un número | 2x |
| El triple disminuido en 7 | 3x − 7 |
| La mitad de un número | x/2 |
| Un número aumentado en 5 | x + 5 |
| El doble de (un número aumentado en 5) | 2(x + 5) |
| Tres números consecutivos | x, x+1, x+2 |
| Dentro de 10 años | x + 10 |

### Resolver
1. Quita paréntesis.
2. Pasa las x a un lado y los números al otro (cambiando de signo).
3. Divide por el coeficiente.
_5x − 3 = 2x + 12 → 3x = 15 → x = 5_.`,
    detallado: `
### 1. Números
"El triple de un número menos 7 es 26" → 3x − 7 = 26 → 3x = 33 → **x = 11**.
"Tres consecutivos suman 87" → x + (x+1) + (x+2) = 87 → 3x + 3 = 87 → x = 28 → mayor: **30**.

### 2. Edades
"Ana tiene el doble de la edad de Luis. Dentro de 10 años sus edades sumarán 56".
- Luis: x; Ana: 2x. En 10 años: (x + 10) + (2x + 10) = 56.
- 3x + 20 = 56 → x = 12 → **Ana: 24 años**.

### 3. Mezclas (precio o calidad promedio)
"¿Cuántos kg de café de $9/kg hay que mezclar con 4 kg de café de $6/kg para obtener una mezcla de $7/kg?"
- Valor total: 6·4 + 9·x = 7·(4 + x)
- 24 + 9x = 28 + 7x → 2x = 4 → **x = 2 kg**.

La misma lógica sirve para **aleaciones de oro** (quilates): kilos × quilates de cada parte = kilos totales × quilates finales.

### 4. Geometría
"Perímetro de 46 m; el largo mide 5 m más que el ancho".
- 2(a + a + 5) = 46 → 4a + 10 = 46 → a = 9 → **largo = 14 m**.`,
    muy: `
### Plantear sin resolver (muy común en la ULEAM)
Te dan el problema y te piden **la ecuación correcta**. Revisa:
- ¿Se multiplicó **cada parte** por su cantidad?
- ¿El total está bien calculado (suma de kilos × valor final)?

**Ejemplo**: se mezclan 6 kg de oro de x quilates con 4 kg de oro de 18 quilates y la aleación sale de 20 quilates.
- 6x + 4·18 = 10·20 → **6x + 72 = 200**.

### Errores típicos
1. "El doble de un número aumentado en 5":
   - Si se lee "(el doble de un número) aumentado en 5" → 2x + 5.
   - Si dice "el doble de (un número aumentado en 5)" → 2(x + 5).
   - En el examen suele significar **2x + 5** salvo que haya paréntesis o comas.
2. Olvidar sumar el tiempo a **ambas** personas en problemas de edades.
3. Cambiar mal el signo al trasponer términos.

### Sistemas sencillos (dos incógnitas)
"3 bolígrafos y 2 cuadernos cuestan $7; un cuaderno cuesta $1 más que un bolígrafo".
- c = b + 1 → 3b + 2(b + 1) = 7 → 5b + 2 = 7 → **b = $1**, c = $2.

### Verificación
Sustituye siempre: Ana 24, Luis 12; en 10 años 34 + 22 = 56 ✔.

>> Si el problema tiene opciones numéricas, a veces es más rápido **probar cada opción** en el enunciado que resolver la ecuación.`,
  },
  quiz: [
    { p: 'El triple de un número disminuido en 7 es igual a 26. ¿Cuál es el número?', o: ['9', '11', '13', '19/3'], r: 1, e: '3x − 7 = 26 → 3x = 33 → x = 11.' },
    { p: 'La suma de tres números consecutivos es 87. ¿Cuál es el mayor?', o: ['28', '29', '30', '31'], r: 2, e: '3x + 3 = 87 → x = 28. Los números son 28, 29 y 30.' },
    { p: 'Ana tiene el doble de la edad de Luis. Dentro de 10 años la suma de sus edades será 56. ¿Qué edad tiene Ana?', o: ['12', '18', '24', '28'], r: 2, e: '(x+10) + (2x+10) = 56 → 3x = 36 → x = 12; Ana = 24.' },
    { p: '¿Qué ecuación representa "el doble de un número, aumentado en 5, equivale a 35"?', o: ['2(x + 5) = 35', '2x + 5 = 35', 'x + 10 = 35', '2x = 35 + 5'], r: 1, e: 'Primero el doble (2x) y luego se aumenta en 5: 2x + 5 = 35.' },
    { p: '¿Cuántos kg de café de $9/kg hay que mezclar con 4 kg de café de $6/kg para obtener una mezcla de $7/kg?', o: ['1 kg', '2 kg', '3 kg', '4 kg'], r: 1, e: '24 + 9x = 7(4 + x) → 2x = 4 → x = 2.' },
    { p: 'Un rectángulo tiene 46 m de perímetro y su largo mide 5 m más que su ancho. ¿Cuánto mide el largo?', o: ['9 m', '12 m', '14 m', '18 m'], r: 2, e: '2(a + a + 5) = 46 → a = 9 → largo = 14.' },
    { p: '3 bolígrafos y 2 cuadernos cuestan $7. Un cuaderno cuesta $1 más que un bolígrafo. ¿Cuánto cuesta un bolígrafo?', o: ['$0,50', '$1', '$1,50', '$2'], r: 1, e: '3b + 2(b + 1) = 7 → 5b = 5 → b = 1.' },
    { p: 'Resuelva: 5x − 3 = 2x + 12', o: ['x = 3', 'x = 5', 'x = 9', 'x = 15'], r: 1, e: '5x − 2x = 12 + 3 → 3x = 15 → x = 5.' },
    { p: 'Se mezclan 6 kg de oro de x quilates con 4 kg de oro de 18 quilates y la aleación resulta de 20 quilates. ¿Qué ecuación lo representa?', o: ['6x + 72 = 200', '6x + 18 = 200', '6x + 72 = 20', '10x + 72 = 200'], r: 0, e: '6·x + 4·18 = (6 + 4)·20 → 6x + 72 = 200.' },
  ],
},
{
  id: 'rn-05', materia: 'rn', importancia: 'media',
  titulo: 'Conjuntos y diagramas de Venn',
  subtemas: ['Unión, intersección, diferencia, complemento', 'Problemas con dos conjuntos', 'Diagramas de Venn'],
  niveles: {
    general: `
Un **conjunto** es una colección de elementos. Con dos conjuntos (por ejemplo, estudiantes que estudian Biología y los que estudian Química) se pueden contar: los de **ambos**, los de **solo uno**, los de **al menos uno** y los de **ninguno**.

>> Fórmula estrella: **n(A ∪ B) = n(A) + n(B) − n(A ∩ B)**.`,
    semi: `
### Operaciones
- **Unión (A ∪ B)**: elementos que están en A **o** en B (o en ambos).
- **Intersección (A ∩ B)**: elementos que están en A **y** en B.
- **Diferencia (A − B)**: están en A pero **no** en B.
- **Complemento (A′)**: lo que **no** está en A (dentro del universo).

### Ejemplo
A = {1, 2, 3, 4}, B = {3, 4, 5}
- A ∪ B = {1, 2, 3, 4, 5}; A ∩ B = {3, 4}; A − B = {1, 2}.

### Problemas de encuestas
1. Coloca primero la **intersección** en el diagrama.
2. "Solo A" = n(A) − ambos.
3. Ninguno = total − n(A ∪ B).`,
    detallado: `
### Problema modelo
60 estudiantes: 35 estudian Biología, 30 Química y 10 ambas.
- Solo Biología: 35 − 10 = **25**.
- Solo Química: 30 − 10 = **20**.
- Al menos una: 25 + 20 + 10 = **55** (o 35 + 30 − 10).
- Ninguna: 60 − 55 = **5**.

### Cuando todos están en al menos uno
100 personas; 70 toman café y 50 té; todos toman al menos uno.
- 70 + 50 − ambos = 100 → **ambos = 20**.

### "Solo uno de los dos"
40 personas: 18 fútbol, 15 básquet, 6 ambos.
- Solo fútbol 12, solo básquet 9 → **solo uno: 21**.

### Complemento
U = {1, …, 10}; A = pares → A′ = {1, 3, 5, 7, 9} (5 elementos).

### Subconjuntos
Si B ⊂ A (todo B está en A), entonces A ∪ B = A y A ∩ B = B.`,
    muy: `
### Problemas con relaciones ("el doble de…")
"En una encuesta a 50 personas, los que leen ambas revistas son el doble de los que leen solo A, el triple de los que leen solo B y el cuádruple de los que no leen ninguna".
- Usa una variable que evite fracciones: ambas = 12k → solo A = 6k, solo B = 4k, ninguna = 3k.
- Total: 12k + 6k + 4k + 3k = 25k = 50 → k = 2.
- Leen A = solo A + ambas = 12 + 24 = **36**.

>> Truco: elige como variable el **mínimo común múltiplo** de los divisores (2, 3, 4 → 12) para trabajar con enteros.

### Tres conjuntos
n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A∩B) − n(A∩C) − n(B∩C) + n(A∩B∩C).
Siempre llena el diagrama **desde el centro hacia afuera**.

### Número de subconjuntos
Un conjunto de n elementos tiene **2ⁿ** subconjuntos. {a, b, c} → 8.

### Lenguaje de las preguntas
| Dice | Significa |
|---|---|
| "al menos uno" | unión |
| "ambos", "los dos" | intersección |
| "solo A", "únicamente A" | A − B |
| "ninguno" | complemento de la unión |
| "a lo más uno" | total − ambos |`,
  },
  quiz: [
    { p: 'De 60 estudiantes, 35 estudian Biología, 30 Química y 10 ambas materias. ¿Cuántos no estudian ninguna de las dos?', o: ['0', '5', '10', '15'], r: 1, e: 'Al menos una: 35 + 30 − 10 = 55. Ninguna: 60 − 55 = 5.' },
    { p: 'Con los mismos datos (60 estudiantes; 35 Biología, 30 Química, 10 ambas), ¿cuántos estudian **solo** Biología?', o: ['20', '25', '35', '45'], r: 1, e: '35 − 10 = 25.' },
    { p: 'Si A = {1, 2, 3, 4} y B = {3, 4, 5}, entonces A ∩ B es:', o: ['{1, 2}', '{3, 4}', '{1, 2, 3, 4, 5}', '{5}'], r: 1, e: 'La intersección contiene los elementos comunes: 3 y 4.' },
    { p: 'n(A) = 20, n(B) = 15 y n(A ∩ B) = 5. ¿Cuánto es n(A ∪ B)?', o: ['25', '30', '35', '40'], r: 1, e: '20 + 15 − 5 = 30.' },
    { p: 'De 100 personas, 70 toman café y 50 toman té. Si todas toman al menos una bebida, ¿cuántas toman ambas?', o: ['10', '20', '30', '50'], r: 1, e: '70 + 50 − x = 100 → x = 20.' },
    { p: 'Si A = {a, b, c, d} y B = {b, d, e}, entonces A − B es:', o: ['{a, c}', '{e}', '{b, d}', '{a, c, e}'], r: 0, e: 'Elementos de A que no están en B: a y c.' },
    { p: 'De 40 personas, 18 juegan fútbol, 15 básquet y 6 ambos deportes. ¿Cuántas juegan **solo uno** de los dos?', o: ['21', '27', '33', '15'], r: 0, e: 'Solo fútbol: 12; solo básquet: 9 → 21.' },
    { p: 'Si U = {1, 2, …, 10} y A es el conjunto de los números pares de U, ¿cuántos elementos tiene A′?', o: ['4', '5', '6', '10'], r: 1, e: 'A′ = {1, 3, 5, 7, 9}: 5 elementos.' },
    { p: '¿Cuántos subconjuntos tiene el conjunto {a, b, c}?', o: ['3', '6', '8', '9'], r: 2, e: '2³ = 8 (incluye el vacío y el propio conjunto).' },
  ],
},
{
  id: 'rn-06', materia: 'rn', importancia: 'media',
  titulo: 'Probabilidad básica',
  subtemas: ['Regla de Laplace', 'Sucesos complementarios', 'Con y sin reemplazo', 'Dados, monedas y cartas'],
  niveles: {
    general: `
La **probabilidad** mide qué tan posible es un suceso, entre 0 (imposible) y 1 (seguro).
**Regla de Laplace**: P(A) = casos favorables ÷ casos posibles (si todos son igual de probables).
_Ejemplo_: P(sacar par en un dado) = 3/6 = **1/2**.`,
    semi: `
### Reglas básicas
- P(A) = favorables / posibles.
- **Complemento**: P(no A) = 1 − P(A).
- **"Y" (sucesos independientes)**: P(A y B) = P(A) × P(B).
- **"O" (excluyentes)**: P(A o B) = P(A) + P(B).
- **"Al menos uno"**: 1 − P(ninguno).

### Espacios muestrales que debes saber
- Moneda: 2 resultados; dos monedas: 4 (CC, CS, SC, SS).
- Dado: 6; dos dados: **36**.
- Baraja española: 40 cartas (4 palos × 10).
- Baraja inglesa: 52 cartas (4 palos × 13).`,
    detallado: `
### 1. Bolsas con bolas
3 rojas, 5 azules, 2 verdes (10 en total): P(azul) = 5/10 = **1/2**.

### 2. Dos dados: suma 7
Casos: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 de 36 → **1/6** (la suma más probable).

### 3. Sin reemplazo
4 rojas y 6 azules; se sacan 2 **sin devolver**. P(ambas rojas):
- Primera: 4/10; segunda: 3/9 → 4/10 × 3/9 = 12/90 = **2/15**.

### 4. Con reemplazo
Se devuelve la bola: las probabilidades **no cambian**: 4/10 × 4/10 = 16/100.

### 5. Al menos una cara en 3 lanzamientos
P(ninguna cara) = (1/2)³ = 1/8 → P(al menos una) = **7/8**.

### 6. Complemento
P(no sacar 6 en un dado) = 1 − 1/6 = **5/6**.`,
    muy: `
### "Al menos una de espadas" (baraja española de 40)
Se extraen dos cartas.
- **Con reemplazo**: P(ninguna espada) = 30/40 × 30/40 = 9/16 → P(al menos una) = **7/16**.
- **Sin reemplazo**: P(ninguna) = 30/40 × 29/39 = 870/1560 = 29/52 → P(al menos una) = **23/52**.

### Probabilidad condicional (idea básica)
P(A | B) = P(A y B) ÷ P(B): probabilidad de A **sabiendo** que ocurrió B.
Ejemplo: un dado cayó par; ¿probabilidad de que sea 6? → 1/3.

### Combinaciones en probabilidad
Elegir 2 personas de 5: C(5,2) = 10 formas. Si 2 son médicos, P(elegir ambos médicos) = 1/10.

### Errores comunes
1. Sumar cuando hay que multiplicar ("y" → multiplicar).
2. Olvidar que sin reemplazo **cambian los totales** (9 en vez de 10).
3. Contar (3,4) y (4,3) como uno solo en dos dados: ¡son distintos!

>> "Al menos uno" casi siempre se resuelve más rápido con **1 − P(ninguno)**.`,
  },
  quiz: [
    { p: 'Al lanzar un dado, ¿cuál es la probabilidad de obtener un número par?', o: ['1/6', '1/3', '1/2', '2/3'], r: 2, e: 'Pares: 2, 4, 6 → 3 de 6 = 1/2.' },
    { p: 'Una bolsa tiene 3 bolas rojas, 5 azules y 2 verdes. ¿Probabilidad de sacar una azul?', o: ['1/5', '3/10', '1/2', '5/8'], r: 2, e: '5 de 10 = 1/2.' },
    { p: 'Se lanzan dos monedas. ¿Probabilidad de obtener dos caras?', o: ['1/2', '1/3', '1/4', '2/3'], r: 2, e: 'Espacio: CC, CS, SC, SS → 1 de 4.' },
    { p: 'Se lanzan dos dados. ¿Probabilidad de que la suma sea 7?', o: ['1/6', '1/12', '7/36', '1/9'], r: 0, e: '6 casos favorables de 36 = 1/6.' },
    { p: 'En una baraja española de 40 cartas (oros, copas, espadas y bastos), ¿probabilidad de sacar una carta de oros?', o: ['1/10', '1/4', '1/40', '4/10'], r: 1, e: '10 oros de 40 cartas = 1/4.' },
    { p: 'Una urna tiene 4 bolas rojas y 6 azules. Se sacan 2 sin reemplazo. ¿Probabilidad de que ambas sean rojas?', o: ['4/25', '2/15', '1/5', '12/100'], r: 1, e: '4/10 × 3/9 = 12/90 = 2/15.' },
    { p: 'Se lanza una moneda 3 veces. ¿Probabilidad de obtener al menos una cara?', o: ['1/2', '3/4', '7/8', '3/8'], r: 2, e: '1 − P(ninguna cara) = 1 − 1/8 = 7/8.' },
    { p: '¿Cuál es la probabilidad de NO obtener 6 al lanzar un dado?', o: ['1/6', '1/2', '5/6', '6/5'], r: 2, e: '1 − 1/6 = 5/6.' },
    { p: 'En un grupo hay 8 hombres y 12 mujeres. Se elige una persona al azar. ¿Probabilidad de que sea mujer?', o: ['2/5', '3/5', '12/8', '1/2'], r: 1, e: '12/20 = 3/5.' },
  ],
},
{
  id: 'rn-07', materia: 'rn', importancia: 'alta',
  titulo: 'Secuencias lógicas numéricas',
  subtemas: ['Aritméticas', 'Geométricas', 'Cuadrados y cubos', 'Diferencias variables', 'Alternadas y Fibonacci'],
  niveles: {
    general: `
Te dan una serie de números y debes encontrar el que **sigue** o el que **falta**. Cada serie tiene una **regla oculta** (sumar, multiplicar, elevar al cuadrado, alternar operaciones…).

>> Primer paso siempre: **calcula las diferencias** entre términos consecutivos.`,
    semi: `
### Tipos principales
- **Aritmética** (suma constante): 3, 7, 11, 15 → +4 → **19**.
- **Geométrica** (multiplica): 2, 6, 18, 54 → ×3 → **162**.
- **Cuadrados**: 1, 4, 9, 16, 25 → **36**.
- **Cuadrados ± algo**: 2, 5, 10, 17 → n² + 1.
- **Diferencias que crecen**: 100, 95, 85, 70 → −5, −10, −15 → **−20**.
- **Fibonacci**: cada término = suma de los dos anteriores: 1, 1, 2, 3, 5, 8 → **13**.
- **Alternadas**: 5, 10, 8, 16, 14 → ×2, −2 → **28**.`,
    detallado: `
### Método en 4 pasos
1. **Diferencias** entre términos. ¿Constantes? → aritmética.
2. Si no, **cocientes**. ¿Constantes? → geométrica.
3. Si las diferencias forman otra serie (2, 4, 6…), es de **segundo orden**.
4. Prueba patrones conocidos: cuadrados, cubos, factoriales, primos, alternancia.

### Ejemplos resueltos
| Serie | Regla | Siguiente |
|---|---|---|
| 3, 6, 11, 18, 27 | n² + 2 | 38 |
| 4, 9, 19, 39 | ×2 + 1 | 79 |
| 1, 2, 6, 24, 120 | ×2, ×3, ×4, ×5 (factorial) | 720 |
| 1, 8, 27, 64 | cubos | 125 |
| 2, 3, 5, 7, 11 | números primos | 13 |

### Término que falta en medio
2, 5, 10, 17, __, 37 → diferencias +3, +5, +7, **+9**, +11 → **26**.`,
    muy: `
### Series de segundo orden
5, 7, 11, 17, 25 → diferencias 2, 4, 6, 8 → siguiente diferencia 10 → **35**.

### Series con dos reglas intercaladas
Posiciones impares y pares siguen reglas distintas:
1, 10, 3, 20, 5, 30, __ → impares: 1, 3, 5, **7**; pares: 10, 20, 30.

### Series mixtas
2, 3, 6, 11, 18 → diferencias 1, 3, 5, 7 (impares) → **27**.
1, 2, 5, 14, 41 → ×3 − 1 → **122**.

### Consejos de examen
- Si los números crecen **muy rápido**, piensa en multiplicación o potencias.
- Si crecen **lento y regular**, piensa en sumas.
- Si suben y bajan, piensa en **alternancia**.
- Verifica tu regla con **todos** los términos, no solo con los dos primeros.

>> Si te atascas más de 1 minuto, marca la respuesta más probable y sigue: puedes volver al final (la navegación es libre).`,
  },
  quiz: [
    { p: 'Complete: 3, 7, 11, 15, ___', o: ['17', '18', '19', '21'], r: 2, e: 'Suma constante de 4.' },
    { p: 'Complete: 2, 6, 18, 54, ___', o: ['108', '150', '162', '216'], r: 2, e: 'Se multiplica por 3: 54 × 3 = 162.' },
    { p: 'Complete: 1, 4, 9, 16, 25, ___', o: ['30', '34', '36', '49'], r: 2, e: 'Cuadrados perfectos: 6² = 36.' },
    { p: 'Complete: 1, 1, 2, 3, 5, 8, ___', o: ['11', '12', '13', '16'], r: 2, e: 'Fibonacci: 5 + 8 = 13.' },
    { p: 'Complete: 3, 6, 11, 18, 27, ___', o: ['36', '38', '40', '45'], r: 1, e: 'n² + 2: 6² + 2 = 38 (diferencias 3, 5, 7, 9, 11).' },
    { p: 'Complete: 100, 95, 85, 70, 50, ___', o: ['20', '25', '30', '35'], r: 1, e: 'Se resta 5, 10, 15, 20, 25 → 50 − 25 = 25.' },
    { p: 'Complete: 1, 2, 6, 24, 120, ___', o: ['240', '600', '720', '840'], r: 2, e: 'Se multiplica por 2, 3, 4, 5, 6 → 120 × 6 = 720.' },
    { p: 'Complete: 4, 9, 19, 39, ___', o: ['59', '78', '79', '81'], r: 2, e: 'Regla ×2 + 1: 39 × 2 + 1 = 79.' },
    { p: 'Complete: 5, 10, 8, 16, 14, ___', o: ['12', '18', '28', '32'], r: 2, e: 'Alterna ×2 y −2: 14 × 2 = 28.' },
  ],
}
);
