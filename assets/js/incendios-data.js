/* =========================================================================
   incendios-data.js — Incendios (RD 164/2025 RSCIEI, RD 513/2017 RIPCI, CTE DB-SI)
   Guía, tablas, documentación (checklist) y normativa.
   ========================================================================= */
"use strict";

const INCENDIOS_GUIDE = [
  {
    id: "inc-marco", title: "1. Marco normativo",
    summary: "RSCIEI, RIPCI y CTE DB-SI: qué regula cada uno y cómo se relacionan.",
    blocks: [
      { p: "El <strong>RSCIEI</strong> (Real Decreto 164/2025, BOE-A-2025-7190, en vigor 10/05/2025) aprueba el Reglamento de Seguridad contra Incendios en los Establecimientos Industriales, derogando al RD 2267/2004. Se aplica a establecimientos industriales y almacenes." },
      { p: "El <strong>RIPCI</strong> (Real Decreto 513/2017) regula las instalaciones de protección contra incendios (diseño, instalación, mantenimiento e inspección), modificado por el RD 164/2025." },
      { p: "El <strong>CTE DB-SI</strong> (Documento Básico Seguridad en caso de Incendio) regula la seguridad en caso de incendio en la edificación (sectorización, evacuación, medios de protección)." },
      { callout: "Los establecimientos existentes anteriores al 10/05/2025 no se adaptan salvo reforma, cambio de actividad o ampliación que aumente superficie o nivel de riesgo (DT 1.ª RSCIEI). Sí aplican funcionamiento, mantenimiento, inspecciones y actuación en caso de incendio.", tipo: "warn", title:"Establecimientos existentes" }
    ]
  },
  {
    id: "inc-rsciei", title: "2. Clasificador industrial (RSCIEI anexo I y II)",
    summary: "Caracterización por configuración, superficie, Qs y actividad. Nivel de riesgo intrínseco (NRI) y exigencias.",
    blocks: [
      { p: "El RSCIEI clasifica el establecimiento por <strong>configuración</strong> (AV, AH, B, C, D), <strong>planta</strong> (sobre/bajo rasante), <strong>superficie</strong>, <strong>densidad de carga de fuego Qs</strong> (MJ/m²) y <strong>actividad</strong> (fabricación / almacenamiento / mixto). A partir de ahí se obtiene el NRI (subniveles 1 a 8) y las exigencias constructivas, de evacuación y de protección." },
      { table: "inc-nri" },
      { table: "inc-sector" },
      { p: "La superficie máxima de sector (tabla 2.1.1) puede multiplicarse ×1,25 si la fachada accesible es ≥ 50 % del perímetro (nota 2) y ×2 con rociadores automáticos en todo el sector (nota 3); son acumulables (×2,5). En planta bajo rasante, NRI Bajo 1/2 → máximo 400 m²; el resto se divide por dos (nota 1)." },
      { callout: "Configuración tipo D (espacio abierto): no tiene superficie máxima de sector; se definen áreas de incendio con separación perimetral o elementos EI 60/90/120 según NRI.", tipo: "norma", title: "Tipo D" }
    ]
  },
  {
    id: "inc-cte", title: "3. Clasificador CTE DB-SI",
    summary: "Uso, umbral de aplicación, superficie de sector, ocupación y evacuación.",
    blocks: [
      { p: "El DB-SI se aplica a edificios de uso general no industrial (vivienda, oficinas, hospitales, docentes, comercial, pública concurrencia, aparcamiento, almacén). Cada uso tiene un umbral de aplicación y una superficie máxima de sector (tabla 1.1)." },
      { table: "inc-cte-usos" },
      { p: "La ocupación se calcula por densidad (m²/persona) si no se introduce manualmente. Los recorridos de evacuación son ≤ 25 m con una salida y ≤ 50 m con dos o más (tabla 3.1), incrementables +25 % con extinción automática. El dimensionado de puertas (A ≥ P/200 ≥ 0,80 m), pasillos (A ≥ P/200 ≥ 1,00 m) y escaleras sigue la tabla 4.1." },
      { callout: "El almacén como uso DB-SI se clasifica según RSCIEI (Q_T ≥ 3·10⁶ MJ o altura de almacenamiento > 3 m).", tipo: "norma", title: "Uso Almacén" }
    ]
  },
  {
    id: "inc-proteccion", title: "4. Protección contra incendios (RIPCI anexo III)",
    summary: "Extintores, BIE, rociadores, control de humos, hidrantes, alumbrado de emergencia.",
    blocks: [
      { p: "Dotación de extintores clase A según NRI: bajo/medio 21 A (hasta 600/400 m²), alto 34 A (hasta 300 m²), con uno más por cada 200 m² de exceso y recorrido máximo 15 m (25 m en tipo D). Extintores clase B según volumen de líquidos inflamables (tabla 3.4.2)." },
      { p: "BIE: tipo 25 mm en bajo/medio, 45 mm en alto; requeridos según configuración, superficie y NRI (anexo III, 5.1). Rociadores automáticos: umbrales según configuración, actividad y NRI (tabla 7.1.1); en mixto se aplica cociente Σ(S/Sumbral) ≥ 1." },
      { p: "Control de humos y de calor: umbrales según actividad y NRI (apartado 8.2); en mixto también se aplica cociente mixto. Hidrantes exteriores según superficie y NRI (tablas 3.3.1 y 3.3.2)." },
      { p: "Alumbrado de emergencia y señalización conforme a CTE DB-SUA 4 y anexo I del RIPCI." }
    ]
  },
  {
    id: "inc-documentacion", title: "5. Documentación y mantenimiento",
    summary: "Proyecto/memoria, puesta en servicio, inspecciones y checklist.",
    blocks: [
      { p: "Proyecto de seguridad contra incendios firmado por técnico competente (art. 10), salvo memoria técnica si < 300 m² y todo NRI bajo (art. 10.4). Comunicación de puesta en servicio ante el órgano competente en industria de la CCAA (art. 11)." },
      { p: "Inspección periódica del establecimiento por organismo de control, al menos cada 5 años (art. 13). Contrato de mantenimiento vigente con empresa habilitada (RIPCI) y registro de operaciones (anexo II RIPCI)." },
      { callout: "Excepción art. 5.2: Qs ≤ 42 MJ/m², superficie ≤ 120 m², todo NRI bajo y recinto propio separado → memoria técnica y solo extintores, alumbrado de emergencia y mantenimiento (art. 12).", tipo: "info", title: "Excepción pequeña instalación" }
    ]
  }
];

