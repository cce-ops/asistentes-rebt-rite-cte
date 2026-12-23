/* =========================================================================
   rebt-engine.js — Motor de cálculo REBT (RD 842/2002 e ITC-BT)
   Funciones puras: reciben datos y devuelven resultados. Sin DOM.
   ========================================================================= */
"use strict";

const SQRT3 = Math.sqrt(3);
const IGA_GAMA = [25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000];
function rbtFmt(n, dec) {
  if (n === null || n === undefined || n === "" || isNaN(n)) return "—";
  const d = dec === undefined ? 0 : dec;
  return Number(n).toLocaleString("es-ES", { maximumFractionDigits: d, minimumFractionDigits: d });
}

/* ---------- ITC-BT-10 · coeficiente de simultaneidad ---------- */
function simultaneidad(n, nocturna) {
  n = Math.max(0, Math.floor(Number(n) || 0));
  if (n <= 0) return 0;
  if (nocturna) return n; // tarifa nocturna: coeficiente = n.º de viviendas
  if (n <= 21) return TABLA_SIMULT[n];
  return 15.3 + (n - 21) * 0.5;
}

/* ---------- ITC-BT-10 · cargas mínimas ---------- */
function cargaLocales(m2) {
  m2 = Number(m2) || 0;
  return m2 > 0 ? Math.max(100 * m2, 3450) : 0;
}
function cargaGaraje(m2, forzada) {
  m2 = Number(m2) || 0;
  return m2 > 0 ? Math.max((forzada ? 20 : 10) * m2, 3450) : 0;
}
/* ITC-BT-52 / BT-10.5.2: 3.680 W × 10 % de las plazas construidas × factor
   (0,3 con SPL; 1,0 sin SPL). No depende de la potencia unitaria de la estación. */
function cargaVE(plazas, conSPL) {
  plazas = Math.max(0, Math.floor(Number(plazas) || 0));
  if (!plazas) return { bruto: 0, aplicada: 0, factor: conSPL ? 0.3 : 1, plazas: 0 };
  const bruto = 3680 * 0.10 * plazas;
  const factor = conSPL ? 0.3 : 1.0;
  return { bruto, aplicada: bruto * factor, factor, plazas };
}

