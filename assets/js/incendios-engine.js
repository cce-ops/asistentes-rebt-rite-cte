/* =========================================================================
   incendios-engine.js — Motor de cálculo RSCIEI / RIPCI / CTE DB-SI
   Funciones puras: reciben datos y devuelven resultados. Sin DOM.
   Fuente verificada: RD 164/2025 (RSCIEI), RD 513/2017 (RIPCI), CTE DB-SI.
   ========================================================================= */
"use strict";

const REDONDEO = Math.round;

/* Caída de utilidad reutilizable (si core no la expusiera, la definimos aquí) */
function infmt(n) {
  if (n === null || n === undefined || n === "") return "—";
  if (typeof n === "string") return n;
  return Number(n).toLocaleString("es-ES", { maximumFractionDigits: 2 });
}

/* ---------- Tabla 1.3.1 RSCIEI: nivel de riesgo intrínseco ---------- */
const NRI_TABLA = [
  { nivel: "Bajo", sub: 1, label: "Bajo 1", min: 0, max: 425, txt: "Qs ≤ 425" },
  { nivel: "Bajo", sub: 2, label: "Bajo 2", min: 425, max: 850, txt: "425 < Qs ≤ 850" },
  { nivel: "Medio", sub: 3, label: "Medio 3", min: 850, max: 1275, txt: "850 < Qs ≤ 1.275" },
  { nivel: "Medio", sub: 4, label: "Medio 4", min: 1275, max: 1700, txt: "1.275 < Qs ≤ 1.700" },
  { nivel: "Medio", sub: 5, label: "Medio 5", min: 1700, max: 3400, txt: "1.700 < Qs ≤ 3.400" },
  { nivel: "Alto", sub: 6, label: "Alto 6", min: 3400, max: 6800, txt: "3.400 < Qs ≤ 6.800" },
  { nivel: "Alto", sub: 7, label: "Alto 7", min: 6800, max: 13600, txt: "6.800 < Qs ≤ 13.600" },
  { nivel: "Alto", sub: 8, label: "Alto 8", min: 13600, max: Infinity, txt: "Qs > 13.600" }
];

function nivelDeQs(qs) {
  if (qs === "" || qs === null || isNaN(qs)) return null;
  const q = Number(qs);
  return NRI_TABLA.find(r => q > r.min && q <= r.max) || NRI_TABLA[0];
}

/* ---------- Tabla 2.1.1 RSCIEI: superficie máxima de sector (m²) ----------
   claves: B1 B2 M3 M4 M5 A6 A7 A8   valores: número | "NO" | "SINL"  */
const T_2_1_1 = {
  AV: { B1: 2000, B2: 1000, M3: 500, M4: 400, M5: 300, A6: "NO", A7: "NO", A8: "NO" },
  AH: { B1: 6000, B2: 4000, M3: 3500, M4: 3000, M5: 2500, A6: 2000, A7: 1500, A8: "NO" },
  B:  { B1: 12000, B2: 8000, M3: 7000, M4: 6000, M5: 5000, A6: 4000, A7: 3000, A8: "NO" },
  C:  { B1: "SINL", B2: 12000, M3: 10000, M4: 8000, M5: 7000, A6: 6000, A7: 5000, A8: 4000 }
};

function superficieMaxima(cfg, nivel, sub, planta, fachadaPct, rociadores) {
  const key = ({ Bajo: "B", Medio: "M", Alto: "A" }[nivel]) + sub;
  const base = T_2_1_1[cfg] ? T_2_1_1[cfg][key] : undefined;
  const notas = [];
  if (base === undefined) return { valor: "—", notas: ["Configuración no definida."] };
  if (base === "NO") return { valor: "No admitido", notas: ["Ubicación no permitida según tabla 2.1.1 (y sección III del anexo II)."] };
  if (base === "SINL") {
    notas.push("Sin límite condicionado a la nota 4: sistema fijo de extinción automático en todo el sector y más de 10 m libres de mercancías combustibles hasta otros establecimientos o límites de parcela edificables.");
    if (planta === "bajo") notas.push("Nota 1.b: en planta bajo rasante el valor de referencia se dividiría por dos; sin efecto práctico al no haber límite.");
    if (fachadaPct >= 50) notas.push("Nota 2: fachada accesible ≥ 50 % del perímetro (×1,25); sin efecto práctico al no haber límite.");
    if (rociadores) notas.push("Nota 3: rociadores automáticos en todo el sector (×2); sin efecto práctico al no haber límite.");
    return { valor: "Sin límite (condicionado)", notas };
  }
  let val = base;
  if (planta === "bajo") {
    if (sub <= 2) {
      val = 400;
      notas.push("Nota 1.a: sector en planta bajo rasante con NRI Bajo 1 o Bajo 2 → máximo 400 m².");
    } else {
      val = val / 2;
      notas.push("Nota 1.b: sector en planta bajo rasante → la superficie máxima se divide por dos.");
    }
  }
  if (fachadaPct >= 50) {
    val = val * 1.25;
    notas.push("Nota 2: fachada accesible ≥ 50 % del perímetro → ×1,25.");
  }
  if (rociadores) {
    val = val * 2;
    notas.push("Nota 3: rociadores automáticos (u otro sistema fijo automático) cubriendo todo el sector → ×2.");
  }
  return { valor: REDONDEO(val), notas };
}

