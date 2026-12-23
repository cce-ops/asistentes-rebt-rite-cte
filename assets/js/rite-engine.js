/* =========================================================================
   rite-engine.js — Motor de cálculo RITE (RD 1027/2007, ITC modificadas)
   Funciones puras: reciben datos y devuelven resultados. Sin DOM.
   Fuente verificada: RITE consolidado (BOE, última actualización 02/08/2022).
   ========================================================================= */
"use strict";

const SQRT3 = Math.sqrt(3);

/* =========================================================================
   RITE · IDA / ventilación (IT 1.1.4, IT 1.2.4)
   ========================================================================= */

/* Caudal mínimo de aire exterior por persona (dm³/s) según IDA y ocupación */
const IDA_CAUDAL_POR_PERSONA = { "IDA1": 20, "IDA2": 12.5, "IDA3": 8, "IDA4": 5 };
/* Presión de diseño dp (mm H2O, valor orientativo de tabla) */
const IDA_DP = { "IDA1": 0.8, "IDA2": 1.2, "IDA3": 2.0, "IDA4": 3.0 };
/* CO2 sobre exterior (ppm) */
const IDA_CO2_SOBRE = { "IDA1": 350, "IDA2": 500, "IDA3": 800, "IDA4": 1200 };
/* Caudal por superficie para locales no permanentes (dm³/s·m²) */
const IDA_CAUDAL_POR_SUP = { "IDA2": 0.83, "IDA3": 0.55, "IDA4": 0.28 };

function idaCalc(d) {
  const ocup = Math.max(0, Math.floor(Number(d.ocupantes) || 0));
  const m2 = Math.max(0, Number(d.m2) || 0);
  const ida = d.ida || "IDA2";
  const fumar = !!d.fumar;
  const perP = IDA_CAUDAL_POR_PERSONA[ida] || 12.5;
  const caudalP = fumar ? perP * 2 : perP;
  const caudalPorOcup = caudalP * ocup;
  const caudalPorSup = (ida === "IDA1") ? 0 : ((IDA_CAUDAL_POR_SUP[ida] || 0.55) * m2);
  const caudalTotal = Math.max(caudalPorOcup, caudalPorSup);
  const dp = IDA_DP[ida] || 1.2;
  const co2Sobre = IDA_CO2_SOBRE[ida] || 500;
  const notas = [
    `IDA ${ida}: ${perP} dm³/s por persona${fumar ? " × 2 (se permite fumar)" : ""}.`,
    ocup > 0 ? `Caudal por ocupación: ${caudalP} × ${ocup} = ${caudalPorOcup.toFixed(1)} dm³/s.` : "",
    m2 > 0 && ida !== "IDA1" ? `Caudal por superficie (no permanente): ${IDA_CAUDAL_POR_SUP[ida] || 0.55} × ${m2} m² = ${caudalPorSup.toFixed(1)} dm³/s.` : "",
    `Se adopta el mayor de ambos: ${caudalTotal.toFixed(1)} dm³/s.`,
    `CO2 admisible sobre exterior: ${co2Sobre} ppm. Presión de diseño dp: ${dp} mm H2O.`,
    "El aire extraído de zonas IDA3/IDA4 no se transfiere a IDA1/IDA2; recirculación solo desde IDA1 (AE1) o transferida a locales de servicio/aseos/garajes (AE2)."
  ].filter(Boolean);
  return { ida, fumar, ocup, m2, perP, caudalP, caudalPorOcup, caudalPorSup, caudalTotal, dp, co2Sobre, notas };
}

/* =========================================================================
   RITE · Confort térmico e higiene (IT 1.2.3, IT 3.8)
   ========================================================================= */