const INCENDIOS_TABLES = [
  { id: "inc-nri", norma: "RSCIEI · Anexo I tabla 1.3.1", categoria: "RSCIEI", titulo: "Nivel de riesgo intrínseco según Qs",
    cab: ["Nivel", "Subnivel", "Densidad de carga de fuego Qs (MJ/m²)"],
    filas: NRI_TABLA.map(r => [r.nivel, r.sub, r.txt]),
    notas: ["El NRI se subclasifica de 1 a 8. Qs se calcula según los apartados 3.2.1 a 3.2.4 del anexo I."] },
  { id: "inc-sector", norma: "RSCIEI · Anexo II tabla 2.1.1", categoria: "RSCIEI", titulo: "Máxima superficie construida admisible de cada sector de incendio (m²)",
    cab: ["NRI", "Tipo AV", "Tipo AH", "Tipo B", "Tipo C"],
    filas: ["B1","B2","M3","M4","M5","A6","A7","A8"].map(k => {
      const lab = ({ B1:"Bajo 1",B2:"Bajo 2",M3:"Medio 3",M4:"Medio 4",M5:"Medio 5",A6:"Alto 6",A7:"Alto 7",A8:"Alto 8" })[k];
      return [lab, T_2_1_1.AV[k], T_2_1_1.AH[k], T_2_1_1.B[k], T_2_1_1.C[k]].map(v => v === "SINL" ? "Sin límite (nota 4)" : v === "NO" ? "No admitido" : String(v));
    }),
    notas: ["Nota 1.a/1.b: en planta bajo rasante, 400 m² para Bajo 1 y Bajo 2; el resto se divide por dos.","Nota 2: fachada accesible ≥ 50 % del perímetro ⇒ ×1,25.","Nota 3: rociadores automáticos en todo el sector ⇒ ×2. Notas 2 y 3 acumulables (×2,5).","Nota 4: tipo C sin límite si hay sistema fijo automático y > 10 m libres a otros establecimientos."] },
  { id: "inc-cte-usos", norma: "CTE DB-SI tabla 1.1", categoria: "CTE", titulo: "Usos, umbral y superficie máxima de sector",
    cab: ["Uso", "Umbral de aplicación", "Sector máx. (m²)", "Densidad"],
    filas: CTE_USOS.map(u => [u.nombre, u.umbral, u.sector ? infmt(u.sector) : "RSCIEI", u.densTxt]),
    notas: ["La superficie de sector puede duplicarse con instalación automática de extinción."] },
  { id: "inc-extintores", norma: "RSCIEI · Anexo III tabla 3.4.1", categoria: "Protección", titulo: "Dotación de extintores portátiles (clase A)",
    cab: ["NRI", "Eficacia mínima", "Superficie máxima protegida"],
    filas: [
      ["Riesgo bajo", "21 A", "Hasta 600 m² (uno más por cada 200 m² o fracción en exceso)"],
      ["Riesgo medio", "21 A", "Hasta 400 m² (uno más por cada 200 m² o fracción en exceso)"],
      ["Riesgo alto", "34 A", "Hasta 300 m² (uno más por cada 200 m² o fracción en exceso)"]
    ],
    notas: ["Recorrido máximo horizontal hasta un extintor: 15 m (25 m en áreas de incendio tipo D)."] },
  { id: "inc-bie", norma: "RSCIEI · Anexo III tabla 3.5.1", categoria: "Protección", titulo: "Tipo de BIE según NRI",
    cab: ["NRI", "Tipo de BIE"],
    filas: [["Riesgo bajo", "25 mm"], ["Riesgo medio", "25 mm"], ["Riesgo alto", "45 mm"]],
    notas: ["Se admiten BIE de 25 mm con toma adicional de 45 mm, dimensionando para ambos tipos."] },
  { id: "inc-rociadores", norma: "RSCIEI · Anexo III tabla 7.1.1", categoria: "Protección", titulo: "Rociadores automáticos — umbrales de instalación",
    cab: ["Configuración", "Fabricación", "Almacenamiento"],
    filas: [
      ["AV", "NRI medio ≥ 500 m²", "NRI medio ≥ 300 m²"],
      ["AH", "NRI medio ≥ 1.500 m²; alto ≥ 750 m²", "NRI medio ≥ 1.000 m²; alto ≥ 600 m²"],
      ["B", "NRI medio ≥ 2.500 m²; alto ≥ 1.000 m²", "NRI medio ≥ 1.500 m²; alto ≥ 800 m²"],
      ["C", "NRI medio ≥ 3.500 m²; alto ≥ 2.000 m²", "NRI medio ≥ 2.000 m²; alto ≥ 1.000 m²"]
    ],
    notas: ["Si coexisten fabricación y almacenamiento: Σ(S/S_umbral) ≥ 1. Pueden sustituirse por otros sistemas fijos automáticos del RIPCI con nivel de seguridad equivalente."] },
  { id: "inc-recorridos", norma: "RSCIEI · Anexo II tabla 2.3.1", categoria: "Evacuación", titulo: "Recorridos de evacuación (m)",
    cab: ["NRI", "Una salida", "Sin alternativa", "Salida más próxima (2+ salidas)"],
    filas: ["Bajo","Medio","Alto"].map(n => [n, T_2_3_1[n].una, T_2_3_1[n].sinAlt, T_2_3_1[n].dos]),
    notas: ["Nota 4: +25 % con extinción automática o con control de humos y calor (no acumulables)."] }
];

