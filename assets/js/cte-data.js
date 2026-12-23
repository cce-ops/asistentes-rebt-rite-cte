/* =========================================================================
   cte-data.js — CTE (RD 314/2006, RD 732/2019, RD 450/2022, RD 164/2025)
   Guía, tablas, casos, cuestionario, checklist y normativa.
   ========================================================================= */
"use strict";

const CTE_GUIDE = [
  {
    id: "cte-marco", title: "1. Marco del CTE y documentos básicos",
    summary: "Estructura del Código Técnico, vigencia y actualizaciones (RD 450/2022, RD 164/2025).",
    blocks: [
      { p: "El <strong>CTE</strong> (Real Decreto 314/2006) establece los requisitos de calidad de los edificios: seguridad, habitabilidad, accesibilidad y eficiencia energética. Se desarrolla mediante Documentos Básicos (DB): SUA, SE, SI, HS, HE, HR, SEAE, SI (structural)..." },
      { callout: "DB-HSA (salubridad en interiores) está en borrador y aún no es vinculante.", tipo: "warn", title: "Estado de los DB" },
      { ul: [
        "RD 314/2006: CTE original.",
        "RD 732/2019: modificación (HE, HS, SI, etc.).",
        "RD 450/2022 (BOE 15/06/2022, en vigor 16/06/2022): DB-HE6 (vehículo eléctrico).",
        "RD 164/2025 (BOE 10/04/2025, en vigor 10/05/2025): DB-SI modificado y nuevo RSCIEI; uso 'Almacén', trasteros/alquiler."
      ] },
      { kv: [["Código CTE", "Última modificación 23/10/2026"], ["Alcance", "Edificación nueva y existente"]] }
    ]
  },
  {
    id: "cte-ruta", title: "2. Ruta de aplicación del CTE",
    summary: "Cuándo es de obligado cumplimiento y transitoriedad.",
    blocks: [
      { p: "El CTE se aplica a edificios nuevos, ampliaciones, reformas y cambios de uso. Las modificaciones de un DB son de aplicación a las obras con licencia solicitada tras su entrada en vigor, salvo los supuestos de aplicación opcional o transitoria del RD 164/2025." },
      { callout: "RD 164/2025: las modificaciones de DB-SI no aplican a obras con licencia municipal solicitada antes del 10/05/2025 (si comienzan dentro del plazo de la licencia o de 9 meses). Opcional para licencias solicitadas hasta el 10/11/2025. Obligatorio después.", tipo: "norma", title: "Transitoriedad RD 164/2025" }
    ]
  },
  {
    id: "cte-si", title: "3. DB-SI · Seguridad en caso de incendio",
    summary: "Sectores (SI1), riesgo (SI2), ocupación y evacuación (SI3), medios de protección (SI4).",
    blocks: [
      { p: "El DB-SI divide el edificio en sectores de incendio con superficie máxima según el uso. La superficie puede duplicarse con extinción automática. Se clasifican los locales por riesgo (bajo/medio/alto) y se establecen los medios de protección (extintores, BIE, detección, columnas secas)." },
      { table: "cte-si-sectores" },
      { h: "Evacuación (SI3)" },
      { p: "Las distancias máximas de recorrido varían según número de salidas y uso. Salida única: ≤ 25 m (35 m aparcamiento, 50 m casos excepcionales). Varias salidas: ≤ 50 m (75 m exterior bajo riesgo). Los anchos de puerta se calculan como A ≥ P/200 (mínimo 0,80 m; hospitalario 1,05 m)." },
      { table: "cte-si-riesgo" },
      { table: "cte-si-pci" },
      { callout: "Almacén: uso 'Almacén'; 'alquiler de trasteros/almacenes' se trata como Almacén con NRI medio-5 si altura ≤ 3 m, alto si > 3 m (RD 164/2025).", tipo: "norma", title: "Almacén y trasteros" }
    ]
  },
  {
    id: "cte-sua", title: "4. DB-SUA · Seguridad y accesibilidad",
    summary: "Rampas, escaleras, plazas accesibles, aseos, señalización.",
    blocks: [
      { p: "El DB-SUA regula la accesibilidad y el uso del edificio. Pendiente > 4 % se considera rampa; rampa accesible máxima 6 % (longitud ≥ 6 m), 8 % (< 6 m), 10 % (< 3 m); longitud máxima del tramo accesible 9 m; ancho ≥ 1,20 m." },
      { table: "cte-sua-rampa" },
      { h: "Escaleras y accesibilidad" },
      { p: "Escalera general: contracuesta 13–18,5 cm (máx 17,5 cm público), huella ≥ 28 cm, 54 ≤ 2C + H ≤ 70, mínimo 3 escalones por tramo, longitud de tramo máx. 2,25 m (zonas públicas sin ascensor) o 3,20 m. Ancho según ocupación y uso (tabla 4.1)." },
      { table: "cte-sua-plazas" },
      { callout: "Resistencia al deslizamiento: interior seco < 6 % Clase 1, escaleras/interior ≥ 6 % Clase 2, húmedo Clase 3, exterior/piscina/ducha Clase 3 (tabla 1.2).", tipo: "norma", title: "Resistencia al deslizamiento" }
    ]
  },
  {
    id: "cte-he0", title: "5. DB-HE HE0 · Demanda energética",
    summary: "Límites de Cep,nren y Cep,tot por zona climática y uso.",
    blocks: [
      { table: "cte-he0" },
      { p: "Residencial nuevo/ampliación Cep,nren por zona α/A/B/C/D/E: 20/25/28/32/38/43 kWh/m² año. Cep,tot: 40/50/56/64/76/86. Cambios de uso y reformas: límites más laxo. No residencial: base + 8·CFI (nren) / + 9·CFI (tot). Extrapeninsular: ×1,25 (res) / ×1,40 (no res)." },
      { callout: "Límites aplicados independientemente en edificios de uso mixto.", tipo: "info", title: "Uso mixto" }
    ]
  },
  {
    id: "cte-he1-3", title: "6. DB-HE HE1 y HE3 · Envolvente e iluminación",
    summary: "Transmitancias Ulim (HE1) y eficiencia de instalación de iluminación (HE3).",
    blocks: [
      { table: "cte-he1" },
      { p: "HE1 tabla 3.1.1.a: Ulim para muros/suelos aire exterior 0,80/0,70/0,56/0,49/0,41/0,37 (α..E); cubiertas 0,55/0,50/0,44/0,40/0,35/0,33; huecos 3,2/2,7/2,3/2,1/1,8/1,80; puertas 5,7." },
      { table: "cte-he3" },
      { p: "HE3: VEEI límite por uso (administrativo 3,0, aulas 3,5, hospital 4,0, aparcamiento 4,0, hostelería 8,0, hoteles 10,0, > 600 lux 2,5). Potencia máxima: aparcamiento 5 W/m²; otros ≤ 600 lux 10 W/m²; > 600 lux 25 W/m²." }
    ]
  },
  {
    id: "cte-he4-6", title: "7. DB-HE HE4, HE5 y HE6 · Renovables y VE",
    summary: "ACS renovable, contribución fotovoltaica, aparcamiento VE.",
    blocks: [
      { table: "cte-he4" },
      { p: "HE4: ACS renovable mínimo 70 %, reducible a 60 % si demanda < 5.000 l/d. Ámbito: demanda > 100 l/d en nuevo; reforma integral/generación; cambio de uso; extensiones con demanda > 5.000 l/d aumentando > 50 %; piscinas cubiertas nuevas." },
      { table: "cte-he5" },
      { p: "HE5: Pmin = min(P1 = Fpr·S, P2 = 0,1·(0,5·Sc − Soc)); Fpr = 0,005 residencial privada / 0,010 otros. P2 puede ser ≤ 0 → Pmin 0 con justificación." },
      { table: "cte-he6" },
      { p: "HE6: aparcamiento VE. Residencial: conducciones 100 % plazas. No residencial: ≥ 20 % plazas + 1 estación por 40 plazas o fracción; AGE 1 por 20; 1 por cada 5 plazas accesibles (cuenta para el general)." }
    ]
  },
  {
    id: "cte-hs", title: "8. DB-HS · Salud y salubridad",
    summary: "HS3 ventilación, HS4 grifería, HS6 radón.",
    blocks: [
      { table: "cte-hs3" },
      { p: "HS3: CO₂ medio anual < 900 ppm y acumulado > 1.600 ppm < 500.000 ppm·h. Caudal mínimo 1,5 l/s por estancia habitable en desocupación. Extractor cocina ≥ 50 l/s independiente." },
      { table: "cte-hs4" },
      { p: "HS4: caudales de grifería (agua fría / ACS). Ej. ducha 0,20 / 0,10 l/s; lavabo 0,10 / 0,065; inodoro cisterna 0,10 / —." },
      { table: "cte-hs6" },
      { p: "HS6: radón. Nivel referencia 300 Bq/m³. Zona I: barrera o cámara ventilada. Zona II: barrera + contención o depresurización. 1–2× ref → medidas Zona I; >2× ref → Zona II." }
    ]
  },
  {
    id: "cte-se-hr", title: "9. DB-SE y DB-HR (resumen)",
    summary: "Seguridad estructural y habitabilidad (ruido).",
    blocks: [
      { p: "DB-SE: seguridad estructural (cimentación, estructuras, cimentaciones, sótanos). DB-HR: protección frente al ruido (niveles de ruido airborne, impacto, instalaciones). Ambos se verifican con los documentos básicos correspondientes y no se detalla en este asistente." },
      { ul: ["DB-SE: seguridad estructural ante acciones y exposición al fuego.", "DB-HR: niveles de ruido admisibles en viviendas y locales."] }
    ]
  },
  {
    id: "cte-glosario", title: "10. Glosario CTE",
    summary: "Términos clave del Código Técnico.",
    blocks: [
      { kv: [
        ["NRI", "Nivel de Riesgo de Incendio"],
        ["PCI", "Protección contra Incendios"],
        ["VEEI", "Valor de Eficiencia Energética de la Instalación de iluminación"],
        ["Cep", "Demanda energética de calefacción y refrigeración"],
        ["CFI", "Coeficiente de Finamiento Interior (no residencial)"],
        ["S", "Superficie construida (HE5)"],
        ["Sc", "Superficie de techo no transitable (HE5)"],
        ["Soc", "Parte de Sc ocupada por colectores solares (HE5)"],
        ["NRI medio-5 / alto", "Clasificación de almacén según altura de almacenamiento (RD 164/2025)"]
      ] }
    ]
  }
];