/* ---------- Tabla 2.1.2 RF sectores / 2.5.1 estructura / 2.2.1 separadores ---------- */
const T_2_1_2 = {
  AV: { Bajo: ["NO", "EI 120"], Medio: ["NO", "EI 120"], Alto: ["NO", "NO"] },
  AH: { Bajo: ["EI 120", "EI 90"], Medio: ["EI 180", "EI 120"], Alto: ["NO", "EI 180"] },
  B:  { Bajo: ["EI 90", "EI 60"],  Medio: ["EI 120", "EI 90"],  Alto: ["EI 180", "EI 120"] },
  C:  { Bajo: ["EI 60", "EI 30"],  Medio: ["EI 90", "EI 60"],   Alto: ["EI 120", "EI 90"] }
};
const T_2_5_1 = {
  AV: { Bajo: ["NO", "R 120"], Medio: ["NO", "R 120"], Alto: ["NO", "NO"] },
  AH: { Bajo: ["R 120", "R 90"], Medio: ["R 180", "R 120"], Alto: ["NO", "R 180"] },
  B:  { Bajo: ["R 90", "R 60"],  Medio: ["R 120", "R 90"],  Alto: ["R 180", "R 120"] },
  C:  { Bajo: ["R 60", "R 30"],  Medio: ["R 90", "R 60"],   Alto: ["R 120", "R 90"] }
};
const T_2_2_1 = { Bajo: "EI 120", Medio: "EI 180", Alto: "EI 240" };

/* ---------- Tabla 2.3.1 recorridos de evacuación (m) ---------- */
const T_2_3_1 = {
  Bajo: { una: 50, sinAlt: 50, dos: 65 },
  Medio: { una: 35, sinAlt: 35, dos: 50 },
  Alto: { una: 20, sinAlt: 20, dos: 35 }
};
function recorridos(nivel, rociadores, humos) {
  const t = T_2_3_1[nivel];
  let factor = 1;
  if (rociadores) factor = 1.25;
  else if (humos) factor = 1.25;
  return {
    una: REDONDEO(t.una * factor),
    sinAlt: REDONDEO(t.sinAlt * factor),
    dos: REDONDEO(t.dos * factor),
    factor
  };
}

/* ---------- Tablas 3.4.1 extintores A / 3.4.2 clase B / 3.5.1 BIE ---------- */
const T_3_4_1 = {
  Bajo: { eficacia: "21 A", base: 600 },
  Medio: { eficacia: "21 A", base: 400 },
  Alto: { eficacia: "34 A", base: 300 }
};
const T_3_4_2 = [
  { vmax: 20, eficacia: "113 B" },
  { vmax: 50, eficacia: "113 B" },
  { vmax: 100, eficacia: "144 B" },
  { vmax: 200, eficacia: "233 B" }
];
const T_3_5_1 = { Bajo: "25 mm", Medio: "25 mm", Alto: "45 mm" };

function extintoresA(nivel, S, cfg) {
  const t = T_3_4_1[nivel];
  const extra = Math.ceil(Math.max(0, S - t.base) / 200);
  return { eficacia: t.eficacia, base: t.base, cantidad: 1 + extra, recorrido: cfg === "D" ? 25 : 15 };
}