/* ---------- ITC-BT-10 + BT-17 · previsión de cargas y cuadro ---------- */
function cargasCalc(d) {
  const n = Number(d.nViv) || 0;
  if (n < 1) return { error: "Introduce al menos una vivienda." };
  const potViv = Number(d.potViv);
  if (!(potViv > 0)) return { error: "Introduce la potencia prevista por vivienda (W)." };

  const coef = simultaneidad(n, !!d.tarifaNoct);
  // Carga de viviendas = potencia por vivienda × n.º de viviendas × coeficiente de simultaneidad (ITC-BT-10)
  const Pv = potViv * n * coef;
  const Psg = Math.max(0, Number(d.servGen) || 0);
  const locM2 = Math.max(0, Number(d.locCom) || 0);
  const garM2 = Math.max(0, Number(d.garaje) || 0);
  const forzada = d.garTipo === "forzada";
  const Pcl = cargaLocales(locM2);
  const Pg = cargaGaraje(garM2, forzada);
  const ve = cargaVE(d.plazasVE, !!d.conSPL);
  const total = Pv + Psg + Pcl + Pg + ve.aplicada;

  const mono = d.suministro === "mono";
  const U = mono ? 230 : 400;
  const I = mono ? total / 230 : total / (SQRT3 * 400);

  const icp = ICP_GAMA.find((v) => v >= I);
  let icpTxt;
  if (icp !== undefined) icpTxt = `${icp} A`;
  else icpTxt = "Sin ICP ≤ 63 A: intensidad regulable, maxímetro o integrador";
  if (I > 63) icpTxt = "I > 63 A: sin ICP; intensidad regulable, maxímetro o integrador";

  const iga = IGA_GAMA.find((v) => v >= I);
  const igaTxt = iga !== undefined ? `${iga} A` : "Superior a 1.000 A: revisar esquema / suministro";
  const nc = Math.max(0, Math.floor(Number(d.nCircuitos) || 0));
  const diferenciales = nc > 0 ? Math.max(1, Math.ceil(nc / 5)) : 1;

  const notas = [
    "El IGA debe tener poder de corte suficiente para la intensidad de cortocircuito del punto, con 4.500 A como mínimo (ITC-BT-17.3), y ser independiente del ICP.",
    `Diferenciales: como mínimo uno de 30 mA por cada cinco circuitos instalados (ITC-BT-25.2.3) → ${diferenciales} ud(s) para ${nc} circuito(s). Intensidad asignada ≥ IGA.`,
    "Circuito C13 de recarga VE: dedicado y con diferencial exclusivo de clase A (ITC-BT-52).",
    "Caídas de tensión máximas: 3 % en circuitos interiores de viviendas; 3 % alumbrado / 5 % resto de usos en otras instalaciones; 5 % en el circuito de recarga VE (ITC-BT-19.2.2.2 y BT-52)."
  ];
  if (d.electAlta) {
    if (potViv < 9200) notas.push("Has marcado electrificación elevada pero la potencia prevista es inferior a 9.200 W: la previsión mínima para electrificación elevada es 9.200 W (ITC-BT-10.2.1.2).");
    else notas.push("Electrificación elevada: previsión mínima 9.200 W (ITC-BT-10.2.1.2).");
  } else if (potViv >= 9200) {
    notas.push("Con 9.200 W o más la vivienda ya corresponde a electrificación elevada; marca la casilla para dejar constancia.");
  }
  if (d.esquema === "TN-C") notas.push("TN-C: no se usarán dispositivos de protección diferencial-residual (ITC-BT-24.4.1.1).");
  if (d.esquema === "TN-C-S") notas.push("TN-C-S: el conductor CPN no se usa aguas abajo del diferencial; la conexión a tierra del conductor de protección se hace aguas arriba (ITC-BT-24.4.1.1).");
  if (d.esquema === "IT") notas.push("IT: primera falta → corte o control permanente de aislamiento; segunda falta → corte automático en los tiempos de la tabla 1 de BT-24.");
  if (ve.aplicada > 0 && !d.conSPL) notas.push("Sin SPL, la carga VE se suma con factor 1,0 (3.680 W × 10 % × n.º de plazas). Valorar SPL si se prevé gestión de la recarga.");

  return {
    n, potViv, coef, Pv, Psg, Pcl, Pg, ve, total, mono, U, I, icp, icpA: icp !== undefined ? icp : null, icpTxt,
    iga, igaTxt, diferenciales, nc, notas, locM2, garM2, forzada
  };
}

/* ---------- ITC-BT-04 · proyecto o memoria técnica de diseño ---------- */
function docCalc(d) {
  const g = BT04_GRUPOS.find((x) => x.code === d.grupo);
  if (!g) return { error: "Selecciona un grupo de instalación." };
  const P = Math.max(0, Number(d.pot) || 0);
  const plazas = Math.max(0, Math.floor(Number(d.plazas) || 0));
  let necesita = false, limite = "", motivo = "";

  if (["i", "j", "l", "m"].includes(g.code)) {
    necesita = true; limite = "Sin límite de potencia"; motivo = "La instalación pertenece a un grupo que precisa proyecto cualquiera que sea su potencia.";
  } else if (g.code === "g") {
    necesita = true; limite = "Cualquier potencia (ventilación forzada)"; motivo = "Los aparcamientos o estacionamientos con ventilación forzada precisan proyecto con independencia de su ocupación.";
  } else if (g.code === "h") {
    necesita = plazas > 5;
    limite = "Más de 5 plazas";
    motivo = necesita ? `Aparcamiento con ventilación natural de ${plazas} plazas (> 5): precisa proyecto.` : `Aparcamiento con ventilación natural de ${plazas || 0} plaza(s) (≤ 5): no precisa proyecto por este grupo.`;
  } else if (g.code === "z") {
    if (d.modo4) { necesita = true; limite = "Modo de carga 4"; motivo = "La infraestructura incluye estaciones en modo de carga 4: proyecto en cualquier caso."; }
    else if (d.exterior && P > 10000) { necesita = true; limite = "Exterior: P > 10 kW"; motivo = `Instalación de recarga exterior con P = ${rbtFmt(P)} W (> 10 kW): precisa proyecto.`; }
    else { necesita = P > 50000; limite = "P > 50 kW (interior, sin modo 4); exterior P > 10 kW"; motivo = necesita ? `Recarga VE con P = ${rbtFmt(P)} W (> 50 kW): precisa proyecto.` : `Recarga VE con P = ${rbtFmt(P)} W: no supera el umbral de 50 kW (interior) ni el de 10 kW en exterior.`; }
  } else {
    limite = g.limite;
    necesita = P > g.umbral;
    motivo = necesita ? `P = ${rbtFmt(P)} W supera el umbral del grupo (${g.limite}).` : `P = ${rbtFmt(P)} W no supera el umbral del grupo (${g.limite}).`;
  }
  if (["i", "j", "l", "m"].includes(g.code) === false && g.code !== "z" && g.code !== "g" && g.code !== "h" && P === 0) {
    motivo += " Has dejado la potencia en 0: comprueba el dato antes de concluir.";
  }
  return { grupo: g.code, tipo: g.tipo, umbral: g.umbral, limite, P, plazas, necesita, motivo, base: g.base };
}