const CTE_TABLES = [
  { id: "cte-he0", norma: "DB-HE · HE0", categoria: "HE", titulo: "Límites Cep (kWh/m² año) por zona climática",
    cab: ["Zona", "α", "A", "B", "C", "D", "E"],
    filas: [
      ["Residencial nuevo Cep,nren", "20", "25", "28", "32", "38", "43"],
      ["Residencial reforma Cep,nren", "40", "50", "55", "65", "70", "80"],
      ["Residencial nuevo Cep,tot", "40", "50", "56", "64", "76", "86"],
      ["No res. Cep,nren (base)", "70", "55", "50", "35", "20", "10"],
      ["No res. Cep,tot (base)", "165", "155", "150", "140", "130", "120"]
    ],
    notas: ["No residencial: + 8·CFI (nren) / + 9·CFI (tot). Extrapeninsular: res ×1,25 / ×1,15 (nren/tot); no res ×1,40."] },
  { id: "cte-he1", norma: "DB-HE · HE1 tabla 3.1.1.a", categoria: "HE", titulo: "Transmitancia Ulim (W/m²K) por zona",
    cab: ["Elemento", "α", "A", "B", "C", "D", "E"],
    filas: [
      ["Muros y suelos aire exterior", "0,80", "0,70", "0,56", "0,49", "0,41", "0,37"],
      ["Cubiertas aire exterior", "0,55", "0,50", "0,44", "0,40", "0,35", "0,33"],
      ["Contacto no habitable / terreno", "0,90", "0,80", "0,75", "0,70", "0,65", "0,59"],
      ["Medianerías envolvente (UMD)", "0,90", "0,80", "0,75", "0,70", "0,65", "0,59"],
      ["Huecos (UH)", "3,2", "2,7", "2,3", "2,1", "1,8", "1,80"],
      ["Puertas ≤ 50% vidrio", "5,7", "5,7", "5,7", "5,7", "5,7", "5,7"]
    ],
    notas: ["Escaparates comerciales: UH + 50 %. Reformas: solo elementos sustituidos."] },
  { id: "cte-he3", norma: "DB-HE · HE3 tablas 3.1 y 3.2", categoria: "HE", titulo: "VEEI límite y potencia máxima iluminación",
    cab: ["Uso", "VEEI límite", "Potencia máx. ≤600 lux", "Potencia máx. >600 lux"],
    filas: [
      ["Administrativo", "3,0", "10", "25"],
      ["Aulas y laboratorios", "3,5", "10", "25"],
      ["Hospital habitaciones", "4,0", "10", "25"],
      ["Aparcamiento", "4,0", "5", "25"],
      ["Hostelería y restauración", "8,0", "10", "25"],
      ["Habitaciones hotel", "10,0", "10", "25"],
      ["> 600 lux", "2,5", "10", "25"]
    ],
    notas: ["VEEI = 100·P/(S·Em). Tabla 3.1-HE3 completa en DB-HE."] },
  { id: "cte-he4", norma: "DB-HE · HE4", categoria: "HE", titulo: "Aportación renovable ACS",
    cab: ["Supuesto", "Mínimo renovable"],
    filas: [
      ["General", "70 %"],
      ["Demanda ACS < 5.000 l/d", "60 %"],
      ["Piscinas descubiertas / espacios al aire libre", "100 % renovable o residual"]
    ],
    notas: ["Heat pump: SCOPdhw ≥ 2,5 eléctrico / ≥ 1,15 térmico; preparación ACS ≥ 45 °C."] },
  { id: "cte-he5", norma: "DB-HE · HE5", categoria: "HE", titulo: "Contribución fotovoltaica Pmin",
    cab: ["Parámetro", "Valor"],
    filas: [
      ["Fpr (residencial privada)", "0,005"],
      ["Fpr (otros usos)", "0,010"],
      ["P1 = Fpr · S", "kWp"],
      ["P2 = 0,1 · (0,5·Sc − Soc)", "kWp"],
      ["Pmin", "mín(P1, P2), mínimo 0"]
    ],
    notas: ["S = construida (incl. parking cubierto, excl. exterior común). Sc = techo no transitable. Soc = ocupado por solar térmico."] },
  { id: "cte-he6", norma: "DB-HE · HE6", categoria: "HE", titulo: "Estaciones de recarga VE en aparcamiento",
    cab: ["Uso", "Requisito general", "Estaciones accesibles"],
    filas: [
      ["Residencial privada", "Conducciones 100 % plazas", "1 por cada 5 plazas accesibles"],
      ["No residencial", "≥ 20 % plazas + 1 por 40 plazas", "1 por cada 5 plazas accesibles"],
      ["AGE o ente público", "1 por cada 20 plazas", "Cuenta en el general"]
    ],
    notas: ["Mixto: parking no diferenciado, aplica uso característico. Existente no res. ≤ 20 plazas: excluido."] },
  { id: "cte-hs3", norma: "DB-HS · HS3 tabla 2.1", categoria: "HS", titulo: "Caudales de ventilación (l/s)",
    cab: ["Dormitorios", "Principal", "Otras", "Salón-comedor", "Total mín.", "Humeda"],
    filas: [
      ["0–1", "8", "0", "6", "12", "6"],
      ["2", "8", "4", "8", "24", "7"],
      ["≥ 3", "8", "4", "10", "33", "8"]
    ],
    notas: ["Cocina extractor ≥ 50 l/s independiente. Trasteros/comunes 0,7 l/(s·m²); parking 120 l/(s·plaza)."] },
  { id: "cte-hs4", norma: "DB-HS · HS4", categoria: "HS", titulo: "Caudales grifería (agua fría / ACS, l/s)",
    cab: ["Aparato", "Fría", "ACS"],
    filas: [
      ["Lavamanos", "0,05", "0,03"], ["Lavabo", "0,10", "0,065"], ["Ducha", "0,20", "0,10"],
      ["Bañera ≥1,40 m", "0,30", "0,20"], ["Fregadero doméstico", "0,20", "0,10"],
      ["Inodoro cisterna", "0,10", "—"], ["Fregadero no doméstico", "0,30", "0,20"]
    ],
    notas: ["Presión: grifos 100 kPa; fluxores 150 kPa; máx 500 kPa. ACS 50–65 °C."] },
  { id: "cte-hs6", norma: "DB-HS · HS6", categoria: "HS", titulo: "Radón — niveles de referencia",
    cab: ["Situación", "Medida requerida"],
    filas: [
      ["Zona I", "Barrera o cámara de aire ventilada"],
      ["Zona II", "Barrera + contención ventilada o depresurización"],
      ["1 – 2 × referencia (300 Bq/m³)", "Medidas de Zona I"],
      ["> 2 × referencia", "Medidas de Zona II"]
    ],
    notas: ["Barrera: D < 10⁻¹¹ m²/s, ≥ 2 mm. Cámara: aberturas 10 cm² por metro lineal de perímetro."] },
  { id: "cte-si-sectores", norma: "DB-SI · SI1", categoria: "SI", titulo: "Superficie máxima de sector (m²)",
    cab: ["Uso", "Superficie máx. (m²)"],
    filas: [
      ["Residencial vivienda", "2.500"],
      ["Administrativo", "2.500"],
      ["Comercial general", "2.500"],
      ["Residencial público", "2.500"],
      ["Docente (> 1 planta)", "4.000"],
      ["Hospitalario hospitalización", "1.500"],
      ["Pública concurrencia general", "2.500"],
      ["Almacén", "RSCIEI anexos I–IV"]
    ],
    notas: ["Puede duplicarse con extinción automática (SI1.1.1). Almacén: tabla 1.1 y anexos RSCIEI."] },
  { id: "cte-si-riesgo", norma: "DB-SI · SI2 tabla 2.1", categoria: "SI", titulo: "Riesgo de local (ejemplos)",
    cab: ["Local / parámetro", "Bajo", "Medio", "Alto"],
    filas: [
      ["Talleres/almacenes combustibles (m³)", "≤ 100", "100 < V ≤ 200", "> 200"],
      ["Cocinas (kW)", "≤ 20", "20 < P ≤ 30", "> 30"],
      ["Almacén residuos (S m²)", "5 < S ≤ 15", "15 < S ≤ 30", "> 30"],
      ["Trasteros (S m²)", "50 < S ≤ 100", "100 < S ≤ 500", "> 500"]
    ],
    notas: ["'En todo caso': amoníaca → medio siempre; esterilización → alto siempre."] },
  { id: "cte-si-pci", norma: "DB-SI · SI4", categoria: "SI", titulo: "Medios de protección (PCI) resumen",
    cab: ["Medio", "Criterio general"],
    filas: [
      ["Extintores", "21A-113B, uno cada 15 m"],
      ["BIE", "Zonas de riesgo alto con carga sólida"],
      ["Ascensor de emergencia", "Altura de evacuación > 28 m"],
      ["Hidrantes", "Altura > 28 m (des) o > 6 m (as); o densidad > 1 pers/5 m² y 2.000–10.000 m²"],
      ["Extinción automática", "Superficie > 80 m² (según uso)"]
    ],
    notas: ["Almacén: RSCIEI. Ver tabla 1.1 SI4 por uso."] },
  { id: "cte-sua-rampa", norma: "DB-SUA · Rampas", categoria: "SUA", titulo: "Rampas — pendiente y longitud",
    cab: ["Longitud", "Pendiente máx. accesible", "Longitud máx. tramo"],
    filas: [
      ["< 3 m", "10 %", "< 3 m"],
      ["< 6 m", "8 %", "< 6 m"],
      ["≥ 6 m", "6 %", "9 m"],
      ["General (no accesible)", "12 %", "15 m"]
    ],
    notas: ["Ancho accesible ≥ 1,20 m. Rellano ≥ 1,50 m. Aparcamiento peatonal no accesible: máx. 16 %."] },
  { id: "cte-sua-plazas", norma: "DB-SUA · SUA9", categoria: "SUA", titulo: "Alojamientos y plazas accesibles",
    cab: ["N.º viviendas", "Viviendas accesibles"],
    filas: [
      ["5 – 50", "1"], ["51 – 100", "2"], ["101 – 150", "4"],
      ["151 – 200", "6"], ["> 200", "8 + 1 por cada 50 o fracción"]
    ],
    notas: ["Parking: 1 plaza accesible por cada 33 plazas o fracción. Aseos: ≥ 1 accesible por cada 10 o fracción."] }
];

