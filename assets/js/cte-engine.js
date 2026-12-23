/* =========================================================================
   cte-engine.js — Motor de cálculo CTE (RD 314/2006 y modificaciones)
   Funciones puras: reciben datos y devuelven resultados. Sin DOM.
   Fuente verificada: DB-SI, DB-SUA, DB-HE, DB-HS (CTE consolidado).
   ========================================================================= */
"use strict";

/* =========================================================================
   DB-HE HE0 · Límite de demanda energética Cep (kWh/m² año)
   ========================================================================= */
/* Zonas: α, A, B, C, D, E */
const HE0_ZONAS = ["α", "A", "B", "C", "D", "E"];
/* Residencial nuevo/ampliación Cep,nren */
const HE0_CEP_NREN_RES_NUEVO = [20, 25, 28, 32, 38, 43];
/* Residencial cambio de uso / reformas Cep,nren */
const HE0_CEP_NREN_RES_REFORMA = [40, 50, 55, 65, 70, 80];
/* Residencial nuevo Cep,tot */
const HE0_CEP_TOT_RES_NUEVO = [40, 50, 56, 64, 76, 86];
/* Residencial cambio de uso / reformas Cep,tot */
const HE0_CEP_TOT_RES_REFORMA = [55, 75, 80, 90, 105, 115];
/* No residencial Cep,nren = base + 8·CFI */
const HE0_CEP_NREN_NORES = [70, 55, 50, 35, 20, 10];
/* No residencial Cep,tot = base + 9·CFI */
const HE0_CEP_TOT_NORES = [165, 155, 150, 140, 130, 120];

function he0Calc(d) {
  const uso = d.uso || "residencial"; /* residencial / no-residencial */
  const zona = d.zona || "C";
  const tipo = d.tipo || "nuevo"; /* nuevo / reforma */
  const cf = Number(d.cfi) || 0; /* CFI W/m² */
  const i = HE0_ZONAS.indexOf(zona);
  if (i < 0) return { error: "Zona climática no válida (α, A, B, C, D, E)." };
  const extrapeninsular = !!d.extra;
  let cepNrenBase, cepTotBase;
  if (uso === "residencial") {
    cepNrenBase = tipo === "nuevo" ? HE0_CEP_NREN_RES_NUEVO[i] : HE0_CEP_NREN_RES_REFORMA[i];
    cepTotBase = tipo === "nuevo" ? HE0_CEP_TOT_RES_NUEVO[i] : HE0_CEP_TOT_RES_REFORMA[i];
  } else {
    cepNrenBase = HE0_CEP_NREN_NORES[i] + 8 * cf;
    cepTotBase = HE0_CEP_TOT_NORES[i] + 9 * cf;
  }
  let cepNren = cepNrenBase, cepTot = cepTotBase;
  let notas = [];
  if (extrapeninsular) {
    cepNren = uso === "residencial" ? cepNrenBase * 1.25 : cepNrenBase * 1.40;
    cepTot = uso === "residencial" ? cepTotBase * 1.15 : cepTotBase * 1.40;
    notas.push("Zona extrapeninsular: coeficiente aplicado (residencial ×1,25 nren / ×1,15 tot; no residencial ×1,40).");
  }
  notas.push(`CFI: ${uso === "no-residencial" ? "incluido en el límite" : "no aplica a residencial"}.`);
  return {
    uso, zona, tipo, cfi: cf, extrapeninsular,
    cepNren: cepNren.toFixed(1), cepTot: cepTot.toFixed(1),
    cepNrenBase: cepNrenBase, cepTotBase: cepTotBase, notas
  };
}

/* =========================================================================
   DB-HE HE1 · Transmitancia térmica Ulim (W/m²K) tabla 3.1.1.a
   ========================================================================= */