function confortCalc(d) {
  const estacion = d.estacion || "verano";
  const temp = Number(d.temp) || 0;
  const rh = Number(d.rh) || 0;
  let okTemp = false, okRh = false, rangoTemp = "", rangoRh = "", estado = "";
  if (estacion === "verano") {
    rangoTemp = "23 – 25 °C"; rangoRh = "45 – 60 %";
    okTemp = temp >= 23 && temp <= 25; okRh = rh >= 45 && rh <= 60;
  } else {
    rangoTemp = "21 – 23 °C"; rangoRh = "40 – 50 %";
    okTemp = temp >= 21 && temp <= 23; okRh = rh >= 40 && rh <= 50;
  }
  const cumple = okTemp && okRh;
  if (cumple) estado = "CUMPLE";
  else if (!okTemp && !okRh) estado = "FUERA DE RANGO (temperatura y HR)";
  else if (!okTemp) estado = "FUERA DE RANGO (temperatura)";
  else estado = "FUERA DE RANGO (humedad relativa)";
  return { estacion, temp, rh, rangoTemp, rangoRh, okTemp, okRh, cumple, estado };
}

/* =========================================================================
   RITE · Eficiencia energética (IT 1.2.4)
   ========================================================================= */
function eficienciaCalc(d) {
  const potencia = Math.max(0, Number(d.potencia) || 0); /* kW */
  const uso = d.uso || "residencial"; /* residencial / no-residencial */
  const renovables = !!d.renovables;
  const calorResidual = !!d.calorResidual;
  const zona = d.zona || "peninsula";
  const notas = [];
  let cumple = true;
  const minRenovable = uso === "residencial" ? 70 : 60; /* orientativo, ver DB-HE4 */
  const jouleOk = d.jouleRatio === undefined ? true : Number(d.jouleRatio) <= 1.2;
  notas.push("IT 1.2.4.6.1: se requiere aportación de energía renovable, residual o cogeneración; valores mínimos según DB-HE4 (verificación aparte).");
  notas.push("Espacios al aire libre y piscinas descubiertas: solo energía renovable o residual.");
  notas.push("Climatización en espacios no habitables: solo si usan renovable/residual.");
  notas.push("Procesos simultáneos de temperatura opuesta: prohibidos salvo casos justificados.");
  if (!jouleOk) { cumple = false; notas.push("Calefacción por efecto Joule centralizada: no admisible (ratio resistencia/compresor > 1.2 sin almacenamiento en valle o ≥ 2/3 renovable)."); }
  if (!renovables && !calorResidual) { cumple = false; notas.push("Falta aportación renovable o residual (IT 1.2.4.6.1)."); }
  return { potencia, uso, renovables, calorResidual, zona, minRenovable, jouleOk, cumple, notas };
}

/* =========================================================================
   RITE · Mantenimiento (IT 3.1, tabla 3.1)
   ========================================================================= */
const MANT_TABLA = [
  { clave: "calentadorACS_le24", label: "Calentador ACS gas ≤ 24,4 kW", viviendas: "5 años", otras: "2 años" },
  { clave: "calentadorACS_24a70", label: "Calentador ACS gas 24,4–70 kW", viviendas: "2 años", otras: "anual" },
  { clave: "calderaMural_le70", label: "Caldera mural gas ≤ 70 kW", viviendas: "2 años", otras: "anual" },
  { clave: "calefaccion_ge70", label: "Resto calefacción Pn ≥ 70 kW", viviendas: "anual", otras: "anual" },
  { clave: "AA_le12", label: "A.A. (frío) ≤ 12 kW", viviendas: "4 años", otras: "2 años" },
  { clave: "AA_12a70", label: "A.A. 12–70 kW", viviendas: "2 años", otras: "anual" },
  { clave: "bombaACS_le12", label: "Bomba calor ACS ≤ 12 kW", viviendas: "4 años", otras: "2 años" },
  { clave: "bombaACS_12a70", label: "Bomba calor ACS 12–70 kW", viviendas: "2 años", otras: "anual" },
  { clave: "generador_ge70", label: "Generador > 70 kW", viviendas: "mensual", otras: "mensual" },
  { clave: "solar_le14", label: "Solar térmica ≤ 14 kW", viviendas: "anual", otras: "anual" },
  { clave: "solar_gt14", label: "Solar térmica > 14 kW", viviendas: "semestral", otras: "semestral" }
];
function mantenimientoCalc(d) {
  const tipo = d.tipo || "calentadorACS_le24";
  const uso = d.uso || "viviendas";
  const fila = MANT_TABLA.find((x) => x.clave === tipo) || MANT_TABLA[0];
  const freq = uso === "viviendas" ? fila.viviendas : fila.otras;
  return { tipo, uso, fila, freq };
}