const INCENDIOS_CHECKLIST = [
  { grupo: "Proyecto y documentación técnica (RSCIEI)", items: [
    "Proyecto de seguridad contra incendios firmado por técnico competente (art. 10).",
    "Memoria técnica (sustituye al proyecto si < 300 m², todo NRI bajo y sin técnicas equivalentes) — art. 10.4.",
    "Caracterización del establecimiento: configuración, sectores/áreas de incendio y NRI (anexo I).",
    "Cálculo justificativo de Qs por sector o área de incendio (anexo I, apartado 3.2).",
    "Justificación de soluciones de seguridad equivalente / diseño prestacional, con informe de tercero (art. 10.3).",
    "Memoria técnica del art. 5.2 si Qs ≤ 42 MJ/m² y superficie ≤ 120 m²."
  ] },
  { grupo: "Puesta en servicio (art. 11)", items: [
    "Comunicación de puesta en servicio ante el órgano competente en industria de la CCAA.",
    "Certificado de técnico competente: adecuación al proyecto, nº de sectores/áreas y NRI de cada uno (art. 11.1.b).",
    "Acta de inspección inicial de organismo de control (≥ 1.000 m² de NRI medio+alto, o art. 10.3 / 5.3).",
    "Documentación del RIPCI art. 20: certificado de instalador y contrato de mantenimiento."
  ] },
  { grupo: "Funcionamiento y mantenimiento", items: [
    "Contrato de mantenimiento vigente con empresa habilitada (RIPCI).",
    "Registro de operaciones de mantenimiento (tablas I y II del anexo II RIPCI).",
    "Plan de autoprotección, si resulta exigible (RD 393/2007).",
    "Formación e información a ocupantes sobre actuación en caso de incendio."
  ] },
  { grupo: "Inspecciones", items: [
    "Inspección periódica del establecimiento por organismo de control, al menos cada 5 años (art. 13).",
    "Acta de la última inspección periódica firmada y a disposición del órgano competente.",
    "Inspecciones de instalaciones de protección activa según RIPCI (art. 22)."
  ] },
  { grupo: "Edificación (CTE DB-SI)", items: [
    "Justificación de sectorización, ocupación y medios de evacuación (SI 1 y SI 3).",
    "Cálculo de ocupación y dimensionado de salidas, pasillos y escaleras (SI 3, tablas 2.1, 3.1 y 4.1).",
    "Dotación de extintores y alumbrado de emergencia (SI 4 / DB-SUA 4)."
  ] }
];