const CTE_CASES = [
  { id: "cte-c1", categoria: "HE0", tipo: "numeric", titulo: "Demanda energética residencial",
    enunciado: "<p>Vivienda nueva en zona C, electrificación normal. ¿Cuál es el límite Cep,nren?</p>",
    consigna: "<p>Usa el calculador HE0: zona C, residencial, nuevo.</p>",
    campos: [{ id: "cep", label: "Cep,nren (kWh/m² año)", unidad: "kWh/m²año", resp: () => 32, ayuda: "Zona C, residencial nuevo: 32." }],
    pasos: "<p>Tabla HE0: residencial nuevo zona C → Cep,nren = 32 kWh/m² año.</p>", fuente: "DB-HE HE0." },
  { id: "cte-c2", categoria: "HE1", tipo: "numeric", titulo: "Transmitancia muro zona D",
    enunciado: "<p>Muro en contacto con aire exterior en zona D. ¿Cuál es el Ulim?</p>",
    consigna: "<p>Usa el calculador HE1: muro aire exterior, zona D.</p>",
    campos: [{ id: "u", label: "Ulim (W/m²K)", unidad: "W/m²K", resp: () => 0.41, ayuda: "Zona D, muro aire exterior: 0,41." }],
    pasos: "<p>HE1 tabla 3.1.1.a: zona D, muros/suelos aire exterior → 0,41 W/m²K.</p>", fuente: "DB-HE HE1." },
  { id: "cte-c3", categoria: "HE6", tipo: "numeric", titulo: "Estaciones de recarga aparcamiento",
    enunciado: "<p>Aparcamiento no residencial de 120 plazas, de las cuales 6 accesibles. ¿Cuántas estaciones de recarga mínimas?</p>",
    consigna: "<p>Usa el calculador HE6: no residencial, 120 plazas, 6 accesibles.</p>",
    campos: [
      { id: "est", label: "Estaciones mínimas", unidad: "—", resp: () => 24, ayuda: "20 % de 120 = 24; accesibles: ceil(6/5)=2; total = max(24,2)=24." }
    ],
    pasos: "<p>HE6: no residencial ≥ 20 % plazas = 24. Accesibles: 1 por cada 5 = 2. Total = max(24,2) = 24.</p>", fuente: "DB-HE HE6." },
  { id: "cte-c4", categoria: "HS3", tipo: "numeric", titulo: "Caudal ventilación vivienda 2 dormitorios",
    enunciado: "<p>Vivienda de 2 dormitorios. ¿Cuál es el caudal total mínimo de extracción?</p>",
    consigna: "<p>Usa el calculador HS3: 2 dormitorios.</p>",
    campos: [{ id: "caudal", label: "Caudal total mínimo (l/s)", unidad: "l/s", resp: () => 24, ayuda: "2 dormitorios: total mín. 24 l/s." }],
    pasos: "<p>HS3 tabla 2.1: 2 dormitorios → total mínimo 24 l/s.</p>", fuente: "DB-HS HS3." },
  { id: "cte-c5", categoria: "SI", tipo: "choice", titulo: "Duplicación de sector con extinción",
    enunciado: "<p>Sector de uso comercial de 2.500 m² con extinción automática. ¿Cuál es la superficie máxima permitida?</p>",
    opciones: [
      { t: "2.500 m²", ok: false, exp: "Incorrecto: con extinción automática se duplica." },
      { t: "5.000 m²", ok: true, exp: "Correcto: 2.500 × 2 = 5.000 m² (SI1.1.1)." },
      { t: "10.000 m²", ok: false, exp: "Incorrecto: 10.000 m² solo para establecimiento/centro que ocupa todo el edificio con evacuación ≤ 10 m." }
    ],
    pasos: "<p>SI1: superficie máxima comercial 2.500 m², duplicable con extinción automática → 5.000 m².</p>", fuente: "DB-SI SI1." },
  { id: "cte-c6", categoria: "SUA", tipo: "numeric", titulo: "Rampa accesible longitud 5 m",
    enunciado: "<p>Rampa accesible de 5 m de longitud. ¿Cuál es la pendiente máxima admisible?</p>",
    consigna: "<p>Usa el calculador de rampa: longitud 5 m.</p>",
    campos: [{ id: "pend", label: "Pendiente máxima (%)", unidad: "%", resp: () => 8, ayuda: "Longitud < 6 m: pendiente máxima 8 %." }],
    pasos: "<p>SUA: rampa con longitud < 6 m → pendiente máxima 8 %; tramo máx. 6 m.</p>", fuente: "DB-SUA rampas." }
];