function bieRequerida(cfg, nivel, S) {
  if (cfg === "AV") return S >= 300;
  if (cfg === "AH" || cfg === "B") {
    if (nivel === "Medio") return S >= 500;
    if (nivel === "Alto") return S >= 200;
    return false;
  }
  if (cfg === "C") {
    if (nivel === "Medio") return S >= 1000;
    if (nivel === "Alto") return S >= 500;
    return false;
  }
  if (cfg === "D") return nivel === "Alto" && S >= 5000;
  return false;
}

/* ---------- Rociadores 7.1.1 ---------- */
const ROC_FAB = { AV: { Medio: 500 }, AH: { Medio: 1500, Alto: 750 }, B: { Medio: 2500, Alto: 1000 }, C: { Medio: 3500, Alto: 2000 } };
const ROC_ALM = { AV: { Medio: 300 }, AH: { Medio: 1000, Alto: 600 }, B: { Medio: 1500, Alto: 800 }, C: { Medio: 2000, Alto: 1000 } };
function umbralRociadores(cfg, nivel) {
  if (nivel === "Bajo") return null;
  const f = ROC_FAB[cfg] && ROC_FAB[cfg][nivel];
  const a = ROC_ALM[cfg] && ROC_ALM[cfg][nivel];
  return { fab: f || null, alm: a || null };
}

/* ---------- Control de humos 8.2 ---------- */
const HUM_FAB = { Medio: 2000, Alto: 1000 };
const HUM_ALM = { Medio: 1000, Alto: 800 };
function humosCalc(cfg, nivel, actividad, S, sFab, sAlm) {
  if (nivel === "Bajo") return "No requerido por los umbrales del anexo III (8.2)";
  const uf = HUM_FAB[nivel];
  const ua = HUM_ALM[nivel];
  if (!uf) return "No requerido";
  const act = actividad;
  if (act === "fabricacion") {
    return S >= uf ? `Requerido: fabricación con NRI ${nivel.toLowerCase()} y superficie ≥ ${infmt(uf)} m²` : `No requerido: umbral ${infmt(uf)} m²`;
  }
  if (act === "almacenamiento") {
    return S >= ua ? `Requerido: almacenamiento con NRI ${nivel.toLowerCase()} y superficie ≥ ${infmt(ua)} m²` : `No requerido: umbral ${infmt(ua)} m²`;
  }
  if (act === "mixto") {
    const sf = Number(sFab) || 0, sa = Number(sAlm) || 0;
    const coc = (sf / uf) + (sa / ua);
    return `Cociente mixto Σ(S/Sumbral) = ${coc.toFixed(2)} → ${coc >= 1 ? "requerido" : "no requerido"}`;
  }
  return "No requerido";
}

/* =========================================================================
   RSCIEI — cálculo principal
   ========================================================================= */
