/* =========================================================================
   core.js — Componentes compartidos de los asistentes REBT · RITE · CTE
   Sin dependencias, sin API keys. Todo se calcula y renderiza en el navegador.
   ========================================================================= */
(function () {
  "use strict";

  const FAMILY = {
    rebt: { name: "REBT", file: "rebt.html", color: "#b45309", desc: "Instalaciones eléctricas de baja tensión" },
    rite: { name: "RITE", file: "rite.html", color: "#0e7490", desc: "Instalaciones térmicas en los edificios" },
    cte: { name: "CTE", file: "cte.html", color: "#4338ca", desc: "Código Técnico de la Edificación" }
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  let CFG = null;
  let TABS = [];
  let activeTab = null;
  let searchIndex = [];
  let searchState = { q: "", type: "Todos", shown: [] };
  let guideState = { q: "" };
  let tableState = { q: "", cat: "Todas" };
  let caseState = { q: "" };
  let quizRuntime = null;
  let mounted = false;

  /* ------------------------------------------------------------------ utils */
  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function stripAccents(s) {
    return String(s === null || s === undefined ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function norm(s) {
    return stripAccents(s).toLowerCase().replace(/\s+/g, " ").trim();
  }
  function tokensOf(q) {
    return Array.from(new Set(norm(q).split(" ").filter(Boolean)));
  }
  function fmt(n, dec) {
    if (n === null || n === undefined || n === "" || isNaN(n)) return "—";
    const d = dec === undefined ? 0 : dec;
    return Number(n).toLocaleString("es-ES", { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function plain(html) {
    if (html === null || html === undefined) return "";
    const d = document.createElement("div");
    d.innerHTML = String(html);
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }
  function storeGet(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function storeSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* file:// o modo privado */ }
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function hl(text, tokens) {
    if (!tokens || !tokens.length) return esc(text);
    const parts = String(text).split(/(\s+)/);
    return parts.map((p) => {
      if (!p || /^\s+$/.test(p)) return p;
      const np = norm(p);
      return tokens.some((t) => np.includes(t)) ? `<mark>${esc(p)}</mark>` : esc(p);
    }).join("");
  }
  function snippet(text, tokens) {
    const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (!words.length) return "";
    let idx = words.findIndex((w) => tokens.some((t) => norm(w).includes(t)));
    if (idx < 0) idx = 0;
    const start = Math.max(0, idx - 13);
    const end = Math.min(words.length, start + 38);
    let s = words.slice(start, end).join(" ");
    if (start > 0) s = "… " + s;
    if (end < words.length) s += " …";
    return hl(s, tokens);
  }
  function safeText(s) { return plain(s); }

  /* ---------- Tooltip "?" (valores orientativos / conceptos) ---------- */
  let tooltipEl = null, tooltipTimer = null;
  function helpBtn(text, placement = "top") {
    const id = "help-" + Math.random().toString(36).slice(2, 8);
    return `<span class="help-wrap"><button type="button" class="help-btn" aria-describedby="${id}" aria-haspopup="true" data-help-for="${id}">?</button><div class="tooltip" id="${id}" role="tooltip" data-placement="${placement}" hidden>${esc(text)}<button class="tip-close" aria-label="Cerrar">×</button></div></span>`;
  }
  function initTooltips() {
    const create = () => {
      if (tooltipEl) return;
      tooltipEl = document.createElement("div");
      tooltipEl.className = "tooltip";
      tooltipEl.setAttribute("role", "tooltip");
      document.body.appendChild(tooltipEl);
    };
    const show = (btn, text, placement) => {
      create();
      tooltipEl.hidden = false;
      tooltipEl.dataset.placement = placement;
      tooltipEl.innerHTML = esc(text) + `<button class="tip-close" aria-label="Cerrar">×</button>`;
      tooltipEl.style.left = "0"; tooltipEl.style.top = "0";
      tooltipEl.style.visibility = "hidden"; tooltipEl.style.opacity = "0";
      tooltipEl.style.transform = "translateY(0)";
      const rect = btn.getBoundingClientRect();
      const { width: tw, height: th } = tooltipEl.getBoundingClientRect();
      let left, top, place = placement;
      if (place === "top") { left = rect.left + rect.width / 2 - tw / 2; top = rect.top - th - 8; if (top < 8) { place = "bottom"; top = rect.bottom + 8; } }
      if (place === "bottom") { left = rect.left + rect.width / 2 - tw / 2; top = rect.bottom + 8; if (top + th > window.innerHeight - 8) { place = "top"; top = rect.top - th - 8; } }
      if (place === "left") { left = rect.left - tw - 8; top = rect.top + rect.height / 2 - th / 2; if (left < 8) { place = "right"; left = rect.right + 8; } }
      if (place === "right") { left = rect.right + 8; top = rect.top + rect.height / 2 - th / 2; if (left + tw > window.innerWidth - 8) { place = "left"; left = rect.left - tw - 8; } }
      tooltipEl.dataset.placement = place;
      tooltipEl.style.left = left + "px"; tooltipEl.style.top = top + "px";
      requestAnimationFrame(() => { tooltipEl.classList.add("is-visible"); });
    };
    const hide = () => { if (tooltipEl) { tooltipEl.classList.remove("is-visible"); tooltipEl.hidden = true; } };
    document.body.addEventListener("mouseenter", (ev) => {
      const btn = ev.target.closest(".help-btn");
      if (!btn) return;
      const text = btn.getAttribute("data-help-text");
      const placement = btn.getAttribute("data-help-placement") || "top";
      if (!text) return;
      clearTimeout(tooltipTimer);
      tooltipTimer = setTimeout(() => show(btn, text, placement), 150);
    }, true);
    document.body.addEventListener("mouseleave", (ev) => {
      const btn = ev.target.closest(".help-btn");
      if (!btn) return;
      clearTimeout(tooltipTimer);
      tooltipTimer = setTimeout(hide, 120);
    }, true);
    document.body.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".help-btn");
      const close = ev.target.closest(".tip-close");
      if (close) { hide(); return; }
      if (btn) {
        const isVisible = tooltipEl && tooltipEl.classList.contains("is-visible") && !tooltipEl.hidden;
        if (isVisible && tooltipEl.contains(btn) === false && tooltipEl.querySelector('[aria-describedby]') !== btn) { hide(); return; }
        if (!isVisible) {
          const text = btn.getAttribute("data-help-text");
          const placement = btn.getAttribute("data-help-placement") || "top";
          if (text) show(btn, text, placement);
        } else {
          hide();
        }
      } else {
        hide();
      }
    });
  }

  /* ------------------------------------------------------------------ tablas */
  function resolveTable(ref) {
    if (!ref) return null;
    if (typeof ref === "object") return ref;
    return (CFG.tables || []).find((t) => t.id === ref) || null;
  }
  function tableHTML(t, opts) {
    if (!t) return "";
    const o = opts || {};
    const rows = o.rows || t.filas || [];
    const tok = o.tokens || null;
    const cab = (t.cab || []).map((c) => `<th scope="col">${tok ? hl(c, tok) : c}</th>`).join("");
    let body = rows.length
      ? rows.map((f) => `<tr>${f.map((c) => `<td>${tok ? hl(String(c), tok) : c}</td>`).join("")}</tr>`).join("")
      : `<tr><td colspan="${(t.cab || [1]).length}" class="td-empty">Sin filas que coincidan con la búsqueda.</td></tr>`;
    const caption = `${esc(t.titulo || "")}${t.norma ? ` <span class="cap-norma">· ${esc(t.norma)}</span>` : ""}`;
    const table = `<div class="tabla-wrap" tabindex="0" role="region" aria-label="${esc(t.titulo || "Tabla")}">
        <table class="tabla">
          <caption>${caption}</caption>
          <thead><tr>${cab}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
    const notas = (t.notas && t.notas.length)
      ? `<div class="tbl-notas"><strong>Notas.</strong><ul>${t.notas.map((n) => `<li>${n}</li>`).join("")}</ul></div>`
      : "";
    if (o.inline) {
      return `<div class="tbl-block inline">
        <div class="tbl-head"><span class="tbl-norma">${esc(t.norma || "Tabla")}</span><h3>${esc(t.titulo || "")}</h3></div>
        ${table}${notas}
      </div>`;
    }
    const extra = o.countText ? `<span class="tbl-count">${o.countText}</span>` : "";
    return `<details class="tbl-block" data-tref="${esc(t.id || "")}"${o.open ? " open" : ""}>
      <summary>
        <span class="tbl-sum-main"><span class="tbl-norma">${esc(t.norma || "Tabla")}</span><span class="tbl-sum-title">${esc(t.titulo || "")}</span></span>
        <span class="tbl-sum-meta">${extra}<span class="tbl-nrows">${rows.length} ${rows.length === 1 ? "fila" : "filas"}</span><span class="chev" aria-hidden="true"></span></span>
      </summary>
      <div class="tbl-body">
        ${table}
        ${notas}
        ${t.fuente ? `<p class="tbl-fuente">Fuente: ${t.fuente}</p>` : ""}
      </div>
    </details>`;
  }
  function tablePlain(t) {
    if (!t) return "";
    return [t.titulo, t.norma, (t.cab || []).join(" "), (t.filas || []).map((r) => r.join(" ")).join(" "), (t.notas || []).join(" ")].join(" ");
  }
  function matchTable(t, tokens) {
    const full = norm(tablePlain(t));
    if (!tokens.every((tok) => full.includes(tok))) return null;
    const meta = norm([t.titulo, t.norma, (t.notas || []).join(" "), (t.cab || []).join(" ")].join(" "));
    const missing = tokens.filter((tok) => !meta.includes(tok));
    let rows = t.filas || [];
    if (missing.length) {
      const filtered = rows.filter((r) => missing.every((tok) => norm(r.join(" ")).includes(tok)));
      if (filtered.length) rows = filtered;
    }
    return { rows, filtered: missing.length > 0 && rows.length !== (t.filas || []).length };
  }

  /* ------------------------------------------------------------------ guía */
  function blockText(b) {
    if (!b) return "";
    if (typeof b === "string") return plain(b);
    const parts = [];
    ["p", "h", "html", "title", "label", "body", "result", "nota"].forEach((k) => { if (b[k]) parts.push(plain(b[k])); });
    ["ul", "ol"].forEach((k) => { if (Array.isArray(b[k])) parts.push(b[k].map(plain).join(" ")); });
    if (Array.isArray(b.kv)) parts.push(b.kv.map((x) => plain(x[0]) + " " + plain(x[1])).join(" "));
    if (b.callout) parts.push(plain(b.callout));
    if (b.table) parts.push(tablePlain(resolveTable(b.table)));
    if (Array.isArray(b.steps)) parts.push(b.steps.map((x) => plain(x.title || "") + " " + plain(x.body || "")).join(" "));
    if (Array.isArray(b.cards)) parts.push(b.cards.map((x) => plain(x.title || "") + " " + plain(x.body || "")).join(" "));
    if (b.figure) parts.push(plain(b.figure.title || "") + " " + plain(b.figure.caption || ""));
    if (b.formula) parts.push(plain(b.formula.label || "") + " " + plain(b.formula.value || b.formula.html || ""));
    if (b.example) return [plain(b.example.title || ""), plain(b.example.body || ""), plain(b.example.result || "")].join(" ");
    return parts.join(" ");
  }

  function renderBlock(b, sec, i, ctx) {
    const ref = ` data-gref="${esc(sec.id)}:${i}"`;
    let inner = "";
    let cls = "g-block";
    if (b.p !== undefined) {
      cls += " g-p"; inner = `<p>${b.p}</p>`;
    } else if (b.h !== undefined) {
      cls += " g-h"; inner = `<h3>${b.h}</h3>`;
    } else if (b.callout !== undefined) {
      const tipo = b.tipo || "info";
      const titles = { info: "Para tener en cuenta", ok: "Criterio cumplido", warn: "Atención", danger: "Error frecuente", norma: "Qué dice la norma", tip: "Consejo práctico" };
      cls += " g-callout"; inner = `<div class="callout callout-${tipo}"><div class="callout-title">${esc(b.title || titles[tipo] || "Nota")}</div><div class="callout-body">${b.callout}</div></div>`;
    } else if (b.ul !== undefined) {
      cls += " g-list"; inner = `<ul class="rich-list">${b.ul.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    } else if (b.ol !== undefined) {
      cls += " g-list"; inner = `<ol class="rich-list">${b.ol.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    } else if (b.kv !== undefined) {
      cls += " g-kv"; inner = `<dl class="kv">${b.kv.map(([k, v]) => `<div class="kv-row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    } else if (b.table !== undefined) {
      const t = resolveTable(b.table);
      cls += " g-table"; inner = tableHTML(t, { inline: true });
    } else if (b.figure !== undefined) {
      const f = b.figure; ctx.figN += 1;
      cls += " g-figure";
      inner = `<figure class="diagram">
        <div class="diagram-head"><span class="fig-num">Figura ${ctx.secN}.${ctx.figN}</span><span class="fig-title">${esc(f.title || "")}</span></div>
        <div class="diagram-frame" role="img" aria-label="${esc(f.aria || f.title || "Esquema")}">${f.svg || f.html || ""}</div>
        ${f.caption ? `<figcaption>${f.caption}</figcaption>` : ""}
      </figure>`;
    } else if (b.formula !== undefined) {
      const f = b.formula;
      cls += " g-formula"; inner = `<div class="formula"><span class="formula-label">${esc(f.label || "Fórmula")}</span><div class="formula-main">${f.html || f.value || ""}</div>${f.note ? `<p class="formula-note">${f.note}</p>` : ""}</div>`;
    } else if (b.steps !== undefined) {
      cls += " g-steps"; inner = `<ol class="steps">${b.steps.map((s) => `<li><strong>${s.title}</strong><span>${s.body}</span></li>`).join("")}</ol>`;
    } else if (b.cards !== undefined) {
      cls += " g-cards"; inner = `<div class="mini-cards">${b.cards.map((c) => `<div class="mini-card">${c.kicker ? `<span class="mini-kicker">${c.kicker}</span>` : ""}<strong>${c.title}</strong><p>${c.body}</p></div>`).join("")}</div>`;
    } else if (b.example !== undefined) {
      const e = b.example;
      cls += " g-example";
      inner = `<div class="example"><div class="example-head"><span class="example-tag">Ejemplo</span>${e.title ? `<strong>${e.title}</strong>` : ""}</div><div class="example-body">${e.body || ""}</div>${e.result ? `<div class="example-result"><span>Resultado</span>${e.result}</div>` : ""}</div>`;
    } else if (b.html !== undefined) {
      cls += " g-html"; inner = b.html;
    } else {
      return "";
    }
    return `<div class="${cls}"${ref}>${inner}</div>`;
  }

  function renderGuide(panel) {
    const cfg = CFG;
    const hero = cfg.hero || {};
    const facts = (hero.facts || []).map((f) => `<div class="fact"><span class="fact-k">${esc(f.k)}</span><strong class="fact-v">${f.v}</strong></div>`).join("");
    const ctas = (hero.ctas || []).map((c, i) => `<button type="button" class="btn ${i === 0 ? "btn-primary" : "btn-ghost"}" data-goto="${esc(c.tab)}">${esc(c.label)} <span aria-hidden="true">→</span></button>`).join("");
    let html = `<section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${hero.eyebrow || ""}</p>
        <h1>${hero.title || ""}</h1>
        <p class="lede">${hero.lede || ""}</p>
        ${ctas ? `<div class="hero-actions">${ctas}</div>` : ""}
        ${hero.note ? `<p class="hero-note">${hero.note}</p>` : ""}
      </div>
      ${facts ? `<div class="hero-facts">${facts}</div>` : ""}
    </section>
    <div class="guide-tools card">
      <div class="search-box compact">
        <span class="search-ico" aria-hidden="true">⌕</span>
        <input id="guide-filter" type="search" placeholder="Filtrar la guía por concepto, artículo, tabla o palabra clave…" aria-label="Filtrar la guía" autocomplete="off">
        <button type="button" class="search-clear" id="guide-filter-clear" aria-label="Limpiar filtro" hidden>×</button>
      </div>
      <div class="guide-tool-actions">
        <span class="guide-count" id="guide-count" aria-live="polite"></span>
        <button type="button" class="btn btn-mini" data-guide-expand="1">Desplegar todo</button>
        <button type="button" class="btn btn-mini" data-guide-expand="0">Plegar secciones</button>
      </div>
    </div>
    <div class="guide-list" id="guide-list">`;
    (cfg.guide || []).forEach((sec, si) => {
      const ctx = { figN: 0, secN: si + 1 };
      const blocks = (sec.blocks || []).map((b, bi) => renderBlock(b, sec, bi, ctx)).join("");
      html += `<section class="g-section card" data-gsection="${esc(sec.id)}">
        <details open>
          <summary>
            <span class="g-num">${String(si + 1).padStart(2, "0")}</span>
            <span class="g-head"><span class="g-title">${esc(sec.title)}</span>${sec.summary ? `<span class="g-summary">${esc(sec.summary)}</span>` : ""}</span>
            <span class="chev" aria-hidden="true"></span>
          </summary>
          <div class="g-body">${blocks}</div>
        </details>
      </section>`;
    });
    html += `</div><div class="empty-state card" id="guide-empty" hidden><strong>Sin coincidencias en la guía.</strong><p>Prueba con menos palabras o usa el buscador global para localizar el concepto en tablas, casos y cuestionario.</p><button type="button" class="btn btn-mini" data-goto-search="1">Abrir buscador global</button></div>`;
    panel.innerHTML = html;

    // registros para el buscador global
    (cfg.guide || []).forEach((sec, si) => {
      (sec.blocks || []).forEach((b, bi) => {
        const txt = blockText(b);
        if (!txt) return;
        const head = b.h ? plain(b.h) : (sec.title + " · " + (sec.eyebrow || "Guía"));
        searchIndex.push({
          tipo: "Guía", titulo: head, contexto: `Guía · ${si + 1}. ${sec.title}`,
          texto: txt, haystack: norm(sec.title + " " + txt + " " + (sec.eyebrow || "")),
          tab: "guia", selector: `[data-gref="${sec.id}:${bi}"]`, ref: `${sec.id}:${bi}`
        });
      });
    });

    const input = $("#guide-filter", panel);
    const clearBtn = $("#guide-filter-clear", panel);
    const list = $("#guide-list", panel);
    const countEl = $("#guide-count", panel);
    const emptyEl = $("#guide-empty", panel);

    function applyGuideFilter() {
      const q = guideState.q;
      const toks = tokensOf(q);
      let shownBlocks = 0, totalBlocks = 0;
      $$(".g-section", list).forEach((secEl) => {
        const blocks = $$(".g-block", secEl);
        let secShown = 0;
        blocks.forEach((bl) => {
          totalBlocks += 1;
          const match = !toks.length || toks.every((t) => norm(bl.textContent + " " + (bl.getAttribute("aria-label") || "")).includes(t));
          bl.hidden = !match;
          if (match) { secShown += 1; shownBlocks += 1; }
        });
        secEl.hidden = secShown === 0;
        if (toks.length && secShown) { const d = $("details", secEl); if (d) d.open = true; }
      });
      countEl.textContent = toks.length ? `${shownBlocks} de ${totalBlocks} bloques · ${tokensOf(q).length} término(s)` : `${(cfg.guide || []).length} secciones · ${totalBlocks} bloques`;
      clearBtn.hidden = !q;
      emptyEl.hidden = !(toks.length && shownBlocks === 0);
    }

    input.addEventListener("input", () => { guideState.q = input.value; applyGuideFilter(); });
    clearBtn.addEventListener("click", () => { guideState.q = ""; input.value = ""; applyGuideFilter(); input.focus(); });
    panel.addEventListener("click", (ev) => {
      const go = ev.target.closest("[data-goto]");
      if (go) { selectTab(go.getAttribute("data-goto")); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      const gs = ev.target.closest("[data-goto-search]");
      if (gs) { selectTab("buscar", { focusSearch: true }); return; }
      const ex = ev.target.closest("[data-guide-expand]");
      if (ex) {
        const open = ex.getAttribute("data-guide-expand") === "1";
        $$(".g-section details", list).forEach((d) => { if (!d.closest(".g-section").hidden) d.open = open; });
      }
    });
    input.value = guideState.q;
    applyGuideFilter();
  }

  /* ------------------------------------------------------------------ tablas explorer */
  function renderTablas(panel) {
    const tables = CFG.tables || [];
    const cats = ["Todas"].concat(Array.from(new Set(tables.map((t) => t.categoria || "General"))));
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · tablas</p>
        <h2>Explorador de tablas</h2>
        <p class="lede-sm">Filtra por texto o por bloque temático. Las tablas se desplazan horizontalmente en pantallas pequeñas y conservan sus notas al pie.</p>
      </div>
      <div class="card table-explorer-tools">
        <div class="search-box">
          <span class="search-ico" aria-hidden="true">⌕</span>
          <input id="table-filter" type="search" placeholder="Buscar por norma, tabla, concepto, valor… (ej. 3.680, C13, renal, IDA)" aria-label="Buscar en tablas" autocomplete="off">
          <button type="button" class="search-clear" id="table-filter-clear" aria-label="Limpiar búsqueda" hidden>×</button>
        </div>
        <div class="chip-row" id="table-cats" role="group" aria-label="Filtrar por categoría">
          ${cats.map((c) => `<button type="button" class="chip${c === "Todas" ? " is-active" : ""}" data-tcat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
        <p class="hint" id="table-count" aria-live="polite"></p>
      </div>
      <div id="table-list" class="table-list"></div>`;
    const input = $("#table-filter", panel);
    const clear = $("#table-filter-clear", panel);
    const list = $("#table-list", panel);
    const countEl = $("#table-count", panel);

    function apply() {
      const toks = tokensOf(tableState.q);
      let shown = 0, totalRows = 0;
      const html = tables.map((t) => {
        if (tableState.cat !== "Todas" && (t.categoria || "General") !== tableState.cat) return "";
        let rows = t.filas, filtered = false;
        if (toks.length) {
          const m = matchTable(t, toks);
          if (!m) return "";
          rows = m.rows; filtered = m.filtered;
        }
        shown += 1; totalRows += rows.length;
        const countText = filtered ? `<span class="tbl-filtered">${rows.length} de ${(t.filas || []).length} filas</span>` : "";
        return tableHTML(t, { open: toks.length > 0, rows, tokens: toks, countText });
      }).join("");
      list.innerHTML = html || `<div class="empty-state card"><strong>Sin tablas coincidentes.</strong><p>Prueba a quitar algún término o cambiar de categoría.</p></div>`;
      countEl.textContent = `${shown} de ${tables.length} tablas · ${totalRows} filas visibles`;
      clear.hidden = !tableState.q;
    }
    input.addEventListener("input", () => { tableState.q = input.value; apply(); });
    clear.addEventListener("click", () => { tableState.q = ""; input.value = ""; apply(); input.focus(); });
    panel.addEventListener("click", (ev) => {
      const chip = ev.target.closest("[data-tcat]");
      if (!chip) return;
      tableState.cat = chip.getAttribute("data-tcat");
      $$(".chip", $("#table-cats", panel)).forEach((c) => c.classList.toggle("is-active", c === chip));
      apply();
    });
    input.value = tableState.q;
    $$(".chip", $("#table-cats", panel)).forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-tcat") === tableState.cat));
    apply();

    tables.forEach((t) => {
      searchIndex.push({
        tipo: "Tabla", titulo: t.titulo, contexto: `${t.norma || "Tabla"}${t.categoria ? " · " + t.categoria : ""}`,
        texto: tablePlain(t), haystack: norm(tablePlain(t)), tab: "tablas", selector: `[data-tref="${t.id}"]`, ref: t.id
      });
    });
  }
  function openTableFromSearch(id) {
    const panel = $(`#panel-tablas`);
    if (!panel) return null;
    const el = $(`[data-tref="${id}"]`, panel);
    if (!el) return null;
    const d = el.matches("details") ? el : el.closest("details");
    if (d) d.open = true;
    return el;
  }

  /* ------------------------------------------------------------------ casos */
  function caseHTML(c, i) {
    const campos = c.campos || [];
    let interaction = "";
    if (c.tipo === "numeric") {
      interaction = `<form class="case-form" data-case-form="${esc(c.id)}" novalidate autocomplete="off">
        <div class="case-fields">
          ${campos.map((f) => `<label class="fld"><span>${f.label}${f.unidad ? ` <em>(${f.unidad})</em>` : ""}</span>
            <input type="text" inputmode="decimal" name="${esc(f.id)}" data-field="${esc(f.id)}" placeholder="${esc(f.placeholder || "Tu resultado")}" aria-describedby="fb-${esc(c.id)}">
            ${f.ayuda ? `<small class="fld-help">${f.ayuda}</small>` : ""}</label>`).join("")}
        </div>
        <div class="case-actions">
          <button type="submit" class="btn btn-primary">Comprobar resultados</button>
          <button type="button" class="btn" data-case-reset="1">Reintentar</button>
          <button type="button" class="btn btn-ghost" data-case-solution="1" aria-expanded="false">Ver solución</button>
        </div>
        <div class="case-feedback" id="fb-${esc(c.id)}" aria-live="polite"></div>
      </form>`;
    } else if (c.tipo === "choice") {
      const multiple = c.multiple !== false;
      interaction = `<div class="case-form" data-case-form="${esc(c.id)}">
        <div class="case-opts" role="group" aria-label="Opciones del caso">
          ${(c.opciones || []).map((o, oi) => `<label class="case-opt" data-opt="${oi}">
            <input type="${multiple ? "checkbox" : "radio"}" name="opt-${esc(c.id)}" value="${oi}"${multiple ? "" : ` data-single="1"`}>
            <span class="case-opt-text">${o.t}</span>
            <span class="case-opt-mark" aria-hidden="true"></span>
          </label>`).join("")}
        </div>
        <div class="case-actions">
          <button type="button" class="btn btn-primary" data-case-check="1">Comprobar selección</button>
          <button type="button" class="btn" data-case-reset="1">Reintentar</button>
          <button type="button" class="btn btn-ghost" data-case-solution="1" aria-expanded="false">Ver solución</button>
        </div>
        <div class="case-feedback" aria-live="polite"></div>
      </div>`;
    } else {
      interaction = `<div class="case-actions"><button type="button" class="btn btn-ghost" data-case-solution="1" aria-expanded="false">Ver solución</button></div>
        <div class="case-feedback" aria-live="polite"></div>`;
    }
    return `<details class="case-card card" data-cref="${esc(c.id)}"${i === 0 ? " open" : ""}>
      <summary>
        <span class="case-index">${String(i + 1).padStart(2, "0")}</span>
        <span class="case-sum-main"><span class="case-cat">${esc(c.categoria || "Caso práctico")}</span><span class="case-title">${esc(c.titulo)}</span></span>
        <span class="chev" aria-hidden="true"></span>
      </summary>
      <div class="case-body">
        <div class="case-enunciado">${c.enunciado}</div>
        ${c.consigna ? `<p class="case-consigna">${c.consigna}</p>` : ""}
        ${interaction}
        <div class="case-solution" hidden>
          <div class="solution-head"><span>Corrección razonada</span></div>
          ${c.pasos || ""}
          ${c.fuente ? `<p class="case-source"><strong>Referencia.</strong> ${c.fuente}</p>` : ""}
        </div>
      </div>
    </details>`;
  }

  function parseNum(v) {
    if (v === null || v === undefined) return NaN;
    let s = String(v).trim().replace(/\s/g, "").replace(/%/g, "");
    if (s.includes(",") && s.includes(".")) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) s = s.replace(/\./g, "").replace(",", ".");
      else s = s.replace(/,/g, "");
    } else {
      s = s.replace(",", ".");
    }
    return Number(s);
  }

  function renderCasos(panel) {
    const cases = CFG.cases || [];
    const catSet = Array.from(new Set(cases.map((c) => c.categoria || "Caso práctico")));
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · práctica</p>
        <h2>Casos corregidos</h2>
        <p class="lede-sm">Calcula o detecta el error antes de mirar la corrección. Puedes reintentar tantas veces como quieras; la solución razonada está siempre disponible.</p>
      </div>
      <div class="card case-tools">
        <div class="search-box compact">
          <span class="search-ico" aria-hidden="true">⌕</span>
          <input id="case-filter" type="search" placeholder="Filtrar casos por título, categoría o concepto…" aria-label="Filtrar casos" autocomplete="off">
        </div>
        <span class="guide-count" id="case-count"></span>
      </div>
      <div class="case-list" id="case-list">${cases.map(caseHTML).join("")}</div>
      <div class="empty-state card" id="case-empty" hidden><strong>Sin casos coincidentes.</strong><p>Prueba con otra palabra.</p></div>`;
    cases.forEach((c) => {
      searchIndex.push({
        tipo: "Caso", titulo: c.titulo, contexto: `Caso corregido · ${c.categoria || "Práctica"}`,
        texto: [plain(c.enunciado || ""), plain(c.consigna || ""), plain(c.pasos || ""), (c.campos || []).map((f) => plain(f.label)).join(" ")].join(" "),
        haystack: norm([c.titulo, c.categoria, plain(c.enunciado || ""), plain(c.pasos || ""), (c.campos || []).map((f) => plain(f.label)).join(" ")].join(" ")),
        tab: "casos", selector: `[data-cref="${c.id}"]`, ref: c.id
      });
    });

    const filter = $("#case-filter", panel);
    filter.addEventListener("input", () => {
      caseState.q = filter.value;
      const toks = tokensOf(caseState.q);
      let shown = 0;
      $$(".case-card", panel).forEach((el) => {
        const c = cases.find((x) => x.id === el.getAttribute("data-cref"));
        const hay = norm([c.titulo, c.categoria, plain(c.enunciado || ""), plain(c.pasos || ""), (c.campos || []).map((f) => f.label).join(" ")].join(" "));
        const ok = !toks.length || toks.every((t) => hay.includes(t));
        el.hidden = !ok; if (ok) shown += 1;
      });
      $("#case-count", panel).textContent = `${shown} de ${cases.length} casos`;
      $("#case-empty", panel).hidden = shown > 0;
    });
    filter.value = caseState.q;
    if (caseState.q) filter.dispatchEvent(new Event("input"));
    else $("#case-count", panel).textContent = `${cases.length} casos`;

    panel.addEventListener("click", (ev) => {
      const solBtn = ev.target.closest("[data-case-solution]");
      if (solBtn) {
        const body = solBtn.closest(".case-body");
        const sol = $(".case-solution", body);
        const show = sol.hidden;
        sol.hidden = !show;
        solBtn.setAttribute("aria-expanded", show ? "true" : "false");
        solBtn.textContent = show ? "Ocultar solución" : "Ver solución";
        if (show) sol.scrollIntoView({ block: "nearest", behavior: "smooth" });
        return;
      }
      const resetBtn = ev.target.closest("[data-case-reset]");
      if (resetBtn) {
        const form = resetBtn.closest(".case-form");
        resetCase(form);
        return;
      }
      const checkBtn = ev.target.closest("[data-case-check]");
      if (checkBtn) {
        checkChoiceCase(checkBtn.closest(".case-form"));
        return;
      }
    });
    panel.addEventListener("submit", (ev) => {
      const form = ev.target.closest(".case-form");
      if (!form) return;
      ev.preventDefault();
      checkNumericCase(form);
    });
  }

  function findCase(id) { return (CFG.cases || []).find((c) => c.id === id); }

  function resetCase(form) {
    if (!form) return;
    $$("input", form).forEach((inp) => { if (inp.type === "checkbox" || inp.type === "radio") inp.checked = false; else inp.value = ""; inp.removeAttribute("aria-invalid"); });
    $$(".case-opt", form).forEach((o) => o.classList.remove("is-right", "is-wrong"));
    const fb = $(".case-feedback", form); if (fb) fb.innerHTML = "";
    const body = form.closest(".case-body");
    const sol = $(".case-solution", body); if (sol) sol.hidden = true;
    const btn = $("[data-case-solution]", body); if (btn) { btn.setAttribute("aria-expanded", "false"); btn.textContent = "Ver solución"; }
    const first = $("input", form); if (first) first.focus();
  }

  function revealSolution(form) {
    const body = form.closest(".case-body");
    const sol = $(".case-solution", body);
    const btn = $("[data-case-solution]", body);
    if (sol) sol.hidden = false;
    if (btn) { btn.setAttribute("aria-expanded", "true"); btn.textContent = "Ocultar solución"; }
  }

  function checkNumericCase(form) {
    const c = findCase(form.getAttribute("data-case-form"));
    if (!c) return;
    const fb = $(".case-feedback", form);
    let allOk = true;
    const lines = [];
    (c.campos || []).forEach((f) => {
      const inp = $(`[data-field="${f.id}"]`, form);
      const val = parseNum(inp.value);
      const ans = typeof f.resp === "function" ? Number(f.resp()) : Number(f.resp);
      const tol = f.tol !== undefined ? Number(f.tol) : Math.max(Math.abs(ans) * 0.01, f.tolAbs !== undefined ? Number(f.tolAbs) : 0.01);
      const ok = inp.value.trim() !== "" && isFinite(val) && Math.abs(val - ans) <= tol + 1e-9;
      inp.setAttribute("aria-invalid", ok ? "false" : "true");
      inp.classList.toggle("is-ok", ok); inp.classList.toggle("is-bad", !ok);
      if (!ok) allOk = false;
      lines.push(`<li class="${ok ? "ok" : "bad"}"><span class="li-ico" aria-hidden="true">${ok ? "✓" : "✗"}</span><span><strong>${f.label}:</strong> ${ok ? "correcto." : (inp.value.trim() === "" ? "falta introducir un valor." : "el valor no coincide. Revisa unidades, fórmula o hipótesis y vuelve a intentarlo.")}</span></li>`);
    });
    fb.innerHTML = `<ul class="check-list">${lines.join("")}</ul>` +
      (allOk ? `<p class="case-success"><strong>Todo correcto.</strong> Se muestra la corrección razonada para consolidar el criterio.</p>` : `<p class="case-retry">Aún hay resultados que revisar. Puedes corregir y volver a comprobar o consultar la solución.</p>`);
    if (allOk) revealSolution(form);
  }

  function checkChoiceCase(form) {
    const c = findCase(form.getAttribute("data-case-form"));
    if (!c) return;
    const opts = $$(".case-opt", form);
    const selected = opts.map((o) => $("input", o).checked);
    const expected = (c.opciones || []).map((o) => !!o.ok);
    const allOk = expected.every((v, i) => v === selected[i]);
    opts.forEach((o, i) => {
      o.classList.toggle("is-right", selected[i] === expected[i]);
      o.classList.toggle("is-wrong", selected[i] !== expected[i]);
    });
    const fb = $(".case-feedback", form);
    const notes = (c.opciones || []).map((o, i) => `<li class="${selected[i] === expected[i] ? "ok" : "bad"}"><span class="li-ico" aria-hidden="true">${selected[i] === expected[i] ? "✓" : "✗"}</span><span><strong>${o.t}</strong> — ${o.exp || ""}</span></li>`).join("");
    fb.innerHTML = `<p class="${allOk ? "case-success" : "case-retry"}"><strong>${allOk ? "Selección correcta." : "Selección incompleta o incorrecta."}</strong> ${allOk ? "Revisa la explicación de cada opción y la solución razonada." : "Cada opción ya está marcada como acertada o fallada; corrige tu selección y vuelve a comprobar."}</p><ul class="check-list check-list-long">${notes}</ul>`;
    if (allOk) revealSolution(form);
  }

  /* ------------------------------------------------------------------ cuestionario */
  function renderQuiz(panel) {
    const quiz = CFG.quiz || [];
    const bestKey = `norma:${CFG.id}:quiz-best`;
    const best = storeGet(bestKey, null);
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · autoevaluación</p>
        <h2>Cuestionario</h2>
        <p class="lede-sm">${quiz.length} preguntas tipo test con explicación y referencia. Las preguntas y opciones se barajan en cada intento. No hay límite de tiempo.</p>
      </div>
      <div id="quiz-app" class="card quiz-card"></div>
      <details class="card quiz-bank" id="quiz-bank">
        <summary><span>Banco completo de preguntas y respuestas <small>(repaso y buscador)</small></span><span class="chev" aria-hidden="true"></span></summary>
        <div class="quiz-bank-list">
          ${quiz.map((q, i) => `<div class="qbank-item" data-qbank="${i}">
            <p class="qbank-q"><span>${i + 1}</span>${q.q}</p>
            <ol type="A">${q.opciones.map((o, oi) => `<li${oi === q.ok ? ' class="qbank-ok"' : ""}>${o}${oi === q.ok ? ' <strong>✓ correcta</strong>' : ""}</li>`).join("")}</ol>
            <p class="qbank-exp"><strong>Explicación.</strong> ${q.exp}${q.ref ? ` <em>(${q.ref})</em>` : ""}</p>
          </div>`).join("")}
        </div>
      </details>`;
    quiz.forEach((q, i) => {
      searchIndex.push({
        tipo: "Cuestionario", titulo: q.q, contexto: `Cuestionario · pregunta ${i + 1}`,
        texto: [q.q, q.opciones.join(" "), q.exp, q.ref || ""].join(" "),
        haystack: norm([q.q, q.opciones.join(" "), q.exp, q.ref || ""].join(" ")),
        tab: "cuestionario", selector: `[data-qbank="${i}"]`, ref: String(i)
      });
    });

    const app = $("#quiz-app", panel);
    quizRuntime = { quiz, order: [], opts: [], idx: 0, selected: null, checked: false, answers: [], best, bestKey, app };

    function intro() {
      app.innerHTML = `<div class="quiz-intro">
        <div class="quiz-intro-copy">
          <span class="quiz-kicker">Test de repaso</span>
          <h3>${quiz.length} preguntas · sin límite de tiempo</h3>
          <p>Elige una respuesta por pregunta. Al comprobar verás la explicación inmediata. Al terminar obtendrás tu puntuación y el repaso de fallos.</p>
          ${best !== null ? `<p class="quiz-best">Mejor resultado guardado en este dispositivo: <strong>${best}%</strong></p>` : ""}
        </div>
        <button type="button" class="btn btn-primary btn-lg" data-quiz-start="1">Comenzar cuestionario</button>
      </div>`;
    }
    function start() {
      quizRuntime.order = shuffle(quiz.map((_, i) => i));
      quizRuntime.opts = quizRuntime.order.map((qi) => shuffle(quiz[qi].opciones.map((t, oi) => ({ t, ok: oi === quiz[qi].ok }))));
      quizRuntime.idx = 0; quizRuntime.selected = null; quizRuntime.checked = false; quizRuntime.answers = [];
      question();
    }
    function question() {
      const qi = quizRuntime.order[quizRuntime.idx];
      const q = quiz[qi];
      const opts = quizRuntime.opts[quizRuntime.idx];
      const pct = Math.round((quizRuntime.idx / quizRuntime.order.length) * 100);
      const prev = quizRuntime.answers[quizRuntime.idx];
      app.innerHTML = `<div class="quiz-top">
          <span class="quiz-progress-label">Pregunta <strong>${quizRuntime.idx + 1}</strong> de ${quizRuntime.order.length}</span>
          <span class="quiz-score">Aciertos: <strong>${quizRuntime.answers.filter((a) => a && a.ok).length}</strong></span>
        </div>
        <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progreso del cuestionario"><span style="width:${pct}%"></span></div>
        <fieldset class="quiz-q">
          <legend>${q.q}</legend>
          <div class="quiz-options">
            ${opts.map((o, oi) => `<label class="quiz-opt" data-qopt="${oi}">
              <input type="radio" name="quiz-opt" value="${oi}">
              <span class="quiz-letter">${String.fromCharCode(65 + oi)}</span>
              <span class="quiz-opt-text">${o.t}</span>
              <span class="quiz-mark" aria-hidden="true"></span>
            </label>`).join("")}
          </div>
        </fieldset>
        <div class="quiz-feedback" aria-live="polite"></div>
        <div class="quiz-actions">
          <button type="button" class="btn btn-primary" data-quiz-check="1" disabled>Comprobar respuesta</button>
          <button type="button" class="btn btn-primary" data-quiz-next="1" hidden>${quizRuntime.idx === quizRuntime.order.length - 1 ? "Ver resultados" : "Siguiente pregunta →"}</button>
          <button type="button" class="btn btn-ghost" data-quiz-exit="1">Salir</button>
        </div>`;
      void prev;
    }
    function check() {
      if (quizRuntime.checked || quizRuntime.selected === null) return;
      const qi = quizRuntime.order[quizRuntime.idx];
      const q = quiz[qi];
      const opts = quizRuntime.opts[quizRuntime.idx];
      const sel = quizRuntime.selected;
      const ok = !!opts[sel].ok;
      quizRuntime.checked = true;
      quizRuntime.answers[quizRuntime.idx] = { qi, sel, ok };
      $$(".quiz-opt", app).forEach((el, oi) => {
        const inp = $("input", el); inp.disabled = true;
        if (opts[oi].ok) el.classList.add("is-correct");
        if (oi === sel && !ok) el.classList.add("is-wrong");
        if (oi === sel) inp.checked = true;
      });
      const correctIdx = opts.findIndex((o) => o.ok);
      $(".quiz-feedback", app).innerHTML = `<div class="callout callout-${ok ? "ok" : "danger"}">
        <div class="callout-title">${ok ? "Correcto" : "Incorrecto"}</div>
        <div class="callout-body"><p>${ok ? "Buen criterio." : `La respuesta correcta es <strong>${esc(opts[correctIdx].t)}</strong>.`} ${q.exp}</p>${q.ref ? `<p class="quiz-ref">Referencia: ${q.ref}</p>` : ""}</div>
      </div>`;
      $("[data-quiz-check]", app).hidden = true;
      $("[data-quiz-next]", app).hidden = false;
      $("[data-quiz-next]", app).focus();
    }
    function next() {
      if (quizRuntime.idx < quizRuntime.order.length - 1) {
        quizRuntime.idx += 1; quizRuntime.selected = null; quizRuntime.checked = false; question();
      } else results();
    }
    function results() {
      const total = quizRuntime.order.length;
      const score = quizRuntime.answers.filter((a) => a && a.ok).length;
      const pct = Math.round((score / total) * 100);
      const bestNow = quizRuntime.best === null ? pct : Math.max(quizRuntime.best, pct);
      if (quizRuntime.best === null || pct > quizRuntime.best) { quizRuntime.best = pct; storeSet(quizRuntime.bestKey, pct); }
      let msg = pct >= 90 ? "Dominio sólido. Puedes usar la guía para resolver dudas puntuales." : pct >= 70 ? "Base buena. Repasa los fallos y vuelve a intentarlo." : pct >= 50 ? "Hay conceptos por consolidar: revisa la corrección de cada fallo y la guía." : "Conviene volver a la guía y a los casos corregidos antes de repetir el test.";
      const wrong = quizRuntime.answers.filter((a) => a && !a.ok);
      app.innerHTML = `<div class="quiz-results">
        <span class="quiz-kicker">Resultado</span>
        <div class="score-ring" style="--score:${pct}"><span><strong>${pct}%</strong><small>${score} de ${total}</small></span></div>
        <h3>${score} aciertos de ${total}</h3>
        <p>${msg}</p>
        <p class="quiz-best">Mejor resultado en este dispositivo: <strong>${bestNow}%</strong></p>
        ${wrong.length ? `<div class="quiz-review"><h4>Repaso de fallos</h4>${wrong.map((a) => {
          const q = quiz[a.qi]; const correct = q.opciones[q.ok];
          return `<div class="review-item"><p class="review-q">${q.q}</p><p class="review-a"><strong>Correcta:</strong> ${correct}</p><p class="review-exp">${q.exp}${q.ref ? ` <em>(${q.ref})</em>` : ""}</p></div>`;
        }).join("")}</div>` : `<p class="case-success"><strong>Sin fallos.</strong> Excelente.</p>`}
        <div class="quiz-actions"><button type="button" class="btn btn-primary" data-quiz-start="1">Repetir cuestionario</button></div>
      </div>`;
      app.scrollIntoView({ block: "start", behavior: "smooth" });
    }

    app.addEventListener("change", (ev) => {
      if (ev.target.matches('input[name="quiz-opt"]')) {
        quizRuntime.selected = Number(ev.target.value);
        $$(".quiz-opt", app).forEach((el) => el.classList.toggle("is-selected", $("input", el).checked));
        const btn = $("[data-quiz-check]", app); if (btn) btn.disabled = false;
      }
    });
    app.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-quiz-start]")) { start(); return; }
      if (ev.target.closest("[data-quiz-check]")) { check(); return; }
      if (ev.target.closest("[data-quiz-next]")) { next(); return; }
      if (ev.target.closest("[data-quiz-exit]")) { intro(); return; }
    });
    intro();
  }

  /* ------------------------------------------------------------------ checklist */
  function renderChecklist(panel) {
    const groups = CFG.checklist || [];
    const key = `norma:${CFG.id}:checklist:v1`;
    const saved = storeGet(key, {});
    const checks = new Set(Array.isArray(saved) ? saved : []);
    const total = groups.reduce((n, g) => n + (g.items || []).length, 0);
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · verificación</p>
        <h2>Lista de comprobación</h2>
        <p class="lede-sm">Marca los puntos ya verificados. El estado se guarda solo en este navegador; puedes imprimir la lista para anexarla a tu expediente.</p>
      </div>
      <div class="card checklist-head">
        <div class="progress-wrap">
          <div class="progress-label"><span id="chk-progress-text">0 de ${total} comprobaciones</span><span id="chk-progress-pct">0 %</span></div>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="chk-progress"><span style="width:0%"></span></div>
        </div>
        <div class="checklist-actions">
          <button type="button" class="btn btn-primary" id="btn-print">Imprimir / guardar PDF</button>
          <button type="button" class="btn" id="btn-uncheck">Desmarcar todo</button>
        </div>
      </div>
      <div class="checklist">
        ${groups.map((g, gi) => `<section class="card check-group" data-check-group="${gi}">
          <h3>${g.grupo}</h3>
          ${g.desc ? `<p class="hint">${g.desc}</p>` : ""}
          <div class="check-items">
            ${(g.items || []).map((it, ii) => `<label class="check-item" data-check-ref="${gi}:${ii}">
              <input type="checkbox" data-check-key="${gi}:${ii}">
              <span class="check-box" aria-hidden="true"></span>
              <span class="check-text">${it}</span>
            </label>`).join("")}
          </div>
        </section>`).join("")}
      </div>`;
    function persist() { storeSet(key, Array.from(checks)); }
    function updateProgress() {
      const done = checks.size;
      const pct = total ? Math.round((done / total) * 100) : 0;
      $("#chk-progress-text", panel).textContent = `${done} de ${total} comprobaciones`;
      $("#chk-progress-pct", panel).textContent = `${pct} %`;
      const bar = $("#chk-progress", panel);
      bar.setAttribute("aria-valuenow", String(pct));
      $("span", bar).style.width = pct + "%";
    }
    $$("input[data-check-key]", panel).forEach((inp) => {
      const k = inp.getAttribute("data-check-key");
      inp.checked = checks.has(k);
      inp.addEventListener("change", () => {
        if (inp.checked) checks.add(k); else checks.delete(k);
        persist(); updateProgress();
      });
    });
    updateProgress();
    $("#btn-uncheck", panel).addEventListener("click", () => {
      checks.clear(); $$("input[data-check-key]", panel).forEach((i) => { i.checked = false; }); persist(); updateProgress();
    });
    $("#btn-print", panel).addEventListener("click", () => { window.print(); });

    groups.forEach((g, gi) => (g.items || []).forEach((it, ii) => {
      searchIndex.push({
        tipo: "Checklist", titulo: plain(it), contexto: `Checklist · ${g.grupo}`, texto: plain(it), haystack: norm(g.grupo + " " + plain(it)),
        tab: "checklist", selector: `[data-check-ref="${gi}:${ii}"]`, ref: `${gi}:${ii}`
      });
    }));
  }

  /* ------------------------------------------------------------------ normativa */
  function renderNormativa(panel) {
    const n = CFG.normativa || {};
    const fuentes = (n.fuentes || []).map((f) => `<li class="source-item"><a href="${esc(f.u)}" target="_blank" rel="noopener noreferrer"><span class="source-title">${esc(f.t)}</span><span class="source-url">${esc(f.u)}</span></a>${f.nota ? `<p class="source-nota">${f.nota}</p>` : ""}</li>`).join("");
    const normas = (n.normas || []).length ? `<div class="card"><h3>Normas UNE / UNE-EN citadas</h3><ul class="rich-list">${n.normas.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : "";
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · marco legal</p>
        <h2>Normativa y fuentes</h2>
        <p class="lede-sm">${n.intro || ""}</p>
      </div>
      <div class="normativa-grid">
        <div class="card">
          <h3>Fuentes oficiales y consolidadas</h3>
          <ul class="source-list">${fuentes}</ul>
        </div>
        <div class="stack">
          <div class="card">
            <h3>Alcance y limitaciones</h3>
            ${n.alcance || ""}
          </div>
          ${normas}
          <div class="card">
            <h3>Otros asistentes de la colección</h3>
            <div class="cross-grid">
              ${Object.entries(FAMILY).filter(([k]) => k !== CFG.id).map(([k, f]) => `<a class="cross-card" href="${f.file}" style="--xc:${f.color}"><strong>${f.name}</strong><span>${f.desc}</span><em>Abrir asistente →</em></a>`).join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ buscador global */
  function renderSearch(panel) {
    const examples = CFG.searchExamples || [];
    panel.innerHTML = `<div class="panel-head">
        <p class="eyebrow">${CFG.badge || "Normativa"} · búsqueda transversal</p>
        <h2>Buscar en todo el asistente</h2>
        <p class="lede-sm">Busca a la vez en la guía, las tablas, los casos corregidos, el cuestionario y la lista de comprobación. Se ignoran acentos y mayúsculas; deben coincidir todos los términos.</p>
      </div>
      <div class="card search-card">
        <div class="search-box big">
          <span class="search-ico" aria-hidden="true">⌕</span>
          <input id="global-search" type="search" placeholder="Ej.: caída de tensión, C13, legionela, sector, HE4…" aria-label="Buscar en todo el asistente" autocomplete="off" spellcheck="false">
          <button type="button" class="search-clear" id="global-search-clear" aria-label="Limpiar búsqueda" hidden>×</button>
        </div>
        <div class="chip-row" id="search-types" role="group" aria-label="Filtrar por tipo de contenido">
          ${["Todos", "Guía", "Tabla", "Caso", "Cuestionario", "Checklist"].map((t) => `<button type="button" class="chip${t === searchState.type ? " is-active" : ""}" data-stype="${t}">${t === "Caso" ? "Casos" : t === "Tabla" ? "Tablas" : t === "Cuestionario" ? "Cuestionario" : t === "Checklist" ? "Checklist" : "Todo"}</button>`).join("")}
        </div>
        <div class="search-examples">
          <span>Prueba con:</span>
          ${examples.map((e) => `<button type="button" class="example-chip" data-search-example="${esc(e)}">${esc(e)}</button>`).join("")}
        </div>
      </div>
      <div id="search-summary" class="search-summary" aria-live="polite"></div>
      <div id="search-results" class="search-results"></div>`;
    const input = $("#global-search", panel);
    const clear = $("#global-search-clear", panel);
    let timer = null;
    input.addEventListener("input", () => {
      searchState.q = input.value;
      clearTimeout(timer);
      timer = setTimeout(runGlobalSearch, 100);
    });
    clear.addEventListener("click", () => { input.value = ""; searchState.q = ""; runGlobalSearch(); input.focus(); });
    panel.addEventListener("click", (ev) => {
      const chip = ev.target.closest("[data-stype]");
      if (chip) {
        searchState.type = chip.getAttribute("data-stype");
        $$(".chip", $("#search-types", panel)).forEach((c) => c.classList.toggle("is-active", c === chip));
        runGlobalSearch(); return;
      }
      const ex = ev.target.closest("[data-search-example]");
      if (ex) { input.value = ex.getAttribute("data-search-example"); searchState.q = input.value; runGlobalSearch(); input.focus(); return; }
      const res = ev.target.closest("[data-res-idx]");
      if (res) {
        const r = searchState.shown[Number(res.getAttribute("data-res-idx"))];
        if (r) jumpToResult(r);
      }
    });
    input.value = searchState.q;
    runGlobalSearch();
  }

  function runGlobalSearch() {
    const panel = $("#panel-buscar");
    if (!panel) return;
    const q = searchState.q.trim();
    const toks = tokensOf(q);
    const resEl = $("#search-results", panel);
    const sumEl = $("#search-summary", panel);
    const clear = $("#global-search-clear", panel);
    if (clear) clear.hidden = !q;
    if (toks.length === 0) {
      searchState.shown = [];
      if (sumEl) sumEl.innerHTML = `<p class="hint">Escribe al menos una palabra (mejor dos o más) o elige una sugerencia. Hay ${searchIndex.length} bloques indexados.</p>`;
      if (resEl) resEl.innerHTML = "";
      return;
    }
    const type = searchState.type;
    let items = searchIndex.filter((r) => (type === "Todos" || r.tipo === type) && toks.every((t) => r.haystack.includes(t)));
    const typeWeight = { "Guía": 5, "Tabla": 4, "Caso": 3, "Cuestionario": 2, "Checklist": 1, "Otros": 0 };
    items = items.map((r, i) => {
      const nt = norm(r.titulo);
      let score = (typeWeight[r.tipo] || 0);
      if (nt.includes(norm(q))) score += 40;
      toks.forEach((t) => { if (nt.includes(t)) score += 9; });
      if (norm(r.contexto).includes(toks[0])) score += 3;
      return { r, score, i };
    }).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 80).map((x) => x.r);
    searchState.shown = items;
    if (!sumEl) return;
    sumEl.innerHTML = items.length
      ? `<p><strong>${items.length}${items.length === 80 ? "+" : ""} resultados</strong> para «${esc(q)}»${type !== "Todos" ? ` en <strong>${esc(type)}</strong>` : ""}.</p>`
      : `<p><strong>Sin resultados</strong> para «${esc(q)}». Prueba con términos más generales o revisa la ortografía.</p>`;
    if (resEl) {
      resEl.innerHTML = items.length ? items.map((r, i) => `<button type="button" class="result-card" data-res-idx="${i}">
        <span class="result-meta"><span class="result-type">${esc(r.tipo)}</span><span class="result-ctx">${esc(r.contexto)}</span></span>
        <span class="result-title">${hl(r.titulo, toks)}</span>
        <span class="result-snippet">${snippet(r.texto, toks)}</span>
        <span class="result-go">Ir al bloque <span aria-hidden="true">→</span></span>
      </button>`).join("") : `<div class="empty-state card"><strong>Nada coincide con esos términos.</strong><p>El buscador exige que aparezcan todos los términos. Prueba a quitar alguno.</p></div>`;
    }
  }

  function jumpToResult(r) {
    // Navegación a archivo externo (ej. landing → asistente)
    if (r.file) {
      location.href = r.file + (r.subtab ? "#" + r.subtab : "");
      return;
    }
    selectTab(r.tab, { updateHash: true, scrollTop: false });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      let target = null;
      if (r.tipo === "Guía") {
        if (guideState.q) { guideState.q = ""; const gi = $("#guide-filter"); if (gi) { gi.value = ""; gi.dispatchEvent(new Event("input")); } }
        target = $(`#panel-guia [data-gref="${r.ref}"]`);
      } else if (r.tipo === "Tabla") {
        if (tableState.q) { tableState.q = ""; const ti = $("#table-filter"); if (ti) { ti.value = ""; ti.dispatchEvent(new Event("input")); } }
        target = openTableFromSearch(r.ref);
      } else if (r.tipo === "Caso") {
        target = $(`#panel-casos [data-cref="${r.ref}"]`);
        if (caseState.q) { caseState.q = ""; const ci = $("#case-filter"); if (ci) { ci.value = ""; ci.dispatchEvent(new Event("input")); } }
      } else if (r.tipo === "Cuestionario") {
        const bank = $("#quiz-bank"); if (bank) bank.open = true;
        target = $(`#panel-cuestionario [data-qbank="${r.ref}"]`);
      } else if (r.tipo === "Checklist") {
        target = $(`#panel-checklist [data-check-ref="${r.ref}"]`);
      } else {
        target = r.selector ? $(r.selector) : null;
      }
      if (!target) return;
      let d = target.closest("details");
      while (d) { d.open = true; d = d.parentElement ? d.parentElement.closest("details") : null; }
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.add("flash");
      setTimeout(() => target.classList.remove("flash"), 1900);
    }));
  }

  /* ------------------------------------------------------------------ shell, tabs */
  function renderHeader() {
    const f = FAMILY[CFG.id];
    const header = $(".site-head");
    if (!header) return;
    header.innerHTML = `<div class="wrap head-inner">
      <a class="head-brand" href="index.html" aria-label="Volver al selector de normativas">
        <span class="brand-glyph" aria-hidden="true">§</span>
        <span class="brand-text"><span class="brand-kicker">Asistentes normativos</span><span class="brand-name">Cuaderno técnico</span></span>
      </a>
      <div class="head-current"><span class="dot" aria-hidden="true"></span><strong>${esc(f ? f.name : CFG.badge)}</strong><span class="head-sep">/</span><span class="head-desc">${esc(CFG.short || (f ? f.desc : ""))}</span></div>
      <div class="head-actions">
        <a class="head-link" href="index.html">Normativas</a>
        <button type="button" class="head-search" id="head-search" aria-label="Abrir buscador global"><span aria-hidden="true">⌕</span> Buscar <kbd>/</kbd></button>
      </div>
    </div>`;
  }

  function renderFooter() {
    const footer = $(".site-foot");
    if (!footer) return;
    const others = Object.entries(FAMILY).filter(([k]) => k !== CFG.id);
    footer.innerHTML = `<div class="wrap foot-grid">
      <div class="foot-brand">
        <span class="brand-glyph small" aria-hidden="true">§</span>
        <div><strong>Cuaderno técnico · ${esc(FAMILY[CFG.id] ? FAMILY[CFG.id].name : CFG.badge)}</strong>
        <p>${esc(CFG.footerNote || "Herramienta personal de apoyo técnico y didáctico. No sustituye al proyecto, memoria o certificado firmado por técnico competente ni a la interpretación de la Administración.")}</p></div>
      </div>
      <div class="foot-links">
        <a href="index.html">← Selector de normativas</a>
        ${others.map(([k, f]) => `<a href="${f.file}">${f.name} · ${f.desc}</a>`).join("")}
      </div>
    </div>
    <div class="wrap foot-base"><span>Funciona sin conexión una vez cargado · sin API keys · datos guardados solo en tu navegador.</span><span>${esc(CFG.badge || "")} · uso personal</span></div>`;
  }

  function buildTabs() {
    const app = $("#app");
    const nav = document.createElement("nav");
    nav.className = "tabbar"; nav.setAttribute("aria-label", "Secciones del asistente");
    nav.innerHTML = `<div class="wrap tabbar-inner" role="tablist" aria-label="Secciones del asistente">
      ${TABS.map((t, i) => `<button type="button" class="tab${i === 0 ? " active" : ""}" id="tabbtn-${t.id}" role="tab" aria-selected="${i === 0}" aria-controls="panel-${t.id}" tabindex="${i === 0 ? "0" : "-1"}" data-tab="${t.id}">${esc(t.label)}</button>`).join("")}
    </div>`;
    const main = document.createElement("main");
    main.id = "main"; main.className = "wrap main-area"; main.setAttribute("tabindex", "-1");
    const panels = TABS.map((t) => `<section class="tabpanel" id="panel-${t.id}" role="tabpanel" aria-labelledby="tabbtn-${t.id}" data-panel="${t.id}" hidden></section>`).join("");
    main.innerHTML = panels;
    const host = document.createElement("div");
    host.id = "workspace"; host.appendChild(nav); host.appendChild(main);
    app.innerHTML = ""; app.appendChild(host);
    return { nav, main };
  }

  function selectTab(id, opts) {
    const o = opts || {};
    const tab = TABS.find((t) => t.id === id) || TABS[0];
    if (!tab) return;
    if (tab.href) { location.href = tab.href; return; }
    activeTab = tab.id;
    $$(".tab", $("#workspace")).forEach((b) => {
      const on = b.getAttribute("data-tab") === tab.id;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    $$(".tabpanel", $("#workspace")).forEach((p) => { p.hidden = p.getAttribute("data-panel") !== tab.id; });
    if (o.focus) { const b = $(`#tabbtn-${tab.id}`); if (b) b.focus(); }
    if (o.updateHash !== false) {
      try { history.replaceState(null, "", "#" + tab.id); } catch (e) { /* sin historial */ }
    }
    if (o.scrollTop !== false) {
      const top = $("#workspace").offsetTop - 56;
      window.scrollTo({ top: Math.max(0, top - 2), behavior: o.instant ? "auto" : "smooth" });
    }
    if (tab.kind === "buscar" && o.focusSearch !== false) {
      setTimeout(() => { const gi = $("#global-search"); if (gi) gi.focus({ preventScroll: true }); }, 60);
    }
    const bar = $(".tabbar-inner", $("#workspace"));
    const btn = $(`#tabbtn-${tab.id}`);
    if (bar && btn) {
      const target = btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2;
      bar.scrollTo({ left: Math.max(0, target), behavior: o.instant ? "auto" : "smooth" });
    }
  }

  function bindTabs() {
    const nav = $(".tabbar");
    nav.addEventListener("click", (ev) => {
      const b = ev.target.closest(".tab"); if (!b) return;
      selectTab(b.getAttribute("data-tab"));
    });
    nav.addEventListener("keydown", (ev) => {
      const b = ev.target.closest(".tab"); if (!b) return;
      const idx = TABS.findIndex((t) => t.id === b.getAttribute("data-tab"));
      let ni = null;
      if (ev.key === "ArrowRight") ni = (idx + 1) % TABS.length;
      else if (ev.key === "ArrowLeft") ni = (idx - 1 + TABS.length) % TABS.length;
      else if (ev.key === "Home") ni = 0;
      else if (ev.key === "End") ni = TABS.length - 1;
      if (ni === null) return;
      ev.preventDefault();
      selectTab(TABS[ni].id, { focus: true });
    });
    window.addEventListener("hashchange", () => {
      const id = decodeURIComponent(location.hash.replace(/^#/, ""));
      if (TABS.some((t) => t.id === id) && id !== activeTab) selectTab(id, { scrollTop: false });
    });
  }

  function bindGlobalKeys() {
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "/" && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const t = ev.target;
        const tag = (t && t.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
        ev.preventDefault();
        selectTab("buscar", { focusSearch: true });
      }
    });
  }

  function printDetails(open) {
    $$("details").forEach((d) => {
      if (open) { if (d.dataset.printOpen === undefined) d.dataset.printOpen = d.open ? "1" : "0"; d.open = true; }
      else if (d.dataset.printOpen !== undefined) { d.open = d.dataset.printOpen === "1"; delete d.dataset.printOpen; }
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
    }
  }

  /* ------------------------------------------------------------------ init */
  function init(config) {
    if (mounted) return;
    mounted = true;
    CFG = config;
    TABS = config.tabs || [];
    searchIndex = [];
    document.body.dataset.norma = config.id;
    if (config.title) document.title = config.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && config.description) meta.setAttribute("content", config.description);

    renderHeader();
    renderFooter();
    buildTabs();

    TABS.forEach((tab) => {
      const panel = $(`#panel-${tab.id}`);
      if (tab.kind === "guide") renderGuide(panel);
      else if (tab.kind === "tablas") renderTablas(panel);
      else if (tab.kind === "casos") renderCasos(panel);
      else if (tab.kind === "cuestionario") renderQuiz(panel);
      else if (tab.kind === "checklist") renderChecklist(panel);
      else if (tab.kind === "buscar") renderSearch(panel);
      else if (tab.kind === "normativa") renderNormativa(panel);
      else if (tab.kind === "mount" && typeof tab.mount === "function") {
        try { tab.mount(panel); } catch (e) { console.error("Error montando pestaña " + tab.id, e); panel.insertAdjacentHTML("afterbegin", `<div class="callout callout-danger"><div class="callout-title">No se pudo inicializar esta sección</div><div class="callout-body"><p>${esc(e.message)}</p></div></div>`); }
      }
      else if (tab.kind === "link") {
        panel.hidden = true;
      }
      else if (tab.html) {
        panel.innerHTML = tab.html;
        if (typeof tab.mount === "function") {
          try { tab.mount(panel); } catch (e) { console.error("Error montando pestaña " + tab.id, e); panel.insertAdjacentHTML("afterbegin", `<div class="callout callout-danger"><div class="callout-title">No se pudo inicializar esta sección</div><div class="callout-body"><p>${esc(e.message)}</p></div></div>`); }
        }
      }
    });

    if (config.searchExtra) {
      config.searchExtra.forEach((r, i) => {
        searchIndex.push({
          tipo: r.tipo || "Otros", titulo: r.titulo, contexto: r.contexto || "Normativa", texto: r.texto || "",
          haystack: norm([r.titulo, r.contexto, r.texto].join(" ")), tab: r.tab || "normativa", selector: r.selector || "", ref: String(i)
        });
      });
    }

    bindTabs();
    bindGlobalKeys();
    initTooltips();
    const hs = $("#head-search");
    if (hs) hs.addEventListener("click", () => selectTab("buscar", { focusSearch: true }));

    window.addEventListener("beforeprint", () => printDetails(true));
    window.addEventListener("afterprint", () => printDetails(false));

    const initial = decodeURIComponent(location.hash.replace(/^#/, ""));
    selectTab(TABS.some((t) => t.id === initial) ? initial : (TABS[0] && TABS[0].id), { instant: true, scrollTop: false, focusSearch: false });
    registerSW();
    if (typeof config.onReady === "function") config.onReady();
  }

  window.Norma = { init, selectTab, fmt, esc, norm, tokensOf, hl, parseNum, helpBtn, FAMILY };
})();
