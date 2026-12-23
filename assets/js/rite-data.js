/* =========================================================================
   rite-data.js — RITE (RD 1027/2007 mod. RD 238/2013 y RD 178/2021)
   Guía, tablas, casos, cuestionario, checklist y normativa.
   Fuente verificada: RITE consolidado BOE (actualizado 02/08/2022).
   ========================================================================= */
"use strict";

/* =========================================================================
   GUÍA RITE
   ========================================================================= */
const RITE_GUIDE = [
  {
    id: "rite-marco", title: "1. Marco normativo del RITE",
    summary: "Ámbito, vigencia, documentos básicos e inventario de instalaciones.",
    blocks: [
      { p: "El <strong>RITE</strong> (Real Decreto 1027/2007), modificado por RD 238/2013 y RD 178/2021, regula las instalaciones térmicas en los edificios: calefacción, refrigeración, ACS, ventilación y climatización. Su objetivo es la eficiencia energética, la seguridad y la salubridad." },
      { callout: "No incluye installations de energía solar térmica como fuente principal salvo lo dispuesto en DB-HE4; esas condiciones se verifican con el CTE.", tipo: "norma", title:"Relación con el CTE" },
      { ul: [
        "Ámbito: edificios nuevos, existentes y reformas con intervención en instalación térmica.",
        "ITC 1 (distribución y generación), ITC 2 (emisión y regulación), ITC 3 (mantenimiento e inspección), ITC 4 (inspecciones energéticas).",
        "Consultar siempre el texto consolidado vigente en el BOE."
      ] }
    ]
  },
  {
    id: "rite-ida", title: "2. Calidad del aire interior y ventilación (IDA)",
    summary: "Categorías IDA, caudales mínimos de aire exterior, dp y CO₂.",
    blocks: [
      { p: "El RITE clasifica la calidad del aire interior en 4 categorías (IDA1 = más exigente a IDA4). Cada una define caudal mínimo de aire exterior por persona (dm³/s), presión de diseño dp y CO₂ admisible sobre el nivel exterior." },
      { table: "rita-ida-caudales" },
      { p: "Si se permite fumar, el caudal por persona se duplica. Los locales no permanentes (reuniones ocasionales) pueden calcularse por superficie (dm³/s·m²): IDA2 0,83; IDA3 0,55; IDA4 0,28. IDA1 no aplica a locales no permanentes." },
      { callout: "El aire extraído de zonas IDA3/IDA4 no se transfiere a IDA1/IDA2. La recirculación solo es admisible desde IDA1 (AE1) o transferida a locales de servicio, aseos y garajes (AE2). El aire de mezcla se clasifica por la categoría más desfavorable.", tipo: "warn", title: "Restricciones de recirculación y transferencia" },
      { table: "rita-filtracion" },
      { example: { title: "Sala de reuniones IDA2", body: "40 ocupantes, 60 m², sin fumar. Caudal por ocupación: 12,5 × 40 = 500 dm³/s. Caudal por superficie: 0,83 × 60 = 49,8 dm³/s. Se adopta 500 dm³/s.", result: "500 dm³/s de aire exterior (IDA2)" } }
    ]
  },
  {
    id: "rite-confort", title: "3. Confort térmico e higiene",
    summary: "Rangos de temperatura y humedad relativa por estación.",
    blocks: [
      { table: "rita-confort" },
      { p: "Verano: 23–25 °C y 45–60 % HR. Invierno: 21–23 °C y 40–50 % HR. Diseño: 25 °C en refrigeración / 21 °C en calefacción. En períodos cortos de invierno extremo, HR 35 %." },
      { p: "Locales con piscina: temperatura del aire 1–2 °C sobre la del agua, máximo 30 °C y HR < 65 %. Temperatura del agua 24–30 °C (excepto piscinas terapéuticas), medida en el centro unos 20 cm bajo la superficie, tolerancia espacial ±1,5 °C." },
      { callout: "IT 3.8: si la energía es convencional, temperatura del aire ≤ 21 °C en calefacción y ≥ 26 °C en refrigeración, con HR 30–70 %. Verificación una vez en verano y otra en invierno; tolerancia ±1 °C.", tipo: "norma", title: "Temperatura de consigna con energía convencional (IT 3.8)" }
    ]
  },
  {
    id: "rite-eficiencia", title: "4. Eficiencia energética (IT 1.2.4)",
    summary: "Aportación renovable/residual, límites de energía convencional y generación.",
    blocks: [
      { p: "IT 1.2.4.6.1 exige una aportación mínima de energía renovable, residual o cogeneración, con referencia a los mínimos de DB-HE4 (70 % ACS residencial, 60 % si demanda < 5.000 l/d). Piscinas descubiertas y espacios al aire libre: solo renovable/residual." },
      { p: "IT 1.2.4.7.1: la calefacción central por efecto Joule (resistencia eléctrica) solo es admisible si el ratio potencia resistencia / potencia compresor ≤ 1,2, o si se cubre ≥ 2/3 anual con renovable/residual y el auxiliar es eléctrico, o hay suficiente almacenamiento en horas valle." },
      { p: "Generadores: quemadores de gas siempre modulantes; quemadores líquidos ≤ 70 kW pueden ser 1/2 etapas si se justifica. Calentadores/térmicos de gas tipo B ≤ 70 kW prohibidos salvo condiciones de local de máquinas o zona exterior (UNE 60670-6:2014; B3x excluido). Emisores diseñados a máximo 60 °C." },
      { callout: "IT 1.2.4.8: evaluación de eficiencia energética global de la instalación documentada.", tipo: "norma", title: "Evaluación global" }
    ]
  },
  {
    id: "rite-distribucion", title: "5. Distribución, ATC y control",
    summary: "Clases ATC, caídas de presión, SFP, recuperación y contadores.",
    blocks: [
      { table: "rita-atc" },
      { p: "Clase ATC 4 o mejor en redes de distribución. Caídas de presión orientativas: baterías de calor 40 Pa, baterías secas de enfriamiento 60 Pa, enfriamiento+deshumidificación 120 Pa, silenciadores 60 Pa, unidades terminales 40 Pa, rejillas de retorno 20 Pa." },
      { table: "rita-sfp" },
      { p: "Recuperación de calor en extracción > 0,28 m³/s. En piscinas, recuperación según tabla 2.4.5.1 en función de horas de funcionamiento y caudal. BACS obligatorio en no residencial > 290 kW cuando sea técnica y económicamente viable." },
      { p: "Contadores: > 70 kW separación de combustible/electricidad y energía térmica; enfriamiento central con contador eléctrico. Contadores de horas de funcionamiento > 70 kW generadores, > 20 kW bombas/ventiladores, contadores de arranque > 70 kW enfriadoras." }
    ]
  },
  {
    id: "rite-mantenimiento", title: "6. Mantenimiento (IT 3.1, tabla 3.1)",
    summary: "Frecuencias de mantenimiento según equipo y potencia.",
    blocks: [
      { table: "rita-mantenimiento" },
      { p: "Frecuencias orientativas de la tabla 3.1 del RITE. El fabricante y las instrucciones de mantenimiento prevalecen. Las inspecciones periódicas de la IT 3.2 son distintas de las inspecciones energéticas de la IT 4." }
    ]
  },
  {
    id: "rite-inspecciones", title: "7. Inspecciones energéticas (IT 4)",
    summary: "Inspección cada 4 años para generadores > 70 kW.",
    blocks: [
      { p: "Los sistemas de calefacción, ventilación y ACS con generadores > 70 kW, y los de refrigeración/ventilación con generadores frigoríficos > 70 kW, precisan inspección energética cada 4 años, con informe y recomendaciones." },
      { p: "Rendimiento nominal mínimo referencia: calefacción ≥ 80 %, refrigeración EER ≥ 2. Instalaciones > 15 años desde el primer certificado y > 70 kW: inspección completa coincidiendo con la primera inspección del generador y cada 15 años." },
      { callout: "Exenciones: instalaciones con criterio de eficiencia explícito o contrato de rendimiento energético (EPC, RD 56/2016), seguimiento por el operador de red, y BACS (no residencial IT 1.2.4.3.5.1 / residencial .2).", tipo: "info", title: "Exenciones IT 4" }
    ]
  },
  {
    id: "rite-it2", title: "8. Prueba de presión (IT 2)",
    summary: "Presiones de prueba de circuitos cerrados, ACS y solar.",
    blocks: [
      { table: "rita-presion" },
      { p: "Circuitos cerrados de agua con Ts ≤ 100 °C: prueba a 1,5 × presión de trabajo máxima efectiva, mínimo 6 bar. ACS: 2 × presión máxima, mínimo 6 bar. Circuito primario solar: 1,5 × presión, mínimo 3 bar, más ensayo de línea de seguridad y estancamiento." },
      { callout: "Primero se realiza un ensayo de fugas a baja presión. Conductos de aire según UNE 100012 / UNE-EN 12237; pruebas finales UNE-EN 12599.", tipo: "warn", title: "Secuencia de ensayos" }
    ]
  },
  {
    id: "rite-glosario", title: "9. Glosario de siglas RITE",
    summary: "Abreviaturas usadas en el reglamento.",
    blocks: [
      { kv: [
        ["IDA", "Calidad del aire interior (categoría 1 a 4)"],
        ["ODA", "Calidad del aire exterior"],
        ["AE", "Aire extraído (categoría 1 a 4)"],
        ["SAVE", "Sistema de alimentación específico de vehículo eléctrico (ref. REBT)"],
        ["BACS", "Sistema de automatización y control de edificios"],
        ["SFP", "Potencia específica de ventilador (W/(m³/s))"],
        ["ATC", "Clase de estanqueidad de conductos"],
        ["DP", "Presión de diseño"],
        ["CO2", "Dióxido de carbono (ppm sobre exterior)"],
        ["EER", "Ratio de eficiencia energética en refrigeración"],
        ["SCOPdhw", "Coeficiente estacional de rendimiento para ACS"],
        ["SPL", "Sistema de protección de la línea general de alimentación (ref. REBT)"]
      ] }
    ]
  }
];