function rscieiCalc(d) {
  const out = {
    nivel: null, sub: null, label: "—", configTxt: "",
    supMax: null, ubicacion: [], constructivo: [], evacuacion: [],
    proteccion: [], documentacion: [], referencias: [], exclusion: false, notas: []
  };
  const cfgTxt = {
    AV: "Tipo AV — parte de edificio, separación vertical",
    AH: "Tipo AH — parte de edificio, separación horizontal",
    B: "Tipo B — edificio completo, adyacente o a ≤ 3 m",
    C: "Tipo C — edificio completo, a > 3 m",
    D: "Tipo D — espacio abierto"
  };
  out.configTxt = cfgTxt[d.config] || "";

  const nri = nivelDeQs(d.qs);
  if (!nri) return { error: "Introduce la densidad de carga de fuego Qs." };
  out.nivel = nri.nivel;
  out.sub = nri.sub;
  out.label = nri.label;

  const S = Number(d.superficie) || 0;
  const fachadaPct = Number(d.fachadaPct) || 0;
  const fachadaM = Number(d.fachadaM) || 0;
  const altura = Number(d.alturaEvac) || 0;
  const plantaBajo = d.planta === "bajo";

  /* Excepción art. 5.2 */
  if (nri.nivel === "Bajo" && nri.sub === 1 && d.qs <= 42 && S <= 120 && d.recintoPropio) {
    out.exclusion = true;
    out.notas.push("Aplicación del art. 5.2: establecimiento exceptuado del cumplimiento de las prescripciones del reglamento.");
    out.documentacion.push("Memoria técnica firmada por técnico competente justificando el cumplimiento del art. 5.2");
    out.proteccion.push(["Extintores portátiles", "Requeridos (anexo III, apartado 4)"]);
    out.proteccion.push(["Alumbrado de emergencia", "Requerido (CTE DB-SUA 4)"]);
    out.proteccion.push(["Funcionamiento y mantenimiento", "Aplica el art. 12"]);
    out.referencias.push("Art. 5.2, art. 12 y anexo III (extintores y alumbrado de emergencia)");
    return out;
  }

  /* Superficie máxima */
  if (d.config === "D") {
    out.supMax = { valor: "No aplica (área de incendio)", notas: ["En espacios abiertos tipo D no hay superficie máxima de sector; se definen áreas de incendio con separación perimetral o elementos EI 60/90/120 según NRI."] };
  } else {
    out.supMax = superficieMaxima(d.config, nri.nivel, nri.sub, d.planta, fachadaPct, d.rociadores);
  }

  /* Ubicaciones no permitidas (anexo II, sección III) */
  if (nri.nivel === "Alto" && d.config === "AV") out.ubicacion.push("RI alto en configuración tipo AV: no admitido, salvo los casos de la tabla 2.1.1 (nota 5).");
  if (nri.sub === 8 && (d.config === "AH" || d.config === "B")) out.ubicacion.push("RI alto 8 en tipo AH o B: no admitido, salvo los casos de la tabla 2.1.1 (nota 5).");
  if (nri.nivel === "Medio" && plantaBajo && d.config === "AV") out.ubicacion.push("RI medio en planta bajo rasante con configuración tipo AV: no admitido.");
  if (nri.nivel === "Alto" && plantaBajo && d.config === "AH") out.ubicacion.push("RI alto en planta bajo rasante con configuración tipo AH: no admitido.");
  if (d.segundaPlanta) out.ubicacion.push("Cualquier riesgo en segunda planta bajo rasante o inferior: no admitido.");
  if (fachadaM > 0 && fachadaM < 5) {
    if (d.config === "AV" && nri.nivel === "Medio") out.ubicacion.push("RI medio en tipo AV con fachada accesible inferior a 5 m: no admitido.");
    if ((d.config === "AH" || d.config === "B") && (nri.nivel === "Medio" || nri.nivel === "Alto")) out.ubicacion.push("RI medio o alto en tipo AH/B con fachada accesible inferior a 5 m: no admitido.");
  }
  if (altura > 15 && !plantaBajo) {
    if (d.config === "AV" && (nri.nivel === "Medio" || nri.nivel === "Bajo")) out.ubicacion.push("RI medio o bajo sobre rasante con altura de evacuación > 15 m en tipo AV: no admitido.");
    if ((d.config === "AH" || d.config === "B") && nri.nivel === "Alto") out.ubicacion.push("RI alto sobre rasante con altura de evacuación > 15 m en tipo AH/B: no admitido.");
  }
  if (out.ubicacion.length === 0) out.ubicacion.push("Sin incompatibilidad detectada con el epígrafe III del anexo II.");

  /* Constructivo */
  if (d.config !== "D") {
    const rf = T_2_1_2[d.config][nri.nivel];
    const est = T_2_5_1[d.config][nri.nivel];
    const rfSector = rf[plantaBajo ? 0 : 1];
    const rfEst = est[plantaBajo ? 0 : 1];
    out.constructivo.push(["Resistencia al fuego de elementos que delimitan sectores (tabla 2.1.2)", rfSector === "NO" ? "No admitido" : rfSector]);
    out.constructivo.push(["Resistencia al fuego de la estructura portante principal (tabla 2.5.1)", rfEst === "NO" ? "No admitido" : rfEst]);
    out.constructivo.push(["Elementos separadores con otros establecimientos (tabla 2.2.1)", T_2_2_1[nri.nivel]]);
    out.constructivo.push(["Reacción al fuego de revestimientos", "C-s2,d0 en paredes/techos y CFL-s1 en suelos (zonas ocupables)"]);
  } else {
    out.constructivo.push(["Separación de áreas de incendio (tipo D)", "5 m hasta materiales combustibles, o elementos EI 60 (bajo), EI 90 (medio), EI 120 (alto)"]);
  }

  /* Evacuación */
  const rec = recorridos(nri.nivel, d.rociadores, d.humedad);
  out.evacuacion.push(["Longitud máxima del recorrido con una salida (tabla 2.3.1)", `${rec.una} m`]);
  out.evacuacion.push(["Longitud máxima del recorrido sin alternativa (tabla 2.3.1)", `${rec.sinAlt} m`]);
  out.evacuacion.push(["Longitud máxima hasta la salida más próxima con dos o más salidas", `${rec.dos} m`]);
  if (rec.factor > 1) out.evacuacion.push(["Incremento aplicado", "+25 % por instalación automática de extinción o control de humos (no acumulables)"]);
  if (nri.nivel === "Alto" && S > 50) out.evacuacion.push(["Número de salidas", "Al menos dos salidas alternativas (RI alto y superficie > 50 m²)"]);
  else if (S > 50) out.evacuacion.push(["Número de salidas", "Dos salidas alternativas si la ocupación P > 50 personas o si se evacúa a más de 50 personas por ese sector"]);
  else out.evacuacion.push(["Número de salidas", "Puede bastar una salida (superficie ≤ 50 m² y ocupación ≤ 50)"]);
  if (altura >= 15) {
    out.evacuacion.push(["Protección de escaleras", "Escaleras protegidas: altura de evacuación ≥ 14 m (descendente)"]);
    out.evacuacion.push(["Columna seca", "Requerida: altura de evacuación ≥ 15 m (anexo III, apartado 6)"]);
  }
  out.evacuacion.push(["Dimensionado de medios de evacuación", "Según CTE DB-SI SI 3, apartado 4; pasillos ≥ 1 m; puertas y pasos ≥ 0,80 m"]);

  /* Protección activa */
  if (d.config === "D") {
    const e = extintoresA(nri.nivel, S, "D");
    out.proteccion.push(["Extintores portátiles (clase A)", `Eficacia ${e.eficacia}; ${e.cantidad} ud(s); recorrido máx. ${e.recorrido} m`]);
  } else {
    const e = extintoresA(nri.nivel, S, d.config);
    out.proteccion.push(["Extintores portátiles (clase A)", `Eficacia ${e.eficacia}; hasta ${e.base} m² cubiertos; ${e.cantidad} ud(s) para ${infmt(S)} m²; recorrido máx. ${e.recorrido} m`]);
    out.proteccion.push(["Extintores clase B", "Si hay líquidos inflamables: tabla 3.4.2 (113 B / 144 B / 233 B según volumen)"]);
  }
  out.proteccion.push(["Bocas de incendio equipadas", bieRequerida(d.config, nri.nivel, S)
    ? `Requeridas · tipo BIE ${T_3_5_1[nri.nivel]}`
    : "No requeridas por superficie y nivel"]);
  const umbral = umbralRociadores(d.config, nri.nivel);
  if (umbral) {
    let reqTxt = "No requeridos por los umbrales del anexo III";
    const act = d.actividad;
    if (act === "fabricacion" && umbral.fab) {
      reqTxt = S >= umbral.fab ? `Requeridos: fabricación con NRI ${nri.nivel.toLowerCase()} y superficie ≥ ${infmt(umbral.fab)} m²` : `No requeridos: umbral de fabricación ${infmt(umbral.fab)} m²`;
    } else if (act === "almacenamiento" && umbral.alm) {
      reqTxt = S >= umbral.alm ? `Requeridos: almacenamiento con NRI ${nri.nivel.toLowerCase()} y superficie ≥ ${infmt(umbral.alm)} m²` : `No requeridos: umbral de almacenamiento ${infmt(umbral.alm)} m²`;
    } else if (act === "mixto" && umbral.fab && umbral.alm) {
      const sf = Number(d.sFab) || 0, sa = Number(d.sAlm) || 0;
      const coc = (sf / umbral.fab) + (sa / umbral.alm);
      reqTxt = `Cociente mixto Σ(S/Sumbral) = ${coc.toFixed(2)} → ${coc >= 1 ? "Requeridos" : "No requeridos"} (≥ 1 para ser exigibles)`;
    }
    out.proteccion.push(["Rociadores automáticos (u otro sistema fijo automático)", reqTxt]);
  } else {
    out.proteccion.push(["Rociadores automáticos", "No requeridos por los umbrales del anexo III con NRI bajo"]);
  }
  out.proteccion.push(["Control de humos y de calor", humosCalc(d.config, nri.nivel, d.actividad, S, d.sFab, d.sAlm)]);
  if (S >= 5000 && nri.sub !== 1) {
    out.proteccion.push(["Hidrantes exteriores", "Consultar tablas 3.3.1 (llenado de camiones) y 3.3.2 (impulsión directa); en todo caso ≥ 1 hidrante de llenado si la superficie total ≥ 5.000 m²"]);
  } else {
    out.proteccion.push(["Hidrantes exteriores", "Según tablas 3.3.1 y 3.3.2 en función de configuración, superficie y NRI"]);
  }
  out.proteccion.push(["Alumbrado de emergencia", "Requerido conforme a CTE DB-SUA 4"]);
  out.proteccion.push(["Señalización de medios de protección", "Conforme al anexo I, sección 2.ª del RIPCI"]);

  /* Documentación */
  const todoBajo = nri.nivel === "Bajo";
  const puedeMemoria = S < 300 && todoBajo;
  out.documentacion.push(puedeMemoria ? "Memoria técnica firmada por técnico competente (art. 10.4: < 300 m² y todo NRI bajo)" : "Proyecto de seguridad contra incendios firmado por técnico competente (art. 10)");
  out.documentacion.push("Comunicación de puesta en servicio ante el órgano competente en industria de la CCAA (art. 11.1)");
  out.documentacion.push("Certificado de técnico competente: adecuación al proyecto, nº de sectores/áreas y NRI de cada uno (art. 11.1.b)");
  if ((nri.nivel !== "Bajo" && S >= 1000) || d.segundaPlanta) out.documentacion.push("Acta de inspección inicial de organismo de control habilitado (≥ 1.000 m² de NRI medio+alto) (art. 11.1.c)");
  out.documentacion.push("Inspección periódica del establecimiento por organismo de control, al menos cada 5 años (art. 13)");
  out.documentacion.push("Documentación del RIPCI art. 20: certificado de instalador y contrato de mantenimiento");
  out.documentacion.push("Registro de mantenimiento de instalaciones de protección activa (RIPCI, anexo II)");
  if (d.ambito === "existente") out.documentacion.push("Nota: si el establecimiento es anterior al 10/05/2025 y no se reforma, ampliación o cambia de actividad, se rige por la reglamentación anterior (DT 1.ª)");

  out.referencias.push("RSCIEI: anexo I (caracterización), anexo II (requisitos constructivos), anexo III (dotaciones)");
  out.referencias.push("RIPCI: RD 513/2017, modificado por RD 164/2025 (diseño, instalación, mantenimiento e inspección)");
  out.referencias.push("CTE DB-SI (modificado por RD 164/2025) y CTE DB-SUA 4 para alumbrado de emergencia");

  return out;
}

