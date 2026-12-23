/* =========================================================================
   rebt-data.js — REBT (RD 842/2002 texto consolidado) e ITC-BT
   Fuentes: BOE-A-2002-18099 (RD 842/2002); RD 1053/2014 (ITC-BT-52);
   RD 298/2021; RD 244/2019; R.D. 2200/1995 (OC).
   Contenido: índice ITC, tensiones, simultaneidad, grupos BT-04, inspecciones
   BT-05, tablas explorables, documentación, normativa y casos/cuestionario.
   ========================================================================= */
"use strict";

const REBT_ID = "rebt";
const REBT_TITLE = "Asistente REBT · RD 842/2002 e ITC-BT";
const REBT_DESC = "Instalaciones eléctricas de baja tensión: previsión de cargas, cuadro general, protecciones, documentación, documentación y normativa.";

/* ---------- Índice ITC-BT ---------- */
const ITCS = [
  ["BT-01","Terminología","Definiciones del reglamento."],
  ["BT-02","Normas de referencia en el REBT","Lista de normas UNE/EN/IEC consideradas conformes (art. 26)."],
  ["BT-03","Empresas instaladoras en baja tensión","Habilitación, categorías, obligaciones y seguro."],
  ["BT-04","Documentación y puesta en servicio","Proyecto vs memoria técnica de diseño, tramitación, certificado de instalación."],
  ["BT-05","Verificaciones e inspecciones","Verificaciones previas (UNE 20.460-6-61), inspección inicial y periódicas por OC, defectos."],
  ["BT-06","Redes aéreas para distribución en baja tensión","Materiales, cálculo mecánico, ejecución e intensidades máximas."],
  ["BT-07","Redes subterráneas para distribución en baja tensión","Cables, ejecución e intensidades máximas admisibles."],
  ["BT-08","Sistemas de conexión del neutro y de las masas","Esquemas TN, TT e IT en redes de distribución."],
  ["BT-09","Instalaciones de alumbrado exterior","Acometidas, cuadros, redes, luminarias, puesta a tierra."],
  ["BT-10","Previsión de cargas para suministros en BT","Grados de electrificación, simultaneidad y cargas mínimas por edificio."],
  ["BT-11","Redes de distribución. Acometidas","Condiciones de las acometidas."],
  ["BT-12","Instalaciones de enlace. Esquemas","Esquemas de enlace entre red e instalación interior."],
  ["BT-13","Instalaciones de enlace. Cajas generales de protección","CGP y cajas de protección y medida."],
  ["BT-14","Instalaciones de enlace. Línea general de alimentación","LGA: definición, instalación y cables."],
  ["BT-15","Instalaciones de enlace. Derivaciones individuales","DI: definición, instalación y cables."],
  ["BT-16","Instalaciones de enlace. Contadores","Ubicación y sistemas de instalación; concentración de contadores."],
  ["BT-17","Dispositivos generales e individuales de mando y protección. ICP","Cuadros, IGA, diferenciales, PIA e interruptor de control de potencia."],
  ["BT-18","Instalaciones de puesta a tierra","Tomas, conductores, bornes, equipotencialidad y resistencia de tierra."],
  ["BT-19","Instalaciones interiores. Prescripciones generales","Conductores, caídas de tensión, intensidades admisibles, subdivisión."],
  ["BT-20","Instalaciones interiores. Sistemas de instalación","Sistemas de instalación y paso a través de elementos constructivos."],
  ["BT-21","Instalaciones interiores. Tubos y canales protectoras","Tubos y canales: materiales, colocación y diámetros."],
  ["BT-22","Instalaciones interiores. Protección contra sobreintensidades","Protección contra sobrecargas y cortocircuitos (UNE 20.460-4-43)."],
  ["BT-23","Instalaciones interiores. Protección contra sobretensiones","Categorías de sobretensiones y medidas de control."],
  ["BT-24","Instalaciones interiores. Protección contra contactos","Contactos directos e indirectos; corte automático; diferenciales."],
  ["BT-25","Instalaciones interiores en viviendas. Circuitos","Número de circuitos, secciones, caídas de tensión y puntos de utilización."],
  ["BT-26","Instalaciones interiores en viviendas. Prescripciones generales","Tensiones, esquema de conexión, cuadro, conductores, ejecución."],
  ["BT-27","Instalaciones interiores en viviendas. Bañera o ducha","Volúmenes 0 a 3 y grados de protección."],
  ["BT-28","Instalaciones en locales de pública concurrencia","Servicios de seguridad, alumbrado de emergencia y prescripciones generales."],
  ["BT-29","Locales con riesgo de incendio o explosión","Clasificación de emplazamientos y equipos (clases I, II, III)."],
  ["BT-30","Instalaciones en locales de características especiales","Húmedos, mojados, corrosión, polvo, temperaturas, baterías, servicio eléctrico."],
  ["BT-31","Piscinas y fuentes","Volúmenes y equipamiento en piscinas, pediluvios y fuentes."],
  ["BT-32","Máquinas de elevación y transporte","Ascensores y similares: protecciones, seccionamiento, aparamenta, tierra."],
  ["BT-33","Instalaciones provisionales y temporales de obras","Obra: seguridad, choques eléctricos, equipos y aparamenta."],
  ["BT-34","Ferias y stands","Protecciones, fuego, altas temperaturas, aparamenta y montaje."],
  ["BT-35","Establecimientos agrícolas y hortícolas","Requisitos generales de instalación."],
  ["BT-36","Instalaciones a muy baja tensión","MBTS y MBTP: requisitos generales y particulares."],
  ["BT-37","Instalaciones a tensiones especiales","Prescripciones particulares."],
  ["BT-38","Quirófanos y salas de intervención","Condiciones generales y de seguridad; receptores."],
  ["BT-39","Cercas eléctricas para ganado","Alimentación y prescripciones particulares."],
  ["BT-40","Instalaciones generadoras de baja tensión","Generadores para consumo propio: conexión, cables, protecciones, tierra."],
  ["BT-41","Caravanas y parques de caravanas","Condiciones generales de instalación."],
  ["BT-42","Puertos y marinas para barcos de recreo","Características generales, protecciones y equipos."],
  ["BT-43","Instalación de receptores. Prescripciones generales","Generalidades para receptores."],
  ["BT-44","Receptores para alumbrado","Luminarias, condiciones de instalación, MBT, rótulos luminosos."],
  ["BT-45","Aparatos de caldeo","Usos doméstico, comercial e industrial."],
  ["BT-46","Cables y folios radiantes en viviendas","Limitaciones, instalación, suelo/techo y control."],
  ["BT-47","Motores","Instalación, conductores, protecciones, arranque, herramientas portátiles."],
  ["BT-48","Transformadores, reactancias, rectificadores, condensadores","Condiciones generales y protección contra sobreintensidad."],
  ["BT-49","Instalaciones eléctricas en muebles","Prescripciones para instalaciones en muebles."],
  ["BT-50","Locales que contienen radiadores para sauna","Prescripciones según UNE 20.460-7-703."],
  ["BT-51","Automatización, gestión técnica de la energía y seguridad en viviendas y edificios","Sistemas KNX y análogos; alimentación MBTS/MBTP (ref. BT-25)."],
  ["BT-52","Infraestructura para la recarga del vehículo eléctrico","Esquemas, prevención de cargas, SAVE, modos de carga 1 a 4."]
];

/* ---------- Art. 4 REBT: clasificación de tensiones ---------- */
const ART4_TENSIONES = [
  ["Muy baja tensión", "Un ≤ 50 V", "Un ≤ 75 V"],
  ["Tensión usual", "50 < Un ≤ 500 V", "75 < Un ≤ 750 V"],
  ["Tensión especial", "500 < Un ≤ 1.000 V", "750 < Un ≤ 1.500 V"]
];
const ART4_NOTAS = ["Frecuencia de red: 50 Hz. Tensiones usuales en CA: 230 V entre fases (trifásica de 3 conductores); 230 V fase-neutro y 400 V entre fases (trifásica de 4 conductores)."];

/* ---------- Art. 10 REBT: suministros complementarios ---------- */
const ART10_SUMINISTROS = [
  ["Socorro", "Mínimo equivalente al 15 % del total contratado para el suministro normal"],
  ["Reserva", "Mínimo del 25 % de la potencia total contratada para el normal; servicio restringido"],
  ["Duplicado", "Capaz de mantener un servicio mayor del 50 % de la potencia total contratada"]
];
const ART10_NOTAS = ["El suministro complementario complementa al normal a efectos de seguridad y continuidad: socorro, reserva o duplicado."];

