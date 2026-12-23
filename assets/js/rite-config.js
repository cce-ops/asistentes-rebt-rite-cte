/* =========================================================================
   rite-config.js — Configuración del asistente RITE (para core.js)
   El motor de cálculo vive en rite-engine.js; los datos en rite-data.js.
   ========================================================================= */
"use strict";

const RITE_CONFIG = {
  id: "rite",
  title: "Asistente RITE · RD 1027/2007",
  description: "Instalaciones térmicas en los edificios: IDA, confort, eficiencia, mantenimiento, inspecciones, prueba de presión IT 2, tablas, casos y cuestionario. Sin API key.",
  badge: "RITE · RD 1027/2007",
  short: "Instalaciones térmicas en los edificios",
  footerNote: "Datos extraídos del Reglamento de Instalaciones Térmicas (RD 1027/2007 modificado por RD 238/2013 y RD 178/2021). Uso personal; no sustituye al proyecto firmado por técnico competente.",
  hero: {
    eyebrow: "RITE · Instalaciones térmicas en los edificios",
    title: "Cuaderno técnico RITE",
    lede: "Caudales IDA y ventilación, confort térmico e higiene, eficiencia energética (IT 1.2.4), mantenimiento (IT 3.1), inspecciones energéticas (IT 4) y prueba de presión (IT 2). Todo se calcula en el navegador, sin conexión ni API key.",
    note: "Selecciona una pestaña del menú superior. Usa el buscador global (/) para saltar a tablas, casos o preguntas del cuestionario.",
    facts: [
      { k: "Norma", v: "RD 1027/2007 <small>mod. RD 238/2013, RD 178/2021</small>" },
      { k: "Vigencia", v: "BOE <small>consolidado 02/08/2022</small>" },
      { k: "IDA", v: "20 / 12,5 / 8 / 5 <small>dm³/s·persona</small>" },
      { k: "Mantenimiento", v: "Tabla 3.1 <small>IT 3.1</small>" }
    ],
    ctas: [
      { label: "IDA y ventilación", tab: "ida" },
      { label: "Guía RITE", tab: "guia" }
    ]
  },
  tabs: [
    { id: "ida", label: "Ventilación IDA", kind: "mount", mount: null },
    { id: "confort", label: "Confort térmico", kind: "mount", mount: null },
    { id: "eficiencia", label: "Eficiencia energética", kind: "mount", mount: null },
    { id: "mantenimiento", label: "Mantenimiento", kind: "mount", mount: null },
    { id: "inspecciones", label: "Inspecciones", kind: "mount", mount: null },
    { id: "presion", label: "Pruebas y puesta en marcha (IT 2)", kind: "mount", mount: null },
    { id: "guia", label: "Guía", kind: "guide" },
    { id: "tablas", label: "Tablas y buscador", kind: "tablas" },
    { id: "casos", label: "Casos corregidos", kind: "casos" },
    { id: "cuestionario", label: "Cuestionario", kind: "cuestionario" },
    { id: "checklist", label: "Checklist", kind: "checklist" },
    { id: "normativa", label: "Normativa", kind: "normativa" },
    { id: "buscar", label: "Buscar", kind: "buscar" },
    { id: "incendios", label: "Incendios", kind: "link", href: "incendios.html" }
  ],
  guide: [],
  tables: [],
  cases: [],
  quiz: [],
  checklist: [],
  normativa: { fuentes: [], normas: [], alcance: "" },
  searchExamples: ["caudal IDA", "confort verano", "tabla 3.1", "IT 2 presión", "SFP", "inspección 4 años"]
};