/* ---------- ITC-BT-05 · clasificador de inspecciones ---------- */
function inspeccionCalc(d) {
  const tipo = d.tipo || "";
  const P = Math.max(0, Number(d.pot) || 0);
  const plazas = Math.max(0, Math.floor(Number(d.plazas) || 0));
  const item = BT05_TIPOS.find((x) => x.id === tipo);
  if (!item) return { error: "Selecciona el tipo de instalación a clasificar." };
  let inicial = false, motivo = "", periodica = "No sujeta a inspección periódica", nota = "";

  switch (tipo) {
    case "industrial":
      inicial = !!d.conProyecto && P > 100000;
      motivo = inicial ? "Instalación industrial que precisa proyecto y supera 100 kW." : "Solo las instalaciones industriales con proyecto y P > 100 kW precisan inspección inicial.";
      break;
    case "publica":
      inicial = true; motivo = "Local de pública concurrencia (ITC-BT-28): inspección inicial en todos los casos."; break;
    case "incendio":
      if (plazas > 0 && plazas < 25) { inicial = false; motivo = "Aparcamiento de menos de 25 plazas: excepción a la inspección inicial de locales con riesgo de incendio o explosión de clase I."; }
      else { inicial = true; motivo = plazas >= 25 ? `Local con riesgo de incendio o explosión clase I (${plazas} plazas): sin la excepción de menos de 25 plazas.` : "Local con riesgo de incendio o explosión de clase I: inspección inicial."; }
      break;
    case "mojado":
      inicial = P > 25000; motivo = inicial ? `Local mojado con P = ${rbtFmt(P)} W (> 25 kW).` : "Local mojado con potencia no superior a 25 kW: no precisa inspección inicial por este supuesto."; break;
    case "piscina":
      inicial = P > 10000; motivo = inicial ? `Piscina con P = ${rbtFmt(P)} W (> 10 kW).` : "Piscina con potencia no superior a 10 kW: no precisa inspección inicial por este supuesto."; break;
    case "quirofano":
      inicial = true; motivo = "Quirófanos y salas de intervención: inspección inicial en todos los casos."; break;
    case "exterior":
      inicial = P > 5000; motivo = inicial ? `Alumbrado exterior con P = ${rbtFmt(P)} W (> 5 kW).` : "Alumbrado exterior con potencia no superior a 5 kW: no precisa inspección inicial por este supuesto."; break;
    case "ve":
      inicial = !!d.conProyecto; motivo = inicial ? "Estaciones de recarga VE cuya instalación requiere proyecto: inspección inicial." : "Estaciones de recarga VE sin proyecto: no están en el supuesto de inspección inicial por este motivo."; break;
    case "viviendas":
      periodica = P > 100000 ? "Cada 10 años (comunes de edificio de viviendas con P > 100 kW)" : "No sujeta a inspección periódica por este supuesto";
      motivo = "Las instalaciones comunes de edificios de viviendas con potencia total instalada > 100 kW tienen inspección periódica cada 10 años, sin inspección inicial por este supuesto.";
      nota = "La inspección periódica cada 10 años se refiere a las instalaciones comunes del edificio (no a cada vivienda).";
      break;
    default:
      motivo = "Sin sujeción a inspección inicial por los supuestos tasados del BT-05.4.1. La empresa instaladora sí realiza las verificaciones previas UNE 20.460-6-61.";
  }
  if (inicial) { periodica = "Cada 5 años"; nota = "Las instalaciones que precisan inspección inicial pasan a inspección periódica cada 5 años (BT-05.4.2)."; }
  return { tipo, tipoLabel: item.label, inicial, motivo, periodica, nota, P, plazas, conProyecto: !!d.conProyecto };
}

