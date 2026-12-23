/* =========================================================================
   cte-config.js — Configuración del asistente CTE (para core.js)
   El motor de cálculo vive en cte-engine.js; los datos en cte-data.js.
   ========================================================================= */
"use strict";

const CTE_CONFIG = {
  id: "cte",
  title: "Asistente CTE · RD 314/2006",
  description: "Código Técnico de la Edificación: ruta de aplicación, DB-SI (incendios), DB-SUA (accesibilidad), DB-HE (ahorro energía), DB-HS (salubridad), tablas, casos y cuestionario. Sin API key.",
  badge: "CTE · RD 314/2006",
  short: "Código Técnico de la Edificación",
  footerNote: "Datos extraídos del CTE (RD 314/2006, RD 732/2019, RD 450/2022 HE6, RD 164/2025 DB-SI/RSCIEI). Uso personal; no sustituye al proyecto firmado por técnico competente.",
  hero: {
    eyebrow: "CTE · Código Técnico de la Edificación",
    title: "Cuaderno técnico CTE",
    lede: "Ruta de aplicación, DB-SI (incendios: sectores, riesgo, evacuación, PCI), DB-SUA (accesibilidad: rampas, escaleras), DB-HE (HE0 a HE6), DB-HS (HS3 ventilación, HS4, HS6 radón), tablas, casos y cuestionario. Todo se calcula en el navegador, sin conexión ni API key.",
    note: "Selecciona una pestaña del menú superior. Usa el buscador global (/) para saltar a tablas, casos o preguntas del cuestionario.",
    facts: [
      { k: "Norma", v: "RD 314/2006 <small>mod. RD 732/2019, 450/2022, 164/2025</small>" },
      { k: "DB-SI", v: "Incendios <small>+ RSCIEI</small>" },
      { k: "DB-HE", v: "HE0-HE6 <small>ahorro energía</small>" },
      { k: "DB-HS", v: "Salubridad <small>HS3, HS4, HS6</small>" }
    ],
    ctas: [
      { label: "Ruta de aplicación", tab: "ruta" },
      { label: "Guía CTE", tab: "guia" }
    ]
  },
  tabs: [
    { id: "ruta", label: "Ruta de aplicación", kind: "mount", mount: null },
    { id: "si", label: "SI · Incendios", kind: "mount", mount: null },
    { id: "sua", label: "SUA · Accesibilidad", kind: "mount", mount: null },
    { id: "he", label: "HE · Ahorro energía", kind: "mount", mount: null },
    { id: "hs", label: "HS · Salubridad", kind: "mount", mount: null },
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
  searchExamples: ["sector", "riesgo", "HE0", "HE4", "rampa", "escalera", "HS3", "radón", "PCI", "evacuación"]
};
