/* =========================================================================
   rite-app.js — Interfaz de los calculadores RITE (montajes de pestañas)
   Conecta rite-engine.js + rite-data.js con el DOM generado por core.js.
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
     IDA / ventilación
     ===================================================================== */
  function mountIda(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formIda" class="card form-card" autocomplete="off">
    <h2>Caudal de aire exterior — IDA (IT 1.1.4 / IT 1.2.4)</h2>
    <p class="hint">Categorías de calidad del aire interior. Si se permite fumar, el caudal por persona se duplica.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Categoría IDA</span>
        <select id="ida">
          <option value="IDA1">IDA1 — alta calidad (20 dm³/s·persona)</option>
          <option value="IDA2" selected>IDA2 — buena calidad (12,5 dm³/s·persona)</option>
          <option value="IDA3">IDA3 — calidad media (8 dm³/s·persona)</option>
          <option value="IDA4">IDA4 — calidad baja (5 dm³/s·persona)</option>
        </select>
      </label>
      <label class="fld">
        <span>Ocupantes (n.º de personas)${Norma.helpBtn("N.º de personas del local. Caudal de aire exterior por persona según categoría IDA (IT 1.1.4): IDA1 20 / IDA2 12,5 / IDA3 8 / IDA4 5 dm³/s. Si se permite fumar, se duplica.")}</span>
        <input id="idaOcup" type="number" min="0" step="1" placeholder="Ej. 40">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Superficie para locales no permanentes (m²)${Norma.helpBtn("Superficie del local no permanente (reuniones ocasionales). Caudal por superficie según IDA: IDA2 0,83 / IDA3 0,55 / IDA4 0,28 dm³/s·m²; IDA1 no aplicable. Se adopta el mayor de ocupación y superficie.")}</span>
        <input id="idaM2" type="number" min="0" step="1" placeholder="Ej. 60">
      </label>
      <label class="fld">
        <span>¿Se permite fumar?</span>
        <input type="checkbox" id="idaFumar">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcIda">Calcular caudal IDA</button>
      <button type="button" class="btn" id="btnResetIda">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resIda">
    <div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular caudal IDA</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Referencia: caudales, dp y CO₂ por categoría IDA</h2>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>Caudal mínimo de aire exterior por persona (dm³/s)</caption>
      <thead><tr><th>IDA</th><th>Caudal persona (dm³/s)</th><th>dp (mm H2O)</th><th>CO₂ sobre ext. (ppm)</th></tr></thead>
      <tbody>
        <tr><td>IDA1</td><td>20</td><td>0,8</td><td>350</td></tr>
        <tr><td>IDA2</td><td>12,5</td><td>1,2</td><td>500</td></tr>
        <tr><td>IDA3</td><td>8</td><td>2,0</td><td>800</td></tr>
        <tr><td>IDA4</td><td>5</td><td>3,0</td><td>1200</td></tr>
      </tbody>
    </table>
  </div>
  <ul>
    <li>Locales no permanentes (dm³/s·m²): IDA2 0,83 · IDA3 0,55 · IDA4 0,28. IDA1 no aplicable.</li>
    <li>Extracción IDA3/IDA4 no se transfiere a IDA1/IDA2; recirculación solo desde IDA1 o hacia locales de servicio/aseos/garajes.</li>
  </ul>
</div>`;

    $("#btnResetIda").addEventListener("click", () => {
      $("#formIda").reset();
      $("#resIda").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular caudal IDA</strong>.</p></div>`;
    });
    $("#btnCalcIda").addEventListener("click", () => {
      const d = {
        ida: $("#ida").value,
        ocupantes: $("#idaOcup").value,
        m2: $("#idaM2").value,
        fumar: $("#idaFumar").checked
      };
      const r = idaCalc(d);
      if (r.error) { $("#resIda").innerHTML = `<div class="callout callout-danger"><div class="callout-title">Error</div><div class="callout-body">${r.error}</div></div>`; return; }
      $("#resIda").innerHTML = `
<div class="result-status"><span class="pill ok">IDA ${r.ida}</span><span class="pill accent">${Norma.fmt(r.caudalTotal, 1)} dm³/s</span></span>
${kv([
  ["Caudal por persona", `${Norma.fmt(r.caudalP)} dm³/s${r.fumar ? " × 2 (fumar)" : ""}`],
  ["Caudal por ocupación", r.ocup > 0 ? `${Norma.fmt(r.caudalP)} × ${r.ocup} = ${Norma.fmt(r.caudalPorOcup, 1)} dm³/s` : "—"],
  ["Caudal por superficie", r.m2 > 0 && r.ida !== "IDA1" ? `0,${r.ida==="IDA2"?"83":(r.ida==="IDA3"?"55":"28")} × ${r.m2} = ${Norma.fmt(r.caudalPorSup,1)} dm³/s` : "—"],
  ["Caudal adoptado (mayor)", `${Norma.fmt(r.caudalTotal, 1)} dm³/s`],
  ["CO₂ sobre exterior", `${r.co2Sobre} ppm`],
  ["Presión de diseño dp", `${r.dp} mm H2O`]
])}
<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  /* =====================================================================
     Confort térmico
     ===================================================================== */
  function mountConfort(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formConfort" class="card form-card" autocomplete="off">
    <h2>Confort térmico e higiene (IT 1.2.3)</h2>
    <p class="hint">Comprueba temperatura y humedad relativa frente al rango de verano o invierno.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Estación</span>
        <select id="cfEstacion">
          <option value="verano">Verano</option>
          <option value="invierno">Invierno</option>
        </select>
      </label>
      <label class="fld">
        <span>Temperatura (°C)${Norma.helpBtn("Temperatura del aire medida. Rango confort verano: 23–25 °C; invierno: 21–23 °C (IT 1.2.3). Con energía convencional (IT 3.8): ≤ 21 °C calefacción, ≥ 26 °C refrigeración.")}</span>
        <input id="cfTemp" type="number" min="-10" max="50" step="0,1" placeholder="Ej. 24">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Humedad relativa (%)${Norma.helpBtn("Humedad relativa medida. Rango confort verano: 45–60 % HR; invierno: 40–50 % HR (IT 1.2.3). Con energía convencional: HR 30–70 %.")}</span>
        <input id="cfRh" type="number" min="0" max="100" step="1" placeholder="Ej. 50">
      </label>
      <label class="fld">
        <span>Resultado</span>
        <input id="cfOut" readonly tabindex="-1">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcConfort">Comprobar confort</button>
      <button type="button" class="btn" id="btnResetConfort">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resConfort">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce temperatura y HR y pulsa <strong>Comprobar confort</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Rangos de referencia</h2>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>Confort térmico e higiene</caption>
      <thead><tr><th>Parámetro</th><th>Verano</th><th>Invierno</th></tr></thead>
      <tbody>
        <tr><td>Temperatura del aire</td><td>23 – 25 °C</td><td>21 – 23 °C</td></tr>
        <tr><td>Humedad relativa</td><td>45 – 60 %</td><td>40 – 50 %</td></tr>
      </tbody>
    </table>
  </div>
  <ul>
    <li>Con energía convencional (IT 3.8): ≤ 21 °C calefacción, ≥ 26 °C refrigeración, HR 30–70 %.</li>
    <li>Piscina: aire 1–2 °C sobre el agua (máx. 30 °C), HR < 65 %; agua 24–30 °C.</li>
  </ul>
</div>`;

    $("#btnResetConfort").addEventListener("click", () => {
      $("#formConfort").reset();
      $("#resConfort").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Introduce temperatura y HR y pulsa <strong>Comprobar confort</strong>.</p></div>`;
    });
    $("#btnCalcConfort").addEventListener("click", () => {
      const d = { estacion: $("#cfEstacion").value, temp: $("#cfTemp").value, rh: $("#cfRh").value };
      const r = confortCalc(d);
      const cls = r.cumple ? "ok" : "bad";
      $("#resConfort").innerHTML = `
<span class="pill ${cls}">${r.estado}</span>
${kv([
  ["Estación", r.estacion === "verano" ? "Verano" : "Invierno"],
  ["Temperatura", `${Norma.fmt(r.temp)} °C · rango ${r.rangoTemp} ${r.okTemp ? "✓" : "✗"}`],
  ["Humedad relativa", `${Norma.fmt(r.rh)} % · rango ${r.rangoRh} ${r.okRh ? "✓" : "✗"}`]
])}
<p class="${r.cumple ? "case-success" : "case-retry"}">${r.cumple ? "El local está dentro del rango de confort." : "Revisa temperatura y/o humedad para ajustar la instalación."}</p>`;
      $("#cfOut").value = `${r.estado} — ${r.rangoTemp} / ${r.rangoRh}`;
    });
  }

  /* =====================================================================
     Eficiencia energética
     ===================================================================== */
  function mountEficiencia(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formEficiencia" class="card form-card" autocomplete="off">
    <h2>Eficiencia energética (IT 1.2.4)</h2>
    <p class="hint">Comprueba aportación renovable/residual y condiciones de calefacción por efecto Joule.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Uso del edificio</span>
        <select id="efUso">
          <option value="residencial">Residencial</option>
          <option value="no-residencial">No residencial</option>
        </select>
      </label>
      <label class="fld">
        <span>Potencia instalada (kW)${Norma.helpBtn("Potencia instalada de la instalación térmica (kW). Umbral de 70 kW para inspección energética periódica cada 4 años (ITE 4) y para referencia de eficiencia energética.")}</span>
        <input id="efPot" type="number" min="0" step="1" placeholder="Ej. 120">
      </label>
    </div>
    <div class="check-row">
      <label class="check-inline"><input type="checkbox" id="efRenovables"> Aportación renovable / residual / cogeneración</label>
      <label class="check-inline"><input type="checkbox" id="efCalorResidual"> Aprovecha calor residual</label>
    </div>
    <label class="fld">
      <span>Ratio potencia resistencia / compresor (efecto Joule, opcional)${Norma.helpBtn("Ratio entre la potencia de la resistencia y la del compresor en calefacción por efecto Joule centralizada. Admisible si ≤ 1,2, o si se cubre ≥ 2/3 anual con renovable/residual con auxiliar eléctrico, o hay almacenamiento suficiente en horas valle (IT 1.2.4.7.1).")}</span>
      <input id="efJoule" type="number" min="0" step="0,01" placeholder="Ej. 1,0">
    </label>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcEficiencia">Comprobar eficiencia</button>
      <button type="button" class="btn" id="btnResetEficiencia">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resEficiencia">
    <div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Comprobar eficiencia</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Referencia IT 1.2.4</h2>
  <ul>
    <li>IT 1.2.4.6.1: aportación renovable, residual o cogeneración; mínimos según DB-HE4 (70 % ACS residencial; 60 % si demanda < 5.000 l/d).</li>
    <li>Piscinas descubiertas y espacios al aire libre: solo energía renovable o residual.</li>
    <li>IT 1.2.4.7.1: efecto Joule solo si ratio ≤ 1,2, o ≥ 2/3 renovable/residual anual con auxiliar eléctrico, o almacenamiento en valle.</li>
    <li>Procesos simultáneos de temperatura opuesta: prohibidos salvo casos justificados.</li>
  </ul>
</div>`;

    $("#btnResetEficiencia").addEventListener("click", () => {
      $("#formEficiencia").reset();
      $("#resEficiencia").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Comprobar eficiencia</strong>.</p></div>`;
    });
    $("#btnCalcEficiencia").addEventListener("click", () => {
      const d = {
        uso: $("#efUso").value, potencia: $("#efPot").value,
        renovables: $("#efRenovables").checked, calorResidual: $("#efCalorResidual").checked,
        jouleRatio: $("#efJoule").value
      };
      const r = eficienciaCalc(d);
      const cls = r.cumple ? "ok" : "bad";
      $("#resEficiencia").innerHTML = `
<span class="pill ${cls}">${r.cumple ? "CUMPLE" : "NO CUMPLE"}</span>
${kv([
  ["Uso", r.uso],
  ["Potencia", `${Norma.fmt(r.potencia)} kW`],
  ["Aportación renovable/residual", r.renovables || r.calorResidual ? "Sí" : "No — requerida (IT 1.2.4.6.1)"],
  ["Mínimo renovable orientativo", `${r.minRenovable} % (ver DB-HE4)`],
  ["Efecto Joule ratio", r.jouleOk === true ? "No indicado" : (r.jouleOk ? "≤ 1,2 OK" : "> 1,2 — no admisible")]
])}
<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  /* =====================================================================
     Mantenimiento
     ===================================================================== */
  function mountMantenimiento(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formMant" class="card form-card" autocomplete="off">
    <h2>Mantenimiento (IT 3.1, tabla 3.1)</h2>
    <p class="hint">Frecuencia orientativa de mantenimiento según equipo y tipo de uso.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Equipo</span>
        <select id="mantTipo">
          ${MANT_TABLA.map((f) => `<option value="${f.clave}">${f.label}</option>`).join("")}
        </select>
      </label>
      <label class="fld">
        <span>Tipo de uso</span>
        <select id="mantUso">
          <option value="viviendas">Viviendas</option>
          <option value="otras">Otros usos</option>
        </select>
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcMant">Consultar frecuencia</button>
    </div>
  </form>

  <div class="card result" id="resMant">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona equipo y uso, y pulsa <strong>Consultar frecuencia</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Tabla 3.1 — frecuencias orientativas</h2>
  <div class="tabla-wrap">
    <table class="tabla">
      <caption>Frecuencia de mantenimiento (IT 3.1)</caption>
      <thead><tr><th>Equipo</th><th>Viviendas</th><th>Otros usos</th></tr></thead>
      <tbody>
        ${MANT_TABLA.map((f) => `<tr><td>${f.label}</td><td>${f.viviendas}</td><td>${f.otras}</td></tr>`).join("")}
      </tbody>
    </table>
  </div>
  <p class="hint">Las instrucciones del fabricante y el programa de mantenimiento prevalecen sobre estos valores orientativos.</p>
</div>`;

    $("#btnCalcMant").addEventListener("click", () => {
      const d = { tipo: $("#mantTipo").value, uso: $("#mantUso").value === "viviendas" ? "viviendas" : "otras" };
      const r = mantenimientoCalc(d);
      $("#resMant").innerHTML = `
<span class="pill accent">${r.freq}</span>
<h3>${r.fila.label}</h3>
${kv([
  ["Equipo", r.fila.label],
  ["Tipo de uso", r.uso],
  ["Frecuencia de mantenimiento", r.freq]
])}
<p class="hint">Valor orientativo de la tabla 3.1 del RITE. El fabricante y el programa de mantenimiento prevalecen.</p>`;
    });
  }

  /* =====================================================================
     Inspecciones IT 4
     ===================================================================== */
  function mountInspecciones(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formIns" class="card form-card" autocomplete="off">
    <h2>Inspecciones energéticas (IT 4)</h2>
    <p class="hint">Sujeción a inspección energética cada 4 años para generadores > 70 kW.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Tipo de sistema</span>
        <select id="insTipo">
          <option value="calefaccion">Calefacción</option>
          <option value="ventilacion">Ventilación</option>
          <option value="acs">ACS</option>
          <option value="refrigeracion">Refrigeración</option>
        </select>
      </label>
      <label class="fld">
        <span>Potencia del generador (kW)${Norma.helpBtn("Potencia del generador térmico (kW). Umbral de 70 kW: sistemas de calefacción/ventilación/ACS con generador > 70 kW precisan inspección energética cada 4 años (ITE 4); > 15 años y > 70 kW → inspección completa.")}</span>
        <input id="insPot" type="number" min="0" step="1" placeholder="Ej. 85">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Años desde el primer certificado${Norma.helpBtn("Años transcurridos desde el primer certificado de la instalación. Se usa para determinar si es necesaria la inspección completa a los 15 años (potencia > 70 kW, ITE 4).")}</span>
        <input id="insAnos" type="number" min="0" step="1" placeholder="Ej. 18">
      </label>
      <label class="fld">
        <span>Resultado</span>
        <input id="insOut" readonly tabindex="-1">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcIns">Clasificar inspección</button>
      <button type="button" class="btn" id="btnResetIns">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resIns">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce tipo, potencia y años, y pulsa <strong>Clasificar inspección</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Referencia IT 4</h2>
  <ul>
    <li>Inspección energética cada 4 años: calefacción/ventilación/ACS con generador > 70 kW; refrigeración con generador frigorífico > 70 kW.</li>
    <li>Instalaciones > 15 años desde el primer certificado y > 70 kW: inspección completa coincidiendo con la primera del generador y cada 15 años.</li>
    <li>Exenciones: EPC (RD 56/2016), seguimiento del operador de red, BACS.</li>
  </ul>
</div>`;

    $("#btnResetIns").addEventListener("click", () => {
      $("#formIns").reset();
      $("#resIns").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Introduce tipo, potencia y años, y pulsa <strong>Clasificar inspección</strong>.</p></div>`;
    });
    $("#btnCalcIns").addEventListener("click", () => {
      const d = { tipo: $("#insTipo").value, potencia: $("#insPot").value, anos: $("#insAnos").value };
      const r = inspeccionesCalc(d);
      const cls = r.sujeto ? "bad" : "ok";
      $("#resIns").innerHTML = `
<span class="pill ${cls}">${r.sujeto ? "SUJETO A INSPECCIÓN" : "NO SUJETO"}</span>
<span class="pill accent">${r.periodicidad}</span>
${kv([
  ["Sistema", r.tipo],
  ["Potencia", `${Norma.fmt(r.potencia)} kW`],
  ["Años desde primer certificado", r.anos],
  ["Conclusión", r.motivo]
])}
${r.inspeccion15 ? `<p class="case-retry">Además, al superar 15 años y > 70 kW: inspección completa coincidiendo con la primera inspección del generador y cada 15 años.</p>` : ""}`;
      $("#insOut").value = r.sujeto ? "Sujeto — " + r.periodicidad : "No sujeto";
    });
  }

  /* =====================================================================
     Prueba de presión IT 2
     ===================================================================== */
  function mountPresion(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formPres" class="card form-card" autocomplete="off">
    <h2>Prueba de presión (IT 2)</h2>
    <p class="hint">Presión de prueba para circuitos cerrados, ACS y solar.</p>
    <div class="field-grid">
      <label class="fld">
        <span>Sistema</span>
        <select id="presSistema">
          <option value="cerradoAgua">Circuito cerrado de agua (Ts ≤ 100 °C)</option>
          <option value="acs">ACS</option>
          <option value="solar">Circuito primario solar térmico</option>
        </select>
      </label>
      <label class="fld">
        <span>Presión de trabajo máxima efectiva (bar)${Norma.helpBtn("Presión de trabajo máxima efectiva del circuito (bar). Presión de prueba: circuito cerrado agua Ts ≤ 100 °C → 1,5 × Pmax, mínimo 6 bar; ACS → 2 × Pmax, mínimo 6 bar; solar primario → 1,5 × Pmax, mínimo 3 bar (ITE 2).")}</span>
        <input id="presPmax" type="number" min="0" step="0,1" placeholder="Ej. 3">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Temperatura (°C) — referencia${Norma.helpBtn("Temperatura de servicio del circuito (°C). Circuito cerrado de agua: Ts ≤ 100 °C para aplicar 1,5 × Pmax. Ensayo preliminar de fugas a baja presión antes de la prueba de presión.")}</span>
        <input id="presTemp" type="number" min="-20" max="120" step="1" placeholder="Ej. 90">
      </label>
      <label class="fld">
        <span>Resultado</span>
        <input id="presOut" readonly tabindex="-1">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcPres">Calcular presión de prueba</button>
      <button type="button" class="btn" id="btnResetPres">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resPres">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce sistema y presión, y pulsa <strong>Calcular presión de prueba</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Referencia IT 2</h2>
  <ul>
    <li>Circuito cerrado agua Ts ≤ 100 °C: 1,5 × Pmax efectiva, mínimo 6 bar.</li>
    <li>ACS: 2 × Pmax efectiva, mínimo 6 bar.</li>
    <li>Solar primario: 1,5 × Pmax, mínimo 3 bar; ensayo de línea de seguridad y estancamiento >80 % irradiancia ≥ 1 h con bomba parada.</li>
    <li>Primero: ensayo de fugas a baja presión.</li>
  </ul>
</div>`;

    $("#btnResetPres").addEventListener("click", () => {
      $("#formPres").reset();
      $("#resPres").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Introduce sistema y presión, y pulsa <strong>Calcular presión de prueba</strong>.</p></div>`;
    });
    $("#btnCalcPres").addEventListener("click", () => {
      const d = { sistema: $("#presSistema").value, pmax: $("#presPmax").value, temp: $("#presTemp").value };
      const r = pruebaPresionCalc(d);
      $("#resPres").innerHTML = `
<span class="pill accent">${r.pPruebaTxt}</span>
${kv([
  ["Sistema", r.ptipo],
  ["Presión máxima efectiva", `${Norma.fmt(r.pmax)} bar`],
  ["Factor de prueba", `${r.factor} ×`],
  ["Mínimo aplicable", `${r.pmin} bar`],
  ["Presión de prueba", `${r.pPruebaTxt}`]
])}
<p class="hint">${r.nota}</p>`;
      $("#presOut").value = `${r.pPruebaTxt} (${r.ptipo})`;
    });
  }

  /* =====================================================================
     Registro
     ===================================================================== */
  const MOUNTES = {
    ida: mountIda,
    confort: mountConfort,
    eficiencia: mountEficiencia,
    mantenimiento: mountMantenimiento,
    inspecciones: mountInspecciones,
    presion: mountPresion
  };

  window.RITE_APP = { mount(panel, tabId) {
    const m = MOUNTES[tabId];
    if (m) m(panel);
  } };
})();