const HE1_ZONAS = ["α", "A", "B", "C", "D", "E"];
const HE1_ULIM = {
  "Muros y suelos en contacto con aire exterior": [0.80, 0.70, 0.56, 0.49, 0.41, 0.37],
  "Cubiertas en contacto con aire exterior": [0.55, 0.50, 0.44, 0.40, 0.35, 0.33],
  "Muros, suelos y cubiertas en contacto con no habitables o terreno": [0.90, 0.80, 0.75, 0.70, 0.65, 0.59],
  "Medianerías pertenecientes a la envolvente (UMD)": [0.90, 0.80, 0.75, 0.70, 0.65, 0.59],
  "Huecos (UH)": [3.2, 2.7, 2.3, 2.1, 1.8, 1.80],
  "Puertas ≤ 50% semitransparente": [5.7, 5.7, 5.7, 5.7, 5.7, 5.7]
};
function he1Calc(d) {
  const elemento = d.elemento || "Muros y suelos en contacto con aire exterior";
  const zona = d.zona || "C";
  const i = HE1_ZONAS.indexOf(zona);
  if (i < 0) return { error: "Zona climática no válida." };
  const valores = HE1_ULIM[elemento];
  if (!valores) return { error: "Elemento de la envolvente no reconocido." };
  const ulim = valores[i];
  return { elemento, zona, ulim, notas: ["Comercial escaparates: UH + 50 %. Reformas: solo elementos sustituidos o con cambio de condiciones."] };
}

/* =========================================================================
   DB-HE HE3 · VEEI límite y potencia máxima iluminación
   ========================================================================= */
const HE3_VEEI = {
  "Administrativo en general": 3.0, "Andenes estaciones transporte": 3.0,
  "Pabellones exposición o ferias": 3.0, "Salas de diagnóstico": 3.5,
  "Aulas y laboratorios": 3.5, "Habitaciones de hospital": 4.0,
  "Recintos interiores no descritos": 4.0, "Zonas comunes": 4.0,
  "Almacenes, archivos, salas técnicas y cocinas": 4.0, "Aparcamientos": 4.0,
  "Espacios deportivos": 4.0, "Estaciones de transporte": 5.0,
  "Supermercados, hipermercados y grandes almacenes": 5.0,
  "Bibliotecas, museos y galerías": 5.0,
  "Zonas comunes edificios no residenciales": 6.0,
  "Centros comerciales (excluidas tiendas)": 6.0,
  "Hostelería y restauración": 8.0, "Religioso en general": 8.0,
  "Salones de actos, auditorios, ocio, reuniones, conferencias": 8.0,
  "Tiendas y pequeño comercio": 8.0,
  "Habitaciones de hoteles, hostales": 10.0,
  "Locales iluminación > 600 lux": 2.5
};
const HE3_POT_MAX = { "Aparcamiento": 5, "Otros ≤ 600 lux": 10, "Otros > 600 lux": 25 };
function he3Calc(d) {
  const uso = d.uso || "Oficinas";
  const veeiLim = HE3_VEEI[uso] !== undefined ? HE3_VEEI[uso] : 4.0;
  const lux = Number(d.lux) || 300;
  const potMax = lux > 600 ? HE3_POT_MAX["Otros > 600 lux"] : (uso === "Aparcamiento" ? 5 : 10);
  return { uso, veeiLim, lux, potMax, notas: ["VEEI = 100·P/(S·Em). Potencia máxima PTOT/STOT según tabla 3.2-HE3."] };
}

/* =========================================================================
   DB-HE HE4 · Aportación renovable ACS
   ========================================================================= */
function he4Calc(d) {
  const demanda = Math.max(0, Number(d.demanda) || 0); /* l/día */
  const tipo = d.tipo || "residencial"; /* residencial / no residencial */
  let minPct = 70;
  let notas = [];
  if (demanda < 5000) minPct = 60;
  if (tipo === "no residencial") minPct = 60;
  notas.push("Mínimo renovable: 70 %; reducible a 60 % si demanda ACS < 5.000 l/d.");
  notas.push("Bombeo: solo renovable/residual si > 100 l/día en edificio nuevo.");
  return { demanda, tipo, minPct, notas };
}

/* =========================================================================
   DB-HE HE5 · Contribución fotovoltaica Pmin
   ========================================================================= */
function he5Calc(d) {
  const uso = d.uso || "residencial"; /* residencial / otros */
  const s = Math.max(0, Number(d.s) || 0); /* m² construida */
  const sc = Math.max(0, Number(d.sc) || 0); /* m² techo no transitable */
  const soc = Math.max(0, Number(d.soc) || 0); /* m² ocupado por solar térmico */
  const fpr = uso === "residencial" ? 0.005 : 0.010;
  const p1 = fpr * s;
  const p2 = 0.1 * (0.5 * sc - soc);
  const pmin = Math.max(0, Math.min(p1, p2));
  return { uso, s, sc, soc, fpr, p1: p1.toFixed(2), p2: p2.toFixed(2), pmin: pmin.toFixed(2),
    notas: ["Pmin = min(P1=Fpr·S, P2=0,1·(0,5·Sc−Soc)). P2 ≤ 0 → Pmin 0 con justificación. Protecciones urbanísticas: lo máximo posible con justificación."] };
}