/* ---------- BT-10: coeficiente de simultaneidad ---------- */
const TABLA_SIMULT = { 1:1,2:2,3:3,4:3.8,5:4.6,6:5.4,7:6.2,8:7,9:7.8,10:8.5,11:9.2,12:9.9,13:10.6,14:11.3,15:11.9,16:12.5,17:13.1,18:13.7,19:14.3,20:14.8,21:15.3 };

/* ---------- BT-17: ICP ---------- */
const ICP_GAMA = [1.5,3,3.5,5,7.5,10,15,20,25,30,35,40,45,50,63];
const ICP_POT = ICP_GAMA.map(i => ({ icp:i, mono230:Math.round(230*i), tri400:Math.round(SQRT3*400*i) }));

/* ---------- BT-25: circuitos ---------- */
const BT25_CIRCUITOS = [
  ["C1 Iluminación","200","0,75","0,5","Base 16 A 2p+T","10","30","1,5","16"],
  ["C2 Tomas de uso general","3.450","0,2","0,25","Base 16 A 2p+T","16","20","2,5","20"],
  ["C3 Cocina y horno","5.400","0,5","0,75","Base 25 A 2p+T","25","2","6","25"],
  ["C4 Lavadora, lavavajillas y termo eléctrico","3.450","0,66","0,75","Base 16 A 2p+T","20","3","4","20"],
  ["C5 Baño y cuarto de cocina","3.450","0,4","0,5","Base 16 A 2p+T","16","6","2,5","20"],
  ["C8 Calefacción","Máx. 5.750 W por circuito","–","–","–","25","–","6","25"],
  ["C9 Aire acondicionado","Máx. 5.750 W por circuito","–","–","–","25","–","6","25"],
  ["C10 Secadora","3.450","1","0,75","Base 16 A 2p+T","16","1","2,5","20"],
  ["C11 Automatización (BT-51)","Máx. 2.300 W por circuito","–","–","–","10","–","1,5","16"],
  ["C13 Recarga VE (BT-52)","Según BT-52","1","1","Según BT-52","Según BT-52","3","2,5","20"]
];
const BT25_NOTAS = [
  "Tensión de referencia 230 V fase-neutro. Sección mínima según instalación de dos conductores y tierra con aislamiento PVC bajo tubo empotrado (BT-19 tabla 1).",
  "C4: cada toma individual puede salirse de 2,5 mm² desde caja de derivación del circuito de 4 mm².",
  "C8/C9: potencia máxima permisible por circuito 5.750 W. C11: máximo 2.300 W. C13: según ITC-BT-52.",
  "Intensidad prevista por circuito: I = n × Ia × Fs × Fu.",
  "Diferencial: como mínimo uno de 30 mA por cada cinco circuitos instalados; C13 con diferencial exclusivo según BT-52.",
  "Automáticos y fusibles no necesarios en C4 si cada aparato tiene circuito independiente con automático de 16 A."
];

/* ---------- BT-27: volúmenes ---------- */
const BT27_VOLUMENES = [
  ["Volumen 0","IPX7","Limitado al necesario para alimentar los aparatos fijos de este volumen","No permitida","Solo aparatos previstos para el volumen 0"],
  ["Volumen 1","IPX4; IPX2 por encima del nivel más alto de difusor fijo; IPX5 en hidromasaje y baños comunes con chorros","Limitado al necesario para alimentar los fijos de volúmenes 0 y 1","No permitida, salvo interruptores MBTS 12 V ca / 30 V cc con fuente fuera de volúmenes 0, 1 y 2","MBTS ≤ 12 V ca / 30 V cc; calentadores, bombas de ducha e hidromasaje con su norma y diferencial ≤ 30 mA"],
  ["Volumen 2","IPX4; IPX2 por encima del nivel más alto de difusor fijo; IPX5 en baños comunes con chorros","Limitado al necesario para alimentar los fijos de volúmenes 0, 1 y 2, y la parte del volumen 3 bajo la bañera o ducha","No permitida, salvo interruptores o bases MBTS con fuente fuera de volúmenes 0, 1 y 2; bloques de afeitadora UNE-EN 60.742 / 61558-2-5","Todos los del volumen 1; luminarias, ventiladores, calefactores con su norma y diferencial ≤ 30 mA"],
  ["Volumen 3","IPX5 en baños comunes con chorros","Limitado al necesario para alimentar los fijos de volúmenes 0, 1, 2 y 3","Bases solo con transformador de aislamiento, MBTS o automático con diferencial ≤ 30 mA","Aparatos solo con transformador de aislamiento, MBTS o diferencial ≤ 30 mA"]
];
const BT27_NOTAS = [
  "Volumen 0: interior de bañera/ducha. Volumen 1: hasta 2,25 m. Volumen 2: 0,60 m alrededor del volumen 1. Volumen 3: 2,4 m adicional alrededor del volumen 2.",
  "MBTS según UNE 20.460-4-41 y BT-36 admite como protección contra contactos directos e indirectos a la vez.",
  "Bañeras y duchas metálicas: aislamiento ≥ 100 kΩ frente a la estructura o conexión equipotencial suplementaria (UNE 20.460-6-61, anexo A).",
  "Equipotencialidad suplementaria: masas, canalizaciones metálicas de agua/gas/calefacción, partes metálicas accesibles de la estructura, en volúmenes 0 a 3.",
  "Bañeras de hidromasaje y cabinas de ducha con circuitos eléctricos: UNE-EN 60.335-2-60; cable H05VV-F; IPX5 en cajas de conexión; sin empalmes salvo cajas IPX5."
];

/* ---------- BT-04: grupos ---------- */
const BT04_GRUPOS = [
  { code:"a", tipo:"Industrias, en general", limite:"P > 20 kW", umbral:20000, base:"ITC-BT-04 · 3.1" },
  { code:"b", tipo:"Locales húmedos, polvorientos o con riesgo de corrosión; bombas de extracción o elevación de agua", limite:"P > 10 kW", umbral:10000, base:"ITC-BT-04 · 3.1" },
  { code:"c", tipo:"Locales mojados; generadores y convertidores; conductores aislados para caldeo (excluidas viviendas)", limite:"P > 10 kW", umbral:10000, base:"ITC-BT-04 · 3.1" },
  { code:"d", tipo:"Temporal para maquinaria de obras en construcción; temporal en locales o emplazamientos abiertos", limite:"P > 50 kW", umbral:50000, base:"ITC-BT-04 · 3.1" },
  { code:"e", tipo:"Edificios destinados principalmente a viviendas, locales comerciales y oficinas, sin pública concurrencia", limite:"P > 100 kW por caja general de protección", umbral:100000, base:"ITC-BT-04 · 3.1" },
  { code:"f", tipo:"Viviendas unifamiliares", limite:"P > 50 kW", umbral:50000, base:"ITC-BT-04 · 3.1" },
  { code:"g", tipo:"Aparcamientos o estacionamientos que requieren ventilación forzada", limite:"Cualquiera que sea su ocupación", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"h", tipo:"Aparcamientos o estacionamientos con ventilación natural", limite:"De más de 5 plazas", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"i", tipo:"Locales de pública concurrencia", límite:"Sin límite", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"j", tipo:"Líneas BT con apoyos comunes con AT; máquinas de elevación y transporte; tensiones especiales; rótulos luminosos (salvo BT-44); cercas eléctricas; redes aéreas o subterráneas de distribución", límite:"Sin límite de potencia", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"k", tipo:"Alumbrado exterior", límite:"P > 5 kW", umbral:5000, base:"ITC-BT-04 · 3.1" },
  { code:"l", tipo:"Locales con riesgo de incendio o explosión, excepto aparcamientos", límite:"Sin límite", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"m", tipo:"Quirófanos y salas de intervención", límite:"Sin límite", umbral:0, base:"ITC-BT-04 · 3.1" },
  { code:"n", tipo:"Piscinas y fuentes", límite:"P > 5 kW", umbral:5000, base:"ITC-BT-04 · 3.1" },
  { code:"z", tipo:"Infraestructuras para la recarga del vehículo eléctrico", límite:"P > 50 kW; en exterior P > 10 kW; cualquier potencia si incluye modo de carga 4", umbral:50000, base:"ITC-BT-04 · 3.1" }
];
const BT04_NOTAS = [
  "P = potencia prevista según ITC-BT-10. Si la instalación está en más de un grupo, se aplica el más exigente.",
  "Ampliaciones y modificaciones: proyecto si superan los límites, si son de importancia, o si en la ampliación se supera el 50 % de la potencia prevista en proyecto anterior.",
  "Todas las demás instalaciones nuevas, ampliaciones o modificaciones: memoria técnica de diseño (BT-04.4).",
  "Grupos i, j, l y m precisan proyecto cualquiera que sea la potencia. El grupo h lo precisa si tiene más de 5 plazas.",
  "Grupo z (recarga VE): proyecto si P > 50 kW, en exterior si P > 10 kW, y en cualquier caso si incluye modo de carga 4."
];