/* =========================================================================
   CTE DB-SI — cálculo
   ========================================================================= */
const CTE_USOS = [
  { id: "residencial", nombre: "Residencial Vivienda", umbral: "Todos los edificios", sector: 2500, densidad: 20, densTxt: "20 m²/persona (plantas de vivienda)" },
  { id: "administrativo", nombre: "Administrativo", umbral: "Superficie construida > 2.000 m²", sector: 2500, densidad: 10, densTxt: "10 m²/persona en oficinas; 2 m²/persona en vestíbulos de uso público" },
  { id: "docente", nombre: "Docente", umbral: "Superficie construida > 2.000 m²", sector: 4000, densidad: 10, densTxt: "10 m²/persona (conjunto de la planta o edificio)" },
  { id: "comercial", nombre: "Comercial", umbral: "Superficie construida > 500 m²", sector: 2500, densidad: 2, densTxt: "2 m²/persona en zonas generales de uso público" },
  { id: "publica", nombre: "Pública concurrencia", umbral: "Superficie construida > 500 m²", sector: 2500, densidad: 1, densTxt: "1 m²/persona en salones de uso múltiple" },
  { id: "hospitalario", nombre: "Residencial sanitario / Hospitalario", umbral: "Todos los edificios", sector: 1500, densidad: 5, densTxt: "Zonas de hospitalización según plan de emergencia; 5 m²/persona en zonas de personal" },
  { id: "aparcamiento", nombre: "Aparcamiento", umbral: "Superficie construida > 500 m²", sector: 10000, densidad: 40, densTxt: "40 m²/plaza (o 15 m²/plaza vinculado a actividad con horarios)" },
  { id: "almacen", nombre: "Almacén (uso almacén DB-SI)", umbral: "Según RSCIEI (Q_T ≥ 3·10⁶ MJ o altura de almacenamiento > 3 m)", sector: null, densidad: null, densTxt: "Con caracterización RSCIEI (anexo I)" }
];