const CTE_QUIZ = [
  { q: "¿Cuándo entró en vigor el DB-HE6 (vehículo eléctrico)?", opciones: ["15/06/2022", "16/06/2022", "10/05/2025", "23/10/2026"], ok: 1, exp: "RD 450/2022 publicado 15/06/2022, en vigor 16/06/2022.", ref: "RD 450/2022" },
  { q: "¿Cuál es el Cep,nren límite para vivienda nueva en zona B?", opciones: ["20", "25", "28", "32"], ok: 1, exp: "Zona B, residencial nuevo: 25 kWh/m² año.", ref: "DB-HE HE0" },
  { q: "¿Cuál es la superficie máxima de un sector de oficinas sin extinción automática?", opciones: ["1.500", "2.500", "4.000", "5.000"], ok: 1, exp: "Administrativo: 2.500 m².", ref: "DB-SI SI1" },
  { q: "¿Puede duplicarse la superficie de sector con extinción automática?", opciones: ["Nunca", "Sí, siempre", "Sí, según SI1.1.1", "Solo en viviendas"], ok: 2, exp: "SI1.1.1: la superficie máxima puede duplicarse con extinción automática (regla general).", ref: "DB-SI SI1" },
  { q: "¿Cuál es la pendiente máxima de una rampa accesible de 5 m de longitud?", opciones: ["6 %", "8 %", "10 %", "12 %"], ok: 1, exp: "Longitud < 6 m: pendiente máxima 8 %.", ref: "DB-SUA rampas" },
  { q: "¿Cuántas viviendas accesibles mínimas para 120 viviendas?", opciones: ["2", "4", "6", "8"], ok: 2, exp: "Tabla 1.1 SUA9: 101–150 viviendas → 4 accesibles.", ref: "DB-SUA SUA9" },
  { q: "¿Cuál es el VEEI límite para hostelería y restauración?", opciones: ["3,0", "4,0", "8,0", "10,0"], ok: 2, exp: "Hostelería y restauración: 8,0.", ref: "DB-HE HE3" },
  { q: "¿Cuál es el aporte renovable mínimo de ACS en general (HE4)?", opciones: ["50 %", "60 %", "70 %", "100 %"], ok: 2, exp: "General: 70 %; reducible a 60 % si demanda < 5.000 l/d.", ref: "DB-HE HE4" },
  { q: "¿Cuál es el nivel de referencia de radón en HS6?", opciones: ["100", "200", "300", "400"], ok: 2, exp: "Referencia: 300 Bq/m³.", ref: "DB-HS HS6" },
  { q: "¿Qué distancia máxima de recorrido tiene una salida única en general (SI3)?", opciones: ["15 m", "25 m", "50 m", "75 m"], ok: 1, exp: "Salida única: ≤ 25 m (salvo excepciones).", ref: "DB-SI SI3" }
];