/* =========================================================================
   TABLAS RITE
   ========================================================================= */
const RITE_TABLES = [
  { id: "rita-ida-caudales", norma: "RITE · IT 1.1.4 / IT 1.2.4", categoria: "Ventilación", titulo: "Caudal mínimo de aire exterior por persona (dm³/s)",
    cab: ["Categoría IDA", "Caudal por persona (dm³/s)", "dp (mm H2O)", "CO2 sobre exterior (ppm)"],
    filas: [
      ["IDA1", "20", "0,8", "350"],
      ["IDA2", "12,5", "1,2", "500"],
      ["IDA3", "8", "2,0", "800"],
      ["IDA4", "5", "3,0", "1200"]
    ],
    notas: ["Si se permite fumar, el caudal por persona se duplica. Zonas de fumadores estancas y en depresión. Locales no permanentes: IDA2 0,83 / IDA3 0,55 / IDA4 0,28 dm³/s·m²; IDA1 no aplicable."] },
  { id: "rita-filtracion", norma: "RITE · Tabla 1.4.2.5", categoria: "Ventilación", titulo: "Filtración según ODA e IDA",
    cab: ["ODA → IDA", "IDA1", "IDA2", "IDA3", "IDA4"],
    filas: [
      ["ODA1", "F9", "F8", "F7", "F5"],
      ["ODA2", "F7+F9", "F6+F8", "F5+F7", "F5+F6"],
      ["ODA3", "F7+GF+F9", "F7+GF+F9", "F5+F7", "F5+F6"]
    ],
    notas: ["GF solo si ODA3 por exceso de gases. Dispositivos de recuperación protegidos por filtros (clase fabricante o mínimo F6). Filtros finales después de la sección de tratamiento. G4 o inferior solo como adicional para IDA1-3."] },
  { id: "rita-confort", norma: "RITE · IT 1.2.3 / IT 3.8", categoria: "Confort", titulo: "Rangos de confort térmico e higiene",
    cab: ["Parámetro", "Verano", "Invierno", "Nota"],
    filas: [
      ["Temperatura del aire", "23 – 25 °C", "21 – 23 °C", "Diseño: 25 °C frío / 21 °C calor"],
      ["Humedad relativa", "45 – 60 %", "40 – 50 %", "HR 35 % en períodos cortos, invierno extremo"],
      ["Piscina (aire)", "1–2 °C sobre agua, máx. 30 °C", "mismo", "HR < 65 %"],
      ["Piscina (agua)", "24 – 30 °C", "mismo", "Tolerancia espacial ±1,5 °C"]
    ],
    notas: ["Con energía convencional (IT 3.8): ≤ 21 °C calefacción, ≥ 26 °C refrigeración, HR 30–70 %."] },
  { id: "rita-atc", norma: "RITE · IT 1.2.4.3.3", categoria: "Distribución", titulo: "Clases ATC y pérdida de presión (kPa/m)",
    cab: ["Clase ATC", "Pérdida de presión (kPa/m)", "Recomendación"],
    filas: [
      ["1", "0,00033", "Máxima eficiencia"],
      ["2", "0,001", "—"],
      ["3", "0,003", "—"],
      ["4", "0,009", "Mínima recomendada (ATC 4 o mejor)"],
      ["5", "0,027", "—"],
      ["6", "0,0675", "No recomendada"]
    ],
    notas: ["Redes de distribución: clase ATC 4 o mejor."] },
  { id: "rita-sfp", norma: "RITE · IT 1.2.4.3.6", categoria: "Distribución", titulo: "Categorías SFP (W/(m³/s))",
    cab: ["Categoría SFP", "Límite", "Uso típico"],
    filas: SFP_TABLA.map((r) => [r.cat, r.limite, r.uso]),
    notas: ["Suministro acondicionado: SFP 4. Ventilación simple: SFP 3. Extracción: SFP 3 / SFP 2."] },
  { id: "rita-mantenimiento", norma: "RITE · Tabla 3.1 (IT 3.1)", categoria: "Mantenimiento", titulo: "Frecuencia de mantenimiento (orientativa)",
    cab: ["Equipo", "Viviendas", "Otros usos"],
    filas: MANT_TABLA.map((r) => [r.label, r.viviendas, r.otras]),
    notas: ["Las instrucciones del fabricante y el programa de mantenimiento prevalecen sobre estos valores orientativos. Remoto: supervisión continua hasta 2 años solo para ≤ 70 kW."] },
  { id: "rita-presion", norma: "RITE · IT 2", categoria: "Puesta en marcha", titulo: "Presiones de prueba de circuito",
    cab: ["Sistema", "Factor sobre Pmax", "Presión mínima", "Aplicación"],
    filas: [
      ["Circuito cerrado agua (Ts ≤ 100 °C)", "1,5 ×", "6 bar", "Calefacción / refrigeración"],
      ["ACS", "2 ×", "6 bar", "Agua caliente sanitaria"],
      ["Circuito primario solar", "1,5 ×", "3 bar", "Solar térmico (más ensayo de seguridad y estancamiento)"]
    ],
    notas: ["Ensayo preliminar de fugas a baja presión antes de la prueba de presión."]
  }];