const INCENDIOS_NORMAS = [
  { t: "Real Decreto 164/2025 — RSCIEI (texto consolidado)", u: "https://boe.es/buscar/act.php?id=BOE-A-2025-7190" },
  { t: "Real Decreto 513/2017 — RIPCI (texto consolidado)", u: "https://boe.es/buscar/act.php?id=BOE-A-2017-8491" },
  { t: "CTE DB-SI — Seguridad en caso de incendio", u: "https://www.codigotecnico.org/cedoc/es/cte/Guias/DB%20SI%202019%20Feb%20pdf/DBSI.pdf" },
  { t: "Guía Técnica de Aplicación del RSCIEI", u: "https://industria.gob.es/Calidad-Industrial/seguridadindustrial/instalacionesindustriales/seguridad-incendios/Paginas/RD-164-2025.aspx" }
];
const INCENDIOS_NORMAS_UNE = [
  "RD 164/2025 — RSCIEI (establecimientos industriales)",
  "RD 513/2017 — RIPCI (instalaciones de protección contra incendios)",
  "CTE DB-SI — Seguridad en caso de incendio (edificación)",
  "CTE DB-SUA 4 — Alumbrado de emergencia",
  "RD 393/2007 — Plan de autoprotección"
];

Object.assign(INCENDIOS_CONFIG, {
  guide: INCENDIOS_GUIDE,
  tables: INCENDIOS_TABLES,
  cases: [],
  quiz: [],
  checklist: INCENDIOS_CHECKLIST,
  normativa: { fuentes: INCENDIOS_NORMAS, normas: INCENDIOS_NORMAS_UNE,
    alcance: "<p>Este asistente cubre el RSCIEI (RD 164/2025), el RIPCI (RD 513/2017) y el CTE DB-SI. No sustituye al proyecto de seguridad contra incendios firmado por técnico competente.</p>" },
  searchExamples: ["Qs", "sector", "NRI", "extintores", "BIE", "rociadores", "evacuación", "DB-SI"]
});