/* =========================================================================
   DB-HE HE6 · Estaciones de recarga VE en aparcamiento
   ========================================================================= */
function he6Calc(d) {
  const uso = d.uso || "residencial"; /* residencial / no-residencial / mixto */
  const plazas = Math.max(0, Math.floor(Number(d.plazas) || 0));
  const plazasAcc = Math.max(0, Math.floor(Number(d.plazasAcc) || 0));
  let generalReq = 0, accesibleReq = 0, totalReq = 0, notas = [];
  if (uso === "residencial") {
    generalReq = 0; /* cableado 100% plazas, estaciones no exigidas de forma general */
    notas.push("Residencial privada: conducciones para 100 % de plazas; estaciones no exigidas por HE6 (salvo promovido AGE).");
  } else if (uso === "no-residencial") {
    generalReq = Math.ceil(plazas * 0.20); /* ≥ 20 % plazas */
    notas.push("No residencial: ≥ 20 % de plazas con estación, 1 estación por cada 40 plazas o fracción.");
  } else {
    generalReq = Math.ceil(plazas * 0.20); /* uso característico predominante */
    notas.push("Uso mixto: parking no diferenciado, aplica uso característico.");
  }
  accesibleReq = Math.ceil(plazasAcc / 5); /* 1 por cada 5 plazas accesibles */
  totalReq = Math.max(generalReq, accesibleReq);
  if (uso === "no-residencial" && plazas <= 20) { totalReq = 0; notas.push("Existente no residencial ≤ 20 plazas: excluido."); }
  return { uso, plazas, plazasAcc, generalReq, accesibleReq, totalReq, notas };
}

/* =========================================================================
   DB-HS HS3 · Ventilación caudales (tabla 2.1)
   ========================================================================= */
const HS3_DORMITORIOS = [
  { dormitorios: "0-1", principal: 8, otras: 0, salon: 6, totalMin: 12, humeda: 6 },
  { dormitorios: "2", principal: 8, otras: 4, salon: 8, totalMin: 24, humeda: 7 },
  { dormiorios: "≥3", principal: 8, otras: 4, salon: 10, totalMin: 33, humeda: 8 }
];
function hs3Calc(d) {
  const dorm = d.dormitorios || "0-1";
  const fila = HS3_DORMITORIOS.find((f) => f.dormitorios === dorm) || HS3_DORMITORIOS[0];
  return { dorm, fila, notas: ["Cocina: extractor ≥ 50 l/s independiente. Trasteros/comunes: 0,7 l/(s·m²); parking: 120 l/(s·plaza). Un habitable durante desocupación: ≥ 1,5 l/s."] };
}

/* =========================================================================
   DB-HS HS4 · Caudales grifería (l/s) — referencia rápida
   ========================================================================= */
const HS4_GRIFERIA = [
  ["Lavamanos", 0.05, 0.03], ["Lavabo", 0.10, 0.065], ["Ducha", 0.20, 0.10],
  ["Bañera ≥1,40 m", 0.30, 0.20], ["Bañera <1,40 m", 0.20, 0.15], ["Bidé", 0.10, 0.065],
  ["Inodoro cisterna", 0.10, null], ["Flujor", 1.25, null], ["Urinal grifo", 0.15, null],
  ["Urinal cisterna", 0.04, null], ["Fregadero doméstico", 0.20, 0.10],
  ["Fregadero no doméstico", 0.30, 0.20], ["Lavavajillas doméstico", 0.15, 0.10],
  ["Lavavajillas industrial", 0.25, 0.20], ["Lavadero", 0.20, 0.10],
  ["Lavadora doméstica", 0.20, 0.15], ["Lavadora industrial", 0.60, 0.40],
  ["Grifo aislado", 0.15, 0.10], ["Grifo garaje", 0.20, null], ["Vertedero", 0.20, null]
];
function hs4Calc(d) {
  const grifo = d.grifo || "Lavamanos";
  const tipo = d.tipoAgua || "fria"; /* fria / acs */
  const fila = HS4_GRIFERIA.find((f) => f[0] === grifo) || HS4_GRIFERIA[0];
  const caudal = tipo === "acs" ? fila[2] : fila[1];
  return { grifo, tipo, caudal: caudal !== null ? caudal : 0, notas: ["Presión: grifos 100 kPa; fluxores/calentadores 150 kPa; máx. 500 kPa. ACS 50–65 °C."] };
}