/* =========================================================================
   CASOS CORREGIDOS RITE
   ========================================================================= */
const RITE_CASES = [
  {
    id: "rite-c1", categoria: "Ventilación", tipo: "numeric", titulo: "Caudal IDA en sala de reuniones",
    enunciado: "<p>Sala de reuniones de 60 m² con 40 ocupantes, categoría IDA2, sin fumar. Calcular el caudal mínimo de aire exterior.</p>",
    consigna: "<p>Usa el calculador IDA: ocupación y superficie. Queda el mayor de ambos.</p>",
    campos: [
      { id: "caudal", label: "Caudal mínimo aire exterior (dm³/s)", unidad: "dm³/s", resp: () => 500, ayuda: "Ocupación: 12,5 × 40 = 500. Superficie: 0,83 × 60 = 49,8. Mayor = 500." },
      { id: "ida", label: "Categoría IDA", unidad: "—", resp: () => "IDA2" }
    ],
    pasos: "<p>IDA2: 12,5 dm³/s persona. Ocupación: 12,5 × 40 = 500 dm³/s. Superficie (no permanente): 0,83 × 60 = 49,8 dm³/s. Se adopta el mayor: 500 dm³/s.</p>",
    fuente: "RITE IT 1.1.4 / IT 1.2.4."
  },
  {
    id: "rite-c2", categoria: "Confort", tipo: "choice", titulo: "Verificación de confort en verano",
    enunciado: "<p>En verano se miden 24 °C y 50 % HR en un local climatizado con energía convencional. ¿Cumple el rango de confort?</p>",
    opciones: [
      { t: "Sí, cumple verano (23–25 °C, 45–60 %)", ok: true, exp: "Correcto: 24 °C está en 23–25 °C y 50 % en 45–60 %." },
      { t: "No, porque en verano debe ser 21–23 °C", ok: false, exp: "Incorrecto: 21–23 °C es el rango de invierno." },
      { t: "No, porque con energía convencional debe ser ≥ 26 °C", ok: false, exp: "Incorrecto: ≥ 26 °C es la consigna de refrigeración con energía convencional (IT 3.8), no el rango de confort de ocupantes." }
    ],
    pasos: "<p>Verano: 23–25 °C y 45–60 % HR. 24 °C y 50 % HR están dentro del rango. Cumple.</p>",
    fuente: "RITE IT 1.2.3."
  },
  {
    id: "rite-c3", categoria: "Mantenimiento", tipo: "numeric", titulo: "Frecuencia de caldera mural gas",
    enunciado: "<p>Caldera mural de gas de 45 kW en una vivienda unifamiliar. ¿Cada cuánto se revisa según tabla 3.1?</p>",
    consigna: "<p>Selecciona equipo y uso en el calculador de mantenimiento.</p>",
    campos: [
      { id: "freq", label: "Frecuencia de mantenimiento", unidad: "—", resp: () => "2 años", ayuda: "Caldera mural gas ≤ 70 kW, uso viviendas: 2 años." }
    ],
    pasos: "<p>Tabla 3.1 RITE: caldera mural gas ≤ 70 kW → viviendas 2 años, otros usos anual.</p>",
    fuente: "RITE tabla 3.1 (IT 3.1)."
  },
  {
    id: "rite-c4", categoria: "Inspecciones", tipo: "choice", titulo: "Sujeción a inspección energética IT 4",
    enunciado: "<p>Instalación de calefacción con caldera de 85 kW, 18 años desde el primer certificado. ¿Está sujeta a inspección energética?</p>",
    opciones: [
      { t: "Sí, cada 4 años, y además inspección completa al superar 15 años", ok: true, exp: "Correcto: generador > 70 kW → inspección cada 4 años; > 15 años y > 70 kW → inspección completa coincidiendo." },
      { t: "No, porque tiene más de 15 años", ok: false, exp: "Incorrecto: al superar 15 años y > 70 kW se exige inspección completa, no se exime." },
      { t: "Solo si es ACS", ok: false, exp: "Incorrecto: la calefacción > 70 kW sí está sujeta." }
    ],
    pasos: "<p>Calefacción > 70 kW → inspección energética cada 4 años. Más de 15 años desde el primer certificado y > 70 kW → inspección completa coincidiendo con la primera inspección del generador y cada 15 años.</p>",
    fuente: "RITE IT 4."
  },
  {
    id: "rite-c5", categoria: "Eficiencia", tipo: "choice", titulo: "Calefacción por efecto Joule",
    enunciado: "<p>¿Cuándo es admisible la calefacción central por efecto Joule (resistencia eléctrica) según IT 1.2.4.7.1?</p>",
    opciones: [
      { t: "Siempre que sea en vivienda unifamiliar", ok: false, exp: "Incorrecto: no depende del tipo de edificio." },
      { t: "Si el ratio resistencia/compresor ≤ 1,2, o ≥ 2/3 renovable/residual con auxiliar eléctrico, o suficiente almacenamiento en valle", ok: true, exp: "Correcto: IT 1.2.4.7.1." },
      { t: "Nunca, está prohibida en todo caso", ok: false, exp: "Incorrecto: hay excepciones reguladas." }
    ],
    pasos: "<p>IT 1.2.4.7.1: admisible si ratio potencia resistencia / potencia compresor ≤ 1,2, o cobertura ≥ 2/3 anual renovable/residual con auxiliar eléctrico, o almacenamiento suficiente en horas valle.</p>",
    fuente: "RITE IT 1.2.4.7.1."
  },
  {
    id: "rite-c6", categoria: "Puesta en marcha", tipo: "numeric", titulo: "Prueba de presión circuito cerrado",
    enunciado: "<p>Circuito cerrado de agua (calefacción) con presión de trabajo máxima efectiva de 3 bar. ¿Cuál es la presión de prueba?</p>",
    consigna: "<p>Usa el calculador IT 2: 1,5 × Pmax, mínimo 6 bar.</p>",
    campos: [
      { id: "pp", label: "Presión de prueba (bar)", unidad: "bar", resp: () => 6, ayuda: "1,5 × 3 = 4,5 bar, pero el mínimo es 6 bar." }
    ],
    pasos: "<p>IT 2: circuito cerrado Ts ≤ 100 °C → 1,5 × presión máxima efectiva, mínimo 6 bar. 1,5 × 3 = 4,5 bar < 6 bar, por tanto se aplica el mínimo: 6 bar.</p>",
    fuente: "RITE IT 2."
  }
];