/* =========================================================================
   RITE · Inspecciones IT 4
   ========================================================================= */
function inspeccionesCalc(d) {
  const tipo = d.tipo || "calefaccion";
  const potencia = Math.max(0, Number(d.potencia) || 0); /* kW */
  const anos = Math.max(0, Number(d.anos) || 0); /* años desde primer certificado */
  let sujeto = false, motivo = "", periodicidad = "No sujeto a inspección energética periódica (IT 4)";
  if ((tipo === "calefaccion" || tipo === "ventilacion" || tipo === "acs") && potencia > 70) {
    sujeto = true; motivo = `Sistema de ${tipo} con generador > 70 kW: inspección energética cada 4 años.`; periodicidad = "Cada 4 años";
  } else if (tipo === "refrigeracion" && potencia > 70) {
    sujeto = true; motivo = "Sistema de refrigeración/ventilación con generador > 70 kW: inspección energética cada 4 años."; periodicidad = "Cada 4 años";
  } else {
    motivo = "Potencia ≤ 70 kW o tipo no sujeto: no precisa inspección energética periódica por IT 4.";
  }
  const inspeccion15 = sujeto && potencia > 70 && anos > 15;
  return { tipo, potencia, anos, sujeto, motivo, periodicidad, inspeccion15 };
}

/* =========================================================================
   RITE · IT 2 · Prueba de presión
   ========================================================================= */
function pruebaPresionCalc(d) {
  const sistema = d.sistema || "cerradoAgua"; /* cerradoAgua, acs, solar */
  const pmax = Math.max(0, Number(d.pmax) || 0); /* bar */
  const temp = Number(d.temp) || 0; /* °C */
  let ptipo = "", pmin = 0, factor = 0, nota = "", cumpleTemp = true;
  if (sistema === "cerradoAgua") {
    factor = 1.5; pmin = 6;
    ptipo = "Circuito cerrado de agua (calefacción/refrigeración), Ts ≤ 100 °C";
    nota = "Presión de prueba = 1,5 × presión de trabajo máxima efectiva, mínimo 6 bar. Ensayo preliminar de fugas a baja presión primero.";
  } else if (sistema === "acs") {
    factor = 2; pmin = 6;
    ptipo = "Instalación de Agua Caliente Sanitaria (ACS)";
    nota = "Presión de prueba = 2 × presión de trabajo máxima efectiva, mínimo 6 bar.";
  } else if (sistema === "solar") {
    factor = 1.5; pmin = 3;
    ptipo = "Circuito primario solar térmico";
    nota = "Presión de prueba = 1,5 × presión de trabajo, mínimo 3 bar; ensayo de línea de seguridad y estancamiento >80 % irradiancia ≥ 1 h con bomba parada.";
    cumpleTemp = temp > 0; /* referencia */
  }
  const pPrueba = Math.max(pmax * factor, pmin);
  return { sistema, pmax, temp, ptipo, factor, pmin, pPrueba, pPruebaTxt: pPrueba.toFixed(1) + " bar", nota, cumpleTemp };
}

/* =========================================================================
   RITE · SFP y ATC (referencia rápida)
   ========================================================================= */
const SFP_TABLA = [
  { cat: "0", limite: "≤ 300", uso: "—" },
  { cat: "1", limite: "≤ 500", uso: "—" },
  { cat: "2", limite: "≤ 750", uso: "—" },
  { cat: "3", limite: "≤ 1.250", uso: "Extracción simple / ventilación simple" },
  { cat: "4", limite: "≤ 2.000", uso: "Aire acondicionado de suministro" },
  { cat: "5", limite: "≤ 3.000", uso: "—" },
  { cat: "6", limite: "≤ 4.500", uso: "—" },
  { cat: "7", limite: "> 4.500", uso: "—" }
];
const ATC_TABLA = [
  { atc: "1", dp: "0,00033" },
  { atc: "2", dp: "0,001" },
  { atc: "3", dp: "0,003" },
  { atc: "4", dp: "0,009" },
  { atc: "5", dp: "0,027" },
  { atc: "6", dp: "0,0675" }
];