/* ---------- BT-05: inspecciones ---------- */
const BT05_TIPOS = [
  { id:"industrial", label:"Instalación industrial con proyecto y P > 100 kW", base:"ITC-BT-05" },
  { id:"publica", label:"Local de pública concurrencia (ITC-BT-28)", base:"ITC-BT-05" },
  { id:"incendio", label:"Local con riesgo de incendio o explosión clase I (excepto aparcamientos < 25 plazas)", base:"ITC-BT-05" },
  { id:"mojado", label:"Local mojado con P > 25 kW", base:"ITC-BT-05" },
  { id:"piscina", label:"Piscina con P > 10 kW", base:"ITC-BT-05" },
  { id:"quirofano", label:"Quirófano y sala de intervención", base:"ITC-BT-05" },
  { id:"exterior", label:"Alumbrado exterior con P > 5 kW", base:"ITC-BT-05" },
  { id:"ve", label:"Estaciones de recarga VE que requieran proyecto", base:"ITC-BT-05 · BT-52" },
  { id:"viviendas", label:"Comunes de edificio de viviendas (P > 100 kW)", base:"ITC-BT-05" }
];
const BT05_NOTAS = [
  "Inspección inicial: antes de la puesta en servicio, por Organismo de Control.",
  "Inspecciones periódicas: cada 5 años las que precisaron inspección inicial; cada 10 años las comunes de viviendas con P > 100 kW.",
  "Calificación: favorable / condicionada (corrección ≤ 6 meses) / negativa (defecto muy grave → no entra en servicio o se remite a la CCAA).",
  "Verificaciones previas a la puesta en servicio por la empresa instaladora, según UNE 20.460-6-61."
];

/* ---------- BT-18: tierra ---------- */
const BT18_TIERRA = [
  ["Protegido contra la corrosión","Según apartado 3.4","16 mm² cobre / 16 mm² acero galvanizado"],
  ["No protegido contra la corrosión","25 mm² cobre","50 mm² hierro"]
];
const BT18_PROTECCION = [
  ["S ≤ 16","Sp = S"],
  ["16 < S ≤ 35","Sp = 16"],
  ["S > 35","Sp = S/2"]
];
const BT18_RESISTIVIDAD = [
  ["Terrenos pantanosos","de algunas unidades a 30"],
  ["Limo","20 a 100"],
  ["Humus","10 a 150"],
  ["Turba húmeda","5 a 100"],
  ["Arcilla plástica","≈ 50"],
  ["Margas y arcillas compactas","100 a 200"],
  ["Margas del Jurásico","30 a 40"],
  ["Arena arcillosa","50 a 500"],
  ["Arena silícea","200 a 3.000"],
  ["Suelo pedregoso cubierto de césped","300 a 500"],
  ["Suelo pedregoso desnudo","1.500 a 3.000"],
  ["Calizas blandas","100 a 300"],
  ["Calizas compactas","1.000 a 5.000"],
  ["Calizas agrietadas","500 a 1.000"],
  ["Pizarras","50 a 300"],
  ["Roca de mica y cuarzo","800"],
  ["Granitos y gres procedente de alteración","1.500 a 10.000"],
  ["Granito y gres muy alterado","100 a 600"]
];
const BT18_TABLA5 = [
  ["Placa enterrada","R = 0,8 · ρ / P","P = perímetro de la placa (m)"],
  ["Pica vertical","R = ρ / L","L = longitud de la pica (m)"],
  ["Conductor enterrado horizontalmente","R = 2 · ρ / L","L = longitud del conductor (m)"],
  ["Malla (asimilable a placa)","R = 0,8 · ρ / P","P = perímetro de la malla (m)"]
];

/* ---------- UNE 20.460-5-523: intensidades admisibles ---------- */
const ADMISSIBLE_CU = [
  [1.5,13.5],[2.5,18],[4,24],[6,31],[10,42],[16,56],[25,73],[35,89],
  [50,110],[70,139],[95,170],[120,200],[150,230],[185,266],[240,318]
];

/* ---------- BT-52: tablas ---------- */
const BT52_TABLA1 = [
  { key:"10", tension:"230 V", automatico:"10 A", potencia:"2.300 W", estaciones:"1" },
  { key:"16", tension:"230 V", automatico:"16 A", potencia:"3.680 W", estaciones:"1" },
  { key:"20", tension:"230 V", automatico:"20 A", potencia:"4.600 W", estaciones:"1" },
  { key:"32", tension:"230 V", automatico:"32 A", potencia:"7.360 W", estaciones:"1" },
  { key:"40", tension:"230 V", automatico:"40 A", potencia:"9.200 W", estaciones:"1" },
  { key:"16t", tension:"230/400 V", automatico:"16 A", potencia:"11.085 W", estaciones:"de 1 a 3" },
  { key:"20t", tension:"230/400 V", automatico:"20 A", potencia:"13.856 W", estaciones:"de 1 a 4" },
  { key:"32t", tension:"230/400 V", automatico:"32 A", potencia:"22.170 W", estaciones:"de 1 a 6" },
  { key:"40t", tension:"230/400 V", automatico:"40 A", potencia:"27.713 W", estaciones:"de 1 a 8" }
];
const BT52_TABLA2 = [
  { key:"16", tension:"230/400 V", automatico:"16 A", potencia:"11.085 W", estaciones:"3" },
  { key:"32", tension:"230/400 V", automatico:"32 A", potencia:"22.170 W", estaciones:"6" },
  { key:"50", tension:"230/400 V", automatico:"50 A", potencia:"34.641 W", estaciones:"9" },
  { key:"63", tension:"230/400 V", automatico:"63 A", potencia:"43.647 W", estaciones:"12" }
];
const BT52_ESQUEMAS = [
  ["1a / 1b / 1c","Colectivo o troncal con un contador principal en el origen","0,3 con SPL · 1,0 sin SPL"],
  ["2","Individual con un contador común para la vivienda y la estación","1,0"],
  ["3a / 3b","Individual con un contador por cada estación de recarga","1,0"],
  ["4a / 4b","Circuito o circuitos adicionales para la recarga","1,0"]
];

