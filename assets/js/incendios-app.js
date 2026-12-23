/* =========================================================================
   incendios-app.js — Interfaz de los calculadores Incendios (montajes de pestañas)
   Conecta incendios-engine.js + incendios-data.js con el DOM generado por core.js.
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
     Clasificador industrial RSCIEI
     ===================================================================== */
  function mountClasificador(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formRsciei" class="card form-card" autocomplete="off">
    <h2>Caracterización del sector o área de incendio (RSCIEI anexo I)</h2>
    <p class="hint">Configuración + nivel de riesgo intrínseco + superficie.</p>

    <label class="fld">
      <span>1. Situación del establecimiento <span class="help" title="Los establecimientos existentes anteriores al 10/05/2025 no se adaptan salvo reforma, cambio de actividad o ampliación que aumente superficie o nivel de riesgo (DT 1.ª RSCIEI). Sí aplican funcionamiento, mantenimiento e inspecciones.">?</span></span>
      <select id="ambito">
        <option value="nuevo">Nuevo / proyecto nuevo (aplica RD 164/2025 íntegro)</option>
        <option value="existente">Existente anterior al 10/05/2025</option>
      </select>
    </label>
    <div id="avisoExistente" class="aviso hidden">
      Los establecimientos existentes no se adaptan salvo reforma, cambio de actividad o ampliación que aumente superficie o nivel de riesgo (DT 1.ª). Sí aplican: funcionamiento y mantenimiento, inspecciones, actuación en caso de incendio y régimen sancionador.
    </div>

    <label class="fld">
      <span>2. Configuración del edificio / espacio <span class="help" title="Tipo AV: ocupa parte de un edificio con otros establecimientos, separación vertical. Tipo AH: separación horizontal. Tipo B: edificio completo, adyacente o a ≤ 3 m de otros edificios. Tipo C: edificio completo, a > 3 m. Tipo D: espacio abierto (áreas de incendio).">?</span></span>
      <select id="config">
        <option value="">— Selecciona —</option>
        <option value="AV">Tipo AV — ocupa parte de un edificio con otros establecimientos, separación vertical</option>
        <option value="AH">Tipo AH — ocupa parte de un edificio con otros establecimientos, separación horizontal</option>
        <option value="B">Tipo B — edificio completo, adyacente o a ≤ 3 m de otros edificios</option>
        <option value="C">Tipo C — edificio completo, a > 3 m de otros edificios</option>
        <option value="D">Tipo D — espacio abierto (áreas de incendio)</option>
      </select>
    </label>

    <div class="row">
      <label class="fld">
        <span>3. Planta del sector <span class="help" title="Sobre rasante o bajo rasante (sótano). En bajo rasante, NRI Bajo 1/2 → máximo 400 m²; el resto se divide por dos (nota 1 de la tabla 2.1.1).">?</span></span>
        <select id="planta">
          <option value="sobre">Sobre rasante</option>
          <option value="bajo">Bajo rasante (sótano)</option>
        </select>
      </label>
      <label class="fld">
        <span>4. Superficie construida (m²) <span class="help" title="Superficie del sector o área de incendio a caracterizar. Sirve para superficie máxima de sector, extintores, BIE, rociadores y humos.">?</span></span>
        <input id="superficie" type="number" min="0" step="1" placeholder="Ej. 1200">
      </label>
    </div>

    <label class="fld">
      <span>5. Densidad de carga de fuego ponderada y corregida Q<sub>s</sub> (MJ/m²) <span class="help" title="Qs determina el NRI (tabla 1.3.1): Bajo 1 (≤425), Bajo 2 (425-850), Medio 3 (850-1.275), Medio 4 (1.275-1.700), Medio 5 (1.700-3.400), Alto 6 (3.400-6.800), Alto 7 (6.800-13.600), Alto 8 (>13.600).">?</span></span>
      <input id="qs" type="number" min="0" step="1" placeholder="Ej. 1100" list="qsLista">
      <datalist id="qsLista">
        <option value="425"></option><option value="850"></option><option value="1275"></option>
        <option value="1700"></option><option value="3400"></option><option value="6800"></option><option value="13600"></option>
      </datalist>
    </label>

    <label class="fld">
      <span>6. Actividad en el sector <span class="help" title="Fabricación: procesos de producción/transformación/reparación. Almacenamiento: solo depósito. Mixto: ambos, con cociente Σ(S/Sumbral) para rociadores y humos.">?</span></span>
      <select id="actividad">
        <option value="fabricacion">Fabricación / procesos (producción, transformación, reparación)</option>
        <option value="almacenamiento">Almacenamiento</option>
        <option value="mixto">Mixto (fabricación + almacenamiento)</option>
      </select>
    </label>

    <div id="bloqueMixto" class="row hidden">
      <label class="fld">
        <span>Superficie de fabricación (m²)</span>
        <input id="sFab" type="number" min="0" step="1" placeholder="Ej. 700">
      </label>
      <label class="fld">
        <span>Superficie de almacenamiento (m²)</span>
        <input id="sAlm" type="number" min="0" step="1" placeholder="Ej. 500">
      </label>
    </div>

    <div class="row">
      <label class="fld">
        <span>Fachada accesible (% del perímetro) <span class="help" title="Si ≥ 50 %, la superficie máxima de sector se multiplica ×1,25 (nota 2 de la tabla 2.1.1).">?</span></span>
        <input id="fachadaPct" type="number" min="0" max="100" step="1" placeholder="Ej. 60">
      </label>
      <label class="fld">
        <span>Longitud de fachada accesible (m) <span class="help" title="Longitud lineal de fachada accesible para intervención de bomberos. Inferior a 5 m puede prohibir ciertas configuraciones y niveles de riesgo (sección III del anexo II).">?</span></span>
        <input id="fachadaM" type="number" min="0" step="0,5" placeholder="Ej. 12">
      </label>
    </div>

    <label class="fld">
      <span>Altura de evacuación descendente (m) <span class="help" title="Altura desde la planta más alta ocupada hasta el nivel de salida. > 15 m prohíbe ciertas configuraciones y niveles de riesgo; ≥ 15 m exige escaleras protegidas y columna seca.">?</span></span>
      <input id="alturaEvac" type="number" min="0" step="0,5" placeholder="Ej. 6">
    </label>

    <div class="checks">
      <label><input type="checkbox" id="rociadores"> Sector protegido con rociadores automáticos (u otro sistema fijo automático) <span class="help" title="Aplica ×2 a la superficie máxima de sector (nota 3), +25 % a recorridos y puede exigir BIE/rociadores según umbrales.">?</span></label>
      <label><input type="checkbox" id="humos"> Sector con sistema de control de humos y de calor <span class="help" title="Aplica +25 % a los recorridos de evacuación (alternativo a rociadores, no acumulable) y exige sistema según umbrales (apartado 8.2).">?</span></label>
      <label><input type="checkbox" id="recintoPropio"> Recinto propio separado físicamente de otros establecimientos <span class="help" title="Requerido para la excepción del art. 5.2 (pequeña instalación).">?</span></label>
      <label><input type="checkbox" id="segundaPlanta"> Segunda planta bajo rasante o inferior <span class="help" title="Cualquier riesgo en segunda planta bajo rasante o inferior no está admitido (sección III del anexo II).">?</span></label>
    </div>

    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalc">Calcular exigencias</button>
      <button type="button" class="btn" id="btnReset">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resRsciei">
    <div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular exigencias</strong>.</p></div>
  </div>
</div>`;

    $("#ambito").addEventListener("change", () => {
      $("#avisoExistente").classList.toggle("hidden", $("#ambito").value !== "existente");
    });
    $("#actividad").addEventListener("change", () => {
      $("#bloqueMixto").classList.toggle("hidden", $("#actividad").value !== "mixto");
    });
    $("#btnReset").addEventListener("click", () => {
      $("#formRsciei").reset();
      $("#bloqueMixto").classList.add("hidden");
      $("#avisoExistente").classList.add("hidden");
      $("#resRsciei").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular exigencias</strong>.</p></div>`;
    });
    $("#btnCalc").addEventListener("click", () => {
      const d = {
        ambito: $("#ambito").value, config: $("#config").value, planta: $("#planta").value,
        superficie: $("#superficie").value, qs: $("#qs").value, actividad: $("#actividad").value,
        sFab: $("#sFab").value, sAlm: $("#sAlm").value, fachadaPct: $("#fachadaPct").value,
        fachadaM: $("#fachadaM").value, alturaEvac: $("#alturaEvac").value,
        rociadores: $("#rociadores").checked, humedad: $("#humos").checked,
        recintoPropio: $("#recintoPropio").checked, segundaPlanta: $("#segundaPlanta").checked
      };
      if (!d.config) { $("#resRsciei").innerHTML = `<p class="aviso">Selecciona la configuración del edificio.</p>`; return; }
      if (d.qs === "") { $("#resRsciei").innerHTML = `<p class="aviso">Introduce la densidad de carga de fuego Q<sub>s</sub>.</p>`; return; }
      if (d.superficie === "") { $("#resRsciei").innerHTML = `<p class="aviso">Introduce la superficie del sector o área.</p>`; return; }
      const r = rscieiCalc(d);
      if (r.error) { $("#resRsciei").innerHTML = `<p class="aviso">${r.error}</p>`; return; }

      const badgeCls = r.nivel.toLowerCase();
      let html = `<span class="badge ${badgeCls}">${r.label}</span>`;
      html += `<h3>${r.label} · ${r.configTxt}</h3>`;
      html += kv([
        ["Nivel de riesgo intrínseco", `${r.nivel} · subnivel ${r.sub}`],
        ["Superficie considerada", `${Norma.fmt(d.superficie)} m²`],
        ["Qs aportada", `${Norma.fmt(d.qs)} MJ/m²`]
      ]);
      if (r.exclusion) {
        html += `<p class="aviso">Excepción del art. 5.2: no se exige el cumplimiento íntegro del reglamento, solo art. 12, extintores y alumbrado de emergencia, más memoria técnica.</p>`;
      }
      const supTxt = /No admitido|Sin límite|—/.test(r.supMax.valor) ? r.supMax.valor : `${r.supMax.valor} m²`;
      html += seccion("Superficie máxima del sector", kv([["Máximo admisible", supTxt]]) + `<div class="notas">${ul(r.supMax.notas)}</div>`);
      html += seccion("Ubicación", ul(r.ubicacion));
      html += seccion("Requisitos constructivos", kv(r.constructivo));
      html += seccion("Evacuación", kv(r.evacuacion));
      html += seccion("Dotaciones de protección contra incendios", kv(r.proteccion));
      html += seccion("Documentación mínima", ul(r.documentacion));
      html += seccion("Referencias", ul(r.referencias));
      $("#resRsciei").innerHTML = html;
    });
  }

  /* =====================================================================
     Clasificador CTE DB-SI
     ===================================================================== */
  function mountCte(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formCte" class="card form-card" autocomplete="off">
    <h2>Caracterización según CTE DB-SI</h2>
    <p class="hint">Edificios de uso general no industrial (vivienda, oficinas, hospitales, docentes, comercial…).</p>

    <label class="fld">
      <span>1. Uso principal <span class="help" title="Cada uso tiene un umbral de aplicación y una superficie máxima de sector (tabla 1.1 DB-SI). El almacén se clasifica según RSCIEI.">?</span></span>
      <select id="cteUso">
        ${CTE_USOS.map((u) => `<option value="${u.id}">${u.nombre}</option>`).join("")}
      </select>
    </label>

    <div class="row">
      <label class="fld">
        <span>2. Superficie útil de la planta (m²) <span class="help" title="Superficie útil para calcular ocupación (densidad del uso) y superficie máxima de sector.">?</span></span>
        <input id="cteSuperficie" type="number" min="0" step="1" placeholder="Ej. 850">
      </label>
      <label class="fld">
        <span>3. Altura de evacuación descendente (m) <span class="help" title="Altura desde la planta más alta ocupada hasta el nivel de salida. ≤ 28 m con una salida; > 28 m exige dos salidas.">?</span></span>
        <input id="cteAltura" type="number" min="0" step="0,5" placeholder="Ej. 9">
      </label>
    </div>

    <label class="fld">
      <span>4. Ocupación (personas) <span class="help" title="Si lo dejas vacío, se calcula dividiendo la superficie por la densidad del uso (m²/persona).">?</span></span>
      <input id="cteOcupacion" type="number" min="0" step="1" placeholder="Se calcula si lo dejas vacío">
      <small class="hint" id="cteOcupCalc">Densidad del uso: —</small>
    </label>

    <label class="fld">
      <span>5. Longitud del recorrido de evacuación al punto más desfavorable (m) <span class="help" title="Máximo 25 m con una salida; 50 m con dos o más. +25 % con extinción automática.">?</span></span>
      <input id="cteRecorrido" type="number" min="0" step="0,5" placeholder="Ej. 40">
    </label>

    <div class="checks">
      <label><input type="checkbox" id="cteRociadores"> Sector protegido con instalación automática de extinción <span class="help" title="Duplica la superficie máxima de sector (CTE) y aumenta +25 % los recorridos.">?</span></label>
      <label><input type="checkbox" id="cteHospital"> Planta de hospitalización / tratamiento intensivo <span class="help" title="En hospitales no se admite una sola salida.">?</span></label>
    </div>

    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcCte">Calcular</button>
      <button type="button" class="btn" id="btnResetCte">Limpiar</button>
    </div>
  </form>

  <div class="card result" id="resCte">
    <div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular</strong>.</p></div>
  </div>
</div>`;

    const usoSel = $("#cteUso");
    function refrescarDensidad() {
      const u = CTE_USOS.find((x) => x.id === usoSel.value);
      $("#cteOcupCalc").textContent = "Densidad del uso: " + (u ? u.densTxt : "—");
    }
    usoSel.addEventListener("change", refrescarDensidad);
    refrescarDensidad();

    $("#btnResetCte").addEventListener("click", () => {
      $("#formCte").reset();
      refrescarDensidad();
      $("#resCte").innerHTML = `<div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Calcular</strong>.</p></div>`;
    });
    $("#btnCalcCte").addEventListener("click", () => {
      const d = {
        uso: $("#cteUso").value, superficie: $("#cteSuperficie").value,
        altura: $("#cteAltura").value, ocupacion: $("#cteOcupacion").value,
        recorrido: $("#cteRecorrido").value, rociadores: $("#cteRociadores").checked,
        hospital: $("#cteHospital").checked
      };
      if (!d.uso) { $("#resCte").innerHTML = `<p class="aviso">Selecciona el uso principal.</p>`; return; }
      if (d.superficie === "") { $("#resCte").innerHTML = `<p class="aviso">Introduce la superficie útil.</p>`; return; }
      const r = cteCalc(d);
      if (r.error) { $("#resCte").innerHTML = `<p class="aviso">${r.error}</p>`; return; }

      let html = `<span class="badge">${r.uso.nombre}</span>`;
      html += `<h3>${r.uso.nombre}</h3>`;
      html += kv([
        ["Umbral de aplicación", r.uso.umbral],
        ["Ocupación calculada", r.ocupacion !== null ? `${Norma.fmt(r.ocupacion)} personas` : "No calculable con el uso seleccionado"]
      ]);
      html += seccion("Sectorización", r.sector);
      html += seccion("Evacuación", kv([
        ["Número de salidas", r.salidas],
        ["Recorridos máximos", r.recorrido]
      ]));
      html += seccion("Dimensionado de los medios de evacuación", kv(r.dimensionado));
      if (r.notas.length) html += seccion("Notas", ul(r.notas));
      html += seccion("Documentación a justificar", ul(r.checklist));
      $("#resCte").innerHTML = html;
    });
  }

  const MOUNTES = { clasificador: mountClasificador, cte: mountCte };
  window.INCENDIOS_APP = { mount(panel, tabId) {
    const m = MOUNTES[tabId];
    if (m) m(panel);
  } };
})();
