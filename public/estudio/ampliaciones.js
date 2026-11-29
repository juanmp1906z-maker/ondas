/* Ampliaciones de los temas tras contrastarlos con los textos oficiales del Ministerio de Educación
   (Biología 1, 2 y 3 BGU; guías 2023) y con OpenStax Química 2ed.
   Cada entrada se fusiona con su tema: "detallado" y "muy" se añaden al final del nivel, "quiz" suma preguntas,
   "lecturas" indica dónde leer en la Biblioteca (pdf = número de página del archivo PDF). */
window.ESTUDIO_AMPLIACIONES = {
  'rv-01': { lecturas: [{ libro: 'uleam', pdf: 4, nota: 'Ejemplos oficiales de sinónimos y antónimos' }] },
  'rv-02': { lecturas: [{ libro: 'uleam', pdf: 6, nota: 'Ejemplos oficiales de analogías y término excluido' }] },
  'rv-03': { lecturas: [{ libro: 'uleam', pdf: 5, nota: 'Completamiento, selección lógica y concordancia' }] },
  'rv-04': { lecturas: [{ libro: 'uleam', pdf: 5, nota: 'Ejemplo oficial de interpretación de refranes' }] },
  'rv-05': { lecturas: [{ libro: 'uleam', pdf: 7, nota: 'Ordenar oraciones y comprensión lectora' }] },
  'rn-01': { lecturas: [{ libro: 'uleam', pdf: 10 }, { libro: 'unlrn' }, { libro: 'espol' }] },
  'rn-02': { lecturas: [{ libro: 'uleam', pdf: 9 }, { libro: 'unlrn' }] },
  'rn-03': { lecturas: [{ libro: 'uleam', pdf: 9 }, { libro: 'unlrn' }] },
  'rn-04': { lecturas: [{ libro: 'uleam', pdf: 9 }, { libro: 'unlrn' }] },
  'rn-05': { lecturas: [{ libro: 'uleam', pdf: 10 }] },
  'rn-06': { lecturas: [{ libro: 'uleam', pdf: 11 }, { libro: 'gmat23' }] },
  'rn-07': { lecturas: [{ libro: 'uleam', pdf: 11 }, { libro: 'unlrn' }, { libro: 'unlac' }] },
  'mat-01': { lecturas: [{ libro: 'gmat23' }] },
  'mat-02': { lecturas: [{ libro: 'gmat23' }] },
  'mat-03': { lecturas: [{ libro: 'gmat23' }] },
  'mat-04': { lecturas: [{ libro: 'gmat23' }] },
  'mat-05': { lecturas: [{ libro: 'gmat23' }] },

  /* ------------------------------- BIOLOGÍA ------------------------------- */
  'bio-01': {
    lecturas: [{ libro: 'bio1', pdf: 83, paginas: '82-117', nota: 'Unidad 3: Evolución de la vida (mismos subtemas que el temario ULEAM)' }, { libro: 'gbio23', pdf: 6 }, { libro: 'lt_conceptos' }],
    detallado: `
### 7. Hominización: capacidad craneal y cultura (según el texto oficial)
El proceso de **hominización** se resume en tres rasgos: **bipedismo**, **aumento de la capacidad craneal** y **desarrollo de la cultura**.
| Homínido | Antigüedad aproximada | Capacidad craneal | Rasgo cultural |
|---|---|---|---|
| _Australopithecus_ | 4 a 2,5 millones de años | ~**450 cm³** | Bípedo; cara grande y proyectada |
| _Homo habilis_ | ~2,4 a 1,5 millones de años | ~600-650 cm³ | Primeras herramientas de piedra |
| _Homo erectus_ | 1,8 millones a 300 000 años | ~**1 000 cm³** | Fuego; cierta organización social |
| _Homo neanderthalensis_ | 400 000 a 40 000 años | ~1 500 cm³ | Enterramientos |
| _Homo sapiens_ | desde ~300 000 años | ~1 350-1 450 cm³ | Lenguaje, arte, agricultura |
Los primates comparten con nosotros: capacidad craneal elevada respecto a su tamaño, **visión en tres dimensiones**, manos prensiles con pulgar oponible y cuidado prolongado de las crías.`,
    muy: `
### El registro fósil y la datación
- **Fósil**: resto o huella de un organismo conservado en las rocas (moldes, huesos mineralizados, ámbar, huellas).
- **Datación relativa**: por el estrato (las capas inferiores son más antiguas).
- **Datación absoluta**: por **isótopos radiactivos** (carbono-14 para restos de hasta ~50 000 años; potasio-argón para rocas muy antiguas).
- **Fósiles de transición**: muestran rasgos de dos grupos (_Archaeopteryx_ entre reptiles y aves; _Tiktaalik_ entre peces y anfibios).

### Variabilidad genética
Sin **variabilidad** no hay evolución. Sus fuentes son: **mutaciones** (origen último), **recombinación** durante la meiosis (entrecruzamiento y reparto al azar de cromosomas) y **fecundación** (unión de gametos de dos progenitores).`,
    quiz: [
      { p: 'Según el texto oficial de Biología, los tres rasgos que definen la hominización son:', o: ['Bipedismo, aumento de la capacidad craneal y desarrollo de la cultura', 'Visión nocturna, cola prensil y garras', 'Respiración branquial, bipedismo y escamas', 'Hibernación, cultura y vuelo'], r: 0, e: 'La hominización se caracteriza por el bipedismo, el aumento de la capacidad craneal y la cultura.' },
      { p: 'La capacidad craneal aproximada de Homo erectus era de:', o: ['450 cm³', '1 000 cm³', '2 000 cm³', '150 cm³'], r: 1, e: 'Homo erectus alcanzó cerca de 1 000 cm³; Australopithecus, unos 450 cm³.' },
      { p: '¿Cuál es la fuente original de la variabilidad genética?', o: ['La selección natural', 'Las mutaciones', 'El uso y desuso de órganos', 'La extinción'], r: 1, e: 'Las mutaciones generan nuevos alelos; la recombinación los mezcla y la selección actúa sobre ellos.' },
    ],
  },
  'bio-02': {
    lecturas: [{ libro: 'bio1', pdf: 119, paginas: '118-147', nota: 'Unidad 4: Clasificación de los seres vivos' }, { libro: 'lt_conceptos' }],
    detallado: `
### 7. Características de los grupos de vertebrados (muy usado en el texto oficial)
| Clase | Respiración | Piel / cubierta | Temperatura | Reproducción |
|---|---|---|---|---|
| **Peces** | Branquias | Escamas | Ectotermos (variable) | Ovíparos; fecundación casi siempre externa |
| **Anfibios** | Branquias (larva) → pulmones y **piel** (adulto) | Piel desnuda y húmeda | Ectotermos | Ovíparos; metamorfosis; dependen del agua |
| **Reptiles** | Pulmones | Escamas córneas | Ectotermos | Ovíparos (huevo con cáscara y amnios) |
| **Aves** | Pulmones con **sacos aéreos** | Plumas | **Endotermos** | Ovíparas |
| **Mamíferos** | Pulmones | **Pelo** | **Endotermos** | La mayoría vivíparos con placenta; **glándulas mamarias** |
Ectotermo (o poiquilotermo): su temperatura depende del ambiente. Endotermo (u homeotermo): la mantiene constante.

### 8. Invertebrados clave
| Filo | Ejemplos | Rasgo |
|---|---|---|
| Poríferos | Esponjas | Poros; sin tejidos verdaderos |
| Cnidarios | Medusas, corales | Células urticantes (cnidocitos) |
| Platelmintos | Tenia, planaria | Gusanos planos |
| Nematodos | Áscaris, oxiuros | Gusanos cilíndricos |
| Anélidos | Lombriz de tierra | Cuerpo segmentado en anillos |
| Moluscos | Caracol, pulpo, almeja | Cuerpo blando, a veces con concha |
| Artrópodos | Insectos, arañas, crustáceos | **Exoesqueleto de quitina**, patas articuladas (el grupo más numeroso) |
| Equinodermos | Estrella y erizo de mar | Simetría radial en adultos; deuteróstomos |`,
    quiz: [
      { p: 'Los anfibios adultos respiran por:', o: ['Solo branquias', 'Pulmones y piel', 'Tráqueas', 'Sacos aéreos'], r: 1, e: 'Sus larvas tienen branquias; los adultos usan pulmones y respiración cutánea por su piel húmeda.' },
      { p: '¿Qué grupo de animales tiene exoesqueleto de quitina y patas articuladas?', o: ['Moluscos', 'Anélidos', 'Artrópodos', 'Cnidarios'], r: 2, e: 'Los artrópodos (insectos, arácnidos, crustáceos) son el grupo animal más numeroso.' },
      { p: 'Un animal endotermo es aquel que:', o: ['Depende del ambiente para su temperatura', 'Mantiene su temperatura corporal constante', 'Vive dentro de otro organismo', 'Pone huevos'], r: 1, e: 'Aves y mamíferos son endotermos (homeotermos).' },
    ],
  },
  'bio-03': {
    lecturas: [{ libro: 'bio1', pdf: 149, paginas: '148-181', nota: 'Unidad 5: Biología celular' }, { libro: 'gbio23', pdf: 32 }, { libro: 'lt_conceptos' }],
    detallado: `
### 8. Citoplasma y sistema de endomembranas
- **Citoplasma** = **citosol** (líquido con agua, iones, enzimas) + organelos + citoesqueleto.
- **Sistema de endomembranas**: envoltura nuclear → retículo endoplasmático → **vesículas** → aparato de Golgi → vesículas de secreción → membrana plasmática. Las proteínas fabricadas en el RER viajan en vesículas al Golgi, que las modifica y las envía a su destino (secreción, lisosomas o membrana).
- **Glucocáliz**: glucolípidos y glucoproteínas en la cara externa de la membrana; sirven para el **reconocimiento celular** (por ejemplo, los antígenos de los grupos sanguíneos).

### 9. El microscopio
| Tipo | Aumento | Qué permite ver |
|---|---|---|
| Óptico (luz) | Hasta ~1 000-1 500× | Células, núcleo, cloroplastos |
| Electrónico de transmisión (MET) | Hasta ~1 000 000× | Estructura interna: ribosomas, crestas mitocondriales |
| Electrónico de barrido (MEB) | Muy alto | Superficie en 3D |`,
    quiz: [
      { p: 'El líquido del citoplasma en el que se encuentran los organelos se llama:', o: ['Citosol', 'Nucleoplasma', 'Plasma sanguíneo', 'Estroma'], r: 0, e: 'El citosol es la parte líquida del citoplasma.' },
      { p: 'Para observar ribosomas y la estructura interna de las mitocondrias se necesita:', o: ['Una lupa', 'Un microscopio óptico', 'Un microscopio electrónico', 'Un telescopio'], r: 2, e: 'El microscopio electrónico alcanza aumentos de cientos de miles de veces.' },
    ],
  },
  'bio-04': {
    lecturas: [{ libro: 'bio1', pdf: 183, paginas: '182-215', nota: 'Unidad 6: Sistema digestivo y nutrición' }],
    detallado: `
### 7. Alimentación saludable
- Dieta **equilibrada**: variada, suficiente y adaptada a la edad y la actividad física. Basada en **frutas, verduras, legumbres y cereales integrales**, con proteínas magras y poca azúcar, sal y grasa saturada.
- Beber agua; limitar ultraprocesados y bebidas azucaradas.

### 8. Trastornos de la alimentación (según el texto oficial)
| Trastorno | Característica |
|---|---|
| **Obesidad** | Exceso de grasa corporal (IMC ≥ 30); riesgo de diabetes tipo 2, hipertensión |
| **Desnutrición** | Falta de nutrientes o energía; retraso del crecimiento, anemia |
| **Anorexia** | Trastorno **psíquico**: la persona se ve obesa aunque esté delgada y restringe la comida; altera casi todos los órganos |
| **Bulimia** | Atracones seguidos de conductas compensatorias (vómito, laxantes) |

### 9. Conservación de los alimentos
- **Frío**: refrigeración y congelación (frenan a los microorganismos).
- **Calor**: **pasteurización** (temperatura moderada que inactiva microorganismos; leche pasteurizada) y **esterilización** (temperatura más alta; los elimina).
- **Deshidratación**, salazón, ahumado, azucarado (mermeladas), envasado al vacío.
- **Aditivos**: conservantes, colorantes, antioxidantes (están regulados).`,
    quiz: [
      { p: 'La anorexia se caracteriza por:', o: ['Comer en exceso sin control', 'Un trastorno psíquico en el que la persona se percibe obesa y restringe la comida', 'Una infección intestinal', 'La falta de lactasa'], r: 1, e: 'Es un trastorno psíquico grave que altera la mayoría de órganos y sistemas.' },
      { p: 'La pasteurización de la leche consiste en:', o: ['Congelarla', 'Calentarla a una temperatura moderada para inactivar microorganismos', 'Agregarle sal', 'Dejarla al sol'], r: 1, e: 'Inactiva microorganismos sin hervirla; la esterilización usa temperaturas más altas.' },
    ],
  },
  'bio-05': {
    lecturas: [{ libro: 'bio2', nota: 'Biología 2 BGU: unidad de Genética (PDF escaneado)' }, { libro: 'gbio23', pdf: 32, nota: 'Fichas: célula, cromosomas, genes y ADN' }, { libro: 'lt_genetica' }],
  },
  'bio-06': {
    lecturas: [{ libro: 'bio2', nota: 'Biología 2 BGU: Histología y fisiología vegetal (PDF escaneado)' }, { libro: 'lt_vegetal' }],
  },
  'bio-07': {
    lecturas: [{ libro: 'bio2', nota: 'Biología 2 BGU: Fisiología animal (PDF escaneado)' }, { libro: 'lt_conceptos' }],
  },
  'bio-08': {
    lecturas: [{ libro: 'bio2', nota: 'Biología 2 BGU: Anatomía y fisiología humana (PDF escaneado)' }, { libro: 'gbio23', pdf: 62, nota: 'Fichas: órganos y funciones' }, { libro: 'lt_humana' }],
  },
  'bio-09': {
    lecturas: [{ libro: 'bio3', pdf: 77, paginas: '76-111', nota: 'Unidad 3: Anatomía y fisiología de los seres vivos' }, { libro: 'lt_humana' }],
    detallado: `
### 7. Los órganos de los sentidos (parte del sistema nervioso en el texto oficial)
| Sentido | Órgano | Receptores y datos clave |
|---|---|---|
| **Vista** | Ojo | La **retina** tiene fotorreceptores: **conos** (color y detalle; funcionan con mucha luz) y **bastones** (visión en penumbra, blanco y negro). La imagen llega por el **nervio óptico** al lóbulo occipital |
| **Oído** | Oído externo, medio e interno | Tímpano → huesecillos (martillo, yunque, estribo) → **cóclea o caracol** (audición). Los **conductos semicirculares** controlan el **equilibrio** |
| **Olfato** | Fosas nasales | Quimiorreceptores en la pituitaria amarilla |
| **Gusto** | Lengua | **Papilas gustativas** con **botones gustativos**: dulce, salado, ácido, amargo y umami |
| **Tacto** | Piel | Receptores de presión, dolor, temperatura |

### 8. Defectos de la visión
- **Miopía**: se ve mal de lejos (imagen delante de la retina) → lentes **divergentes**.
- **Hipermetropía**: se ve mal de cerca (imagen detrás de la retina) → lentes **convergentes**.
- **Astigmatismo**: curvatura irregular de la córnea.
- **Daltonismo**: falla de los conos para distinguir colores (hereditario, ligado al X).

### 9. Patógenos
Agentes que causan enfermedad: **virus**, **bacterias**, **hongos**, **protozoos** y **helmintos** (gusanos). El sistema inmunitario los reconoce por sus **antígenos**.`,
    quiz: [
      { p: 'Los fotorreceptores de la retina que permiten la visión en color son:', o: ['Los bastones', 'Los conos', 'Los huesecillos', 'Las papilas'], r: 1, e: 'Los conos perciben color y detalle; los bastones funcionan con poca luz.' },
      { p: 'El equilibrio del cuerpo depende de estructuras del oído interno llamadas:', o: ['Tímpano', 'Conductos semicirculares', 'Martillo y yunque', 'Trompa de Eustaquio'], r: 1, e: 'Los conductos semicirculares detectan los movimientos de la cabeza.' },
      { p: 'La miopía se corrige con lentes:', o: ['Convergentes', 'Divergentes', 'Bifocales solamente', 'De contacto de color'], r: 1, e: 'En la miopía la imagen se forma delante de la retina; la lente divergente la desplaza hacia atrás.' },
    ],
  },
  'bio-10': {
    lecturas: [{ libro: 'bio3', pdf: 113, paginas: '112-175', nota: 'Unidades 4 y 5: Reproducción; Relaciones humanas y salud sexual' }],
    detallado: `
### 7. Drogas y salud (parte de "La salud y las enfermedades" en el texto oficial)
Una **droga** es toda sustancia que altera el funcionamiento del sistema nervioso central y puede causar **dependencia** (física y psíquica) y **tolerancia** (cada vez se necesita más dosis).
| Tipo | Ejemplos | Efecto |
|---|---|---|
| **Depresoras** | **Alcohol**, morfina, heroína | Disminuyen la actividad nerviosa |
| **Estimulantes** | Cafeína, **nicotina** (tabaco), anfetaminas, cocaína | Aumentan la actividad nerviosa |
| **Alucinógenas** | Cannabis (marihuana, hachís), LSD | Alteran la percepción de la realidad |
- **Tabaco**: la **nicotina** crea dependencia; los **alquitranes** son cancerígenos y el **monóxido de carbono** reduce el transporte de oxígeno → cáncer de pulmón, bronquitis, enfermedades cardiovasculares.
- **Alcohol**: droga **depresora**; daña el hígado (cirrosis), causa accidentes y, en el embarazo, síndrome alcohólico fetal.

### 8. Prevención de accidentes y hábitos saludables
Dormir bien, actividad física, dieta equilibrada, vacunación, higiene, educación vial y no consumir drogas son la base de la prevención.`,
    quiz: [
      { p: 'Según su efecto en el sistema nervioso, el alcohol es una droga:', o: ['Estimulante', 'Depresora', 'Alucinógena', 'Inocua'], r: 1, e: 'Disminuye la actividad del sistema nervioso central.' },
      { p: 'La nicotina del tabaco es una droga:', o: ['Depresora', 'Estimulante', 'Alucinógena', 'Antibiótica'], r: 1, e: 'Es estimulante y causa dependencia; los alquitranes son los principales cancerígenos.' },
    ],
  },
  'bio-11': {
    lecturas: [{ libro: 'bio3', pdf: 177, paginas: '176-207', nota: 'Unidad 6: Recursos naturales y educación ambiental' }, { libro: 'gqui23', pdf: 6, nota: 'Ficha: agentes contaminantes' }, { libro: 'lt_ambiental' }],
    detallado: `
### 6. Especies amenazadas y comercio
- **Lista Roja de la UICN**: clasifica las especies según su riesgo: preocupación menor, casi amenazada, **vulnerable**, **en peligro**, **en peligro crítico**, extinta en estado silvestre, extinta.
- **CITES**: convenio internacional que regula el **comercio** de especies silvestres para que no amenace su supervivencia.
- En Ecuador: el **Código Orgánico del Ambiente** y el Ministerio del Ambiente regulan áreas protegidas, fauna y flora.

### 7. Agentes contaminantes
| Tipo | Ejemplos |
|---|---|
| **Físicos** | Ruido, radiación, calor (contaminación térmica), luz excesiva |
| **Químicos** | Pesticidas, metales pesados (mercurio de la minería ilegal, plomo), plásticos, derrames de petróleo |
| **Biológicos** | Bacterias y virus de aguas servidas, especies invasoras |`,
    quiz: [
      { p: 'El convenio internacional que regula el comercio de especies silvestres amenazadas es:', o: ['El Protocolo de Kioto', 'CITES', 'El Acuerdo de París', 'La ISO 14001'], r: 1, e: 'CITES controla el comercio internacional de fauna y flora silvestres.' },
      { p: 'El ruido y la contaminación térmica son agentes contaminantes de tipo:', o: ['Químico', 'Biológico', 'Físico', 'Genético'], r: 2, e: 'Son formas de energía, no sustancias ni seres vivos: agentes físicos.' },
    ],
  },

  /* ------------------------------- QUÍMICA ------------------------------- */
  'qui-01': {
    lecturas: [{ libro: 'osq', pdf: 23, paginas: 'cap. 1-2 y 6', nota: 'Materia, mediciones, teoría atómica, tabla periódica y configuración electrónica (cap. 6 en pág. PDF 268)' }, { libro: 'gqui23', pdf: 32, nota: 'Ficha: metales y no metales' }],
    detallado: `
### 7. Mediciones: exactitud, precisión y cifras significativas
- **Exactitud**: qué tan cerca está una medida del valor real. **Precisión**: qué tan parecidas son entre sí varias medidas.
- **Cifras significativas**: los dígitos que aportan información. Reglas: los dígitos distintos de cero cuentan; los ceros **entre** dígitos cuentan (205 → 3); los ceros **a la izquierda** no cuentan (0,0042 → 2); los ceros **a la derecha después de la coma** cuentan (2,50 → 3).
- En multiplicación/división, el resultado lleva tantas cifras significativas como el dato que menos tenga.

### 8. Luz y estructura atómica
- La radiación electromagnética se describe por su **longitud de onda (λ)** y su **frecuencia (ν)**: c = λ·ν (c = 3 × 10⁸ m/s). A menor longitud de onda, mayor energía (E = h·ν).
- **Espectro electromagnético** (de menor a mayor energía): ondas de radio, microondas, infrarrojo, **visible**, ultravioleta, rayos X, rayos gamma.
- Cada elemento emite un **espectro de líneas** propio: Bohr lo explicó con electrones que saltan entre niveles de energía.

### 9. Metales y no metales (ficha oficial)
| Metales | No metales |
|---|---|
| Brillo metálico, buenos conductores | Sin brillo, malos conductores (excepto el grafito) |
| Dúctiles y maleables | Frágiles en estado sólido |
| Tienden a **perder** electrones (cationes) | Tienden a **ganar** electrones (aniones) |`,
    quiz: [
      { p: '¿Cuántas cifras significativas tiene 0,0042?', o: ['2', '3', '4', '5'], r: 0, e: 'Los ceros a la izquierda no son significativos: solo 4 y 2.' },
      { p: 'Varias mediciones muy parecidas entre sí pero lejanas del valor real son:', o: ['Exactas y precisas', 'Precisas pero no exactas', 'Exactas pero no precisas', 'Ni precisas ni exactas'], r: 1, e: 'Precisión = repetibilidad; exactitud = cercanía al valor verdadero.' },
      { p: 'De las siguientes radiaciones, ¿cuál tiene mayor energía?', o: ['Ondas de radio', 'Infrarrojo', 'Luz visible', 'Rayos X'], r: 3, e: 'A menor longitud de onda, mayor frecuencia y energía.' },
    ],
  },
  'qui-02': {
    lecturas: [{ libro: 'osq', pdf: 93, paginas: '2.4-2.7 y cap. 7', nota: 'Fórmulas, compuestos iónicos y moleculares, nomenclatura; enlace (cap. 7 en pág. PDF 325)' }, { libro: 'gqui23', pdf: 74, nota: 'Ficha: alótropos del carbono' }],
    detallado: `
### 6. Estructuras de Lewis paso a paso
1. Suma los **electrones de valencia** de todos los átomos (suma uno por cada carga negativa; resta por cada positiva).
2. Coloca el **átomo central** (el menos electronegativo, nunca el H).
3. Une con enlaces simples y reparte los electrones restantes como **pares solitarios** hasta completar octetos.
4. Si falta octeto en el central, forma enlaces dobles o triples.
Ejemplos: **H₂O** (8 e⁻: 2 enlaces + **2 pares solitarios** en el O → geometría angular); **NH₃** (1 par solitario → piramidal); **CO₂** (O=C=O, lineal).
- **Resonancia**: cuando hay varias estructuras de Lewis válidas (ozono, benceno); la molécula real es un híbrido.
- **Carga formal** = electrones de valencia − (electrones no enlazantes + enlaces).

### 7. Alótropos del carbono (ficha oficial)
Formas distintas del mismo elemento:
| Alótropo | Estructura | Propiedades |
|---|---|---|
| **Diamante** | Red tetraédrica (sp³) | El material natural más duro; no conduce la electricidad |
| **Grafito** | Láminas hexagonales (sp²) | Blando, **conduce** la electricidad (minas de lápiz) |
| **Fullerenos y grafeno** | Esferas / lámina de un átomo | Nanotecnología |
| Carbono amorfo | Sin orden (carbón, hollín) | Combustible |`,
    quiz: [
      { p: '¿Cuántos pares de electrones solitarios tiene el oxígeno en la molécula de agua?', o: ['0', '1', '2', '3'], r: 2, e: 'El O usa 2 electrones en enlaces con H y conserva 2 pares solitarios: por eso la molécula es angular.' },
      { p: 'El diamante y el grafito son:', o: ['Isótopos del carbono', 'Alótropos del carbono', 'Compuestos distintos', 'Isómeros orgánicos'], r: 1, e: 'Son el mismo elemento con distinta estructura: alótropos.' },
    ],
  },
  'qui-03': {
    lecturas: [{ libro: 'osq', pdf: 131, paginas: 'cap. 3-4', nota: 'Mol y fórmulas; ecuaciones, clasificación de reacciones, estequiometría y rendimiento (cap. 4 en pág. PDF 172)' }, { libro: 'gqui23', pdf: 62, nota: 'Ficha: ley de conservación de la materia' }],
    detallado: `
### 6. Reacciones de precipitación y reglas de solubilidad
Al mezclar dos soluciones iónicas puede formarse un sólido insoluble (**precipitado**): AgNO₃ + NaCl → **AgCl↓** + NaNO₃.
Reglas básicas de solubilidad en agua:
- **Solubles**: casi todas las sales de Na⁺, K⁺, NH₄⁺ y todos los **nitratos**.
- **Cloruros** solubles, excepto los de Ag⁺, Pb²⁺ y Hg₂²⁺.
- **Sulfatos** solubles, excepto BaSO₄, PbSO₄ y CaSO₄ (poco soluble).
- **Carbonatos, fosfatos e hidróxidos**: insolubles en general (salvo los de metales alcalinos y amonio).
**Ecuación iónica neta**: Ag⁺(ac) + Cl⁻(ac) → AgCl(s) (los iones que no cambian se llaman **espectadores**).`,
    quiz: [
      { p: 'Al mezclar soluciones de AgNO₃ y NaCl se forma un precipitado de:', o: ['NaNO₃', 'AgCl', 'NaCl', 'HNO₃'], r: 1, e: 'El cloruro de plata es insoluble; el nitrato de sodio queda disuelto.' },
      { p: 'Los iones que no participan en la ecuación iónica neta se llaman:', o: ['Iones espectadores', 'Catalizadores', 'Isótopos', 'Radicales'], r: 0, e: 'Están presentes en igual forma antes y después de la reacción.' },
    ],
  },
  'qui-04': {
    lecturas: [{ libro: 'osq', pdf: 612, paginas: 'cap. 12-13', nota: 'Cinética (pág. PDF 612) y equilibrio químico (pág. PDF 669)' }],
    detallado: `
### 6. Ley de velocidad y orden de reacción
Para aA + bB → productos: **v = k [A]ᵐ [B]ⁿ**.
- **k**: constante de velocidad (aumenta con la temperatura).
- **m y n**: órdenes de reacción; se determinan **experimentalmente** (no salen de los coeficientes).
- **Orden total** = m + n.
- Ejemplo: si al duplicar [A] la velocidad se **cuadruplica**, la reacción es de **orden 2** respecto a A.

### 7. Vida media (semivida)
Tiempo en que la concentración de un reactivo se reduce a la **mitad**. En reacciones de **primer orden** (como la desintegración radiactiva) es constante: t½ = 0,693 / k.
Ejemplo: 80 g de un isótopo con t½ = 5 días → 40 g (5 días) → 20 g (10 días) → **10 g (15 días)**.

### 8. Mecanismo de reacción
Muchas reacciones ocurren en varios **pasos elementales**; el paso más lento es el **paso determinante** de la velocidad.`,
    quiz: [
      { p: 'Si al duplicar la concentración de A la velocidad de reacción se cuadruplica, el orden respecto a A es:', o: ['0', '1', '2', '4'], r: 2, e: '2² = 4: orden 2.' },
      { p: 'Un isótopo tiene una vida media de 5 días. De 80 g, ¿cuántos quedan después de 15 días?', o: ['40 g', '20 g', '10 g', '5 g'], r: 2, e: 'Tres vidas medias: 80 → 40 → 20 → 10 g.' },
    ],
  },
  'qui-05': {
    lecturas: [{ libro: 'osq', pdf: 150, paginas: '3.3-3.4 y cap. 11', nota: 'Molaridad y otras unidades; disoluciones, propiedades coligativas y coloides (cap. 11 en pág. PDF 560)' }, { libro: 'gqui23', pdf: 128, nota: 'Ficha: disoluciones de la vida diaria' }],
    detallado: `
### 7. ¿Solución, coloide o suspensión? (ejemplos de la ficha oficial)
| Mezcla | Tipo |
|---|---|
| Alcohol, vinagre, aire, gasolina, vidrio, lejía | **Solución** |
| Leche, mayonesa, gelatina, niebla, humo | **Coloide** |
| Agua con arena, jugo con pulpa | **Suspensión** |
Las emulsiones (mayonesa, leche) son coloides de un líquido en otro, estabilizados por un **emulsionante** (yema de huevo, proteínas).

### 8. Fracción molar
Xₛₒₗᵤₜₒ = moles de soluto ÷ moles totales. La suma de todas las fracciones molares de una solución es 1.`,
    quiz: [
      { p: 'La mayonesa es un ejemplo de:', o: ['Solución verdadera', 'Coloide (emulsión)', 'Suspensión', 'Sustancia pura'], r: 1, e: 'Es una emulsión de aceite en agua estabilizada por la yema de huevo.' },
    ],
  },
  'qui-06': {
    lecturas: [{ libro: 'osq', pdf: 705, paginas: 'cap. 14', nota: 'Ácidos y bases, pH, hidrólisis, tampones y titulaciones' }, { libro: 'gqui23', pdf: 138, nota: 'Ficha: fuerza de ácidos y bases' }],
    detallado: `
### 6. El ion hidronio y el porcentaje de ionización
- En agua, el H⁺ no existe libre: se une a una molécula de agua formando el **ion hidronio, H₃O⁺**. Por eso [H⁺] y [H₃O⁺] se usan como sinónimos en el pH.
- **Autoionización del agua**: 2H₂O ⇌ H₃O⁺ + OH⁻ (Kw = 1 × 10⁻¹⁴).
- **% de ionización** = ([H₃O⁺] en el equilibrio ÷ concentración inicial del ácido) × 100. Un ácido fuerte está ionizado ~100 %; el ácido acético 0,1 M, solo ~1 %.

### 7. Orden de fuerza de algunos ácidos (ficha oficial)
**HClO₄ > HCl, HNO₃, H₂SO₄** (fuertes) **> H₃PO₄ > H₂CO₃** (débiles).
Bases conjugadas: cuanto más fuerte el ácido, **más débil** su base conjugada (Cl⁻ es una base muy débil; CH₃COO⁻ es moderada).`,
    quiz: [
      { p: 'En solución acuosa, el ion H⁺ se encuentra en realidad como:', o: ['OH⁻', 'H₃O⁺ (hidronio)', 'H₂', 'H⁻'], r: 1, e: 'El protón se une al agua formando el ion hidronio.' },
      { p: 'Cuanto más fuerte es un ácido, su base conjugada es:', o: ['Más fuerte', 'Más débil', 'Igual de fuerte', 'Siempre neutra'], r: 1, e: 'Un ácido fuerte cede con facilidad su protón; su base conjugada tiene poca tendencia a recuperarlo.' },
    ],
  },
  'qui-07': {
    lecturas: [{ libro: 'osq', pdf: 428, paginas: 'cap. 9', nota: 'Presión, leyes de los gases, estequiometría, difusión, teoría cinética y gases reales' }],
    detallado: `
### 6. ¿Cómo se mide la presión?
- **Barómetro de mercurio** (Torricelli, 1643): la presión atmosférica a nivel del mar sostiene una columna de **760 mm de Hg** → 1 atm = 760 mmHg.
- **Manómetro**: mide la presión de un gas encerrado comparándola con la atmosférica (manómetro de tubo abierto en U).
- **Esfigmomanómetro**: mide la presión arterial en mmHg (120/80).
- Presión = fuerza ÷ área. Unidad SI: **pascal (Pa)**.

### 7. Gases y buceo
Por cada ~10 m de profundidad en el mar, la presión aumenta ~1 atm. Al ascender rápido, el N₂ disuelto en la sangre forma burbujas: **enfermedad por descompresión**.`,
    quiz: [
      { p: '¿Qué instrumento inventó Torricelli para medir la presión atmosférica?', o: ['Manómetro', 'Barómetro de mercurio', 'Termómetro', 'Higrómetro'], r: 1, e: 'Con un tubo de mercurio observó que la atmósfera sostiene 760 mm de Hg.' },
    ],
  },
  'qui-08': {
    lecturas: [{ libro: 'osq', pdf: 994, paginas: 'cap. 20', nota: 'Hidrocarburos; alcoholes y éteres; aldehídos, cetonas, ácidos y ésteres; aminas y amidas' }, { libro: 'gqui23', pdf: 100, nota: 'Fichas: compuestos oxigenados (pág. 100) y petróleo en Ecuador (pág. 148)' }, { libro: 'lt_organica' }],
    detallado: `
### 7. Oxidación de alcoholes
- **Alcohol primario** → (oxidación) → **aldehído** → (más oxidación) → **ácido carboxílico**. Ej.: etanol → etanal → ácido acético (por eso el vino se avinagra).
- **Alcohol secundario** → **cetona**. Ej.: 2-propanol → propanona (acetona).
- **Alcohol terciario**: no se oxida fácilmente.

### 8. Ejemplos de la vida diaria (ficha oficial)
| Compuesto | Grupo funcional | Uso |
|---|---|---|
| Etanol | Alcohol | Antiséptico, bebidas, combustible |
| Formaldehído (metanal) | Aldehído | Conservación de tejidos (formol) |
| Propanona (acetona) | Cetona | Disolvente, quitaesmalte |
| Aspirina | Éster + ácido carboxílico | Analgésico |
| Vitamina C (ácido ascórbico) | Alcoholes + éster cíclico | Antioxidante |
| **Nylon** | Amida (poliamida) | Fibras textiles |
| **Kevlar** | Poliamida aromática | Chalecos antibalas |

### 9. El petróleo en Ecuador
Cadena: **yacimientos** (Amazonía) → **explotación** → transporte por oleoductos (**SOTE** y **OCP**) → **refinerías** (Esmeraldas, La Libertad, Shushufindi) → derivados. Es uno de los principales productos de exportación del país.`,
    quiz: [
      { p: 'La oxidación de un alcohol primario produce primero:', o: ['Una cetona', 'Un aldehído', 'Un éter', 'Un alcano'], r: 1, e: 'Alcohol primario → aldehído → ácido carboxílico; el secundario da cetona.' },
      { p: 'El nylon y el kevlar son polímeros del tipo:', o: ['Poliamidas', 'Polisacáridos', 'Poliésteres naturales', 'Hidrocarburos aromáticos simples'], r: 0, e: 'Sus monómeros se unen mediante enlaces amida.' },
    ],
  },
  'qui-09': {
    lecturas: [{ libro: 'bio1', pdf: 49, paginas: '48-81', nota: 'Unidad 2: Biomoléculas orgánicas y metabolismo (glúcidos, lípidos, vitaminas, proteínas, enzimas, ácidos nucleicos)' }, { libro: 'gqui23', pdf: 168, nota: 'Ficha: biopolímeros' }, { libro: 'lt_bioquimica' }],
    detallado: `
### 7. Oligosacáridos y lipoproteínas
- **Oligosacáridos**: cadenas cortas de 2 a ~10 monosacáridos. En la membrana forman el **glucocáliz** (unidos a proteínas y lípidos) y participan en el reconocimiento celular.
- **Lipoproteínas**: transportan lípidos en la sangre. **LDL** lleva colesterol a los tejidos ("malo" en exceso, se deposita en arterias); **HDL** lo devuelve al hígado ("bueno").

### 8. Velocidad enzimática e inhibidores
- La velocidad de una reacción enzimática aumenta con la concentración de **sustrato** hasta un máximo (**saturación**: todas las enzimas ocupadas).
- Depende de la **temperatura** y del **pH** óptimos; fuera de ellos la enzima se desnaturaliza.
- **Inhibición competitiva**: el inhibidor se parece al sustrato y ocupa el **sitio activo**.
- **Inhibición no competitiva**: el inhibidor se une a **otro sitio** y cambia la forma de la enzima.
- Muchos medicamentos son inhibidores enzimáticos (la aspirina inhibe la ciclooxigenasa).`,
    quiz: [
      { p: 'En la inhibición competitiva, el inhibidor:', o: ['Se une a un sitio distinto del activo', 'Compite con el sustrato por el sitio activo', 'Aumenta la velocidad', 'Destruye la enzima por calor'], r: 1, e: 'Se parece al sustrato y ocupa el sitio activo.' },
      { p: 'Las lipoproteínas que llevan el colesterol de vuelta al hígado son:', o: ['LDL', 'HDL', 'Quilomicrones', 'Triglicéridos'], r: 1, e: 'Las HDL, conocidas como colesterol "bueno".' },
    ],
  },
};