/* ---------- Tablas explorables ---------- */
const TABLAS = [
  { id:"art4", norma:"REBT · Art. 4", categoria:"Referencia", titulo:"Clasificación de tensiones",
    cab:["Clase","Corriente alterna (valor eficaz)","Corriente continua (valor medio aritmético)"],
    filas: ART4_TENSIONES, notas: ART4_NOTAS },
  { id:"art10", norma:"REBT · Art. 10", categoria:"Referencia", titulo:"Suministros complementarios o de seguridad",
    cab:["Tipo","Potencia mínima"], filas: ART10_SUMINISTROS, notas: ART10_NOTAS },
  { id:"bt10-simult", norma:"ITC-BT-10 · Tabla 1", categoria:"Cargas", titulo:"Coeficiente de simultaneidad según número de viviendas",
    cab:["N.º viviendas (n)","Coeficiente"],
    filas: Object.entries(TABLA_SIMULT).map(([n,c])=>[n,String(c)]).concat([["n > 21","15,3 + (n − 21) · 0,5"]]),
    notas:["Carga total de viviendas = potencia media prevista por vivienda × coeficiente de simultaneidad.","Con tarifa nocturna, la simultaneidad es 1 (coeficiente = n.º de viviendas)."] },
  { id:"bt10-cargas", norma:"ITC-BT-10", categoria:"Cargas", titulo:"Cargas mínimas de previsión",
    cab:["Concepto","Valor mínimo"],
    filas:[
      ["Vivienda — electrificación básica","5.750 W a 230 V"],
      ["Vivienda — electrificación elevada","9.200 W a 230 V"],
      ["Locales comerciales / oficinas","100 W/m² y planta; mínimo 3.450 W a 230 V; simultaneidad 1"],
      ["Edificios de concentración de industrias","125 W/m² y planta; mínimo 10.350 W a 230 V; simultaneidad 1"],
      ["Garaje ventilación natural","10 W/m² y planta; mínimo 3.450 W a 230 V; simultaneidad 1"],
      ["Garaje ventilación forzada","20 W/m² y planta; mínimo 3.450 W a 230 V; simultaneidad 1"],
      ["Servicios generales del edificio","Suma de potencias previstas, sin factor de reducción (simultaneidad = 1)"],
      ["Recarga VE en edificios (BT-52)","3.680 W × 10 % de las plazas construidas; luego × factor de simultaneidad (0,3 con SPL; 1,0 sin SPL)"]
    ],
    notas:["Electrificación elevada: previsión superior a la básica, calefacción o A.A. previstas, superficie útil > 160 m², recarga VE en unifamiliar, o combinación."]},
  { id:"bt17-cuadro", norma:"ITC-BT-17", categoria:"Cuadro", titulo:"Cuadros y dispositivos generales e individuales",
    cab:["Prescripción","Valor"],
    filas:[
      ["Envolvente del cuadro","UNE 20.451 y UNE-EN 60.439-3; IP30 (UNE 20.324) e IK07 (UNE-EN 50.102)"],
      ["Caja del ICP","Inmediatamente antes de los demás dispositivos; compartimento independiente y precintable; modelo oficialmente aprobado"],
      ["Composición mínima del cuadro","IGA de corte omnipolar (independiente del ICP) + interruptor diferencial general + PIA por circuito + protección contra sobretensiones si procede (BT-23)"],
      ["Poder de corte del IGA","Suficiente para la intensidad de cortocircuito del punto; 4.500 A como mínimo"],
      ["Altura de colocación","Viviendas: entre 1,4 y 2 m del suelo. Locales comerciales: mínimo 1 m"],
      ["Ubicación en viviendas","Junto a la puerta de entrada; nunca en dormitorios, baños o aseos"],
      ["Selectividad de diferenciales en serie","Aguas arriba: tipo S y ≥ 3 veces la intensidad del de aguas abajo; tiempo de no actuación mayor que el tiempo total de operación del de aguas abajo"]
    ],
    notas:["Gama normalizada de ICP (UNE 20317 / condiciones de suministro): 1,5 · 3 · 3,5 · 5 · 7,5 · 10 · 15 · 20 · 25 · 30 · 35 · 40 · 45 · 50 · 63 A. Para suministros > 63 A: interruptores de intensidad regulable, maxímetros o integradores."]},
  { id:"bt19-caidas", norma:"ITC-BT-19 · 2.2.2", categoria:"Instalaciones", titulo:"Caídas de tensión admisibles",
    cab:["Instalación","Caída de tensión máxima"],
    filas:[
      ["Circuito interior de viviendas","3 % de la tensión nominal"],
      ["Otras instalaciones interiores — alumbrado","3 %"],
      ["Otras instalaciones interiores — resto de usos","5 %"],
      ["Industrial alimentada directamente en AT (origen en salida del transformador)","4,5 % alumbrado; 6,5 % resto de usos"],
      ["Circuito de recarga VE (BT-52)","5 % desde el origen hasta el punto de recarga"]
    ],
    notas:["Se calcula con todos los aparatos susceptibles de funcionar simultáneamente.","La caída puede compensarse entre instalación interior y derivación individual, siendo la total inferior a la suma de los límites."]},
  { id:"bt22-sobreint", norma:"ITC-BT-22", categoria:"Protecciones", titulo:"Protección contra sobreintensidades",
    cab:["Concepto","Prescripción"],
    filas:[
      ["Protección contra sobrecargas","La intensidad admisible del conductor ha de quedar garantizada por el dispositivo de protección (automático de corte omnipolar con curva térmica, o fusibles calibrados)"],
      ["Protección contra cortocircuitos","Dispositivo en el origen de todo circuito, con capacidad de corte acorde a la intensidad de cortocircuito del punto; en circuitos derivados, un solo dispositivo general puede asegurar el cortocircuito de todos"],
      ["Norma de referencia","UNE 20.460-4-43 (apartados 432 a 436)"]
    ],
    notas:["Sobreintensidades motivadas por: sobrecargas, cortocircuitos y descargas atmosféricas."]},
  { id:"bt24-corte", norma:"ITC-BT-24 · 4.1", categoria:"Protecciones", titulo:"Corte automático por contactos indirectos",
    cab:["Esquema","Condición","Tiempo máximo (tabla 1, por U0)"],
    filas:[
      ["TN","Zs × Ia ≤ U0","230 V → 0,4 s · 400 V → 0,2 s · > 400 V → 0,1 s"],
      ["TT","RA × Ia ≤ U (50 V; 24 V en local conductor)","Idéntica tabla; dispositivos: diferencial-residual, o máxima corriente si RA muy baja"],
      ["IT","2 × Zs × Ia ≤ U (neutro no distribuido) ó 2 × Zs′ × Ia ≤ U0 (neutro distribuido)","Segunda defecto: igual tabla; hasta 5 s en casos especiales (UNE 20.460-4-41)"]
    ],
    notas:["U0 = tensión nominal fase-tierra. Zs = impedancia de bucle de defecto. Ia = corriente que asegura el corte (o la diferencial-residual asignada).","Tensión límite convencional: 50 V (24 V en alumbrado público, BT-09).","En TN-C no se usarán diferenciales; en TN-C-S no se usa CPN aguas abajo del diferencial (conexión a tierra aguas arriba).","Protección complementaria contra contactos directos: diferencial-residual ≤ 30 mA (clase A si hay corrientes diferenciales no senoidales)."]},
  { id:"bt18-tierra", norma:"ITC-BT-18", categoria:"Tierra", titulo:"Puesta a tierra: secciones y resistencia",
    cab:["Elemento","Prescripción"],
    filas:[
      ["Conductores de tierra enterrados (tabla 1)","Protegidos contra corrosión: según 3.4 / 16 mm² cobre o 16 mm² acero galvanizado. Sin proteger: 25 mm² cobre / 50 mm² hierro"],
      ["Conductor de protección (tabla 2)","S ≤ 16 → Sp = S · 16 < S ≤ 35 → Sp = 16 · S > 35 → Sp = S/2 (mismo material; si no, conductividad equivalente)"],
      ["Mínimos de conductor de protección","Cobre ≥ 2,5 mm² con protección mecánica; ≥ 4 mm² sin ella"],
      ["Equipotencialidad principal","≥ mitad de la sección del conductor de protección mayor, mínimo 6 mm² (2,5 mm² si es cobre)"],
      ["Enterramiento","Profundidad nunca inferior a 0,50 m"],
      ["Resistencia de la toma","Que ninguna masa supere 24 V (local conductor) o 50 V (resto) de tensión de contacto; si no, corte rápido por dispositivos adecuados"],
      ["CPN (PEN)","Combinación protección+neutro solo en TN con sección ≥ 10 mm² cobre/aluminio y sin diferencial en la parte común; CPN concéntrico mínimo 4 mm² cobre con conexiones duplicadas"]
    ],
    notas:["Ningún aparato se intercalará en el conductor de protección. Las canalizaciones metálicas de otros servicios no se usarán como tomas de tierra."]},
  { id:"bt25-circuitos", norma:"ITC-BT-25 · Tabla 1", categoria:"Viviendas", titulo:"Características eléctricas de los circuitos de viviendas",
    cab:["Circuito","Potencia prevista por toma (W)","Fs","Fu","Tipo de toma","Automático (A)","Máx. puntos por circuito","Sección mínima (mm²)","Tubo (mm)"],
    filas: BT25_CIRCUITOS, notas: BT25_NOTAS },
  { id:"bt27-volumenes", norma:"ITC-BT-27 · Tabla 1", categoria:"Viviendas", titulo:"Grados de protección por volumen (bañera y ducha)",
    cab:["Volumen","Grado de protección del cableado","Mecanismos","Otros aparatos fijos"],
    filas: BT27_VOLUMENES, notas: BT27_NOTAS },
  { id:"bt04-proyecto", norma:"ITC-BT-04 · 3.1", categoria:"Documentación", titulo:"Instalaciones que precisan proyecto",
    cab:["Grupo","Tipo de instalación","Límite"],
    filas: BT04_GRUPOS.map((g)=>[g.code,g.tipo,g.limite]),
    notas: BT04_NOTAS },
  { id:"bt05-inspeccion", norma:"ITC-BT-05", categoria:"Inspecciones", titulo:"Inspecciones iniciales y periódicas",
    cab:["Tipo","Sujetas","Periodo / plazo"],
    filas:[
      ["Inicial (antes de la puesta en servicio, por OC)",BT05_TIPOS.map((x)=>x.label).join("; "),"Una vez"],
      ["Periódica","Instalaciones que precisaron inspección inicial","Cada 5 años"],
      ["Periódica","Comunes de edificios de viviendas con potencia total instalada > 100 kW","Cada 10 años"]
    ],
    notas: BT05_NOTAS },
  { id:"bt52-t1", norma:"ITC-BT-52 · Tabla 1", categoria:"Recarga VE", titulo:"Escalones normalizados — vivienda unifamiliar (circuito C13)",
    cab:["Tensión nominal","Automático en origen","Potencia instalada","Estaciones por circuito"],
    filas: BT52_TABLA1.map((r)=>[r.tension,r.automatico,r.potencia,r.estaciones]),
    notas:["C13 monofásico: potencia instalada no superior a 9.200 W (evitar desequilibrios).","En circuito trifásico con estaciones monofásicas: reparto equilibrado entre fases; número máximo calculado para estaciones de 3.680 W unitarias."]},
  { id:"bt52-t2", norma:"ITC-BT-52 · Tabla 2", categoria:"Recarga VE", titulo:"Escalones normalizados — circuitos de recarga colectivos trifásicos",
    cab:["Tensión nominal","Automático en origen","Potencia instalada","N.º máximo estaciones"],
    filas: BT52_TABLA2.map((r)=>[r.tension,r.automatico,r.potencia,r.estaciones]),
    notas:["Número máximo calculado para estaciones monofásicas de 3.680 W unitarias; el proyectista puede ampliarlo o reducirlo justificando otra potencia unitaria."]},
  { id:"bt52-esquemas", norma:"ITC-BT-52 · 3", categoria:"Recarga VE", titulo:"Esquemas de instalación para recarga de VE",
    cab:["Esquema","Descripción","Simultaneidad con el resto"],
    filas: BT52_ESQUEMAS,
    notas:["Prioridad 1a/1b/1c: módulos de reserva de la centralización existente, luego ampliación, luego centralización nueva.","Preinstalación: conducciones por vías principales y centralización con módulos de reserva para al menos el 20 % de plazas no asociadas a vivienda y, en todo caso, un módulo mínimo."]},
  { id:"bt18-resist", norma:"ITC-BT-18 · Tabla 3 y 5", categoria:"Tierra", titulo:"Resistividad del terreno y fórmulas de resistencia de tierra",
    cab:["Terreno","Resistividad (Ω·m)"],
    filas: BT18_RESISTIVIDAD,
    notas:[
      "Tabla 4 — valores medios: terrenos cultivables y fértiles, terraplenes compactos y húmedos: 50 Ω·m; terraplenes cultivables poco fértiles y otros terraplenes: 500 Ω·m; suelos pedregosos desnudos, arenas secas permeables: 3.000 Ω·m.",
      "Tabla 5 — fórmulas orientativas: placa enterrada R = 0,8·ρ/P; pica vertical R = ρ/L; conductor enterrado horizontalmente R = 2·ρ/L; malla asimilable a placa R = 0,8·ρ/P.",
      "Para TT la condición es RA × Ia ≤ 50 V (24 V en local conductor). Medir R in situ; las fórmulas son orientativas."
    ]},
  { id:"une523", norma:"UNE 20.460-5-523", categoria:"UNE", titulo:"Intensidades admisibles orientativas (Cu, PVC 70 °C, circuito único, 30 °C ambiente)",
    cab:["Sección (mm²)","Intensidad admisible (A)"],
    filas: ADMISSIBLE_CU.map(([s,a])=>[String(s),String(a)]),
    notas:["Valores orientativos. Para aluminio, multiplicar aproximadamente por 0,76 para la misma sección.","La intensidad admisible real depende del método de instalación, agrupamiento, temperatura ambiente y del tipo de aislamiento (UNE 20.460-5-523 y anexo nacional)."]}
];