/* =========================================================================
   CUESTIONARIO RITE
   ========================================================================= */
const RITE_QUIZ = [
  { q: "¿Cuál es el caudal mínimo de aire exterior por persona en IDA2 (sin fumar)?", opciones: ["5 dm³/s", "8 dm³/s", "12,5 dm³/s", "20 dm³/s"], ok: 2, exp: "IDA2 = 12,5 dm³/s por persona (sin fumar). Con fumar se duplica a 25 dm³/s.", ref: "RITE IT 1.1.4" },
  { q: "¿Qué rango de temperatura y HR se exige en verano para confort de ocupantes?", opciones: ["21–23 °C / 40–50 %", "23–25 °C / 45–60 %", "25 °C / 35 %", "26 °C / 60 %"], ok: 1, exp: "Verano: 23–25 °C y 45–60 % HR. El 21–23 °C es invierno.", ref: "RITE IT 1.2.3" },
  { q: "¿Cada cuántos años se inspecciona energéticamente una calefacción con generador > 70 kW (IT 4)?", opciones: ["Cada 2 años", "Cada 4 años", "Cada 5 años", "No se inspecciona"], ok: 1, exp: "IT 4: inspección energética cada 4 años para generadores > 70 kW.", ref: "RITE IT 4" },
  { q: "¿Qué clase ATC es la mínima recomendada en redes de distribución?", opciones: ["ATC 6", "ATC 4", "ATC 2", "Cualquiera"], ok: 1, exp: "Se recomienda clase ATC 4 o mejor.", ref: "RITE IT 1.2.4.3.3" },
  { q: "¿Cuándo se permite recircular aire extraído de una zona IDA4?", opciones: ["Siempre", "Nunca a IDA1/IDA2", "Solo en verano", "Solo si hay filtros F9"], ok: 1, exp: "El aire extraído de IDA3/IDA4 no se transfiere a IDA1/IDA2.", ref: "RITE IT 1.2.4" },
  { q: "¿Cuál es la presión de prueba mínima de un circuito cerrado de agua (Ts ≤ 100 °C)?", opciones: ["1,5 × Pmax sin mínimo", "6 bar", "3 bar", "2 × Pmax"], ok: 1, exp: "1,5 × presión máxima efectiva, mínimo 6 bar.", ref: "RITE IT 2" },
  { q: "¿Qué categoría SFP se asigna al aire acondicionado de suministro?", opciones: ["SFP 3", "SFP 4", "SFP 2", "SFP 7"], ok: 1, exp: "Aire acondicionado de suministro: SFP 4 (≤ 2.000 W/(m³/s)).", ref: "RITE IT 1.2.4.3.6" },
  { q: "¿Cuál es el CO2 admisible sobre exterior en IDA3?", opciones: ["350 ppm", "500 ppm", "800 ppm", "1200 ppm"], ok: 2, exp: "IDA3: 800 ppm de CO2 sobre el nivel exterior.", ref: "RITE IT 1.1.4" },
  { q: "¿Cuándo es admisible la calefacción central por efecto Joule?", opciones: ["Nunca", "Siempre en viviendas", "Si ratio resistencia/compresor ≤ 1,2 o ≥ 2/3 renovable con auxiliar eléctrico", "Solo en verano"], ok: 2, exp: "IT 1.2.4.7.1: admisible bajo condiciones estrictas (ratio ≤ 1,2 o ≥ 2/3 renovable/residual o almacenamiento valle).", ref: "RITE IT 1.2.4.7.1" },
  { q: "¿Qué equipo tiene mantenimiento anual en 'otros usos' según tabla 3.1?", opciones: ["Calentador ACS gas ≤ 24,4 kW", "Caldera mural gas ≤ 70 kW", "Solar térmica > 14 kW", "Generador > 70 kW"], ok: 1, exp: "Caldera mural gas ≤ 70 kW: otros usos = anual (viviendas = 2 años).", ref: "RITE tabla 3.1" }
];