const CTE_CHECKLIST = [
  { grupo: "Ruta de aplicación y transitoriedad", items: [
    "Verificar fecha de solicitud de licencia municipal vs. entrada en vigor de DB-SI (RD 164/2025).",
    "Confirmar aplicabilidad de DB-HE6 (apar parking), DB-SI modificado y RSCIEI."
  ] },
  { grupo: "DB-SI Incendios", items: [
    "Superficie de sector según uso y duplicación con extinción automática.",
    "Riesgo de local según tabla 2.1 (bajo/medio/alto).",
    "Distancias de evacuación y anchos de puerta (A ≥ P/200).",
    "Medios de protección: extintores, BIE, detección, columnas secas."
  ] },
  { grupo: "DB-SUA Accesibilidad", items: [
    "Rampas: pendiente y longitud según tramo; ancho ≥ 1,20 m.",
    "Escaleras: contracuesta, huella, 2C+H, ancho según ocupación.",
    "Plazas accesibles de aparcamiento y viviendas accesibles (tabla 1.1).",
    "Aseos y vestuarios accesibles."
  ] },
  { grupo: "DB-HE Eficiencia energética", items: [
    "Cep,nren y Cep,tot dentro del límite por zona y uso (HE0).",
    "Transmitancias Ulim de envolvente (HE1).",
    "VEEI y potencia de iluminación (HE3).",
    "Aportación renovable ACS (HE4) y fotovoltaica Pmin (HE5).",
    "Estaciones de recarga VE en aparcamiento (HE6)."
  ] },
  { grupo: "DB-HS Salubridad", items: [
    "Caudales de ventilación y CO₂ (HS3).",
    "Caudales de grifería agua fría/ACS (HS4).",
    "Protección radón según zona (HS6)."
  ] }
];