/* ---------- Documentación mínima ---------- */
const DOC_GRUPOS = [
  {
    grupo:"A. Documentación técnica (ITC-BT-04)",
    items:[
      "Proyecto o memoria técnica de diseño, según grupo y potencia (BT-04.3 y 4).",
      "Datos de la MTD: propietario, firmante y competencia, emplazamiento, uso, receptores y potencia, cálculos de LGA/DI/líneas secundarias, esquema unifilar, croquis de trazado.",
      "Dirección de obra por técnico titulado competente si la instalación precisó proyecto.",
      "En recarga VE: documentación técnica con el esquema de conexión elegido (1a/1b/1c, 2, 3a/3b, 4a/4b)."
    ]
  },
  {
    grupo:"B. Ejecución y puesta en servicio (BT-04.5)",
    items:[
      "Ejecución por empresa instaladora en baja tensión habilitada (ITC-BT-03).",
      "Verificaciones previas a la puesta en servicio según UNE 20.460-6-61.",
      "Certificado de instalación suscrito por instalador en baja tensión, con anexo de información al usuario.",
      "Certificado de dirección de obra firmado por técnico titulado competente (si hubo proyecto).",
      "Certificado de inspección inicial del Organismo de Control, si procede (BT-05).",
      "Presentación ante el órgano competente de la CCAA para su inscripción en el registro.",
      "Copia diligenciada para la propiedad y entrega de otra a la compañía eléctrica (requisito para el suministro)."
    ]
  },
  {
    grupo:"C. Inspecciones y mantenimiento (BT-05 y art. 20)",
    items:[
      "Inspección inicial por OC cuando la instalación esté en el listado del BT-05.4.1.",
      "Inspecciones periódicas cada 5 años (instalaciones con inspección inicial) y cada 10 años (comunes de viviendas > 100 kW).",
      "Corrección de defectos graves en el plazo máximo de 6 meses.",
      "Mantenimiento de la instalación por el titular (art. 20 REBT).",
      "Revisión de las tomas de tierra (BT-18.12)."
    ]
  },
  {
    grupo:"D. Protecciones y verificaciones de obra",
    items:[
      "Comprobación de Zs × Ia ≤ U0 (TN/IT) o RA × Ia ≤ U (TT) en cada circuito.",
      "Diferenciales de 30 mA en tomas de corriente y circuitos de alumbrado que corresponda; clase A donde haya electrónica de potencia o recarga VE.",
      "Verificación de caídas de tensión: 3 % viviendas; 3 % alumbrado / 5 % resto; 5 % recarga VE.",
      "Ensayo de aislamiento y rigidez dieléctrica (BT-19.2.9) y verificación de continuidad de conductores de protección.",
      "Cartel en zona de recarga: prohibida la recarga de baterías con desprendimiento de gases (BT-52)."
    ]
  }
];

/* ---------- Normativa ---------- */
const NORMAS = [
  { t:"Real Decreto 842/2002 — REBT (texto consolidado BOE)", u:"https://boe.es/buscar/act.php?id=BOE-A-2002-18099" },
  { t:"REBT e ITC — texto consolidado en PDF (código BOE)", u:"https://boe.es/biblioteca_juridica/codigos/pdf/326_Reglamento_electrotecnico_para_baja_tension_e_ITC.pdf" },
  { t:"Real Decreto 1053/2014 — añade ITC-BT-52 (recarga VE)", u:"https://www.boe.es/buscar/act.php?id=BOE-A-2014-13681" },
  { t:"Real Decreto 298/2021 — modificación del ámbito (art. 2)", u:"https://boe.es/buscar/act.php?id=BOE-A-2021-6879" },
  { t:"Real Decreto 244/2019 — autoconsumo (ref. BT-40)", u:"https://www.boe.es/buscar/act.php?id=BOE-A-2019-5089" },
  { t:"Real Decreto 2200/1995 — Infraestructura para la Calidad y la Seguridad Industrial (OC)", u:"https://boe.es/buscar/act.php?id=BOE-A-1995-27103" }
];
const NORMAS_UNE = [
  "UNE 20.460-6-61 — Verificaciones de instalaciones eléctricas de baja tensión",
  "UNE 20.460-4-41 — Protección contra choques eléctricos",
  "UNE 20.460-4-43 — Protección contra sobreintensidades",
  "UNE 20.460-5-523 — Intensidades admisibles de cables",
  "UNE 20.460-5-54 — Puestas a tierra y conductores de protección",
  "UNE 20.324 — Grados de protección IP / IK",
  "UNE 20.451 y UNE-EN 60.439-3 — Envolventes de cuadros",
  "UNE-EN 61008 / 61009 / 62423 — Interruptores diferenciales (tipos A, B, F)",
  "UNE-EN 60.335-2-60 — Aparatos para bañeras de hidromasaje",
  "UNE-EN 61558-2-5 y UNE-EN 60.742 — Bloques de alimentación de afeitadoras"
];

/* =========================================================================
   GUÍA DE CONTENIDO REBT
   ========================================================================= */