/* =========================================================================
   DB-HS HS6 · Radón
   ========================================================================= */
function hs6Calc(d) {
  const zona = d.zona || "I"; /* I / II */
  const nivel = Number(d.nivel) || 0; /* Bq/m³ */
  const ref = 300;
  let medida = "";
  if (zona === "I") {
    medida = "Barrera o cámara de aire ventilada.";
  } else {
    medida = "Barrera + espacio de contención ventilado o depresurización bajo los cimientos.";
  }
  if (nivel > 0 && nivel <= 2 * ref) medida = "Medidas de Zona I (1–2× referencia).";
  if (nivel > 2 * ref) medida = "Medidas de Zona II (>2× referencia).";
  return { zona, nivel, medida, notas: ["Barrera: D < 10⁻¹¹ m²/s y ≥ 2 mm. Cámara ventilada: aberturas 10 cm² por metro lineal de perímetro."] };
}

/* =========================================================================
   DB-SI · Superficie máxima de sector (SI1)
   ========================================================================= */
const SECTOR_LIMITE = {
  "Residencial Vivienda": 2500, "Administrativo": 2500, "Comercial general": 2500,
  "Residencial Público": 2500, "Docente (>1 planta)": 4000, "Hospitalario hospitalización": 1500,
  "Hospitalario otras zonas": 2500, "Pública Concurrencia general": 2500,
  "Almacén": null /* RSCIEI */
};
function sectorCalc(d) {
  const uso = d.uso || "Comercial general";
  const extincion = !!d.extincion; /* automática duplica */
  let maxS = SECTOR_LIMITE[uso];
  if (maxS === null) return { uso, maxS: null, notas: ["Almacén: véase tabla 1.1 y anexos I-IV RSCIEI."] };
  if (extincion) maxS *= 2;
  return { uso, maxS, extincion, notas: ["General: superficie máxima puede duplicarse con extinción automática (SI1.1.1). Quedan excluidos del cálculo locales de riesgo especial, escaleras protegidas, vestíbulos de independencia."] };
}

/* =========================================================================
   DB-SI · Riesgo de local (tabla 2.1)
   ========================================================================= */
function riesgoLocalCalc(d) {
  const tipo = d.tipo || "Talleres/almacenes combustibles";
  const valor = Number(d.valor) || 0;
  const unidad = d.unidad || "m³"; /* m³ / m² / kW / kVA */
  let riesgo = "";
  if (tipo === "Talleres/almacenes combustibles") {
    if (valor <= 100) riesgo = "Bajo";
    else if (valor <= 200) riesgo = "Medio";
    else riesgo = "Alto";
  } else if (tipo === "Cocinas (kW)") {
    if (valor <= 20) riesgo = "Bajo";
    else if (valor <= 30) riesgo = "Medio";
    else riesgo = "Alto";
  } else {
    riesgo = "Consultar tabla 2.1 DB-SI";
  }
  return { tipo, valor, unidad, riesgo, notas: ["'En todo caso' de la tabla 2.1: p. ej. refrigeración amoníaca → medio siempre; esterilización → alto siempre."] };
}

/* =========================================================================
   DB-SI · Densidad de ocupación (SI3 tabla 2.1)
   ========================================================================= */
const OCUP_DENSIDAD = {
  "Vivienda": 20, "Aparcamiento vinculado": 15, "Aparcamiento otro": 40,
  "Oficinas": 10, "Aulas (no infantil)": 1.5, "Aulas infantil/biblioteca": 2,
  "Locales comerciales planta": 2, "Comercial otras plantas": 3,
  "Hospitalización": 15, "Consultas/diagnóstico": 10,
  "Pública concurrencia sentada definida": 1, "Pública concurrencia de pie": 0.25,
  "Archivos/almacenes": 40, "Aseos": 3
};
function ocupacionCalc(d) {
  const uso = d.uso || "Oficinas";
  const m2 = Math.max(0, Number(d.m2) || 0);
  const dens = OCUP_DENSIDAD[uso] || 10;
  const personas = Math.floor(m2 / dens);
  return { uso, m2, dens, personas, notas: ["Densidad en m²/persona. Ver tabla 2.1 SI3 para cada uso."] };
}

