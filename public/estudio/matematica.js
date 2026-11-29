/* Matemática (refuerzo) — no se evalúa para Medicina, pero sostiene el razonamiento numérico y los cálculos de Química. */
(window.ESTUDIO_TEMAS = window.ESTUDIO_TEMAS || []).push(
{
  id: 'mat-01', materia: 'mat', importancia: 'media',
  titulo: 'Números reales, potencias y radicales',
  subtemas: ['Propiedades algebraicas y de orden', 'Potenciación con exponente entero y racional', 'Raíz enésima y radicales', 'Operaciones combinadas', 'Intervalos', 'Valor absoluto y distancia'],
  niveles: {
    general: `
Los **números reales (ℝ)** incluyen naturales, enteros, racionales (fracciones) e irracionales (√2, π).
Herramientas clave: **leyes de los exponentes**, **radicales** (raíces), **intervalos** (conjuntos de números entre dos valores) y **valor absoluto** (distancia al cero).`,
    semi: `
### Conjuntos numéricos
ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ; los **irracionales** (𝕀) completan ℝ.

### Leyes de los exponentes
| Ley | Ejemplo |
|---|---|
| aᵐ · aⁿ = aᵐ⁺ⁿ | 2³ · 2² = 2⁵ = 32 |
| aᵐ ÷ aⁿ = aᵐ⁻ⁿ | 3⁵ ÷ 3² = 27 |
| (aᵐ)ⁿ = aᵐⁿ | (2²)³ = 64 |
| a⁰ = 1 | 7⁰ = 1 |
| a⁻ⁿ = 1/aⁿ | 2⁻³ = 1/8 |
| a^(m/n) = ⁿ√(aᵐ) | 8^(2/3) = 4 |

### Valor absoluto
|x| = x si x ≥ 0; |x| = −x si x < 0. Distancia entre a y b = |a − b|.`,
    detallado: `
### 1. Radicales
- √(a·b) = √a · √b → √50 = √25·√2 = **5√2**.
- Sumar radicales **semejantes**: 3√2 + 5√2 = 8√2.
- **Racionalizar**: 1/√2 = √2/2; 1/(√3 − 1) = (√3 + 1)/2.

### 2. Operaciones combinadas
Prioridad: paréntesis → potencias y raíces → multiplicación y división → suma y resta.
Ejemplo: 2 + 3 · 4² − √16 = 2 + 48 − 4 = **46**.

### 3. Intervalos
| Notación | Significado |
|---|---|
| [a, b] | a ≤ x ≤ b (cerrado) |
| (a, b) | a < x < b (abierto) |
| [a, b) | a ≤ x < b |
| (a, +∞) | x > a |
Operaciones: [1, 5] ∩ [3, 8] = **[3, 5]**; [1, 5] ∪ [3, 8] = [1, 8]; [1, 5] − [3, 8] = [1, 3).

### 4. Propiedades de orden
- Si a < b, entonces a + c < b + c.
- Si a < b y c > 0, entonces ac < bc.
- Si a < b y c < 0, entonces **ac > bc** (se **invierte** la desigualdad).

### 5. Ecuaciones con valor absoluto
|x − 3| = 5 → x − 3 = 5 o x − 3 = −5 → **x = 8 o x = −2**.
|x| < 4 → −4 < x < 4.`,
    muy: `
### Potencias de 10 y notación científica
Útil en Química: 6,022 × 10²³; 0,00052 = 5,2 × 10⁻⁴.
(3 × 10⁴)(2 × 10⁻²) = 6 × 10².

### Exponentes racionales
27^(2/3) = (∛27)² = 3² = **9**; 16^(−1/2) = 1/√16 = 1/4.

### Inecuaciones lineales
−2x + 6 > 0 → −2x > −6 → **x < 3** (se invierte al dividir por un negativo) → intervalo (−∞, 3).

### Inecuaciones con valor absoluto
- |x − 2| ≤ 3 → −3 ≤ x − 2 ≤ 3 → **[−1, 5]**.
- |x| > 2 → x < −2 o x > 2.

### Propiedades algebraicas
Conmutativa, asociativa, distributiva [a(b + c) = ab + ac], elemento neutro (0 en la suma, 1 en el producto), inverso aditivo (−a) y multiplicativo (1/a, con a ≠ 0).

>> Trampas: (1) (−2)² = 4 pero −2² = −4. (2) √(a + b) ≠ √a + √b. (3) Al multiplicar o dividir una desigualdad por un negativo, **se invierte**.`,
  },
  quiz: [
    { p: 'Simplifique: 2³ · 2⁴ ÷ 2⁵', o: ['2', '4', '8', '16'], r: 1, e: '2^(3+4−5) = 2² = 4.' },
    { p: '¿Cuánto es 8^(2/3)?', o: ['4', '16/3', '2', '64'], r: 0, e: '∛8 = 2 y 2² = 4.' },
    { p: 'Simplifique √50:', o: ['25√2', '5√2', '2√5', '10√5'], r: 1, e: '√50 = √(25·2) = 5√2.' },
    { p: 'La intersección de los intervalos [1, 5] y [3, 8] es:', o: ['[1, 8]', '[3, 5]', '(3, 5)', '[1, 3)'], r: 1, e: 'Los números que están en ambos: de 3 a 5, cerrado.' },
    { p: 'Las soluciones de |x − 3| = 5 son:', o: ['x = 8 únicamente', 'x = 8 y x = −2', 'x = −8 y x = 2', 'x = 2 y x = 8'], r: 1, e: 'x − 3 = 5 → 8; x − 3 = −5 → −2.' },
    { p: 'Resuelva: −2x + 6 > 0', o: ['x > 3', 'x < 3', 'x > −3', 'x < −3'], r: 1, e: '−2x > −6; al dividir por −2 se invierte: x < 3.' },
  ],
},
{
  id: 'mat-02', materia: 'mat', importancia: 'media',
  titulo: 'Ecuaciones, sistemas y geometría analítica',
  subtemas: ['Sistemas de ecuaciones lineales', 'Métodos de resolución', 'Ecuación de la recta y pendiente', 'Cónicas: circunferencia, parábola, elipse, hipérbola', 'Ecuaciones de segundo grado'],
  niveles: {
    general: `
- Un **sistema de ecuaciones** se resuelve por **sustitución, igualación, reducción** o **determinantes**.
- La **recta**: y = mx + b, donde **m** es la **pendiente**.
- La **ecuación cuadrática** ax² + bx + c = 0 se resuelve con la **fórmula general**.
- Las **cónicas** (circunferencia, parábola, elipse, hipérbola) tienen ecuaciones características.`,
    semi: `
### Fórmula general (cuadrática)
**x = [−b ± √(b² − 4ac)] / 2a**. El **discriminante** Δ = b² − 4ac indica:
- Δ > 0 → dos soluciones reales distintas.
- Δ = 0 → una solución (doble).
- Δ < 0 → no hay soluciones reales.

### Recta
- Pendiente entre dos puntos: **m = (y₂ − y₁)/(x₂ − x₁)**.
- Punto-pendiente: y − y₁ = m(x − x₁).
- Rectas **paralelas**: misma pendiente. **Perpendiculares**: m₁ · m₂ = −1.

### Cónicas (centro en el origen)
| Cónica | Ecuación |
|---|---|
| Circunferencia | x² + y² = r² |
| Parábola | y² = 4px o x² = 4py |
| Elipse | x²/a² + y²/b² = 1 |
| Hipérbola | x²/a² − y²/b² = 1 |`,
    detallado: `
### 1. Sistema 2×2 por reducción
x + y = 10; x − y = 4 → sumando: 2x = 14 → **x = 7**, y = 3.

### 2. Sistema 3×3
Se elimina una variable para obtener un sistema 2×2, o se usa la **regla de Cramer** con determinantes.
Tipos: **compatible determinado** (una solución), **compatible indeterminado** (infinitas), **incompatible** (ninguna).

### 3. Recta: ejemplos
- Por (1, 2) y (3, 8): m = (8 − 2)/(3 − 1) = **3** → y − 2 = 3(x − 1) → **y = 3x − 1**.
- Forma general: Ax + By + C = 0; pendiente m = −A/B.
- **Ecuación vectorial**: (x, y) = P₀ + t·v; **paramétrica**: x = x₀ + t·v₁, y = y₀ + t·v₂.

### 4. Cuadrática: ejemplo
x² − 5x + 6 = 0 → factorizando (x − 2)(x − 3) = 0 → **x = 2 o x = 3**.
Con la fórmula: Δ = 25 − 24 = 1 → x = (5 ± 1)/2.
Suma de raíces = −b/a = 5; producto = c/a = 6.

### 5. Circunferencia con centro (h, k)
(x − h)² + (y − k)² = r². Ejemplo: centro (2, −1), radio 3 → (x − 2)² + (y + 1)² = 9.`,
    muy: `
### Completar el cuadrado
x² + y² − 4x + 6y − 3 = 0 → (x − 2)² + (y + 3)² = 16 → centro (2, −3), radio 4.

### Distancia y punto medio
- d = √[(x₂ − x₁)² + (y₂ − y₁)²]. De (0, 0) a (3, 4): **5**.
- Punto medio = ((x₁ + x₂)/2, (y₁ + y₂)/2).

### Elipse e hipérbola
- Elipse: a > b; focos a distancia c con **c² = a² − b²**.
- Hipérbola: **c² = a² + b²**; asíntotas y = ±(b/a)x.

### Vértice de la parábola y = ax² + bx + c
x_v = −b/2a. Si a > 0 abre hacia arriba (mínimo); si a < 0, hacia abajo (máximo).

>> Trampas: (1) Δ < 0 → sin soluciones **reales**. (2) Perpendiculares: pendientes **inversas y de signo opuesto** (2 y −1/2). (3) En (x + 1)² el centro tiene coordenada −1.`,
  },
  quiz: [
    { p: 'Resuelva el sistema: x + y = 10; x − y = 4', o: ['x = 6, y = 4', 'x = 7, y = 3', 'x = 3, y = 7', 'x = 5, y = 5'], r: 1, e: 'Sumando: 2x = 14 → x = 7; y = 3.' },
    { p: '¿Cuál es la pendiente de la recta que pasa por (1, 2) y (3, 8)?', o: ['2', '3', '6', '1/3'], r: 1, e: 'm = (8 − 2)/(3 − 1) = 6/2 = 3.' },
    { p: 'Las soluciones de x² − 5x + 6 = 0 son:', o: ['x = −2 y x = −3', 'x = 2 y x = 3', 'x = 1 y x = 6', 'x = −1 y x = 6'], r: 1, e: '(x − 2)(x − 3) = 0.' },
    { p: 'Si el discriminante de una ecuación cuadrática es negativo, la ecuación:', o: ['Tiene dos soluciones reales', 'Tiene una solución doble', 'No tiene soluciones reales', 'Tiene infinitas soluciones'], r: 2, e: 'No existe la raíz cuadrada real de un número negativo.' },
    { p: 'La ecuación x² + y² = 25 representa una circunferencia de radio:', o: ['25', '5', '12,5', '√5'], r: 1, e: 'r² = 25 → r = 5, centro en el origen.' },
    { p: 'Dos rectas son perpendiculares si el producto de sus pendientes es:', o: ['0', '1', '−1', 'Igual'], r: 2, e: 'm₁ · m₂ = −1 (ejemplo: 2 y −1/2).' },
  ],
},
{
  id: 'mat-03', materia: 'mat', importancia: 'media',
  titulo: 'Funciones',
  subtemas: ['Funciones exponenciales y logarítmicas', 'Funciones racionales', 'Funciones inyectivas, sobreyectivas y biyectivas', 'Función cuadrática'],
  niveles: {
    general: `
Una **función** asigna a cada elemento del dominio **un único** valor. Tipos que se estudian:
- **Exponencial** (y = aˣ): crecimiento de bacterias, interés compuesto.
- **Logarítmica** (y = logₐ x): su inversa; base del pH.
- **Racional** (cociente de polinomios): tiene asíntotas.
- **Cuadrática** (y = ax² + bx + c): parábola.`,
    semi: `
### Logaritmos
logₐ x = y ⟺ aʸ = x.
- log(a·b) = log a + log b.
- log(a/b) = log a − log b.
- log(aⁿ) = n·log a.
- log 1 = 0; log₁₀ 10 = 1; log 100 = 2; log 0,001 = −3.

### Clasificación de funciones
- **Inyectiva**: elementos distintos tienen imágenes distintas.
- **Sobreyectiva**: todo elemento del codominio es imagen de alguien.
- **Biyectiva**: inyectiva y sobreyectiva a la vez → tiene **inversa**.

### Cuadrática
Vértice x = −b/2a; corta al eje x en las raíces; a > 0 abre hacia arriba.`,
    detallado: `
### 1. Exponencial
f(x) = aˣ con a > 0, a ≠ 1. Dominio ℝ; recorrido (0, +∞); corta al eje y en (0, 1).
- Si a > 1 → creciente; si 0 < a < 1 → decreciente.
- Ejemplo: una bacteria se duplica cada hora: N = N₀ · 2ᵗ. De 100 bacterias, en 5 h → 100 · 32 = **3 200**.
- Ecuación: 2ˣ = 32 → x = 5; 3ˣ⁺¹ = 81 → x + 1 = 4 → x = 3.

### 2. Logarítmica
f(x) = logₐ x. Dominio (0, +∞): **no existe el logaritmo de números negativos ni de cero**.
- log₂ 8 = 3 porque 2³ = 8.
- Relación con el pH: pH = −log[H⁺].

### 3. Racional
f(x) = P(x)/Q(x). **Asíntota vertical** donde Q(x) = 0. Ejemplo: f(x) = 1/(x − 2) → asíntota en x = 2; dominio ℝ − {2}.

### 4. Inyectiva, sobreyectiva, biyectiva
- f(x) = 2x + 1 (de ℝ en ℝ) → **biyectiva**.
- f(x) = x² (de ℝ en ℝ) → **no** es inyectiva (f(2) = f(−2) = 4) ni sobreyectiva (no hay negativos en el recorrido).

### 5. Cuadrática
f(x) = x² − 4x + 3 → vértice x = 2, y = −1 → **(2, −1)**; raíces 1 y 3; mínimo −1.`,
    muy: `
### Función inversa
Si f es biyectiva, f⁻¹ "deshace" a f. Para f(x) = 2x + 1: y = 2x + 1 → x = (y − 1)/2 → **f⁻¹(x) = (x − 1)/2**.
Las gráficas de f y f⁻¹ son simétricas respecto a la recta y = x. La exponencial y la logarítmica de la misma base son inversas.

### Cambio de base
logₐ x = log x / log a.

### Composición
(f ∘ g)(x) = f(g(x)). Si f(x) = x² y g(x) = x + 1 → f(g(x)) = (x + 1)².

### Dominio de funciones
- Raíz par: lo de dentro ≥ 0. √(x − 3) → x ≥ 3.
- Fracción: denominador ≠ 0.
- Logaritmo: argumento > 0.

>> Trampas: (1) log(a + b) ≠ log a + log b. (2) aˣ nunca es negativa ni cero. (3) x² de ℝ en ℝ **no** es inyectiva.`,
  },
  quiz: [
    { p: '¿Cuánto es log₂ 8?', o: ['2', '3', '4', '8'], r: 1, e: '2³ = 8, por lo tanto log₂ 8 = 3.' },
    { p: 'Resuelva: 3ˣ⁺¹ = 81', o: ['x = 2', 'x = 3', 'x = 4', 'x = 27'], r: 1, e: '81 = 3⁴ → x + 1 = 4 → x = 3.' },
    { p: 'Una función es biyectiva cuando es:', o: ['Solo inyectiva', 'Solo sobreyectiva', 'Inyectiva y sobreyectiva', 'Constante'], r: 2, e: 'Solo las biyectivas tienen función inversa.' },
    { p: 'El vértice de la parábola f(x) = x² − 4x + 3 es:', o: ['(2, −1)', '(−2, 15)', '(4, 3)', '(1, 0)'], r: 0, e: 'x = −b/2a = 2; f(2) = 4 − 8 + 3 = −1.' },
    { p: 'La función f(x) = 1/(x − 2) tiene una asíntota vertical en:', o: ['x = 0', 'x = 1', 'x = 2', 'x = −2'], r: 2, e: 'El denominador se anula en x = 2.' },
    { p: 'Una población de 100 bacterias se duplica cada hora. ¿Cuántas habrá a las 5 horas?', o: ['500', '1 000', '3 200', '1 600'], r: 2, e: 'N = 100 · 2⁵ = 100 · 32 = 3 200.' },
  ],
},
{
  id: 'mat-04', materia: 'mat', importancia: 'media',
  titulo: 'Matrices y determinantes',
  subtemas: ['Matrices: tipos y operaciones', 'Determinantes 2×2 y 3×3', 'Regla de Cramer'],
  niveles: {
    general: `
Una **matriz** es un arreglo rectangular de números en **filas y columnas** (orden m × n). Se pueden sumar, multiplicar por un número y multiplicar entre sí (si sus dimensiones lo permiten).
El **determinante** es un número asociado a una matriz **cuadrada**; sirve para saber si tiene inversa y para resolver sistemas (**regla de Cramer**).`,
    semi: `
### Tipos de matrices
Cuadrada · fila · columna · nula · **identidad** (1 en la diagonal, 0 fuera) · diagonal · triangular · **transpuesta** (filas ↔ columnas).

### Operaciones
- **Suma**: elemento a elemento (mismo orden).
- **Producto por escalar**: cada elemento por el número.
- **Producto de matrices**: A(m×n) · B(n×p) = C(m×p). Las columnas de A deben ser iguales a las filas de B. **No es conmutativo**.

### Determinante 2×2
|a b; c d| = **ad − bc**.`,
    detallado: `
### 1. Producto de matrices (ejemplo)
A = [1 2; 3 4], B = [5 6; 7 8]
- c₁₁ = 1·5 + 2·7 = 19; c₁₂ = 1·6 + 2·8 = 22
- c₂₁ = 3·5 + 4·7 = 43; c₂₂ = 3·6 + 4·8 = 50
→ AB = [19 22; 43 50].

### 2. Determinante 3×3 (regla de Sarrus)
Suma de los productos de las diagonales hacia la derecha menos los de las diagonales hacia la izquierda.
Ejemplo: |1 2 3; 0 1 4; 5 6 0| = (0 + 40 + 0) − (15 + 24 + 0) = 40 − 39 = **1**.

### 3. Regla de Cramer (2×2)
2x + y = 5; x − y = 1
- D = |2 1; 1 −1| = −2 − 1 = −3
- Dx = |5 1; 1 −1| = −5 − 1 = −6 → x = −6/−3 = **2**
- Dy = |2 5; 1 1| = 2 − 5 = −3 → y = **1**.

### 4. Matriz inversa (2×2)
A⁻¹ = (1/det A) · [d −b; −c a], solo si det A ≠ 0.`,
    muy: `
### Propiedades de los determinantes
- det(A·B) = det A · det B.
- det(Aᵀ) = det A.
- Si una fila es de ceros o dos filas son iguales → det = 0.
- Intercambiar dos filas cambia el signo.
- Multiplicar una fila por k multiplica el determinante por k.
- Si det A = 0, la matriz es **singular** (no tiene inversa) y el sistema asociado no tiene solución única.

### Dimensiones del producto
A (2×3) · B (3×4) → C (2×4). B · A **no** se puede (4 ≠ 2).

>> Trampas: (1) AB ≠ BA en general. (2) Solo las matrices **cuadradas** tienen determinante. (3) det 2×2 = ad − **bc** (no ab − cd).`,
  },
  quiz: [
    { p: '¿Cuál es el determinante de la matriz [3 2; 1 4]?', o: ['10', '14', '12', '5'], r: 0, e: 'ad − bc = 3·4 − 2·1 = 10.' },
    { p: 'Si A es de orden 2×3 y B es de orden 3×4, el producto AB es de orden:', o: ['2×4', '3×3', '4×2', 'No se puede multiplicar'], r: 0, e: 'Las dimensiones internas coinciden (3) y el resultado es 2×4.' },
    { p: 'Una matriz cuadrada no tiene inversa cuando:', o: ['Su determinante es 1', 'Su determinante es 0', 'Es la identidad', 'Es simétrica'], r: 1, e: 'Si det = 0 la matriz es singular.' },
    { p: 'Resuelva por Cramer: 2x + y = 5; x − y = 1. El valor de x es:', o: ['1', '2', '3', '−2'], r: 1, e: 'D = −3, Dx = −6 → x = 2 (y = 1).' },
    { p: 'La matriz identidad de orden 2 es:', o: ['[0 0; 0 0]', '[1 1; 1 1]', '[1 0; 0 1]', '[0 1; 1 0]'], r: 2, e: 'Unos en la diagonal principal y ceros fuera.' },
    { p: 'El producto de matrices en general:', o: ['Es conmutativo', 'No es conmutativo', 'Siempre da la identidad', 'Solo existe entre matrices 2×2'], r: 1, e: 'En general AB ≠ BA.' },
  ],
},
{
  id: 'mat-05', materia: 'mat', importancia: 'media',
  titulo: 'Probabilidad y técnicas de conteo',
  subtemas: ['Axiomas de probabilidad', 'Permutaciones y combinaciones', 'Eventos simples y compuestos', 'Variables aleatorias discretas'],
  niveles: {
    general: `
- **Técnicas de conteo**: principio multiplicativo, **permutaciones** (importa el orden) y **combinaciones** (no importa el orden).
- **Probabilidad**: número entre 0 y 1; se calcula con casos favorables / posibles o con las reglas de suma y producto.
- **Variable aleatoria discreta**: asigna un número a cada resultado (por ejemplo, número de caras al lanzar monedas) y tiene una **esperanza** (promedio).`,
    semi: `
### Principio multiplicativo
Si una acción tiene m formas y otra n, juntas tienen **m × n**. 3 camisas y 4 pantalones → 12 combinaciones.

### Factorial
n! = n·(n−1)·…·1. 5! = 120; 0! = 1.

### Fórmulas
- **Permutaciones** de n elementos: n!.
- **Variaciones** (permutaciones de n tomados de r): **nPr = n!/(n − r)!**.
- **Combinaciones**: **nCr = n!/[r!(n − r)!]**.

### Axiomas de probabilidad (Kolmogórov)
1. P(A) ≥ 0.
2. P(espacio muestral) = 1.
3. Si A y B son excluyentes: P(A ∪ B) = P(A) + P(B).`,
    detallado: `
### 1. ¿Importa el orden?
- **Sí** (podio, contraseña, cargos de presidente y secretario) → **permutación**.
- **No** (comité, grupo, mano de cartas) → **combinación**.

### 2. Ejemplos
- ¿De cuántas formas se ordenan 5 libros en un estante? 5! = **120**.
- ¿Cuántas formas hay de elegir presidente y secretario entre 6 personas? 6P2 = 6·5 = **30**.
- ¿Cuántos comités de 3 personas se forman con 6? 6C3 = 20.
- ¿Cuántos anagramas tiene la palabra CASA? 4!/2! = **12** (la A se repite).

### 3. Eventos compuestos
- **Unión (o)**: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
- **Intersección (y)** de independientes: P(A ∩ B) = P(A)·P(B).
- **Condicional**: P(A|B) = P(A ∩ B)/P(B).
Ejemplo: en una baraja inglesa (52), P(rey o corazón) = 4/52 + 13/52 − 1/52 = **16/52 = 4/13**.

### 4. Variable aleatoria discreta
X = número de caras al lanzar 2 monedas: valores 0, 1, 2 con probabilidades 1/4, 1/2, 1/4.
**Esperanza** E(X) = Σ x·P(x) = 0·¼ + 1·½ + 2·¼ = **1**.`,
    muy: `
### Combinaciones útiles
- nC0 = nCn = 1; nC1 = n; nCr = nC(n−r).
- Elegir 2 de 10: 10·9/2 = 45.

### Distribución binomial (idea)
n ensayos independientes con probabilidad p de éxito:
**P(X = k) = nCk · pᵏ · (1 − p)ⁿ⁻ᵏ**.
Probabilidad de exactamente 2 caras en 3 lanzamientos: 3C2 · (½)² · (½) = **3/8**.

### Permutaciones circulares
n objetos en un círculo: (n − 1)!. 5 personas en una mesa redonda → 4! = 24.

>> Trampas: (1) Si el orden **no** importa, usa combinaciones (dividir por r!). (2) 0! = 1. (3) En la unión, no olvides restar la intersección si los eventos no son excluyentes.`,
  },
  quiz: [
    { p: '¿De cuántas formas se pueden ordenar 5 libros distintos en un estante?', o: ['25', '60', '120', '5'], r: 2, e: '5! = 120.' },
    { p: '¿Cuántos comités de 3 personas se pueden formar con un grupo de 6?', o: ['18', '20', '120', '216'], r: 1, e: '6C3 = 6!/(3!·3!) = 20.' },
    { p: 'Entre 6 personas se elige un presidente y un secretario. ¿Cuántas formas hay?', o: ['12', '15', '30', '36'], r: 2, e: 'Importa el orden: 6P2 = 6 × 5 = 30.' },
    { p: '¿Cuánto vale 0!?', o: ['0', '1', 'No existe', 'Infinito'], r: 1, e: 'Por definición 0! = 1.' },
    { p: 'Con 3 camisas y 4 pantalones, ¿cuántas combinaciones de vestimenta hay?', o: ['7', '12', '24', '34'], r: 1, e: 'Principio multiplicativo: 3 × 4 = 12.' },
    { p: 'Se lanzan 2 monedas y X = número de caras. ¿Cuál es la esperanza E(X)?', o: ['0,5', '1', '1,5', '2'], r: 1, e: 'E(X) = 0·¼ + 1·½ + 2·¼ = 1.' },
  ],
}
);