const REBT_GUIDE = [
  {
    id:"rebt-intro", title:"1. ¿Qué es el REBT y cómo se usa este asistente",
    summary:"Marco normativo del REBT, vigencia y qué cubre cada bloque de esta guía.",
    blocks:[
      { p:"El <strong>REBT</strong> (Real Decreto 842/2002) regula las instalaciones eléctricas de baja tensión en España. Está compuesto por instrucciones técnicas complementarias (ITC-BT-01 a BT-52) que definen prescripciones técnicas detalladas. Este asistente recoge cálculos y comprobaciones del trabajo práctico: previsión de cargas (BT-10), cuadro general (BT-17/BT-25), protecciones y puesta a tierra (BT-24/BT-18), documentación (BT-04), inspecciones (BT-05), bañera/ducha (BT-27) e infraestructura de recarga VE (BT-52)." },
      { callout:"Todos los cálculos se ejecutan en tu navegador. No se envían datos a ningún servidor y no se necesita clave de API. Es una herramienta de apoyo personal, no un sustituto del proyecto o memoria firmados por técnico competente.", tipo:"warn", title:"Límites del asistente" },
      { ul:["RD 842/2002 texto consolidado (actualizado 03/09/2025).","ITC-BT-01 a BT-52, con énfasis en BT-10, BT-17, BT-18, BT-19, BT-24, BT-25, BT-27, BT-04, BT-05 y BT-52.","Consulta siempre el texto consolidado vigente en el BOE."] },
      { kv:[["Norma principal","RD 842/2002 · BOE-A-2002-18099"],["Recarga VE","ITC-BT-52 · RD 1053/2014"],["Tensión de red","230/400 V, 50 Hz"],["Límite tensión de contacto","50 V (24 V local conductor)"]] }
    ]
  },
  {
    id:"rebt-tensiones", title:"2. Tensiones y suministros",
    summary:"Clasificación de tensiones (art. 4) y suministros complementarios (art. 10).",
    blocks:[
      { table:"art4" },
      { table:"art10" },
      { p:"Tensiones usuales en CA: 230 V entre fases en trifásica de 3 conductores; 230 V fase-neutro y 400 V entre fases en trifásica de 4 conductores. Los suministro monofásicos pueden admitir receptores monofásicos ≤ 5.750 W hasta 14.490 W a 230 V si la distribuidora lo permite." }
    ]
  },
  {
    id:"rebt-cargas", title:"3. Previsión de cargas (ITC-BT-10)",
    summary:"Cómo calcular la potencia prevista de un edificio de viviendas con locales, garaje y recarga VE.",
    blocks:[
      { h:"Grados de electrificación y cargas mínimas" },
      { p:"El grado de electrificación define la potencia prevista por vivienda: electrificación básica 5.750 W; elevada 9.200 W (inferiores a 160 m² sin calefacción ni recarga; superior, calefacción/A.A., recarga unifamiliar o combinación). Los locales comerciales/oficinas se prevén a 100 W/m² con mínimo 3.450 W; el garaje a 10 W/m² (ventilación natural) o 20 W/m² (forzada), mínimo 3.450 W." },
      { h:"Coeficiente de simultaneidad" },
      { p:"La carga de viviendas se multiplica por el coeficiente de simultaneidad de la tabla 1 de BT-10 (de 1 para n=1 hasta 15,3 para n=21; si n>21, 15,3 + (n−21)·0,5). Con tarifa nocturna el coeficiente es n (simultaneidad 1). Servicios generales, garaje y locales se suman con simultaneidad 1." },
      { h:"Recarga VE (BT-10.5.2 y BT-52)" },
      { p:"Se prevé 3.680 W × 10 % de las plazas de aparcamiento construidas, y luego se aplica el factor de simultaneidad del esquema: 0,3 con SPL (sistema de protección de la línea general de alimentación) y 1,0 sin SPL." },
      { callout:"La potencia unitaria de la estación no entra en el cálculo reglamentario de previsión de cargas; el 10 % se aplica al número de plazas, no a la potencia instalada de cada punto.", tipo:"norma", title:"Nota importante" },
      { example:{ title:"Carga VE con SPL", body:"40 plazas construidas con SPL. Bruto = 3.680 × 10 % × 40 = 14.720 W. Aplicada = 14.720 × 0,3 = 4.416 W. Sin SPL serían 14.720 W.", result:"4.416 W (con SPL) vs 14.720 W (sin SPL)" } }
    ]
  },
  {
    id:"rebt-cuadro", title:"4. Cuadro general (ITC-BT-17 y BT-25)",
    summary:"IGA, ICP, diferenciales y circuitos del cuadro general.",
    blocks:[
      { h:"Dispositivos generales" },
      { p:"El IGA debe tener poder de corte suficiente (4.500 A mínimo) e ser independiente del ICP. El ICP se elige en la gama normalizada ≥ intensidad de diseño; por encima de 63 A se usan interruptores regulables, maxímetros o integradores. La altura del cuadro en viviendas: entre 1,4 y 2 m, junto a la puerta de entrada." },
      { h:"Diferenciales" },
      { p:"Como mínimo un diferencial de 30 mA por cada cinco circuitos; intensidad asignada ≥ IGA; clase A cuando haya electrónica de potencia o recarga VE. C13 lleva diferencial exclusivo (BT-52)." },
      { h:"Circuitos de la vivienda (tabla 1 BT-25)" },
      { table:"bt25-circuitos" },
      { p:"Intensidad prevista por circuito: I = n × Ia × Fs × Fu. C8 y C9 tienen potencia máxima 5.750 W por circuito; C13, según BT-52." },
      { table:"bt17-cuadro" }
    ]
  },
  {
    id:"rebt-protecciones", title:"5. Protecciones y puesta a tierra (ITC-BT-24 y BT-18)",
    summary:"Corte automático, límites de tensión de contacto y resistencia de tierra.",
    blocks:[
      { table:"bt24-corte" },
      { h:"Comprobación de corte" },
      { p:"TN: Zs × Ia ≤ U0. TT: RA × Ia ≤ 50 V (24 V en local conductor). IT: 2 × Zs × Ia ≤ U (neutro no distribuido) o 2 × Zs′ × Ia ≤ U0 (neutro distribuido). Tiempos máximos: 230 V → 0,4 s; 400 V → 0,2 s; > 400 V → 0,1 s." },
      { table:"bt18-tierra" },
      { h:"Resistencia de tierra y conductores de protección" },
      { p:"Fórmulas orientativas BT-18 tabla 5: placa/malla R = 0,8ρ/P; pica vertical R = ρ/L; horizontal R = 2ρ/L. El conductor de protección: S ≤ 16 → Sp = S; 16 < S ≤ 35 → Sp = 16; S > 35 → Sp = S/2. Enterramiento ≥ 0,50 m. Equipotencialidad principal ≥ mitad del conductor de protección mayor, mínimo 6 mm² (2,5 mm² cobre)." },
      { table:"bt18-resist" }
    ]
  },
  {
    id:"rebt-banera", title:"6. Locales con bañera o ducha (ITC-BT-27)",
    summary:"Volúmenes 0 a 3 y grados de protección IP.",
    blocks:[
      { p:"Cuatro volúmenes de seguridad. Volumen 0: interior de bañera/ducha. Volumen 1: hasta 2,25 m sobre el suelo y espacio por debajo de la bañera accesible sin herramienta. Volumen 2: 0,60 m alrededor del volumen 1 y hasta 2,25 m (o 3 m si el techo es más bajo). Volumen 3: 2,4 m adicional alrededor del volumen 2." },
      { table:"bt27-volumenes" },
      { h:"Prescripciones de seguridad" },
      { ul:["Equipotencialidad suplementaria en volúmenes 0 a 3 (masas, canalizaciones metálicas, partes metálicas de la estructura).","Bañeras y duchas metálicas: aislamiento ≥ 100 kΩ o equipotencialidad suplementaria.","Diferencial ≤ 30 mA para calentadores, bombas de ducha, hidromasaje y aparatos fijos en volumen 2 y 3."] },
      { callout:"Los falsos techos y las mamparas no se consideran barreras para separar volúmenes.", tipo:"warn", title:"Atención" }
    ]
  },
  {
    id:"rebt-ve", title:"7. Infraestructura de recarga VE (ITC-BT-52)",
    summary:"Esquemas de instalación, tabla de escalones y prescripciones de seguridad.",
    blocks:[
      { h:"Esquemas" },
      { table:"bt52-esquemas" },
      { h:"Escalones normalizados" },
      { table:"bt52-t1" },
      { table:"bt52-t2" },
      { h:"Seguridad y ejecución" },
      { ul:["Esquema TN solo en variante TN-S. Cada punto de conexión protegido individualmente con diferencial-residual ≤ 30 mA de clase A.","Caída de tensión máxima del 5 % desde el origen hasta el punto de recarga. Sección mínima 2,5 mm² cobre (4 mm² aluminio si no es vivienda ni aparcamiento colectivo de edificio de viviendas).","Preinstalación: conducciones desde la centralización y módulos de reserva para al menos el 20 % de plazas no asociadas a vivienda (al menos un módulo)."]},
      { callout:"Cada estación de recarga tiene su circuito dedicado, sin otros usos salvo consumos auxiliares de la propia estación; diferencial exclusivo de clase A (C13, BT-25).", tipo:"norma", title:"BT-52" }
    ]
  },
  {
    id:"rebt-documental", title:"8. Documentación y clasificación (ITC-BT-04 y BT-05)",
    summary:"¿Proyecto o memoria técnica de diseño? Inspecciones iniciales y periódicas.",
    blocks:[
      { table:"bt04-proyecto" },
      { h:"Inspecciones (BT-05)" },
      { table:"bt05-inspeccion" },
      { ul: BT05_NOTAS }
    ]
  },
  {
    id:"rebt-glosario", title:"9. Glosario de siglas",
    summary:"Abreviaturas usadas en el REBT y en este asistente.",
    blocks:[
      { kv:[
        ["IGA","Interruptor general automático"],
        ["ICP","Interruptor de control de potencia"],
        ["PIA","Protección individual automática (por circuito)"],
        ["CPN/PEN","Conductor de protección y neutro combinado"],
        ["TT / TN / IT","Esquemas de conexión del neutro y de las masas"],
        ["SPL","Sistema de protección de la línea general de alimentación"],
        ["SAVE","Sistema de alimentación específico de vehículo eléctrico"],
        ["VE / VRE","Vehículo eléctrico"],
        ["OC","Organismo de Control de la industria"],
        ["MTD","Memoria técnica de diseño"],
        ["LGA","Línea general de alimentación"],
        ["DI","Derivación individual"]
      ]}
    ]
  }
];