/* =========================================================================
   CHECKLIST RITE
   ========================================================================= */
const RITE_CHECKLIST = [
  { grupo: "Ventilación y calidad del aire", items: [
    "Caudal de aire exterior según categoría IDA (tabla IT 1.1.4).",
    "Si se permite fumar: caudal por persona × 2 y zona estanca en depresión.",
    "Filtración según ODA e IDA (tabla 1.4.2.5); filtros finales tras tratamiento.",
    "No transferir extracción IDA3/IDA4 a IDA1/IDA2; recirculación solo desde IDA1 o a locales de servicio.",
    "CO2 dentro del límite de categoría (ppm sobre exterior)."
  ] },
  { grupo: "Confort e higiene", items: [
    "Temperatura y HR dentro del rango verano/invierno.",
    "Con energía convencional: ≤ 21 °C calefacción, ≥ 26 °C refrigeración, HR 30–70 % (IT 3.8).",
    "Piscina: aire 1–2 °C sobre agua (máx. 30 °C), HR < 65 %; agua 24–30 °C.",
    "Ventilación híbrida o mecánica; flujo seco → húmedo."
  ] },
  { grupo: "Eficiencia energética", items: [
    "Aportación renovable/residual/cogeneración (IT 1.2.4.6.1; ver DB-HE4).",
    "Piscinas descubiertas y espacios al aire libre: solo renovable/residual.",
    "Calefacción por efecto Joule solo si cumple IT 1.2.4.7.1.",
    "Emisores diseñados a máximo 60 °C; quemadores de gas modulantes."
  ] },
  { grupo: "Mantenimiento e inspecciones", items: [
    "Programa de mantenimiento según tabla 3.1 y fabricante (IT 3.1).",
    "Inspección energética cada 4 años si generador > 70 kW (IT 4).",
    "Inspección completa > 15 años y > 70 kW (IT 4).",
    "Libro de mantenimiento y registro de inspecciones actualizado."
  ] },
  { grupo: "Puesta en marcha (IT 2)", items: [
    "Ensayo de fugas a baja presión antes de la prueba de presión.",
    "Prueba de presión: 1,5 × Pmax (mín. 6 bar) circuito cerrado agua; 2 × (mín. 6 bar) ACS.",
    "Pruebas finales de conductos UNE-EN 12599.",
    "Registro de puesta en marcha firmado."
  ] }
];