/* ---------- ITC-BT-24 · corte automático por contactos indirectos ---------- */
function proteccionCalc(d) {
  const U0 = Number(d.U0) || 0;
  const Z = Number(d.Zs) || 0;
  const Ia = Number(d.Ia) || 0;
  if (U0 <= 0) return { error: "Introduce la tensión nominal U0 (V)." };
  if (Z <= 0) return { error: "Introduce la impedancia de bucle Zs (Ω) o RA (Ω)." };
  if (Ia <= 0) return { error: "Introduce la corriente Ia que asegura el corte (A)." };
  const esquema = d.esquema || "TN";
  let producto, limite, cumple, formula, concepto = "";
  if (esquema === "TN") {
    producto = Z * Ia; limite = U0; formula = "Zs × Ia ≤ U0"; concepto = "Zs × Ia";
    cumple = producto <= U0 + 1e-9;
  } else if (esquema === "TT") {
    limite = Number(d.limiteTT) === 24 ? 24 : 50;
    producto = Z * Ia; formula = `RA × Ia ≤ ${limite} V`; concepto = "RA × Ia";
    cumple = producto <= limite + 1e-9;
  } else if (esquema === "IT") {
    if (d.neutro === "no") {
      limite = SQRT3 * U0; producto = 2 * Z * Ia; formula = "2 × Zs × Ia ≤ U (entre fases)"; concepto = "2 × Zs × Ia";
      cumple = producto <= limite + 1e-9;
    } else {
      limite = U0; producto = 2 * Z * Ia; formula = "2 × Zs′ × Ia ≤ U0 (neutro distribuido)"; concepto = "2 × Zs′ × Ia";
      cumple = producto <= U0 + 1e-9;
    }
  } else {
    return { error: "Esquema de conexión no reconocido." };
  }
  const tiempo = U0 <= 230 ? "0,4 s" : (U0 <= 400 ? "0,2 s" : "0,1 s");
  return {
    esquema, formula, concepto, producto, limite, cumple, tiempo, U0, Z, Ia, limiteTT: limite,
    detalle: `${rbtFmt(producto, 3)} V ≤ ${rbtFmt(limite, 1)} V → ${cumple ? "CUMPLE" : "NO CUMPLE"}`
  };
}

/* ---------- ITC-BT-52 · escalones normalizados ---------- */
function veCalc(d) {
  const uni = d.caso === "uni";
  const tabla = uni ? BT52_TABLA1 : BT52_TABLA2;
  const key = d[uni ? "inUni" : "inCole"];
  const fila = tabla.find((r) => r.key === key);
  if (!fila) return { error: "Escalón no encontrado." };
  return {
    caso: uni ? "Vivienda unifamiliar — circuito C13 (tabla 1)" : "Aparcamiento colectivo — circuito de recarga trifásico (tabla 2)",
    fila: [fila.tension, fila.automatico, fila.potencia, fila.estaciones],
    key: fila.key,
    notas: uni
      ? ["Circuito C13 monofásico: potencia instalada no superior a 9.200 W para evitar desequilibrios (BT-52.4.1).",
         "La potencia prevista por toma, el tipo de base y el interruptor se eligen según BT-52; el proyectista puede justificar otra potencia.",
         "Circuito dedicado, sin otros usos salvo consumos auxiliares de la propia estación; diferencial exclusivo de clase A."]
      : ["Estaciones monofásicas repartidas equilibradamente entre las tres fases.",
         "Número máximo calculado para estaciones unitarias de 3.680 W; el proyectista puede justificarlo con otra potencia unitaria.",
         "Prever espacio para futuras ampliaciones y la reserva de módulos de la centralización existente."]
  };
}

