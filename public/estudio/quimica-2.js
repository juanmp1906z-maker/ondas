/* Química (unidades 5-9). Contenido original de Ondas. */
(window.ESTUDIO_TEMAS = window.ESTUDIO_TEMAS || []).push(
{
  id: 'qui-05', materia: 'qui', importancia: 'alta',
  titulo: 'Soluciones',
  subtemas: ['Solución y sus tipos', 'Unidades físicas: %m/m, %m/v, %v/v, ppm', 'Unidades químicas: molaridad, molalidad, normalidad', 'Diluciones'],
  niveles: {
    general: `
Una **solución** es una **mezcla homogénea** de un **soluto** (lo que se disuelve, en menor cantidad) y un **solvente** (el que disuelve; casi siempre **agua**, el "solvente universal").
Su **concentración** se expresa en unidades **físicas** (porcentajes, ppm) o **químicas** (molaridad, molalidad, normalidad).
Ejemplo médico: el **suero fisiológico** es NaCl al **0,9 % m/v**.`,
    semi: `
### Clasificación
- Por la cantidad de soluto: **diluida**, **concentrada**, **saturada** (máximo soluto que admite a esa temperatura) y **sobresaturada** (más del máximo; inestable).
- Por el estado: sólida (aleaciones como el bronce), líquida (agua con sal), gaseosa (aire).

### Fórmulas
| Unidad | Fórmula |
|---|---|
| % m/m | (g soluto ÷ g solución) × 100 |
| % m/v | (g soluto ÷ mL solución) × 100 |
| % v/v | (mL soluto ÷ mL solución) × 100 |
| ppm | mg soluto ÷ L solución (o kg) |
| **Molaridad (M)** | **mol soluto ÷ L solución** |
| Molalidad (m) | mol soluto ÷ kg solvente |
| Normalidad (N) | equivalentes ÷ L solución = M × θ |
| Dilución | **C₁V₁ = C₂V₂** |

Recuerda: **masa de solución = masa de soluto + masa de solvente**.`,
    detallado: `
### 1. Ejemplos de unidades físicas
- **% m/m**: 20 g de NaCl en **180 g de agua** → solución = 200 g → 20/200 × 100 = **10 %**.
- **% m/v**: 9 g de NaCl en 1 000 mL de solución → **0,9 %** (suero fisiológico).
- **% v/v**: 40 mL de alcohol en 100 mL de solución → **40 %** (grados alcohólicos).
- **ppm**: 2 mg de flúor en 1 L de agua → **2 ppm**.

### 2. Molaridad
**Ejemplo**: 4 g de NaOH (M = 40 g/mol) en 500 mL de solución.
- n = 4/40 = 0,1 mol; V = 0,5 L → **M = 0,2 mol/L**.

**¿Cuántos gramos de glucosa (180 g/mol) para 250 mL de una solución 0,2 M?**
- n = 0,2 × 0,25 = 0,05 mol → 0,05 × 180 = **9 g**.

### 3. Molalidad
2 mol de soluto en 500 g de agua → m = 2 / 0,5 = **4 mol/kg**. Se usa cuando cambia la temperatura (no depende del volumen).

### 4. Normalidad
**N = M × θ**, donde θ es:
- Ácidos: número de **H⁺** (H₂SO₄ → θ = 2).
- Bases: número de **OH⁻** (Ca(OH)₂ → θ = 2).
- Sales: carga total del catión (Al₂(SO₄)₃ → θ = 6).
Una solución de H₂SO₄ **1 M** es **2 N**.

### 5. Diluciones
Agregar solvente reduce la concentración pero **no cambia la cantidad de soluto**.
**Ejemplo**: ¿Qué volumen final se obtiene al diluir 100 mL de HCl 2 M hasta 0,5 M?
- 2 × 100 = 0,5 × V₂ → V₂ = **400 mL** (se agregan 300 mL de agua).

### 6. Solubilidad
- La mayoría de los **sólidos** se disuelven más al **subir la temperatura**.
- Los **gases** se disuelven **menos** al subir la temperatura y **más** al aumentar la presión (**ley de Henry**). Por eso una gaseosa caliente pierde el gas.
- "**Lo semejante disuelve a lo semejante**": solutos polares en solventes polares (sal en agua); apolares en apolares (grasa en gasolina).`,
    muy: `
### Propiedades coligativas
Dependen del **número de partículas** de soluto, no de su naturaleza:
1. **Descenso de la presión de vapor**.
2. **Aumento del punto de ebullición** (ebulloscopía): ΔTe = Ke · m.
3. **Descenso del punto de congelación** (crioscopía): ΔTc = Kc · m → por eso se echa **sal en carreteras con hielo** y se usa anticongelante.
4. **Presión osmótica**: π = M·R·T. Fundamental en medicina: los sueros deben ser **isotónicos** con la sangre.

Un soluto iónico (NaCl) produce **más partículas** (Na⁺ + Cl⁻) que uno molecular (glucosa) a la misma concentración → mayor efecto coligativo.

### Conversión entre unidades
**De % m/m a molaridad**: M = (% × densidad × 10) ÷ masa molar.
Ejemplo: HCl al 36 % con densidad 1,18 g/mL → M = (36 × 1,18 × 10) ÷ 36,5 ≈ **11,6 M**.

### Mezcla de soluciones del mismo soluto
C_final = (C₁V₁ + C₂V₂) ÷ (V₁ + V₂).
Ejemplo: 100 mL de NaCl 1 M + 300 mL de NaCl 0,2 M → (100 + 60) ÷ 400 = **0,4 M**.

### Electrolitos
- **Fuertes**: se disocian por completo (NaCl, HCl, NaOH) → conducen bien la electricidad.
- **Débiles**: se disocian parcialmente (ácido acético, NH₃).
- **No electrolitos**: no se disocian (azúcar, alcohol).

### Coloides y suspensiones (para diferenciar)
| | Solución | Coloide | Suspensión |
|---|---|---|---|
| Tamaño de partícula | < 1 nm | 1-1 000 nm | > 1 000 nm |
| ¿Sedimenta? | No | No | Sí |
| Efecto Tyndall | No | **Sí** | — |
| Ejemplo | Agua con sal | Leche, gelatina, niebla | Agua con arena |

>> Trampas: (1) En % m/m divide entre la masa de la **solución** (soluto + solvente), no solo del solvente. (2) La molaridad usa **litros de solución**; la molalidad, **kg de solvente**. (3) Al diluir, los **moles de soluto** se mantienen.`,
  },
  quiz: [
    { p: 'Se disuelven 20 g de NaCl en 180 g de agua. ¿Cuál es el % m/m?', o: ['10 %', '11,1 %', '20 %', '18 %'], r: 0, e: 'Masa de solución = 200 g → 20/200 × 100 = 10 %.' },
    { p: '¿Cuál es la molaridad de una solución con 4 g de NaOH (40 g/mol) en 500 mL de solución?', o: ['0,1 M', '0,2 M', '0,4 M', '2 M'], r: 1, e: 'n = 0,1 mol; V = 0,5 L → M = 0,2 mol/L.' },
    { p: 'El suero fisiológico tiene una concentración de NaCl de:', o: ['9 % m/v', '0,9 % m/v', '0,09 % m/v', '90 % m/v'], r: 1, e: '0,9 g de NaCl por cada 100 mL: solución isotónica con la sangre.' },
    { p: 'Se diluyen 100 mL de HCl 2 M hasta obtener una concentración 0,5 M. ¿Cuál es el volumen final?', o: ['200 mL', '250 mL', '400 mL', '50 mL'], r: 2, e: 'C₁V₁ = C₂V₂ → 2 × 100 = 0,5 × V₂ → V₂ = 400 mL.' },
    { p: 'Una solución de H₂SO₄ 1 M tiene una normalidad de:', o: ['0,5 N', '1 N', '2 N', '4 N'], r: 2, e: 'N = M × θ; el ácido sulfúrico libera 2 H⁺ → 2 N.' },
    { p: 'Una solución que contiene la máxima cantidad de soluto que puede disolver a una temperatura dada es:', o: ['Diluida', 'Concentrada', 'Saturada', 'Sobresaturada'], r: 2, e: 'Saturada: ha alcanzado su límite de solubilidad.' },
    { p: '¿Cuántos gramos de glucosa (180 g/mol) se necesitan para preparar 250 mL de solución 0,2 M?', o: ['4,5 g', '9 g', '18 g', '36 g'], r: 1, e: 'n = 0,2 × 0,25 = 0,05 mol → 0,05 × 180 = 9 g.' },
    { p: 'La solubilidad de los gases en agua:', o: ['Aumenta con la temperatura', 'Disminuye al aumentar la temperatura', 'No depende de la temperatura', 'Disminuye al aumentar la presión'], r: 1, e: 'Por eso una bebida gaseosa caliente pierde el gas.' },
    { p: 'La molalidad se define como:', o: ['Moles de soluto por litro de solución', 'Moles de soluto por kilogramo de solvente', 'Gramos de soluto por 100 mL', 'Equivalentes por litro'], r: 1, e: 'm = mol de soluto / kg de solvente.' },
    { p: 'Echar sal sobre una carretera congelada funciona por:', o: ['Aumento del punto de congelación', 'Descenso del punto de congelación (propiedad coligativa)', 'Una reacción de combustión', 'Efecto Tyndall'], r: 1, e: 'Las partículas de soluto bajan el punto de congelación del agua.' },
  ],
},
{
  id: 'qui-06', materia: 'qui', importancia: 'alta',
  titulo: 'Ácidos, bases, sales y pH',
  subtemas: ['Teorías ácido-base', 'pH y pOH', 'Neutralización', 'Valoración ácido-base', 'Amortiguadores'],
  niveles: {
    general: `
- **Ácidos**: sabor agrio, liberan **H⁺** en agua (HCl, jugo de limón).
- **Bases**: sabor amargo, tacto jabonoso, liberan **OH⁻** (NaOH, jabón).
- El **pH** mide la acidez: **< 7 ácido**, **= 7 neutro**, **> 7 básico** (escala 0-14).
- **Neutralización**: ácido + base → **sal + agua**.`,
    semi: `
### Teorías
| Teoría | Ácido | Base |
|---|---|---|
| **Arrhenius** | Libera H⁺ en agua | Libera OH⁻ en agua |
| **Brønsted-Lowry** | **Dona** protones (H⁺) | **Acepta** protones |
| **Lewis** | Acepta un par de electrones | Dona un par de electrones |

### Fórmulas
- **pH = −log [H⁺]** · **pOH = −log [OH⁻]**
- **pH + pOH = 14** (a 25 °C)
- [H⁺] = 10⁻³ M → **pH = 3**.

### Indicadores
- **Papel tornasol**: rojo en ácido, azul en base.
- **Fenolftaleína**: incolora en ácido, **rosada / fucsia** en base.

### Ácidos y bases fuertes
Ácidos: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄. Bases: NaOH, KOH, Ca(OH)₂.`,
    detallado: `
### 1. Propiedades
| Ácidos | Bases |
|---|---|
| Sabor agrio | Sabor amargo |
| Enrojecen el tornasol azul | Azulean el tornasol rojo |
| Reaccionan con metales liberando **H₂** | Tacto jabonoso |
| Reaccionan con carbonatos liberando CO₂ | Disuelven grasas |

### 2. Escala de pH (ejemplos)
| Sustancia | pH aproximado |
|---|---|
| Jugo gástrico | 1,5-2 |
| Jugo de limón | 2 |
| Vinagre | 3 |
| Café | 5 |
| Lluvia normal | 5,6 |
| Agua pura | **7** |
| **Sangre** | **7,35-7,45** |
| Agua de mar | 8 |
| Bicarbonato de sodio | 8,3 |
| Leche de magnesia | 10,5 |
| Lejía / cloro | 12-13 |

Cada unidad de pH representa un cambio de **10 veces** en [H⁺]: pH 3 es **10 veces** más ácido que pH 4 y **100 veces** más que pH 5.

### 3. Cálculos
- HCl 0,01 M (ácido fuerte, se disocia por completo): [H⁺] = 10⁻² → **pH = 2**.
- NaOH 0,001 M: [OH⁻] = 10⁻³ → pOH = 3 → **pH = 11**.
- Si pH = 4 → [H⁺] = 10⁻⁴ M y pOH = 10.

### 4. Pares conjugados (Brønsted-Lowry)
HCl + H₂O → Cl⁻ + H₃O⁺
- HCl (ácido) → Cl⁻ (su **base conjugada**).
- H₂O (base) → H₃O⁺ (su **ácido conjugado**).
El agua es **anfótera**: puede actuar como ácido o como base.

### 5. Neutralización y valoración
HCl + NaOH → NaCl + H₂O.
**Titulación**: se agrega una base de concentración conocida a un ácido hasta el **punto de equivalencia** (detectado con un indicador).
**Fórmula**: **Mₐ·Vₐ = M_b·V_b** (para ácido y base monopróticos) o, en general, **Nₐ·Vₐ = N_b·V_b**.
**Ejemplo**: ¿Qué volumen de NaOH 0,05 M neutraliza 25 mL de HCl 0,1 M?
0,1 × 25 = 0,05 × V → **V = 50 mL**.`,
    muy: `
### Ácidos débiles y constante de acidez
Los ácidos débiles se disocian **parcialmente**: CH₃COOH ⇌ CH₃COO⁻ + H⁺, con **Ka = [CH₃COO⁻][H⁺] / [CH₃COOH]**. Menor Ka → ácido más débil. Ejemplos de débiles: ácido acético (vinagre), carbónico, cítrico; base débil: amoníaco.

### Amortiguadores (buffers)
Mezcla de un **ácido débil y su sal** (o base débil y su sal) que **resiste cambios de pH**.
- **Sangre**: sistema **ácido carbónico / bicarbonato** (H₂CO₃ / HCO₃⁻).
- Si el pH de la sangre baja de 7,35 → **acidosis**; si sube de 7,45 → **alcalosis**.
- Hiperventilar elimina CO₂ → puede causar alcalosis respiratoria.

### Sales: hidrólisis
- Ácido fuerte + base fuerte → sal **neutra** (NaCl, pH 7).
- Ácido fuerte + base débil → sal **ácida** (NH₄Cl).
- Ácido débil + base fuerte → sal **básica** (NaHCO₃, CH₃COONa).

### Aplicaciones
- **Antiácidos**: Mg(OH)₂ (leche de magnesia), Al(OH)₃, NaHCO₃ neutralizan el exceso de HCl del estómago.
- **Lluvia ácida**: pH < 5,6 por SO₂ y NOₓ que forman H₂SO₄ y HNO₃.
- Suelos ácidos se corrigen con **cal** (CaCO₃ o Ca(OH)₂).
- Las picaduras de hormiga contienen **ácido fórmico**; se alivian con una base suave.

### Kw del agua
**Kw = [H⁺][OH⁻] = 1 × 10⁻¹⁴** a 25 °C. En agua pura [H⁺] = [OH⁻] = 10⁻⁷ → pH 7.

>> Trampas: (1) Menor pH = **más ácido**. (2) La fenolftaleína es **incolora** en medio ácido. (3) Una diferencia de 2 unidades de pH = **100 veces** de diferencia en [H⁺]. (4) pH + pOH = 14.`,
  },
  quiz: [
    { p: 'Una solución con pH = 3 es:', o: ['Básica', 'Neutra', 'Ácida', 'Anfótera'], r: 2, e: 'pH menor que 7 indica medio ácido.' },
    { p: 'Según Brønsted-Lowry, un ácido es una sustancia que:', o: ['Acepta protones', 'Dona protones (H⁺)', 'Libera OH⁻', 'Dona pares de electrones'], r: 1, e: 'Ácido = donador de H⁺; base = aceptor de H⁺.' },
    { p: '¿Cuál es el pH de una solución de HCl 0,01 M?', o: ['1', '2', '12', '0,01'], r: 1, e: '[H⁺] = 10⁻² → pH = −log 10⁻² = 2.' },
    { p: 'Si una solución tiene pOH = 4, su pH es:', o: ['4', '7', '10', '14'], r: 2, e: 'pH = 14 − 4 = 10 (básica).' },
    { p: 'La fenolftaleína en una solución básica toma color:', o: ['Incoloro', 'Rojo', 'Rosado / fucsia', 'Azul'], r: 2, e: 'Es incolora en ácido y rosada-fucsia en medio básico.' },
    { p: 'El producto de una reacción de neutralización entre HCl y NaOH es:', o: ['NaCl + H₂', 'NaCl + H₂O', 'NaOH + Cl₂', 'HCl + Na'], r: 1, e: 'Ácido + base → sal + agua.' },
    { p: '¿Qué volumen de NaOH 0,05 M se necesita para neutralizar 25 mL de HCl 0,1 M?', o: ['12,5 mL', '25 mL', '50 mL', '100 mL'], r: 2, e: '0,1 × 25 = 0,05 × V → V = 50 mL.' },
    { p: 'El pH normal de la sangre humana es aproximadamente:', o: ['6,0-6,5', '7,35-7,45', '8,0-8,5', '1,5-2,0'], r: 1, e: 'Ligeramente básico; lo regula el sistema bicarbonato.' },
    { p: 'Una solución de pH 3 comparada con una de pH 5 es:', o: ['2 veces más ácida', '10 veces más ácida', '100 veces más ácida', 'Menos ácida'], r: 2, e: 'Cada unidad de pH es un factor de 10: dos unidades = 100 veces.' },
    { p: 'El principal sistema amortiguador de la sangre es:', o: ['HCl / NaCl', 'Ácido carbónico / bicarbonato', 'NaOH / H₂O', 'Ácido sulfúrico / sulfato'], r: 1, e: 'H₂CO₃ / HCO₃⁻ mantiene el pH sanguíneo entre 7,35 y 7,45.' },
  ],
},
{
  id: 'qui-07', materia: 'qui', importancia: 'media',
  titulo: 'Estado gaseoso de la materia',
  subtemas: ['Propiedades de los gases', 'Leyes de los gases', 'Gas ideal', 'Estequiometría de gases'],
  niveles: {
    general: `
Los **gases** no tienen forma ni volumen propios, se **comprimen** y se **expanden** con facilidad. Su comportamiento depende de cuatro variables: **presión (P), volumen (V), temperatura (T) y cantidad (n)**.
Las leyes de los gases relacionan esas variables; la más completa es la del **gas ideal: PV = nRT**.
⚠️ La temperatura **siempre en kelvin** (K = °C + 273).`,
    semi: `
### Leyes
| Ley | Constante | Relación | Fórmula |
|---|---|---|---|
| **Boyle** | T | P y V **inversas** | P₁V₁ = P₂V₂ |
| **Charles** | P | V y T **directas** | V₁/T₁ = V₂/T₂ |
| **Gay-Lussac** | V | P y T **directas** | P₁/T₁ = P₂/T₂ |
| **Combinada** | n | — | P₁V₁/T₁ = P₂V₂/T₂ |
| **Avogadro** | P y T | V y n directas | V₁/n₁ = V₂/n₂ |
| **Gas ideal** | — | — | **PV = nRT** |

### Datos clave
- **R = 0,082 atm·L/(mol·K)**.
- **Condiciones normales (CN)**: 0 °C (273 K) y 1 atm → 1 mol ocupa **22,4 L**.
- **1 atm = 760 mmHg = 760 torr = 101,3 kPa**.`,
    detallado: `
### 1. Teoría cinético-molecular (gas ideal)
- Las partículas están muy separadas y se mueven al azar en línea recta.
- Sus choques son **elásticos**.
- No hay fuerzas de atracción entre ellas.
- La **energía cinética promedio** es proporcional a la **temperatura absoluta**.

### 2. Ejercicios resueltos
**Boyle**: un gas ocupa 4 L a 1 atm. Si la presión sube a 2 atm (T constante): V₂ = 1 × 4 / 2 = **2 L**.
**Charles**: 2 L a 27 °C (300 K) se calienta a 327 °C (600 K): V₂ = 2 × 600 / 300 = **4 L**.
**Gay-Lussac**: una lata a 1 atm y 300 K se calienta a 450 K: P₂ = 1 × 450 / 300 = **1,5 atm** (por eso no se deben calentar aerosoles).
**Gas ideal**: ¿cuántos moles hay en 11,2 L a 2 atm y 273 K?
n = PV / RT = (2 × 11,2) / (0,082 × 273) ≈ 22,4 / 22,4 = **1 mol**.

### 3. Ley de Dalton de las presiones parciales
**P_total = P₁ + P₂ + P₃ …**
Una mezcla con O₂ a 0,5 atm y N₂ a 1 atm tiene P_total = **1,5 atm**.
Presión parcial = fracción molar × P_total. El aire tiene ~21 % de O₂: a 1 atm, P(O₂) ≈ 0,21 atm.

### 4. Ley de Graham (difusión y efusión)
La velocidad de difusión es **inversamente proporcional a la raíz cuadrada de la masa molar**: los gases ligeros se difunden más rápido. v(H₂)/v(O₂) = √(32/2) = **4**.

### 5. Aplicaciones en el cuerpo y la vida diaria
- **Respiración (Boyle)**: al bajar el diafragma aumenta el volumen del tórax → baja la presión → entra el aire.
- **Olla de presión (Gay-Lussac)**: más presión → el agua hierve a mayor temperatura.
- **Globo al sol (Charles)**: se dilata.
- **Buceo**: al bajar aumenta la presión y los gases se disuelven más en la sangre (descompresión).`,
    muy: `
### Conversiones obligatorias
- **Temperatura**: K = °C + 273. ¡Nunca uses °C en las leyes de los gases!
- **Presión**: 1 atm = 760 mmHg = 101 325 Pa.
- **Volumen**: 1 L = 1 000 mL = 1 dm³; 1 m³ = 1 000 L.

### Densidad y masa molar de un gas
**d = PM / RT** (con M = masa molar).
Ejemplo: densidad del CO₂ (44 g/mol) en CN = 44 / 22,4 ≈ **1,96 g/L**. Es más denso que el aire (~1,29 g/L): por eso se acumula en zonas bajas.
Para hallar la masa molar: **M = dRT / P**.

### Estequiometría con gases
2H₂ + O₂ → 2H₂O. ¿Cuántos litros de O₂ (CN) reaccionan con 4 g de H₂?
- 4 g H₂ = 2 mol → 1 mol de O₂ → **22,4 L**.

### Gases reales
Se desvían del comportamiento ideal a **alta presión** y **baja temperatura**, porque las partículas ocupan volumen y se atraen (ecuación de **Van der Waals**). Los gases se comportan casi como ideales a **baja presión y alta temperatura**.

### Fracción molar
Xₐ = nₐ / n_total; la suma de fracciones molares es 1.

### Altura y presión
A mayor altitud hay **menor presión atmosférica** (Quito, a 2 850 m, ≈ 0,72 atm), por lo que el agua hierve a menos de 100 °C y hay menos O₂ disponible para respirar.

>> Trampas: (1) Boyle es una relación **inversa**; Charles y Gay-Lussac son **directas**. (2) Si no conviertes a kelvin, el resultado será incorrecto. (3) 22,4 L es solo para 1 mol en **CN**.`,
  },
  quiz: [
    { p: 'Un gas ocupa 4 L a 1 atm. Si la presión aumenta a 2 atm a temperatura constante, su volumen será:', o: ['8 L', '2 L', '4 L', '1 L'], r: 1, e: 'Boyle: P₁V₁ = P₂V₂ → V₂ = 4/2 = 2 L.' },
    { p: 'Un gas ocupa 2 L a 300 K. Si se calienta a 600 K a presión constante, su volumen será:', o: ['1 L', '2 L', '4 L', '6 L'], r: 2, e: 'Charles: V₂ = 2 × 600/300 = 4 L.' },
    { p: 'La ley de Boyle establece que, a temperatura constante:', o: ['El volumen es directamente proporcional a la presión', 'El volumen es inversamente proporcional a la presión', 'La presión es proporcional a la temperatura', 'El volumen es proporcional a los moles'], r: 1, e: 'P × V = constante: si una sube, la otra baja.' },
    { p: '¿Cuál es el valor de la constante R en atm·L/(mol·K)?', o: ['8,314', '0,082', '22,4', '760'], r: 1, e: 'R = 0,082 atm·L/(mol·K) (8,314 J/(mol·K) en el SI).' },
    { p: '25 °C equivalen a:', o: ['248 K', '273 K', '298 K', '25 K'], r: 2, e: 'K = 25 + 273 = 298 K.' },
    { p: 'En una mezcla de gases, la presión parcial del O₂ es 0,5 atm y la del N₂ es 1 atm. La presión total es:', o: ['0,5 atm', '1 atm', '1,5 atm', '2 atm'], r: 2, e: 'Ley de Dalton: P_total = 0,5 + 1 = 1,5 atm.' },
    { p: 'Una lata de aerosol a 1 atm y 300 K se calienta hasta 450 K a volumen constante. Su presión será:', o: ['0,67 atm', '1 atm', '1,5 atm', '4,5 atm'], r: 2, e: 'Gay-Lussac: P₂ = 1 × 450/300 = 1,5 atm.' },
    { p: '¿Cuántos moles de gas hay en 44,8 L medidos en condiciones normales?', o: ['1 mol', '2 mol', '0,5 mol', '4 mol'], r: 1, e: '44,8 / 22,4 = 2 mol.' },
    { p: 'La inspiración pulmonar se explica principalmente por la ley de:', o: ['Charles', 'Gay-Lussac', 'Boyle', 'Graham'], r: 2, e: 'Al aumentar el volumen torácico baja la presión y entra el aire (P y V inversas).' },
    { p: 'Los gases reales se comportan como ideales en condiciones de:', o: ['Alta presión y baja temperatura', 'Baja presión y alta temperatura', 'Alta presión y alta temperatura', 'Baja presión y baja temperatura'], r: 1, e: 'Así las partículas están más separadas y las atracciones son despreciables.' },
  ],
},
{
  id: 'qui-08', materia: 'qui', importancia: 'alta',
  titulo: 'Química orgánica',
  subtemas: ['El carbono y los hidrocarburos', 'Hidrocarburos de cadena cerrada y aromáticos', 'Compuestos oxigenados', 'Compuestos nitrogenados', 'Química del petróleo y polímeros'],
  niveles: {
    general: `
La **química orgánica** estudia los compuestos del **carbono** (salvo CO, CO₂, carbonatos y cianuros). El carbono es **tetravalente** (forma 4 enlaces) y puede unirse consigo mismo formando largas cadenas.
- **Hidrocarburos** (solo C e H): alcanos (enlace simple), alquenos (doble), alquinos (triple) y aromáticos (benceno).
- **Grupos funcionales**: alcoholes (–OH), aldehídos, cetonas, ácidos carboxílicos (–COOH), ésteres, aminas, amidas.
- El **petróleo** es una mezcla de hidrocarburos de la que se obtienen combustibles y **plásticos**.`,
    semi: `
### Prefijos (número de carbonos)
1 **met** · 2 **et** · 3 **prop** · 4 **but** · 5 **pent** · 6 **hex** · 7 **hept** · 8 **oct** · 9 **non** · 10 **dec**.

### Hidrocarburos
| Tipo | Enlace | Fórmula general | Sufijo | Ejemplo |
|---|---|---|---|---|
| Alcano | Simple | CₙH₂ₙ₊₂ | -ano | CH₄ metano, C₃H₈ propano |
| Alqueno | Doble | CₙH₂ₙ | -eno | C₂H₄ eteno (etileno) |
| Alquino | Triple | CₙH₂ₙ₋₂ | -ino | C₂H₂ etino (acetileno) |
| Cicloalcano | Simple, cerrado | CₙH₂ₙ | ciclo-…-ano | Ciclohexano |
| Aromático | Anillo bencénico | — | — | C₆H₆ benceno |

### Grupos funcionales
| Función | Grupo | Sufijo | Ejemplo |
|---|---|---|---|
| Alcohol | –OH | **-ol** | Etanol |
| Éter | R–O–R' | éter | Éter dietílico |
| Aldehído | –CHO | **-al** | Metanal (formol) |
| Cetona | R–CO–R' | **-ona** | Propanona (acetona) |
| Ácido carboxílico | –COOH | ácido **-oico** | Ácido etanoico (acético) |
| Éster | R–COO–R' | **-ato de -ilo** | Etanoato de etilo |
| Amina | –NH₂ | **-amina** | Metilamina |
| Amida | –CONH₂ | **-amida** | Etanamida; urea |`,
    detallado: `
### 1. El átomo de carbono
- Z = 6; configuración 1s² 2s² 2p² → **4 electrones de valencia** → **tetravalente**.
- **Hibridación**: sp³ (enlaces simples, geometría tetraédrica, 109,5°), sp² (doble, trigonal plana, 120°), sp (triple, lineal, 180°).
- **Wöhler (1828)** sintetizó **urea** a partir de una sustancia inorgánica: fin de la teoría vitalista.
- Tipos de carbono: **primario** (unido a 1 C), secundario (2), terciario (3), cuaternario (4).

### 2. Nomenclatura IUPAC de hidrocarburos (pasos)
1. Elige la **cadena más larga** (que contenga los enlaces múltiples).
2. Numera desde el extremo que dé el **número más bajo** al enlace múltiple (o a los sustituyentes).
3. Nombra los radicales en **orden alfabético** con su posición (metil, etil…).
Ejemplos:
- CH₃–CH(CH₃)–CH₃ → **2-metilpropano**.
- CH₂=CH–CH₂–CH₃ → **1-buteno** (but-1-eno).
- CH≡C–CH₃ → **propino**.

### 3. Hidrocarburos aromáticos
- **Benceno (C₆H₆)**: anillo de 6 C con electrones deslocalizados (**resonancia**, Kekulé).
- Derivados: **tolueno** (metilbenceno), **fenol** (–OH en el anillo), **anilina** (–NH₂), **naftaleno** (dos anillos, naftalina).
- Posiciones en bencenos disustituidos: **orto (1,2)**, **meta (1,3)** y **para (1,4)**.

### 4. Compuestos oxigenados
- **Alcoholes**: metanol (tóxico, causa ceguera), **etanol** (bebidas, antiséptico al 70 %), glicerol (glicerina). Primarios, secundarios y terciarios.
- **Aldehídos**: **formaldehído** (metanal; en solución = **formol**, conserva tejidos).
- **Cetonas**: **acetona** (propanona; quitaesmalte). En la diabetes descompensada se forman cuerpos cetónicos.
- **Ácidos carboxílicos**: ácido **acético** (vinagre), **fórmico** (hormigas), cítrico (limón), láctico (músculo).
- **Ésteres**: aromas de frutas y flores; se forman por **esterificación**: ácido + alcohol → éster + agua.
- **Éteres**: el éter dietílico se usó como anestésico.

### 5. Compuestos nitrogenados
- **Aminas**: derivan del amoníaco (primarias R–NH₂, secundarias, terciarias). Olor a pescado.
- **Amidas**: la **urea** (diamida del ácido carbónico) es el desecho nitrogenado humano.
- **Nitrilos** (–C≡N) y **nitrocompuestos** (–NO₂, como el TNT).
- Los **aminoácidos** tienen grupo amino y grupo carboxilo.

### 6. Petróleo
Mezcla de hidrocarburos formada por la descomposición de materia orgánica marina durante millones de años. Se separa por **destilación fraccionada** (por puntos de ebullición):
**gases (metano, propano, butano = GLP)** → **gasolina** → **queroseno** → **diésel** → aceites lubricantes → **asfalto** (residuo).
El **craqueo** rompe moléculas grandes en otras más pequeñas para obtener más gasolina. El **octanaje** mide la calidad antidetonante de la gasolina.`,
    muy: `
### Isomería
Compuestos con la **misma fórmula molecular** pero distinta estructura.
- **De cadena**: butano y 2-metilpropano (C₄H₁₀).
- **De posición**: 1-propanol y 2-propanol.
- **De función**: etanol (CH₃CH₂OH) y éter dimetílico (CH₃OCH₃), ambos C₂H₆O.
- **Geométrica (cis-trans)**: en alquenos con sustituyentes distintos en cada carbono del doble enlace.
- **Óptica**: carbono **quiral** (unido a 4 grupos distintos); los enantiómeros desvían la luz polarizada.

### Reacciones orgánicas básicas
| Reacción | Ejemplo |
|---|---|
| **Combustión** | CH₄ + 2O₂ → CO₂ + 2H₂O |
| **Sustitución** (alcanos, aromáticos) | CH₄ + Cl₂ → CH₃Cl + HCl (con luz) |
| **Adición** (alquenos, alquinos) | CH₂=CH₂ + H₂ → CH₃–CH₃ |
| **Esterificación** | Ácido + alcohol → éster + agua |
| **Saponificación** | Grasa + NaOH → jabón + glicerina |
| **Polimerización** | n CH₂=CH₂ → (–CH₂–CH₂–)ₙ polietileno |

### Polímeros
- **Monómero**: unidad que se repite.
- **De adición**: polietileno (bolsas), **PVC** (tuberías), poliestireno (espumaflex), **teflón**.
- **De condensación** (liberan agua): **nailon**, poliéster (**PET**, botellas), baquelita.
- **Naturales**: celulosa, almidón, proteínas, caucho, **ADN**.

### Impacto ambiental del petróleo y los plásticos
- Derrames que afectan ríos y suelos (Amazonía ecuatoriana).
- Combustión: CO₂ (efecto invernadero), CO (tóxico), SO₂ y NOₓ (lluvia ácida).
- Plásticos no biodegradables → **microplásticos** en océanos.
- Alternativas: biocombustibles, plásticos biodegradables, reciclaje.

### Síntesis orgánica y medicina
- **Ácido acetilsalicílico (aspirina)**: se sintetiza a partir del ácido salicílico (presente en el sauce).
- **Paracetamol**, **penicilinas** semisintéticas, anestésicos locales.
- La química orgánica es la base de la **farmacología**.

>> Trampas: (1) **-ol** = alcohol; **-al** = aldehído; **-ona** = cetona. (2) Los alquenos tienen fórmula CₙH₂ₙ, igual que los cicloalcanos (son isómeros). (3) El etileno (eteno) es un alqueno; el acetileno (etino), un alquino. (4) El **metanol** es tóxico; el **etanol** es el de las bebidas.`,
  },
  quiz: [
    { p: '¿Cuántos enlaces puede formar el átomo de carbono?', o: ['2', '3', '4', '6'], r: 2, e: 'Tiene 4 electrones de valencia: es tetravalente.' },
    { p: 'La fórmula general CₙH₂ₙ₊₂ corresponde a los:', o: ['Alquenos', 'Alquinos', 'Alcanos', 'Aromáticos'], r: 2, e: 'Los alcanos son hidrocarburos saturados (solo enlaces simples).' },
    { p: 'El compuesto CH₃–CH₂–OH es un:', o: ['Aldehído', 'Alcohol (etanol)', 'Ácido carboxílico', 'Éter'], r: 1, e: 'Tiene el grupo –OH en un carbono saturado: etanol.' },
    { p: 'La acetona (propanona) pertenece a la función:', o: ['Aldehído', 'Cetona', 'Éster', 'Amina'], r: 1, e: 'El grupo carbonilo está en un carbono intermedio: cetona (-ona).' },
    { p: 'El vinagre contiene principalmente:', o: ['Ácido fórmico', 'Ácido acético (etanoico)', 'Ácido cítrico', 'Ácido láctico'], r: 1, e: 'El vinagre es una solución de ácido acético al 4-5 %.' },
    { p: 'La reacción entre un ácido carboxílico y un alcohol produce:', o: ['Un éter y agua', 'Un éster y agua', 'Una amina', 'Un alqueno'], r: 1, e: 'Esterificación: ácido + alcohol → éster + agua (aromas de frutas).' },
    { p: 'El grupo funcional –NH₂ caracteriza a las:', o: ['Amidas', 'Aminas', 'Cetonas', 'Alcoholes'], r: 1, e: 'Las aminas derivan del amoníaco; las amidas tienen –CONH₂.' },
    { p: 'El proceso que separa el petróleo en gasolina, queroseno, diésel, etc., se llama:', o: ['Craqueo', 'Destilación fraccionada', 'Polimerización', 'Saponificación'], r: 1, e: 'Separa los componentes según sus puntos de ebullición.' },
    { p: 'El polietileno, usado en bolsas plásticas, se obtiene por polimerización del:', o: ['Metano', 'Etileno (eteno)', 'Benceno', 'Etanol'], r: 1, e: 'Es un polímero de adición de unidades de eteno.' },
    { p: '¿Qué científico sintetizó urea en 1828 y derrumbó la teoría vitalista?', o: ['Lavoisier', 'Kekulé', 'Wöhler', 'Mendeléiev'], r: 2, e: 'Wöhler obtuvo urea (orgánica) a partir de cianato de amonio (inorgánico).' },
  ],
},
{
  id: 'qui-09', materia: 'qui', importancia: 'alta',
  titulo: 'Introducción a la bioquímica',
  subtemas: ['Bioelementos y agua', 'Carbohidratos', 'Lípidos', 'Aminoácidos', 'Proteínas y enzimas'],
  niveles: {
    general: `
La **bioquímica** estudia las moléculas de los seres vivos (**biomoléculas**):
- **Carbohidratos**: energía rápida (glucosa) y estructura (celulosa).
- **Lípidos**: reserva de energía, membranas y hormonas.
- **Proteínas**: formadas por **aminoácidos** unidos por **enlaces peptídicos**; son enzimas, anticuerpos, hormonas y estructura.
- **Ácidos nucleicos**: ADN y ARN (información genética).`,
    semi: `
### Bioelementos
- **Primarios** (~96 %): **C, H, O, N, P, S**.
- **Secundarios**: Ca, Na, K, Mg, Cl, Fe.
- **Oligoelementos** (en trazas): Fe, I, F, Zn, Cu, Co.

### Carbohidratos (glúcidos)
| Tipo | Ejemplos | Dato |
|---|---|---|
| Monosacáridos | **Glucosa**, fructosa, galactosa, ribosa | No se hidrolizan |
| Disacáridos | **Sacarosa** (glu + fru), **lactosa** (glu + gal), **maltosa** (glu + glu) | Enlace O-glucosídico |
| Polisacáridos | **Almidón** (reserva vegetal), **glucógeno** (reserva animal), **celulosa** (estructural), quitina | Polímeros de monosacáridos |

### Lípidos
Grasas y aceites (**triglicéridos** = glicerol + 3 ácidos grasos), **fosfolípidos** (membranas), **esteroides** (colesterol, hormonas sexuales), ceras.

### Proteínas
Aminoácidos (20) unidos por **enlace peptídico**. Niveles: primario, secundario, terciario, cuaternario.`,
    detallado: `
### 1. El agua
- Molécula **polar** con **puentes de hidrógeno**.
- **Disolvente universal**, alto **calor específico** (regula la temperatura), alta tensión superficial.
- Constituye ~**60-70 %** del cuerpo humano.

### 2. Carbohidratos a detalle
- Fórmula general aproximada (CH₂O)ₙ; aportan **4 kcal/g**.
- **Glucosa** (C₆H₁₂O₆): aldohexosa; principal combustible celular. **Fructosa**: cetohexosa (frutas, miel).
- **Ribosa** (ARN) y **desoxirribosa** (ADN): pentosas.
- **Lactosa**: azúcar de la leche; la **intolerancia** se debe a la falta de la enzima **lactasa**.
- **Almidón**: amilosa + amilopectina; en papa, arroz, maíz.
- **Glucógeno**: muy ramificado; se almacena en **hígado y músculos**.
- **Celulosa**: enlaces **β** que los humanos **no podemos digerir** → es la **fibra** dietética.
- **Quitina**: exoesqueleto de artrópodos y pared de hongos.

### 3. Lípidos a detalle
- Insolubles en agua; aportan **9 kcal/g**.
- **Ácidos grasos saturados**: sin dobles enlaces; sólidos a temperatura ambiente (grasas animales, manteca).
- **Insaturados**: con dobles enlaces; líquidos (aceites vegetales); **omega-3** y **omega-6** son esenciales.
- **Triglicéridos**: reserva energética en el tejido adiposo. Con una base fuerte (NaOH) se **saponifican** → jabón + glicerina.
- **Fosfolípidos**: **anfipáticos** (cabeza polar, colas apolares) → forman la **bicapa** de las membranas.
- **Esteroides**: **colesterol** (membranas, precursor de hormonas y vitamina D), testosterona, estrógenos, cortisol.

### 4. Aminoácidos
- Estructura: un carbono central unido a un **grupo amino (–NH₂)**, un **grupo carboxilo (–COOH)**, un H y un **radical R** (que los diferencia).
- **20 aminoácidos** forman las proteínas; **9 son esenciales** en adultos (debemos obtenerlos de la dieta): fenilalanina, valina, treonina, triptófano, isoleucina, metionina, histidina, leucina y lisina.
- Son **anfóteros** (actúan como ácido o base).
- **Enlace peptídico**: entre el –COOH de un aminoácido y el –NH₂ del siguiente; se libera **agua** (condensación).

### 5. Estructura de las proteínas
| Nivel | Descripción |
|---|---|
| **Primaria** | **Secuencia** de aminoácidos |
| **Secundaria** | Plegamiento local: **α-hélice** y **lámina β** (puentes de H) |
| **Terciaria** | Forma tridimensional completa |
| **Cuaternaria** | Unión de varias cadenas (la **hemoglobina** tiene 4) |
**Desnaturalización**: el calor, cambios de pH o alcohol destruyen las estructuras 2.ª, 3.ª y 4.ª (no la primaria) y la proteína pierde su función (cocinar un huevo).

### 6. Funciones de las proteínas
| Función | Ejemplo |
|---|---|
| Enzimática | Amilasa, pepsina, lipasa |
| Estructural | **Colágeno** (piel, tendones), queratina (pelo, uñas) |
| Transporte | **Hemoglobina** (O₂), albúmina |
| Defensa | **Anticuerpos** |
| Hormonal | **Insulina**, hormona del crecimiento |
| Contráctil | **Actina y miosina** |
| Reserva | Caseína (leche), ovoalbúmina (huevo) |`,
    muy: `
### Enzimas a fondo
- Son **catalizadores biológicos** (casi todas proteínas); aceleran reacciones **disminuyendo la energía de activación** y **no se consumen**.
- **Sitio activo**: región donde se une el **sustrato**.
- **Modelo llave-cerradura** (Fischer) y **ajuste inducido** (Koshland).
- Son **específicas** y dependen de la **temperatura** (óptimo ~37 °C en humanos) y del **pH** (pepsina óptima en pH ~2; tripsina en pH ~8).
- Nombres terminados en **-asa**: lactasa, lipasa, ADN polimerasa.
- **Cofactores**: iones metálicos (Mg²⁺, Zn²⁺) o **coenzimas** (muchas derivan de vitaminas del complejo B).

### Prueba de identificación de biomoléculas
| Prueba | Detecta | Resultado positivo |
|---|---|---|
| **Lugol** (yodo) | Almidón | Azul-violeta oscuro |
| **Benedict / Fehling** | Azúcares reductores (glucosa) | Precipitado rojo ladrillo |
| **Biuret** | Proteínas (enlaces peptídicos) | Violeta |
| **Sudán III** | Lípidos | Rojo-anaranjado |

### Ácidos nucleicos (enlace con genética)
Polímeros de **nucleótidos** (fosfato + pentosa + base nitrogenada). Bases púricas: adenina y guanina; pirimídicas: citosina, timina (ADN) y uracilo (ARN). El **ATP** (adenosín trifosfato) es un nucleótido: la "moneda energética" de la célula.

### Metabolismo (idea general)
- **Catabolismo**: degrada moléculas y libera energía (respiración celular, glucólisis).
- **Anabolismo**: construye moléculas y consume energía (síntesis de proteínas, fotosíntesis).
- **Glucólisis**: glucosa → 2 piruvato (en el citoplasma, rinde 2 ATP).
- Sin oxígeno: **fermentación** láctica (músculo, yogur) o alcohólica (levaduras).

### Relevancia médica
- **Colesterol LDL** ("malo") y **HDL** ("bueno").
- **Diabetes**: alteración del metabolismo de la glucosa.
- **Fenilcetonuria**: no se metaboliza la fenilalanina.
- **Anemia falciforme**: cambio de un aminoácido (estructura primaria) en la hemoglobina altera su forma y función.

>> Trampas: (1) Sacarosa = **glucosa + fructosa**; lactosa = **glucosa + galactosa**; maltosa = **glucosa + glucosa**. (2) El **glucógeno** es la reserva **animal**; el **almidón**, la **vegetal**. (3) La desnaturalización **no** rompe los enlaces peptídicos. (4) Los lípidos aportan **9 kcal/g**.`,
  },
  quiz: [
    { p: 'La sacarosa (azúcar de mesa) está formada por:', o: ['Glucosa + glucosa', 'Glucosa + galactosa', 'Glucosa + fructosa', 'Fructosa + galactosa'], r: 2, e: 'La sacarosa es un disacárido de glucosa y fructosa.' },
    { p: 'El polisacárido de reserva energética en los animales es:', o: ['Almidón', 'Celulosa', 'Glucógeno', 'Quitina'], r: 2, e: 'El glucógeno se almacena en el hígado y los músculos.' },
    { p: 'Los humanos no podemos digerir la celulosa porque:', o: ['No es un carbohidrato', 'Sus enlaces β no son hidrolizados por nuestras enzimas', 'Es un lípido', 'Es tóxica'], r: 1, e: 'Carecemos de celulasa; por eso la celulosa actúa como fibra.' },
    { p: 'El enlace que une a los aminoácidos en una proteína se llama:', o: ['Glucosídico', 'Peptídico', 'Éster', 'Fosfodiéster'], r: 1, e: 'Se forma entre el carboxilo de un aminoácido y el amino del siguiente, liberando agua.' },
    { p: 'La secuencia de aminoácidos de una proteína corresponde a su estructura:', o: ['Primaria', 'Secundaria', 'Terciaria', 'Cuaternaria'], r: 0, e: 'La estructura primaria es el orden lineal de los aminoácidos.' },
    { p: 'La hemoglobina, formada por 4 cadenas polipeptídicas, presenta estructura:', o: ['Primaria', 'Secundaria', 'Terciaria', 'Cuaternaria'], r: 3, e: 'La unión de varias subunidades constituye la estructura cuaternaria.' },
    { p: 'Los fosfolípidos son fundamentales porque:', o: ['Son la principal reserva de energía', 'Forman la bicapa de las membranas celulares', 'Transportan oxígeno', 'Son hormonas'], r: 1, e: 'Su naturaleza anfipática les permite formar bicapas.' },
    { p: '¿Cuál de las siguientes moléculas es un esteroide?', o: ['Glucosa', 'Colesterol', 'Insulina', 'Celulosa'], r: 1, e: 'El colesterol es un esteroide precursor de hormonas y de la vitamina D.' },
    { p: 'Las enzimas actúan:', o: ['Aumentando la energía de activación', 'Disminuyendo la energía de activación sin consumirse', 'Consumiéndose en la reacción', 'Solo a temperaturas mayores de 100 °C'], r: 1, e: 'Son catalizadores biológicos específicos.' },
    { p: 'El reactivo de Lugol (yodo) se torna azul-violeta en presencia de:', o: ['Glucosa', 'Proteínas', 'Almidón', 'Lípidos'], r: 2, e: 'El yodo forma un complejo azul oscuro con el almidón.' },
  ],
}
);