function cteCalc(d) {
  const out = { uso: null, ocupacion: null, sector: null, salidas: null, recorrido: null, dimensionado: [], notas: [], checklist: [] };
  const uso = CTE_USOS.find(u => u.id === d.uso);
  if (!uso) return { error: "Selecciona un uso." };
  out.uso = uso;

  const S = Number(d.superficie) || 0;
  const ocupManual = d.ocupacion === "" ? null : Number(d.ocupacion);
  const ocup = ocupManual !== null && !isNaN(ocupManual) && ocupManual > 0
    ? ocupManual
    : (uso.densidad ? Math.ceil(S / uso.densidad) : null);
  out.ocupacion = ocup;

  out.sector = uso.sector ? `Superficie máxima de sector: ${infmt(uso.sector)} m²` : "Uso Almacén: clasificación según RSCIEI (anexo I) y Q_T";

  const rec = Number(d.recorrido) || 0;
  const altura = Number(d.altura) || 0;
  const factor = d.rociadores ? 1.25 : 1;
  const recMaxUna = 25 * factor;
  const recMaxDos = 50 * factor;

  let unaSalida = false;
  if (d.hospital) { unaSalida = false; }
  else if (ocup !== null && ocup <= 100 && rec > 0 && rec <= recMaxUna && altura <= 28) { unaSalida = true; }
  out.salidas = unaSalida
    ? `1 salida de planta admisible (ocupación ${infmt(ocup)} ≤ 100, recorrido ${infmt(rec)} m ≤ ${infmt(recMaxUna)} m, altura ${infmt(altura)} m ≤ 28 m)`
    : `Se requieren 2 o más salidas de planta (ocupación ${infmt(ocup)}, recorrido ${infmt(rec)} m, altura ${infmt(altura)} m)`;
  out.recorrido = unaSalida ? `Máximo ${infmt(recMaxUna)} m hasta una salida de planta` : `Máximo ${infmt(recMaxDos)} m hasta alguna salida (y ${infmt(recMaxUna)} m sin alternativa)`;

  const P = ocup || 0;
  out.dimensionado.push(["Puertas y pasos", `A ≥ ${(P / 200).toFixed(2)} m ≥ 0,80 m`]);
  out.dimensionado.push(["Pasillos y rampas", `A ≥ ${(P / 200).toFixed(2)} m ≥ 1,00 m`]);
  out.dimensionado.push(["Escaleras no protegidas (descendente)", `A ≥ ${(P / 160).toFixed(2)} m`]);
  out.dimensionado.push(["Escaleras no protegidas (ascendente)", "A ≥ P/(160 − 10h), con h = altura de evacuación ascendente (m)"]);

  if (d.rociadores) out.notas.push("Recorridos +25 % por instalación automática de extinción (tabla 3.1, nota 1).");
  if (uso.id === "comercial" && S > 10000) out.notas.push("Centro comercial > 10.000 m²: revisar sectorización de 10.000 m² condicionada a protección automática y altura ≤ 10 m.");
  if (uso.id === "docente" && S <= 4000) out.notas.push("Docente en una sola planta: no es preciso compartimentar en sectores.");
  if (uso.id === "aparcamiento") out.notas.push("Aparcamiento integrado en otro edificio: sector de incendio diferenciado y vestíbulo de independencia.");
  out.notas.push("Inspección de instalaciones de protección activa: RD 513/2017 art. 22 (exenciones para usos pequeños sin zonas de riesgo especial).");

  out.checklist.push("Justificación de ocupación y dimensionado (SI 3, tablas 2.1, 3.1 y 4.1)");
  out.checklist.push("Sectorización (SI 1, tabla 1.1)");
  out.checklist.push("Dotación de extintores y alumbrado de emergencia (SI 4 / DB-SUA 4)");

  return out;
}
