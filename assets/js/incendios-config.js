/* =========================================================================
   incendios-config.js — Configuración del asistente Incendios (para core.js)
   Motor en incendios-engine.js; datos en incendios-data.js.
   ========================================================================= */
"use strict";

const INCENDIOS_CONFIG = {
  id: "incendios",
  title: "Asistente Incendios · RSCIEI / RIPCI / CTE DB-SI",
  description: "Caracterización y exigencias de seguridad contra incendios: RSCIEI (RD 164/2025), RIPCI (RD 513/2017) y CTE DB-SI. Clasificador, tablas, documentación y normativa. Sin API key.",
  badge: "Incendios · RSCIEI / RIPCI / CTE DB-SI",
  short: "Seguridad contra incendios",
  footerNote: "Datos extraídos de BOE-A-2025-7190 (RD 164/2025 RSCIEI), RD 513/2017 (RIPCI) y CTE DB-SI. Uso personal; no sustituye al proyecto firmado por técnico competente.",
  hero: {
    eyebrow: "Seguridad contra incendios · RSCIEI / RIPCI / CTE DB-SI",
    title: "Cuaderno técnico Incendios",
    lede: "Clasificador industrial según el anexo I del RSCIEI (configuración, superficie, Qs, actividad) y clasificador CTE DB-SI (uso, ocupación, sectorización, evacuación). Con tablas de referencia, checklist de documentación y normativa. Todo se calcula en el navegador, sin conexión ni API key.",
    note: "Selecciona una pestaña del menú superior. Usa el buscador global (/) para saltar a tablas o documentación.",
    facts: [
      { k: "Norma", v: "RD 164/2025 <small>RSCIEI</small>" },
      { k: "RIPCI", v: "RD 513/2017 <small>mod. RD 164/2025</small>" },
      { k: "CTE", v: "DB-SI <small>incendios</small>" },
      { k: "NRI", v: "Bajo 1 … Alto 8 <small>según Qs</small>" }
    ],
    ctas: [
      { label: "Clasificador industrial", tab: "clasificador" },
      { label: "Guía RSCIEI", tab: "guia" }
    ]
  },
  tabs: [
    { id: "clasificador", label: "Clasificador industrial", kind: "mount", mount: null },
    { id: "cte", label: "Clasificador CTE DB-SI", kind: "mount", mount: null },
    { id: "guia", label: "Guía", kind: "guide" },
    { id: "tablas", label: "Tablas", kind: "tablas" },
    { id: "documentacion", label: "Documentación", kind: "checklist" },
    { id: "normas", label: "Normativa", kind: "normativa" },
    { id: "buscar", label: "Buscar", kind: "buscar" }
  ],
  guide: [],
  tables: [],
  cases: [],
  quiz: [],
  checklist: [],
  normativa: { fuentes: [], normas: [], alcance: "" },
  searchExamples: ["Qs", "sector", "NRI", "extintores", "BIE", "rociadores", "evacuación", "DB-SI"]
};