const CTE_NORMAS = [
  { t: "Real Decreto 314/2006 — CTE", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-18975" },
  { t: "Real Decreto 450/2022 — DB-HE6", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2022-9968" },
  { t: "Real Decreto 164/2025 — DB-SI y RSCIEI", u: "https://www.boe.es/buscar/act.php?id=BOE-A-2025-7190" },
  { t: "CTE — código técnico (mivau)", u: "https://www.codigotecnico.org/" }
];
const CTE_NORMAS_UNE = [
  "UNE-EN 12599 — Pruebas de puesta en marcha ventilación",
  "UNE 100012 — Conductos de ventilación",
  "UNE 20.460-6-61 — Verificaciones instalaciones eléctricas",
  "CTE DB-SI, DB-SUA, DB-HE, DB-HS, DB-SE, DB-HR"
];

Object.assign(CTE_CONFIG, {
  guide: CTE_GUIDE,
  tables: CTE_TABLES,
  cases: CTE_CASES,
  quiz: CTE_QUIZ,
  checklist: CTE_CHECKLIST,
  normativa: { fuentes: CTE_NORMAS, normas: CTE_NORMAS_UNE,
    alcance: "<p>Este asistente cubre el CTE (RD 314/2006 y modificaciones). No sustituye al proyecto de edificación ni a los DB detallados.</p>" },
  searchExamples: ["sector", "riesgo", "HE0", "HE4", "rampa", "escalera", "HS3", "radón", "PCI", "evacuación"]
});