/* ---------- ITC-BT-19 · sección por caída de tensión ---------- */
const SECCIONES_NORMALIZADAS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
function seccionCableCalc(d) {
  const Iin = d.I !== "" && d.I !== null && d.I !== undefined ? Number(d.I) : null;
  const P = d.P !== "" && d.P !== null && d.P !== undefined ? Number(d.P) : null;
  if ((Iin === null || isNaN(Iin)) && (P === null || isNaN(P))) return { error: "Introduce la intensidad I o la potencia P." };
  const L = Number(d.L) || 0;
  if (L <= 0) return { error: "Introduce la longitud del circuito (m)." };
  const dv = Number(d.dv) || 0;
  if (dv <= 0) return { error: "Introduce la caída de tensión máxima (%)." };
  if (dv > 100) return { error: "La caída de tensión debe expresarse en porcentaje (0–100)." };
  const mono = d.sum === "mono";
  const U = mono ? 230 : 400;
  const cos = Math.min(1, Math.max(0.1, Number(d.cos) || 1));
  let I = Iin;
  if (I === null || isNaN(I) || I <= 0) I = mono ? P / (U * cos) : P / (SQRT3 * U * cos);
  if (!(I > 0)) return { error: "La intensidad resultante debe ser positiva." };
  const gamma = d.mat === "al" ? 34 : 56;
  const factor = mono ? 2 : SQRT3;
  const Sreq = (factor * I * L) / (gamma * U * (dv / 100));
  const elegida = SECCIONES_NORMALIZADAS.find((s) => s >= Sreq) || null;
  return { I, Sreq, elegida, dv, U, mono, gamma, L, cos, P, factor };
}

/* ---------- UNE 20.460-5-523 · sección por intensidad admisible ---------- */
function admissibleSectionCalc(d) {
  const I = Number(d.I) || 0;
  if (I <= 0) return { error: "Introduce la intensidad de diseño I (A)." };
  const mat = d.mat === "al" ? "al" : "cu";
  const factor = mat === "al" ? 0.76 : 1;
  const tabla = ADMISSIBLE_CU.map(([s, a]) => [s, a * factor]);
  const chosen = tabla.find(([, a]) => a >= I);
  if (!chosen) return { error: "Intensidad superior a la tabla orientativa (240 mm²). Revisa método de instalación, agrupamiento o sección." };
  return { I, mat, chosen, factor, chosenCu: ADMISSIBLE_CU.find(([s]) => s === chosen[0]) };
}

/* ---------- ITC-BT-18 · resistencia de toma de tierra ---------- */
function resistenciaTierraCalc(d) {
  const rho = Number(d.rho) || 0;
  const L = Number(d.L) || 0;
  const P = Number(d.perimetro) || 0;
  if (rho <= 0) return { error: "Introduce la resistividad del terreno ρ (Ω·m)." };
  const tipo = d.tipo || "vertical";
  let R;
  if (tipo === "vertical") {
    if (L <= 0) return { error: "Introduce la longitud de la pica L (m)." };
    R = rho / L;
  } else if (tipo === "horizontal") {
    if (L <= 0) return { error: "Introduce la longitud del conductor L (m)." };
    R = (2 * rho) / L;
  } else {
    if (P <= 0) return { error: "Introduce el perímetro P (m) de la placa o malla." };
    R = (0.8 * rho) / P;
  }
  const Ia = d.Ia !== "" && d.Ia !== null && d.Ia !== undefined && Number(d.Ia) > 0 ? Number(d.Ia) : null;
  const limite = Number(d.limite) === 24 ? 24 : 50;
  const Rmax = Ia ? limite / Ia : null;
  return { rho, L, perimetro: P, R, Ia, limite, Rmax, cumple: Rmax !== null ? R <= Rmax + 1e-9 : null, tipo };
}

/* ---------- ITC-BT-18 · sección del conductor de protección ---------- */
function conductorProteccionCalc(S) {
  S = Number(S) || 0;
  if (S <= 0) return { error: "Introduce la sección de fase S (mm²)." };
  let Sp, regla;
  if (S <= 16) { Sp = S; regla = "S ≤ 16 → Sp = S"; }
  else if (S <= 35) { Sp = 16; regla = "16 < S ≤ 35 → Sp = 16 mm²"; }
  else { Sp = S / 2; regla = "S > 35 → Sp = S/2"; }
  return { S, Sp, regla };
}