/* =========================================================================
   CASOS CORREGIDOS REBT
   ========================================================================= */
const REBT_CASES = [
  {
    id:"rebt-c1", categoria:"Cargas", tipo:"numeric", titulo:"Carga de edificio de viviendas con garaje y VE",
    enunciado:"<p>Edificio de 12 viviendas con potencia prevista 5.750 W cada una, servicios generales 8.000 W, locales comerciales 120 m², garaje de 300 m² con ventilación forzada y 40 plazas de recarga VE con SPL. Calcular la carga total prevista y el ICP/IGA.</p>",
    consigna:"<p>Introduce los datos en el calculador de cargas y anota: carga total, intensidad de diseño (trifásico), ICP y IGA.</p>",
    campos:[
      { id:"total", label:"Carga total prevista (W)", unidad:"W", resp: () =>12*5750*9.9+8000+12000+6000+11040, ayuda:"Simultaneidad n=12 → 9,9; locales 100 W/m²=12.000 W; garaje forzado 20 W/m²=6.000 W; VE 3.680×0,10×40×0,3=4.416 W." },
      { id:"i", label:"Intensidad de diseño (A)", unidad:"A trifásico", resp: () =>Math.round((12*5750*9.2+8000+12000+6000+11040)/(SQRT3*400)*100)/100 },
      { id:"icp", label:"ICP (A)", unidad:"A", resp: () =>35 },
      { id:"iga", label:"IGA (A)", unidad:"A", resp: () =>80 }
    ],
    pasos:"<p><strong>Cálculo.</strong> Viviendas: 12 × 5.750 × 9,2 = 634.800 W. Servicios: 8.000 W. Locales: 120 × 100 = 12.000 W. Garaje forzado: 300 × 20 = 6.000 W. VE: 3.680 × 0,10 × 40 × 0,3 = 4.416 W. Total = 665.216 W. Trifásico: I = 665.216 / (√3·400) ≈ 959,3 A. ICP normalizado ≥ 959,3 A → fuera de gama ICP (max 63 A): usar interruptor regulable/maxímetro; IGA siguiente ≥ 959,3 A → 1.000 A.</p>",
    fuente:"ITC-BT-10 · tabla 1; BT-17; IGA_GAMA."
  },
  {
    id:"rebt-c2", categoria:"Protecciones", tipo:"numeric", titulo:"Corte automático en esquema TT",
    enunciado:"<p>Instalación en esquema TT, U0 = 230 V, RA = 120 Ω, diferencial asignado Ia = 40 A. ¿Cumple la condición de corte automático?</p>",
    consigna:"<p>Comprueba RA × Ia frente al límite de tensión de contacto.</p>",
    campos:[
      { id:"valor", label:"RA × Ia (V)", unidad:"V", resp: () =>120*40 },
      { id:"limite", label:"Límite de tensión de contacto (V)", unidad:"V", resp: () =>50 },
      { id:"cumple", label:"¿Cumple? (1 = sí, 0 = no)", unidad:"—", resp: () => 0 }
    ],
    pasos:"<p>RA × Ia = 120 × 40 = 4.800 V ≫ 50 V. No cumple. En TT la tensión de contacto debe quedar ≤ 50 V (24 V en local conductor). Soluciones: reducir RA con más/better electrodos de tierra, aumentar Ia con diferencial de menor sensibilidad, o acortar el circuito/aumentar sección.</p>",
    fuente:"ITC-BT-24 · 4.1; BT-18."
  },
  {
    id:"rebt-c3", categoria:"Documentación", tipo:"numeric", titulo:"Proyecto o memoria para recarga VE",
    enunciado:"<p>Instalación de recarga VE en aparcamiento interior de edificio de viviendas, P = 45 kW, sin modo de carga 4. ¿Precisa proyecto?</p>",
    consigna:"<p>Selecciona grupo z en el clasificador documental e indica si precisa proyecto.</p>",
    campos:[
      { id:"grupo", label:"Grupo BT-04", unidad:"—", resp: () =>"z" },
      { id:"proy", label:"¿Precisa proyecto? (1 = sí, 0 = no)", unidad:"—", resp: () => 0 }
    ],
    pasos:"<p>Grupo z: P = 45 kW ≤ 50 kW, instalación interior y sin modo de carga 4 → no precisa proyecto, sino memoria técnica de diseño. Si fuera exterior y P > 10 kW, o incluyera modo de carga 4, sí precisaría proyecto.</p>",
    fuente:"ITC-BT-04 · 3.1, grupo z."
  },
  {
    id:"rebt-c4", categoria:"Viviendas", tipo:"numeric", titulo:"Volumen y grado de protección en baño",
    enunciado:"<p>En un cuarto de baño con bañera, se quiere instalar un punto de luz a 2,1 m de altura y 0,5 m lateralmente del borde de la bañera. ¿En qué volumen está y qué IP mínimo necesita el cableado?</p>",
    consigna:"<p>Identifica el volumen y el grado de protección del cableado.</p>",
    campos:[
      { id:"vol", label:"Volumen", unidad:"—", resp: () =>2 },
      { id:"ip", label:"IP del cableado", unidad:"—", resp: () =>"IPX4" }
    ],
    pasos:"<p>El punto está dentro del volumen 2 (0,60 m alrededor del volumen 1, hasta 2,25 m de altura). Según tabla 1 de BT-27, cableado en volumen 2: IPX4.</p>",
    fuente:"ITC-BT-27 · tabla 1."
  },
  {
    id:"rebt-c5", categoria:"Escalones", tipo:"numeric", titulo:"Escalón de recarga en vivienda unifamiliar",
    enunciado:"<p>Vivienda unifamiliar con interruptor automático de origen 32 A monofásico 230 V. ¿Cuál es la potencia instalada normalizada y cuántas estaciones por circuito?</p>",
    consigna:"<p>Consulta la tabla 1 de BT-52.</p>",
    campos:[
      { id:"pot", label:"Potencia instalada (W)", unidad:"W", resp: () =>7360 },
      { id:"est", label:"Estaciones por circuito", unidad:"—", resp: () =>1 }
    ],
    pasos:"<p>Tabla 1 BT-52, fila 230 V / 32 A: potencia instalada 7.360 W y 1 estación por circuito.</p>",
    fuente:"ITC-BT-52 · tabla 1."
  },
  {
    id:"rebt-c6", categoria:"Tierra", tipo:"numeric", titulo:"Resistencia de pica vertical y límite TT",
    enunciado:"<p>Pica vertical de 3 m en terreno de resistividad 100 Ω·m. Diferencial Ia = 100 A. ¿Cuál es R aproximada y cumple el límite TT de 50 V?</p>",
    consigna:"<p>Calcula R = ρ/L y compáralo con Rmáx = 50/Ia.</p>",
    campos:[
      { id:"r", label:"Resistencia R (Ω)", unidad:"Ω", resp: () =>33.33 },
      { id:"rmax", label:"Rmáx para 50 V / 100 A (Ω)", unidad:"Ω", resp: () => 0.5 },
      { id:"ok", label:"¿Cumple? (1 = sí, 0 = no)", unidad:"—", resp: () => 0 }
    ],
    pasos:"<p>R = 100 / 3 ≈ 33,33 Ω. Rmáx = 50 / 100 = 0,5 Ω. No cumple: R ≫ Rmáx. Es necesario mejorar la toma de tierra (más picas en paralelo, bentonita, mayor longitud) o reducir Ia.</p>",
    fuente:"ITC-BT-18 · tabla 5."
  }
];