/* =========================================================================
   NORMATIVA RITE
   ========================================================================= */
const RITE_NORMAS = [
  { t: "Real Decreto 1027/2007 — RITE", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-20677" },
  { t: "Real Decreto 238/2013 — modificación RITE", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2013-4649" },
  { t: "Real Decreto 178/2021 — modificación RITE", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4153" },
  { t: "RITE — página oficial MITERD", u: "https://www.miteco.gob.es/ca/energia/eficiencia/rite.html" },
  { t: "UNE 60670-6:2014 — aparatos tipo B", u: "https://www.une.org/" }
];
const RITE_NORMAS_UNE = [
  "UNE 100012 — Conductos de metal para ventilación y climatización",
  "UNE-EN 12237 — Conductos de metal, estanqueidad",
  "UNE-EN 12599 — Pruebas de puesta en marcha de sistemas de ventilación",
  "UNE 100030 — Prevención y control de legionelosis",
  "UNE 60670-6:2014 — Aparatos de gas tipo B",
  "Comisión Decisión 2013/114/UE — SPF de bombas de calor"
];

/* =========================================================================
   Configuración completa RITE (se fusiona con RITE_CONFIG en rite-app o rite.html)
   ========================================================================= */
Object.assign(RITE_CONFIG, {
  guide: RITE_GUIDE,
  tables: RITE_TABLES,
  cases: RITE_CASES,
  quiz: RITE_QUIZ,
  checklist: RITE_CHECKLIST,
  normativa: { fuentes: RITE_NORMAS, normas: RITE_NORMAS_UNE,
    alcance: "<p>Este asistente cubre el RITE (RD 1027/2007 y modificaciones). No sustituye al proyecto térmico ni a la comprobación de DB-HE/CTE para energías renovables.</p>" },
  searchExamples: ["caudal IDA", "confort verano", "tabla 3.1", "IT 2 presión", "SFP", "inspección 4 años", "caldera mural gas"]
});
