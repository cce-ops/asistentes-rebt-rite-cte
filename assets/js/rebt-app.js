/* =========================================================================
   rebt-app.js — Interfaz de los calculadores REBT (montajes de pestañas)
   Conecta rebt-data.js + rebt-engine.js con el DOM generado por core.js.
   ========================================================================= */
"use strict";

(function () {
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));

  function kv(pares) {
    return `<dl class="kv">${pares.map(([k, v]) => `<div class="kv-row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  }
  function ul(items) {
    return `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  }
  function seccion(titulo, contenido) {
    return `<h3>${titulo}</h3>${contenido}`;
  }

  /* =====================================================================
     Cargas y cuadro (ITC-BT-10 / BT-17 / BT-25)
     ===================================================================== */
  function mountCargas(panel) {
    panel.innerHTML = `
<div class="calc-layout wide-form">
  <form id="formCargas" class="card form-card" autocomplete="off">
    <h2>Previsión de cargas (ITC-BT-10) y cuadro general (BT-17 / BT-25)</h2>
    <p class="hint">Edificio destinado preferentemente a viviendas, con locales y garaje. Rellena lo que aplique.</p>

    <h3>Viviendas</h3>
    <div class="field-grid">
      <label class="fld">
        <span>Número de viviendas (n)${Norma.helpBtn("Número de viviendas del edificio. Determina el coeficiente de simultaneidad de la tabla 1 de ITC-BT-10 (de 1 para n=1 hasta 15,3 para n=21; si n>21, 15,3+(n−21)·0,5). Con tarifa nocturna el coeficiente es n.")}</span>
        <input id="nViv" type="number" min="1" step="1" value="10">
      </label>
      <label class="fld">
        <span>Potencia prevista por vivienda (W)${Norma.helpBtn("Potencia prevista media por vivienda. Electrificación básica 5.750 W; elevada 9.200 W (ITC-BT-10). Se multiplica por el coeficiente de simultaneidad (tabla 1) y por el número de viviendas.")}</span>
        <input id="potViv" type="number" min="0" step="10" value="5750">
      </label>
    </div>
    <div class="check-row">
      <label class="check-inline"><input type="checkbox" id="electAlta"> <strong>Electrificación elevada</strong> (potencia ≥ 9 200 W: superficie &gt; 160 m², calefacción/AA, recarga VE unifamiliar…)</label>
      <label class="check-inline"><input type="checkbox" id="tarifaNoct"> <strong>Tarifa nocturna</strong> (factor de simultaneidad = n)</label>
    </div>

    <h3>Resto del edificio</h3>
    <div class="field-grid">
      <label class="fld">
        <span>Servicios generales del edificio (W)</span>
        <input id="servGen" type="number" min="0" step="10" placeholder="Ej. 8000">
      </label>
      <label class="fld">
        <span>Locales comerciales / oficinas (m² por planta)</span>
        <input id="locCom" type="number" min="0" step="1" placeholder="Ej. 120">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Garaje (m² por planta)</span>
        <input id="garaje" type="number" min="0" step="1" placeholder="Ej. 300">
      </label>
      <label class="fld">
        <span>Tipo de garaje</span>
        <select id="garTipo">
          <option value="natural">Ventilación natural (10 W/m²)</option>
          <option value="forzada">Ventilación forzada (20 W/m²)</option>
        </select>
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Plazas de estacionamiento construidas (recarga VE)${Norma.helpBtn("Plazas de aparcamiento construidas. Para la previsión de cargas (ITC-BT-10.5.2): 3.680 W × 10 % de las plazas construidas, luego × factor de simultaneidad del esquema (0,3 con SPL; 1,0 sin SPL).")}</span>
        <input id="plazasVE" type="number" min="0" step="1" placeholder="Ej. 40">
      </label>
      <label class="fld">
        <span>Con SPL (factor VE 0,3)</span>
        <input type="checkbox" id="conSPL">
      </label>
    </div>

    <h3>Cuadro general</h3>
    <div class="field-grid">
      <label class="fld">
        <span>Suministro</span>
        <select id="suministro">
          <option value="mono">Monofásico 230 V</option>
          <option value="tri">Trifásico 230/400 V</option>
        </select>
      </label>
      <label class="fld">
        <span>Esquema de conexión (BT-08)</span>
        <select id="esquema">
          <option value="TN-S">TN-S</option>
          <option value="TN-C-S">TN-C-S</option>
          <option value="TT">TT</option>
          <option value="IT">IT</option>
        </select>
      </label>
    </div>
    <label class="fld">
      <span>Número de circuitos interiores previstos (BT-25)</span>
      <input id="nCircuitos" type="number" min="1" step="1" value="8">
    </label>

    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcCargas">Calcular carga y cuadro</button>
      <button type="button" class="btn" id="btnResetCargas">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resCargas">
    <div class="result-placeholder">
      <strong>Resultado</strong>
      <p>Rellena los datos y pulsa <strong>Calcular carga y cuadro</strong>.</p>
    </div>
  </div>
</div>`;

    function render(res) {
      const el = $("#resCargas");
      const mono = res.mono;
      // Valores pre-computados para evitar template literales anidados
      const veBruto = res.ve.bruto ? `${Norma.fmt(res.ve.bruto)} W bruto` : "sin plazas";
      const veNota = `3.680 W × 10 % × ${res.ve.plazas} plazas × factor ${res.ve.factor} (${veBruto})`;
      const difNota = `${res.diferenciales} ud(s) — uno por cada 5 circuitos, como mínimo`;
      el.innerHTML = `
<div class="result-hero">
  <span class="rh-label">Carga total prevista</span>
  <span class="rh-value">${Norma.fmt(res.total)} W</span>
  <span class="rh-sub">Intensidad de diseño ${Norma.fmt(res.I, 1)} A a ${res.U} V (${mono ? "monofásico I = P/230" : "trifásico I = P/(√3·400)"})</span>
</div>
<div class="result-status">
  <span class="pill ${res.ica !== null ? "ok" : "bad"}">ICP ${res.icpTxt}</span>
  <span class="pill ${res.iga !== null ? "ok" : "bad"}">IGA ${res.igaTxt}</span>
  <span class="pill accent">Diferenciales ${res.diferenciales} ud.</span>
</div>
${seccion("Reparto de la carga (BT-10)", kv([
  ["Viviendas", `${Norma.fmt(res.Pv)} W`, `${res.n} viviendas × ${Norma.fmt(res.potViv)} W × coef. ${Norma.fmt(res.coef, 1)}`],
  ["Servicios generales", `${Norma.fmt(res.Psg)} W`, "Sin factor de reducción (simultaneidad 1)"],
  ["Locales comerciales / oficinas", `${Norma.fmt(res.Pcl)} W`, `${res.locM2} m² × 100 W/m²; mín. 3.450 W`],
  ["Garaje", `${Norma.fmt(res.Pg)} W`, `${res.forzada ? "20" : "10"} W/m²; mín. 3.450 W`],
  ["Recarga VE", `${Norma.fmt(res.ve.aplicada)} W`, veNota]
]))}
${seccion("Cuadro general (BT-17 / BT-25)", kv([
  ["Intensidad de diseño", `${Norma.fmt(res.I, 1)} A a ${res.U} V`],
  ["Interruptor general automático (IGA)", res.igaTxt],
  ["Interruptor de control de potencia (ICP)", res.icpTxt],
  ["Interruptores diferenciales 30 mA", difNota]
]))}
<div class="tabla-wrap">
  <table class="tabla">
    <caption>Gama normalizada de ICP y potencia nominal asociada (UNE 20317 / condiciones de suministro)</caption>
    <thead><tr><th>ICP (A)</th><th>Monofásico 230 V (W)</th><th>Trifásico 400 V (W)</th></tr></thead>
    <tbody>${ICP_POT.map((x) => `<tr><td>${Norma.fmt(x.icp)}</td><td>${Norma.fmt(x.mono230)}</td><td>${Norma.fmt(x.tri400)}</td></tr>`).join("")}</tbody>
  </table>
</div>
${seccion("Notas", ul(res.notas))}`;
    }

    $("#btnResetCargas").addEventListener("click", () => {
      $("#formCargas").reset();
      $("#resCargas").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular carga y cuadro</strong>.</p></div>`;
    });
    $("#btnCalcCargas").addEventListener("click", () => {
      const d = {
        nViv: $("#nViv").value, potViv: $("#potViv").value, electAlta: $("#electAlta").checked,
        tarifaNoct: $("#tarifaNoct").checked, servGen: $("#servGen").value, locCom: $("#locCom").value,
        garaje: $("#garaje").value, garTipo: $("#garTipo").value, plazasVE: $("#plazasVE").value,
        conSPL: $("#conSPL").checked, suministro: $("#suministro").value, esquema: $("#esquema").value,
        nCircuitos: $("#nCircuitos").value
      };
      const r = cargasCalc(d);
      if (r.error) { $("#resCargas").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      render(r);
    });
  }

  /* =====================================================================
     Protecciones y tierra (ITC-BT-24 / BT-18)
     ===================================================================== */
  function mountProtecciones(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formProt" class="card form-card" autocomplete="off">
    <h2>Protección contra contactos indirectos (ITC-BT-24)</h2>
    <p class="hint">Comprobación del corte automático: Zs·Ia ≤ U0 (TN/IT) o RA·Ia ≤ U (TT).</p>
    <div class="field-grid">
      <label class="fld">
        <span>Esquema de conexión</span>
        <select id="pEsquema">
          <option value="TN">TN</option>
          <option value="TT">TT</option>
          <option value="IT">IT</option>
        </select>
      </label>
      <label class="fld">
        <span>Tensión nominal U0 (V)${Norma.helpBtn("Tensión nominal fase-tierra U0. Define el límite de tensión de contacto (50 V general, 24 V local conductor) y el tiempo máximo de interrupción (ITC-BT-24 tabla 1).")}</span>
        <input id="pU0" type="number" min="0" step="1" value="230">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span id="pZsLabel">Impedancia de bucle de defecto Zs (Ω)${Norma.helpBtn("Impedancia de bucle de defecto Zs (TN/IT) o resistencia de toma de tierra RA (TT). Condición de corte automático: Zs·Ia ≤ U0 (TN/IT) o RA·Ia ≤ 50 V (24 V local conductor).")}</span>
        <input id="pZs" type="number" min="0" step="0,001" placeholder="Ej. 0,35">
      </label>
      <label class="fld">
        <span>Corriente que asegura el corte Ia (A)${Norma.helpBtn("Intensidad Ia que asegura el corte automático del dispositivo de protección (diferencial-residual asignada o magnétotérmico). Se usa para comprobar la condición de corte.")}</span>
        <input id="pIa" type="number" min="0" step="0,1" placeholder="Ej. 160">
      </label>
    </div>
    <label class="fld" id="pNeutro" style="display:none">
      <span>Neutro distribuido (solo esquema IT)</span>
      <select id="pNeutroVal">
        <option value="si">Sí</option>
        <option value="no">No</option>
      </select>
    </label>
    <label class="fld" id="pLimiteTT" style="display:none">
      <span>Límite de tensión de contacto (V)</span>
      <select id="pLimiteTTVal">
        <option value="50">50 V (general)</option>
        <option value="24">24 V (local conductor)</option>
      </select>
    </label>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcProt">Comprobar corte</button>
      <button type="button" class="btn" id="btnResetProt">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resProt">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce Zs (o RA en TT) e Ia y pulsa <strong>Comprobar corte</strong>.</p></div>
  </div>
</div>

<div class="calc-layout">
  <form id="formTierra" class="card form-card" autocomplete="off">
    <h2>Resistencia de toma de tierra (ITC-BT-18)</h2>
    <p class="hint">Fórmula orientativa: pica vertical R = ρ/L; horizontal R = 2ρ/L; placa/malla R = 0,8·ρ/P. Para TT: RA × Ia ≤ 50 V (24 V local conductor).</p>
    <div class="field-grid">
      <label class="fld">
        <span>Tipo de electrodo</span>
        <select id="tTipo">
          <option value="vertical">Pica vertical (R = ρ/L)</option>
          <option value="horizontal">Conductor horizontal (R = 2ρ/L)</option>
          <option value="placa">Placa enterrada (R = 0,8ρ/P)</option>
          <option value="malla">Malla (asimilable a placa, R = 0,8ρ/P)</option>
        </select>
      </label>
      <label class="fld">
        <span>Resistividad del terreno ρ (Ω·m)${Norma.helpBtn("Resistividad del terreno ρ (Ω·m). Valores orientativos según ITC-BT-18 tabla 3 (ej. arcilla plástica ≈50, arena silícea 200-3.000 Ω·m). Se usa para calcular la resistencia de la toma de tierra (fórmulas tabla 5).")}</span>
        <input id="tRho" type="number" min="0" step="1" placeholder="Ej. 100">
      </label>
      <label class="fld">
        <span>Longitud L (m) (pica / conductor)${Norma.helpBtn("Longitud del electrodo o conductor enterrado. Fórmulas BT-18 tabla 5: pica vertical R = ρ/L; horizontal R = 2ρ/L; placa/malla R = 0,8·ρ/P.")}</span>
        <input id="tL" type="number" min="0" step="0,1" placeholder="Ej. 3">
      </label>
      <label class="fld">
        <span>Perímetro P (m) (placa / malla)${Norma.helpBtn("Perímetro de la placa o malla enterrada. Fórmula BT-18 tabla 5: R = 0,8·ρ/P.")}</span>
        <input id="tP" type="number" min="0" step="0,1" placeholder="Ej. 4">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Intensidad Ia (A) para límite TT (opcional)${Norma.helpBtn("Intensidad Ia del diferencial-residual. Límite de tensión de contacto: RA × Ia ≤ 50 V (24 V local conductor); Rmáx = 50/Ia.")}</span>
        <input id="tIa" type="number" min="0" step="0,1" placeholder="Ej. 100">
      </label>
      <label class="fld">
        <span>Límite de tensión de contacto</span>
        <select id="tLimite">
          <option value="50">50 V (general)</option>
          <option value="24">24 V (local conductor)</option>
        </select>
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcTierra">Calcular R</button>
      <button type="button" class="btn" id="btnResetTierra">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resTierra">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce los datos y pulsa <strong>Calcular R</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Sección por intensidad admisible (UNE 20.460-5-523)</h2>
  <p class="hint">Dada la intensidad de diseño, devuelve la sección normalizada mínima cuya intensidad admisible la cubre (valores orientativos, Cu, PVC 70 °C, circuito único, 30 °C ambiente).</p>
  <div class="field-grid">
    <label class="fld">
      <span>Intensidad de diseño I (A)${Norma.helpBtn("Intensidad de diseño del circuito. Se usa para elegir la sección normalizada mínima cuya intensidad admisible (UNE 20.460-5-523) la cubra. Valores orientativos, Cu, PVC 70 °C, circuito único, 30 °C ambiente.")}</span>
        <input id="aI" type="number" min="0" step="0,1" placeholder="Ej. 25">
    </label>
    <label class="fld">
      <span>Material</span>
      <select id="aMat">
        <option value="cu">Cobre</option>
        <option value="al">Aluminio (×0,76)</option>
      </select>
    </label>
  </div>
  <div class="btn-row">
    <button type="button" class="btn btn-primary" id="btnCalcAdm">Calcular sección</button>
  </div>
  <div class="result-card" style="margin-top:.8rem">
    <span class="pill neutral">Resultado</span> <input id="aOut" readonly tabindex="-1" style="width:auto;min-width:170px;padding:.42rem .6rem;font-family:var(--mono);font-size:.9rem;">
  </div>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>UNE 20.460-5-523 · Intensidades admisibles orientativas (Cu, PVC 70 °C)</caption>
      <thead><tr><th>Sección (mm²)</th><th>Intensidad admisible (A)</th></tr></thead>
      <tbody id="tbAdm"></tbody>
    </table>
  </div>
</div>

<div class="card">
  <h2>Referencias rápidas de protección y puesta a tierra</h2>
  <ul>
    <li><strong>TN:</strong> Zs × Ia ≤ U0. En TN-C no se usarán diferenciales; en TN-C-S no se usa CPN aguas abajo del diferencial.</li>
    <li><strong>TT:</strong> RA × Ia ≤ U (50 V; 24 V en local conductor). Dispositivos: diferencial-residual, o máxima corriente si RA es muy baja.</li>
    <li><strong>IT:</strong> 2 × Zs × Ia ≤ U (neutro no distribuido) ó 2 × Zs′ × Ia ≤ U0 (neutro distribuido); tiempo máx. 5 s en casos especiales.</li>
    <li><strong>Protección complementaria:</strong> diferencial-residual ≤ 30 mA (clase A si se prevén corrientes diferenciales no senoidales).</li>
    <li><strong>Tensiones de contacto límite (BT-18):</strong> 24 V en local o emplazamiento conductor; 50 V en los demás casos.</li>
  </ul>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>ITC-BT-18 · Sección mínima del conductor de protección (tabla 2)</caption>
      <thead><tr><th>Sección de fase S (mm²)</th><th>Sección mínima de protección Sp (mm²)</th></tr></thead>
      <tbody>
        <tr><td>S ≤ 16</td><td>Sp = S</td></tr>
        <tr><td>16 &lt; S ≤ 35</td><td>Sp = 16</td></tr>
        <tr><td>S &gt; 35</td><td>Sp = S/2</td></tr>
      </tbody>
    </table>
  </div>
  <ul>
    <li>Conductores de protección no integrados en canalización: cobre ≥ 2,5 mm² con protección mecánica; ≥ 4 mm² sin ella.</li>
    <li>Conductor de equipotencialidad principal: ≥ mitad del conductor de protección de mayor sección, mínimo 6 mm² (2,5 mm² si es cobre).</li>
    <li>Conductores de tierra enterrados (tabla 1 BT-18): protegidos contra corrosión → 16 mm² cobre o 16 mm² acero galvanizado; sin protección contra corrosión → 25 mm² cobre o 50 mm² hierro.</li>
    <li>Profundidad de enterramiento nunca inferior a 0,50 m. Sección del neutro ≥ sección de fases (armónicos), salvo justificación (BT-19).</li>
  </ul>
</div>`;

    $("#pEsquema").addEventListener("change", () => {
      const it = $("#pEsquema").value;
      $("#pZsLabel").textContent = it === "TT" ? "Resistencia de toma de tierra RA (Ω)" : "Impedancia de bucle de defecto Zs (Ω)";
      $("#pNeutro").style.display = it === "IT" ? "block" : "none";
      $("#pLimiteTT").style.display = it === "TT" ? "block" : "none";
    });
    $("#pEsquema").dispatchEvent(new Event("change"));

    $("#btnResetProt").addEventListener("click", () => {
      $("#formProt").reset();
      $("#pEsquema").dispatchEvent(new Event("change"));
      $("#resProt").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Introduce Zs (o RA en TT) e Ia y pulsa <strong>Comprobar corte</strong>.</p></div>`;
    });
    $("#btnCalcProt").addEventListener("click", () => {
      const d = {
        esquema: $("#pEsquema").value,
        U0: $("#pU0").value, Zs: $("#pZs").value, Ia: $("#pIa").value,
        neutro: $("#pNeutroVal") ? $("#pNeutroVal").value : "si",
        limiteTT: $("#pLimiteTTVal") ? $("#pLimiteTTVal").value : "50"
      };
      const r = proteccionCalc(d);
      if (r.error) { $("#resProt").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      const cls = r.cumple ? "ok" : "bad";
      $("#resProt").innerHTML = `
<div class="result-status"><span class="pill ${cls}">${r.cumple ? "CUMPLE" : "NO CUMPLE"}</span><span class="pill neutral">${r.tiempo}</span></span>
${kv([
  ["Esquema", r.esquema],
  ["Condición", r.formula],
  ["Tensión U0", `${Norma.fmt(r.U0)} V`],
  ["Tiempo máximo de interrupción", r.tiempo],
  ["Valor obtenido", `${Norma.fmt(r.producto, 3)} V ≤ ${Norma.fmt(r.limite, 1)} V → ${r.cumple ? "CUMPLE" : "NO CUMPLE"}`]
])}
<p class="hint">Tensión límite convencional 50 V (24 V en local conductor). Si no cumple: aumentar sección, acortar el circuito, reducir RA con puesta a tierra o usar diferencial-residual (Ia = intensidad diferencial asignada).</p>`;
    });

    $("#btnResetTierra").addEventListener("click", () => {
      $("#tTipo").value = "vertical";
      $("#tRho").value = ""; $("#tL").value = ""; $("#tP").value = ""; $("#tIa").value = "";
      $("#resTierra").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Introduce los datos y pulsa <strong>Calcular R</strong>.</p></div>`;
    });
    $("#btnCalcTierra").addEventListener("click", () => {
      const d = { rho: $("#tRho").value, L: $("#tL").value, Ia: $("#tIa").value, tipo: $("#tTipo").value, perimetro: $("#tP").value, limite: $("#tLimite").value };
      const r = resistenciaTierraCalc(d);
      if (r.error) { $("#resTierra").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      const tipoTxt = { vertical:"Pica vertical (R = ρ/L)", horizontal:"Conductor horizontal (R = 2ρ/L)", placa:"Placa enterrada (R = 0,8·ρ/P)", malla:"Malla (asimilable a placa, R = 0,8·ρ/P)" }[r.tipo];
      let html = `<span class="pill ${r.cumple === null ? "neutral" : (r.cumple ? "ok" : "bad")}">R ≈ ${Norma.fmt(r.R, 2)} Ω</span>`;
      html += kv([
        ["Tipo de electrodo", tipoTxt],
        ["Resistividad ρ", `${Norma.fmt(r.rho)} Ω·m`],
        ["Longitud L", r.L ? `${Norma.fmt(r.L)} m` : "—"],
        ["Perímetro P", r.perimetro ? `${Norma.fmt(r.perimetro)} m` : "—"],
        ["Límite de tensión de contacto", `${r.limite} V`],
        ["R máxima para TT (50 V / Ia)", r.Rmax !== null ? `${Norma.fmt(r.Rmax, 2)} Ω` : "No calculada (introduce Ia)"]
      ]);
      if (r.Rmax !== null) {
        html += r.cumple
          ? `<p class="case-success">Cumple: R ≤ Rmáx. Para Ia = ${Norma.fmt(r.Ia)} A, el límite de RA es ${r.limite}/Ia = ${Norma.fmt(r.Rmax, 2)} Ω.</p>`
          : `<p class="case-retry">No cumple: R > Rmáx. Aumenta L o P (más electrodos en paralelo), mejora el terreno (sales, bentonita) o reduce Ia con diferencial de menor sensibilidad.</p>`;
      } else {
        html += `<p class="hint">Fórmulas orientativas de BT-18 tabla 5. Para TT la condición es RA × Ia ≤ 50 V (24 V en local conductor); introduce Ia para comprobar. Medir R in situ.</p>`;
      }
      $("#resTierra").innerHTML = html;
    });

    $("#tbAdm").innerHTML = ADMISSIBLE_CU.map(([s, a]) => `<tr><td>${s}</td><td>${a}</td></tr>`).join("");
    $("#btnCalcAdm").addEventListener("click", () => {
      const r = admissibleSectionCalc({ I: $("#aI").value, mat: $("#aMat").value });
      if (r.error) { $("#aOut").value = r.error; return; }
      const cu = r.chosen[1];
      const al = (r.chosen[1] * 0.76).toFixed(1);
      $("#aOut").value = `${r.chosen[0]} mm² (admisible ${r.mat === "al" ? al + " A (Al)" : cu + " A (Cu)"})`;
    });
  }

  /* =====================================================================
     Documental e inspecciones (ITC-BT-04 / BT-05)
     ===================================================================== */
  function mountClasificador(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formDoc" class="card form-card" autocomplete="off">
    <h2>¿Proyecto o memoria técnica de diseño? (ITC-BT-04)</h2>
    <label class="fld">
      <span>Tipo de instalación (grupos BT-04.3.1)</span>
      <select id="docGrupo">
        <option value="">— Selecciona —</option>
        ${BT04_GRUPOS.map((g) => `<option value="${g.code}">${g.code}) ${g.tipo}</option>`).join("")}
      </select>
    </label>
    <div class="field-grid">
      <label class="fld">
        <span>Potencia prevista P (W) — según ITC-BT-10${Norma.helpBtn("Potencia prevista del edificio según ITC-BT-10. Se compara con el umbral del grupo BT-04 para decidir si precisa proyecto o memoria técnica de diseño.")}</span>
        <input id="docPot" type="number" min="0" step="10" placeholder="Ej. 12000">
      </label>
      <label class="fld">
        <span>Plazas (solo grupo h)</span>
        <input id="docPlazas" type="number" min="0" step="1" placeholder="Ej. 12">
      </label>
    </div>
    <div class="check-row">
      <label class="check-inline"><input type="checkbox" id="docModo4"> Incluye estaciones de recarga en modo de carga 4 (proyecto en cualquier caso)</label>
      <label class="check-inline"><input type="checkbox" id="docRecargExterior"> Instalación de recarga situada en el exterior (grupo z: proyecto si P &gt; 10 kW)</label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcDoc">Determinar documentación</button>
      <button type="button" class="btn" id="btnResetDoc">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resDoc">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona tipo de instalación y potencia, y pulsa <strong>Determinar documentación</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Inspecciones (ITC-BT-05)</h2>
  <label class="fld">
    <span>Tipo de instalación a clasificar</span>
    <select id="insTipo">
      ${BT05_TIPOS.map((x) => `<option value="${x.id}">${x.label}</option>`).join("")}
    </select>
  </label>
  <div class="field-grid">
    <label class="fld">
      <span>Potencia instalada P (W)</span>
      <input id="insPot" type="number" min="0" step="10" placeholder="Ej. 120000">
    </label>
    <label class="fld">
      <span>Plazas (solo aparcamientos / locales)</span>
      <input id="insPlazas" type="number" min="0" step="1" placeholder="Ej. 30">
    </label>
  </div>
  <div class="check-row">
    <label class="check-inline"><input type="checkbox" id="insProyecto"> La instalación precisa proyecto</label>
  </div>
  <div class="btn-row">
    <button type="button" class="btn btn-primary" id="btnCalcIns">Clasificar inspección</button>
    <button type="button" class="btn" id="btnResetIns">Limpiar</button>
  </div>
  <div class="card result" id="resIns">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona tipo, potencia y plazas, y pulsa <strong>Clasificar inspección</strong>.</p></div>
  </div>
</div>`;

    $("#btnResetDoc").addEventListener("click", () => {
      $("#formDoc").reset();
      $("#resDoc").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Selecciona tipo de instalación y potencia, y pulsa <strong>Determinar documentación</strong>.</p></div>`;
    });
    $("#btnCalcDoc").addEventListener("click", () => {
      const d = { grupo: $("#docGrupo").value, pot: $("#docPot").value, modo4: $("#docModo4").checked, exterior: $("#docRecargExterior").checked, plazas: $("#docPlazas").value };
      if (!d.grupo) { $("#resDoc").innerHTML = `<div class="callout callout-warn"><div class="callout-title">Atención</div><div class="callout-body">Selecciona el tipo de instalación.</div></div>`; return; }
      const r = docCalc(d);
      if (r.error) { $("#resDoc").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      $("#resDoc").innerHTML = `
<span class="pill ${r.necesita ? "bad" : "ok"}">${r.necesita ? "Proyecto" : "Memoria técnica de diseño"}</span>
<h3>Grupo ${r.grupo} — ${r.tipo}</h3>
${kv([
  ["Potencia prevista P", `${Norma.fmt(r.P)} W`],
  ["Límite del grupo", r.limite],
  ["Documentación exigible", r.necesita ? "Proyecto firmado por técnico competente, con dirección de obra" : "Memoria técnica de diseño (MTD) sobre impresos de la CCAA"]
])}
<p class="hint">${r.motivo}</p>
<h4>Tramitación (BT-04.5)</h4>${ul([
  "Verificaciones previas de la empresa instaladora según UNE 20.460-6-61",
  "Certificado de instalación + anexo de información al usuario",
  "Inspección inicial por Organismo de Control si la instalación está en el listado del BT-05.4.1",
  "Presentación ante el órgano competente de la CCAA para su inscripción en el registro"
])}`;
    });

    $("#btnResetIns").addEventListener("click", () => {
      $("#insTipo").value = BT05_TIPOS[0].id;
      $("#insPot").value = ""; $("#insPlazas").value = ""; $("#insProyecto").checked = false;
      $("#resIns").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Selecciona tipo, potencia y plazas, y pulsa <strong>Clasificar inspección</strong>.</p></div>`;
    });
    $("#btnCalcIns").addEventListener("click", () => {
      const d = { tipo: $("#insTipo").value, pot: $("#insPot").value, plazas: $("#insPlazas").value, conProyecto: $("#insProyecto").checked };
      const r = inspeccionCalc(d);
      if (r.error) { $("#resIns").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      $("#resIns").innerHTML = `
<span class="pill ${r.inicial ? "bad" : "neutral"}">${r.inicial ? "Inspección inicial (OC)" : "Sin inspección inicial por este supuesto"}</span>
<span class="pill accent">${r.periodica}</span>
<h3>${r.tipoLabel}</h3>
${kv([
  ["Tipo", r.tipoLabel],
  ["Potencia P", `${Norma.fmt(r.P)} W`],
  ["Plazas", r.plazas || "—"],
  ["Plazo", r.periodica]
])}
<p class="hint">${r.motivo}</p>${r.nota ? `<p class="hint">${r.nota}</p>` : ""}`;
    });
  }

  /* =====================================================================
     Bañera y ducha (ITC-BT-27)
     ===================================================================== */
  function mountBanera(panel) {
    panel.innerHTML = `
<div class="card">
  <h2>Locales con bañera o ducha (ITC-BT-27)</h2>
  <p class="hint">Volúmenes 0, 1, 2 y 3 y grados de protección mínimos. La protección contra contactos directos e indirectos puede ser MBTS según UNE 20.460-4-41.</p>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>Tabla 1 BT-27 · Elección e instalación de los materiales eléctricos</caption>
      <thead><tr><th>Volumen</th><th>Grado de protección del cableado</th><th>Mecanismos</th><th>Otros aparatos fijos</th></tr></thead>
      <tbody id="tbVolumenes"></tbody>
    </table>
  </div>
  <ul>
    <li><strong>Volumen 0:</strong> interior de la bañera o bajo el plato de ducha. Cableado IPX7; aparatos solo los previstos para ese volumen.</li>
    <li><strong>Volumen 1:</strong> desde el nivel más alto del volumen 0 hasta 2,25 m del suelo. Cableado IPX4 (IPX2 por encima del nivel más alto de un difusor fijo; IPX5 en bañeras de hidromasaje y baños comunes con chorros).</li>
    <li><strong>Volumen 2:</strong> 0,60 m alrededor del volumen 1. Cableado IPX4 con las mismas salvedades.</li>
    <li><strong>Volumen 3:</strong> desde el plano superior del volumen 2 hasta 2,25 m del suelo; hasta 3 m si el techo es más bajo. Cableado IPX5 en baños comunes con chorros.</li>
    <li>Bañeras y duchas metálicas: aislamiento ≥ 100 kΩ frente a la estructura (UNE 20.460-6-61, anexo A) o conexión equipotencial suplementaria.</li>
    <li>Equipotencialidad suplementaria: masas, canalizaciones metálicas de agua/gas/calefacción, partes metálicas accesibles de la estructura, en volúmenes 0 a 3.</li>
    <li>Bañeras de hidromasaje y cabinas de ducha con circuitos eléctricos: UNE-EN 60.335-2-60; cable H05VV-F; IPX5 en cajas de conexión; sin empalmes salvo cajas IPX5.</li>
  </ul>
</div>`;
    $("#tbVolumenes").innerHTML = BT27_VOLUMENES.map((v) =>
      `<tr><td><strong>${v[0]}</strong></td><td>${v[1]}</td><td>${v[2]}</td><td>${v[3]}</td></tr>`
    ).join("");
  }

  /* =====================================================================
     Recarga VE (ITC-BT-52)
     ===================================================================== */
  function mountVE(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formVE" class="card form-card" autocomplete="off">
    <h2>Infraestructura de recarga (ITC-BT-52)</h2>
    <label class="fld">
      <span>Caso</span>
      <select id="veCaso">
        <option value="uni">Vivienda unifamiliar — circuito C13 (tabla 1)</option>
        <option value="cole">Aparcamiento colectivo — circuito de recarga colectivo trifásico (tabla 2)</option>
      </select>
    </label>
    <div class="row" id="veBloqueUni">
      <label class="fld">
        <span>Interruptor automático de protección (A)</span>
        <select id="veInUni">
          <option value="10">10 A (230 V)</option>
          <option value="16" selected>16 A (230 V)</option>
          <option value="20">20 A (230 V)</option>
          <option value="32">32 A (230 V)</option>
          <option value="40">40 A (230 V)</option>
          <option value="16t">16 A (230/400 V)</option>
          <option value="20t">20 A (230/400 V)</option>
          <option value="32t">32 A (230/400 V)</option>
          <option value="40t">40 A (230/400 V)</option>
        </select>
      </label>
      <label class="fld">
        <span>Resultado</span>
        <input id="veOutUni" readonly tabindex="-1">
      </label>
    </div>
    <div class="row hidden" id="veBloqueCole">
      <label class="fld">
        <span>Interruptor automático de protección (A)</span>
        <select id="veInCole">
          <option value="16" selected>16 A (230/400 V)</option>
          <option value="32">32 A (230/400 V)</option>
          <option value="50">50 A (230/400 V)</option>
          <option value="63">63 A (230/400 V)</option>
        </select>
      </label>
      <label class="fld">
        <span>Resultado</span>
        <input id="veOutCole" readonly tabindex="-1">
      </label>
    </div>
    <div class="checks">
      <label><input type="checkbox" id="veSpl"> Con SPL (factor de simultaneidad VE = 0,3). Sin SPL: factor = 1,0</label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcVE">Consultar escalón</button>
      <button type="button" class="btn" id="btnResetVE">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resVE">
    <div class="result-placeholder"><strong>Resultado</strong><p>Elige caso e interruptor y pulsa <strong>Consultar escalón</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Prescripciones generales BT-52</h2>
  <ul>
    <li>Esquemas de instalación: 1a/1b/1c (colectivo con contador principal), 2 (individual, contador común), 3a/3b (individual, contador por estación), 4a/4b (circuito adicional). Prioridad: módulos de reserva de la centralización (1a, 3a) antes de ampliar o crear centralización nueva.</li>
    <li>Previsión de cargas BT-10.5.2: 3.680 W × 10 % de las plazas construidas; simultaneidad 0,3 con SPL, 1,0 sin SPL.</li>
    <li>Caída de tensión máxima hasta el punto de recarga: 5 %. Sección mínima 2,5 mm² cobre (4 mm² aluminio fuera de viviendas y aparcamientos colectivos en edificios de viviendas).</li>
    <li>Esquema TN: solo variante TN-S. Protección diferencial de clase A. Cada punto de conexión, protegido individualmente.</li>
    <li>Circuito de recarga: dedicado, sin otros usos salvo consumos auxiliares de la propia estación. Iluminación: ≥ 20 lux exterior, ≥ 50 lux interior en zona de maniobra.</li>
    <li>Modos de carga 1 a 4; SAVE = sistema de alimentación específico de vehículo eléctrico.</li>
  </ul>
</div>`;

    $("#veCaso").addEventListener("change", () => {
      const uni = $("#veCaso").value === "uni";
      $("#veBloqueUni").classList.toggle("hidden", !uni);
      $("#veBloqueCole").classList.toggle("hidden", uni);
    });
    $("#btnResetVE").addEventListener("click", () => {
      $("#formVE").reset();
      $("#veBloqueCole").classList.add("hidden");
      $("#resVE").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Elige caso e interruptor y pulsa <strong>Consultar escalón</strong>.</p></div>`;
    });
    $("#btnCalcVE").addEventListener("click", () => {
      const uni = $("#veCaso").value === "uni";
      const d = { caso: uni ? "uni" : "cole", inUni: $("#veInUni").value, inCole: $("#veInCole").value };
      const r = veCalc(d);
      if (r.error) { $("#resVE").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      let html = `<span class="pill ok">${r.caso}</span>`;
      html += `<div class="tabla-wrap"><table class="tabla">
        <thead><tr><th>Tensión nominal</th><th>Automático de protección</th><th>Potencia instalada</th><th>Estaciones por circuito</th></tr></thead>
        <tbody><tr>${r.fila.map((c) => `<td>${c}</td>`).join("")}</tr></tbody></table></div>`;
      html += seccion("Notas", ul(r.notas));
      $("#resVE").innerHTML = html;
    });
  }

  /* =====================================================================
     Registro de montajes
     ===================================================================== */
  const MOUNTES = {
    cargas: mountCargas,
    protecciones: mountProtecciones,
    clasificador: mountClasificador,
    banera: mountBanera,
    ve: mountVE
  };

  window.REBT_APP = { mount(panel, tabId) {
    const m = MOUNTES[tabId];
    if (m) m(panel);
  } };
})();