/* =========================================================================
   CUESTIONARIO REBT
   ========================================================================= */
const REBT_QUIZ = [
  { q:"En esquema TT, ¿cuál es la condición de corte automático para contactos indirectos?", opciones:["Zs × Ia ≤ U0","RA × Ia ≤ 50 V (24 V local conductor)","2 × Zs × Ia ≤ U0","Zs + Ia ≤ 50"], ok:1, exp:"En TT se usa la resistencia de toma de tierra RA y la tensión límite convencional 50 V (24 V en local conductor): RA × Ia ≤ U.", ref:"ITC-BT-24 · 4.1" },
  { q:"¿Qué coeficiente de simultaneidad se aplica con tarifa nocturna en la previsión de cargas de viviendas?", opciones:["El de la tabla 1 de BT-10","n (el número de viviendas)","Siempre 1","0,3"], ok:1, exp:"Con tarifa nocturna el coeficiente de simultaneidad es igual al número de viviendas n (simultaneidad 1).", ref:"ITC-BT-10" },
  { q:"¿Cuál es la potencia mínima de previsión para un local comercial u oficinas según ITC-BT-10?", opciones:["50 W/m²","100 W/m² con mínimo 3.450 W","200 W/m²","3.450 W sin importar superficie"], ok:1, exp:"Locales comerciales/oficinas: 100 W/m² y planta, mínimo 3.450 W a 230 V, simultaneidad 1.", ref:"ITC-BT-10" },
  { q:"¿Cuántos diferenciales de 30 má se necesitan como mínimo para 14 circuitos interiores?", opciones:["1","2","3","7"], ok:2, exp:"Como mínimo uno por cada cinco circuitos: ceil(14/5) = 3.", ref:"ITC-BT-25 · 2.2.3" },
  { q:"¿En qué esquema de conexión no se pueden usar dispositivos de protección diferencial?", opciones:["TN-S","TN-C","TT","IT"], ok:1, exp:"En TN-C no se usarán dispositivos de protección diferencial-residual (BT-24.4.1.1).", ref:"ITC-BT-24 · 4.1.1" },
  { q:"¿Qué grupo de BT-04 precisa proyecto cualquiera que sea su potencia?", opciones:["f) Viviendas unifamiliares","h) Aparcamiento ventilación natural","i) Locales de pública concurrencia","k) Alumbrado exterior P > 5 kW"], ok:2, exp:"Los grupos i, j, l y m precisan proyecto con independencia de la potencia.", ref:"ITC-BT-04 · 3.1" },
  { q:"¿Cuál es la caída de tensión máxima admisible en el circuito de recarga VE desde el origen hasta el punto de recarga?", opciones:["3 %","5 %","10 %","2 %"], ok:1, exp:"5 % desde el origen hasta el punto de recarga (BT-19.2.2.2 y BT-52).", ref:"ITC-BT-19 / BT-52" },
  { q:"¿Qué grado de protección mínimos tiene el cableado en el volumen 2 de un baño (bañera/ducha)?", opciones:["IPX7","IPX4","IPX5","IP67"], ok:1, exp:"Volumen 2: cableado IPX4 (con las salvedades de baños comunes con chorros).", ref:"ITC-BT-27 · tabla 1" },
  { q:"¿Cuál es la sección mínima de los conductores en un circuito de recarga VE en vivienda o aparcamiento colectivo de edificio de viviendas?", opciones:["1,5 mm² cobre","2,5 mm² cobre","4 mm² cobre","6 mm² cobre"], ok:1, exp:"2,5 mm² cobre; 4 mm² aluminio solo en instalaciones distintas de viviendas o aparcamientos colectivos en edificios de viviendas.", ref:"ITC-BT-52" },
  { q:"¿Qué potencia bruta se previene para recarga VE en 50 plazas construidas según BT-10.5.2?", opciones:["18.400 W","36.800 W","1.840 W","184.000 W"], ok:1, exp:"3.680 W × 10 % × 50 plazas = 18.400 W brutos (antes del factor de simultaneidad del esquema).", ref:"ITC-BT-10 · 5.2" }
];

/* =========================================================================
   CHECKLIST REBT
   ========================================================================= */
const REBT_CHECKLIST = [
  { grupo:"Documentación técnica (BT-04)", items:DOC_GRUPOS[0].items },
  { grupo:"Ejecución y puesta en servicio (BT-04.5)", items:DOC_GRUPOS[1].items },
  { grupo:"Inspecciones y mantenimiento (BT-05)", items:DOC_GRUPOS[2].items },
  { grupo:"Protecciones y verificaciones de obra", items:DOC_GRUPOS[3].items }
];

/* =========================================================================
   Configuración del asistente REBT (para core.js)
   ========================================================================= */
const REBT_CONFIG = {
  id: REBT_ID,
  title: REBT_TITLE,
  description: REBT_DESC,
  badge: "REBT · RD 842/2002 e ITC-BT",
  short: "Instalaciones eléctricas de baja tensión",
  footerNote: "Datos extraídos del texto consolidado del REBT (RD 842/2002, actualizado 03/09/2025) e ITC-BT-52 (RD 1053/2014). Uso personal; no sustituye al proyecto firmado por técnico competente.",
  hero: {
    eyebrow: "REBT · Instalaciones eléctricas de baja tensión",
    title: "Cuaderno técnico REBT",
    lede: "Previsión de cargas (ITC-BT-10), cuadro general (BT-17 / BT-25), protecciones y puesta a tierra (BT-24 / BT-18), documentación (BT-04), inspecciones (BT-05), bañera y ducha (BT-27) e infraestructura de recarga VE (BT-52). Todo se calcula en el navegador, sin conexión ni API key.",
    note: "Selecciona una pestaña del menú superior. Usa el buscador global (/) para saltar a tablas, casos o preguntas del cuestionario.",
    facts:[
      { k:"Norma", v:"RD 842/2002 <small>texto consolidado 03/09/2025</small>" },
      { k:"Recarga VE", v:"ITC-BT-52 <small>RD 1053/2014</small>" },
      { k:"Red", v:"230/400 V <small>· 50 Hz</small>" },
      { k:"Límite contacto", v:"50 V <small>(24 V local conductor)</small>" }
    ],
    ctas:[
      { label:"Cargas y cuadro", tab:"cargas" },
      { label:"Guía normativa", tab:"guia" }
    ]
  },
  tabs:[
    { id:"cargas", label:"Cargas y cuadro", kind:"mount", mount:null },
    { id:"protecciones", label:"Protecciones y tierra", kind:"mount", mount:null },
    { id:"clasificador", label:"Documental e inspecciones", kind:"mount", mount:null },
    { id:"banera", label:"Bañera y ducha", kind:"mount", mount:null },
    { id:"ve", label:"Recarga VE", kind:"mount", mount:null },
    { id:"guia", label:"Guía", kind:"guide" },
    { id:"tablas", label:"Tablas", kind:"tablas" },
    { id:"casos", label:"Casos corregidos", kind:"casos" },
    { id:"cuestionario", label:"Cuestionario", kind:"cuestionario" },
    { id:"checklist", label:"Checklist", kind:"checklist" },
    { id:"normativa", label:"Normativa", kind:"normativa" },
    { id:"buscar", label:"Buscar", kind:"buscar" },
    { id:"incendios", label:"Incendios", kind:"link", href:"incendios.html" }
  ],
  guide: REBT_GUIDE,
  tables: TABLAS,
  cases: REBT_CASES,
  quiz: REBT_QUIZ,
  checklist: REBT_CHECKLIST,
  normativa:{ fuentes:NORMAS, normas:NORMAS_UNE,
    alcance:"<p>Este asistente cubre el REBT (RD 842/2002) y las ITC-BT citadas. No incluye cálculos de cortocircuito ni selectividad completa, que requieren datos de la red de distribución.</p>" },
  searchExamples:["caída de tensión","C13","diferencial 30 mA","volumen 2","ICP","proyecto BT-04","SPL","RA × Ia"]
};