/* =========================================================================
   DB-SI · Medios de extinción PCI (SI4) resumen
   ========================================================================= */
function pciCalc(d) {
  const uso = d.uso || "Residencial";
  const area = Math.max(0, Number(d.area) || 0);
  const notas = [];
  let extintores = "21A-113B cada 15 m (general)";
  if (uso === "Comercial" || uso === "Pública Concurrencia") {
    notas.push("Extintores, BIE, columnas secas, detección/alarma según umbrales de uso (SI4 tabla 1.1).");
  }
  if (area > 8000) notas.push("Extinción automática si superficie > 80 m² (ver uso).");
  return { uso, area, extintores, notas };
}

/* =========================================================================
   DB-SUA · Plazas y elementos accesibles
   ========================================================================= */
function suaCountCalc(d) {
  const uso = d.uso || "Residencial";
  const unidades = Math.max(0, Math.floor(Number(d.unidades) || 0));
  let plazasAcc = 0, notas = [];
  if (uso === "Residencial") {
    if (unidades <= 50) plazasAcc = 1;
    else if (unidades <= 100) plazasAcc = 2;
    else if (unidades <= 150) plazasAcc = 4;
    else if (unidades <= 200) plazasAcc = 6;
    else plazasAcc = 8 + Math.ceil((unidades - 200) / 50);
    notas.push("Viviendas accesibles tabla 1.1 SUA9: 5-50→1, 51-100→2, 101-150→4, 151-200→6, >200→8 +1 por 50.");
  } else {
    plazasAcc = Math.ceil(unidades / 33);
    notas.push("Aparcamiento: 1 plaza accesible por cada 33 plazas o fracción.");
  }
  return { uso, unidades, plazasAcc, notas };
}

/* =========================================================================
   DB-SUA · Rampa
   ========================================================================= */
function rampaCalc(d) {
  const pendiente = Number(d.pendiente) || 0; /* % */
  const longitud = Number(d.longitud) || 0; /* m */
  let tipo = "", maxPend = "", maxLongitud = "", ancho = "";
  if (pendiente <= 4) { tipo = "No es rampa (tramo accesible)"; maxPend = "—"; maxLongitud = "—"; }
  else if (longitud < 3) { tipo = "Rampa accesible corta"; maxPend = "10 %"; maxLongitud = "< 3 m"; ancho = "≥ 1,20 m"; }
  else if (longitud < 6) { tipo = "Rampa accesible"; maxPend = "8 %"; maxLongitud = "< 6 m"; ancho = "≥ 1,20 m"; }
  else { tipo = "Rampa accesible general"; maxPend = "6 %"; maxLongitud = "9 m"; ancho = "≥ 1,20 m"; }
  if (pendiente > 12) tipo += " — SUPERA pendiente máxima general 12 %";
  return { pendiente, longitud, tipo, maxPend, maxLongitud, ancho,
    notas: ["Vía de aparcamiento peatonal no accesible: máx. 16 %. Transversal accesible ≤ 2 %. Rellano entre tramos ≥ 1,50 m de longitud."] };
}

/* =========================================================================
   DB-SUA · Escalera
   ========================================================================= */
function escaleraCalc(d) {
  const uso = d.uso || "Residencial";
  const personas = Math.max(0, Number(d.personas) || 0);
  const contrabanda = Number(d.contrabanda) || 0; /* cm */
  const huella = Number(d.huella) || 0; /* cm */
  let ancho = "", ok = false;
  /* tabla 4.1 simplificada */
  if (uso === "Residencial vivienda") ancho = "1,00 m";
  else if (personas <= 25) ancho = "0,80 m";
  else if (personas <= 50) ancho = "0,90 m";
  else if (personas <= 100) ancho = "1,00 m";
  else ancho = "1,10 m";
  ok = huella >= 13 && huella <= 17.5 && (2 * contrabanda + huella >= 54 && 2 * contrabanda + huella <= 70);
  return { uso, personas, ancho, huella, contrabanda, ok,
    notas: ["Contracuesta 13–18,5 cm (máx 17,5 público). 3 escalones mínimo por tramo. Huella sin bocel. Barandillas si > 1,20 m o sin ascensor."] };
}
