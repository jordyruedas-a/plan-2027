"use strict";
const VERSION = "1.0.0";
const VAPID = "BF_yrvDSdhVc-Rz4o-LmQD_4mQWaKPjEW2-baKicwRez5kGsiBexIOljlQt5RB6dUvIdORyCxg1Cz5F_4nzaNW4";
const GIST_DESC = "plan-2027-progreso";

/* ================= diagnóstico (ligero: 80 eventos, sin datos personales) ================= */
const LOG_MAX = 80;
let diag = [];
try { diag = JSON.parse(localStorage.getItem("p27diag") || "[]"); } catch { diag = []; }
let diagT = 0;
function log(tipo, msg) {
  diag.push([new Date().toISOString().slice(5, 19), tipo, String(msg).slice(0, 220)]);
  if (diag.length > LOG_MAX) diag.splice(0, diag.length - LOG_MAX);
  clearTimeout(diagT); diagT = setTimeout(() => { try { localStorage.setItem("p27diag", JSON.stringify(diag)); } catch {} }, 400);
}
addEventListener("error", e => log("error", `${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}`));
addEventListener("unhandledrejection", e => log("promesa", e.reason && (e.reason.stack || e.reason.message) || e.reason));
addEventListener("offline", () => log("red", "sin conexión"));
addEventListener("online", () => { log("red", "conexión de vuelta"); sync(); });

/* ================= utilidades ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const deIso = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const sumaDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const hoyIso = () => iso(new Date());
const DS = ["L", "M", "M", "J", "V", "S", "D"];
const fmtLargo = s => deIso(s).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
const fmtCorto = s => deIso(s).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
const lunesDe = s => { const d = deIso(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); };
async function fetchT(url, opt = {}, ms = 15000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal });
    if (!r.ok) log("red", `${opt.method || "GET"} ${url.replace(/^https:\/\/[^/]+/, "")} → ${r.status}`);
    return r;
  } catch (e) { log("red", `${opt.method || "GET"} ${url.replace(/^https:\/\/[^/]+/, "")} → ${e.name === "AbortError" ? "tiempo agotado" : e.message}`); throw e; }
  finally { clearTimeout(t); }
}

/* ================= áreas ================= */
const AREA = {
  datos: { n: "Programación", e: "💻", c: "#1cb0f6", c2: "#1899d6" },
  ingles: { n: "Inglés", e: "🇺🇸", c: "#ff4b4b", c2: "#ea2b2b" },
  pbi: { n: "Power BI", e: "📊", c: "#ffc800", c2: "#e5b400" },
  piano: { n: "Piano", e: "🎹", c: "#ce82ff", c2: "#a568cc" },
  guitarra: { n: "Guitarra", e: "🎸", c: "#ff9600", c2: "#e08600" },
  extra: { n: "Extra", e: "⚡", c: "#2b70c9", c2: "#1f5aa6" },
  idioma: { n: "Francés · Coreano", e: "🗣️", c: "#00cd9c", c2: "#00a37c" },
  biblia: { n: "Biblia", e: "📖", c: "#a5743a", c2: "#86592a" },
  anki: { n: "Anki", e: "🧠", c: "#0a8fdc", c2: "#0874b3" },
  caminar: { n: "Caminar", e: "👟", c: "#58cc02", c2: "#58a700" },
};
const FAV = {
  coursera: "coursera.org", eoa: "becalos.mx", kaggle: "kaggle.com", github: "github.com", python: "python.org",
  vscode: "code.visualstudio.com", biblia: "bible.com", anki: "ankiweb.net", youtube: "youtube.com",
};
const fav = d => `https://www.google.com/s2/favicons?domain=${d}&sz=64`;
function iconoTarea(t) {
  const txt = t.txt.toLowerCase();
  if (/sql/.test(txt)) return "🗄️";
  if (/python|pandas/.test(txt)) return "🐍";
  if (/kaggle|scikit/.test(txt)) return "🤖";
  if (/visualizaci/.test(txt)) return "📈";
  if (/capcut|davinci|motion/.test(txt)) return "🎬";
  if (/^ia:|claude|cursor|codex/.test(txt)) return "✨";
  if (/git/.test(txt)) return "🌿";
  if (/francés/.test(txt)) return "🇫🇷";
  if (/coreano/.test(txt)) return "🇰🇷";
  return AREA[t.area].e;
}

/* ================= frases ================= */
const FRASES = [
  ["Sin prisa, pero sin pausa.", "Johann W. von Goethe", "🐢"],
  ["El éxito es la suma de pequeños esfuerzos repetidos día tras día.", "Robert Collier", "🧱"],
  ["No te elevas al nivel de tus metas; caes al nivel de tus sistemas.", "James Clear, «Hábitos atómicos»", "⚙️"],
  ["Cada acción que haces es un voto por la persona en la que quieres convertirte.", "James Clear", "🗳️"],
  ["Somos lo que hacemos repetidamente. La excelencia no es un acto, sino un hábito.", "Will Durant", "🔁"],
  ["Hecho es mejor que perfecto.", "Sheryl Sandberg", "✅"],
  ["La vida es como andar en bicicleta: para mantener el equilibrio hay que seguir avanzando.", "Albert Einstein, carta a su hijo (1930)", "🚲"],
  ["Es un pequeño paso para un hombre, un gran salto para la humanidad.", "Neil Armstrong, astronauta", "🚀"],
  ["Nada en la vida debe ser temido, solo comprendido.", "Marie Curie", "🔬"],
  ["Un viaje de mil millas comienza con un solo paso.", "Lao-Tse", "👣"],
  ["Cae siete veces, levántate ocho.", "Proverbio japonés", "🎎"],
  ["No temo al que practicó 10,000 patadas una vez; temo al que practicó una patada 10,000 veces.", "Bruce Lee", "🥋"],
  ["He fallado una y otra vez en mi vida. Por eso tengo éxito.", "Michael Jordan", "🏀"],
  ["Si tienes que comerte un sapo, mejor hazlo a primera hora.", "Atribuida a Mark Twain", "🐸"],
  ["Haz lo que te gusta, y así darás lo mejor de ti.", "Katherine Johnson, matemática de la NASA", "🛰️"],
  ["El genio es uno por ciento inspiración y noventa y nueve por ciento transpiración.", "Thomas A. Edison", "💡"],
  ["Todo lo puedo en Cristo que me fortalece.", "Filipenses 4:13", "✝️"],
  ["No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos.", "Gálatas 6:9", "🌾"],
  ["Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas.", "Isaías 40:31", "🦅"],
  ["Nuevas son cada mañana; grande es tu fidelidad.", "Lamentaciones 3:23", "🌅"],
  ["Porque siete veces cae el justo, y vuelve a levantarse.", "Proverbios 24:16", "🧗"],
  ["Esfuérzate y sé valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo.", "Josué 1:9", "🛡️"],
  ["Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres.", "Colosenses 3:23", "❤️"],
  ["Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora.", "Eclesiastés 3:1", "⏳"],
  ["El que es fiel en lo muy poco, también en lo más es fiel.", "Lucas 16:10", "🌱"],
  ["Bástate mi gracia; porque mi poder se perfecciona en la debilidad.", "2 Corintios 12:9", "🕊️"],
  ["Encomienda a Jehová tu camino, y confía en él; y él hará.", "Salmos 37:5", "🧭"],
  ["El que comenzó en vosotros la buena obra, la perfeccionará.", "Filipenses 1:6", "🛠️"],
  ["Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.", "Mateo 11:28", "🌙"],
];

/* ================= estado ================= */
let PLAN = null;
let S = { marks: {}, ajustes: { tema: "auto", silencio: false }, rev: 0 };
try { const g = JSON.parse(localStorage.getItem("p27") || "null"); if (g && g.marks) S = { ...S, ...g, ajustes: { ...S.ajustes, ...g.ajustes } }; }
catch (e) { log("datos", "estado local dañado: " + e.message); }
const SY = (() => { try { return JSON.parse(localStorage.getItem("p27sync") || "{}"); } catch { return {}; } })();
let vista = "hoy", dia = hoyIso(), semana = lunesDe(hoyIso()), fraseI = null;
function guardar() { try { localStorage.setItem("p27", JSON.stringify(S)); } catch (e) { log("datos", "no se pudo guardar: " + e.message); } }
const clave = (d, t) => `${d}|${t.id}`;
const estado = (d, t) => (S.marks[clave(d, t)] || {}).s || 0;
function marcar(d, t, s) {
  const k = clave(d, t), antes = estado(d, t);
  S.marks[k] = { s, t: Date.now() };
  guardar(); planSync();
  if (s && !antes) celebrarSiToca(d);
  render();
}

/* ================= cálculos ================= */
const tareas = d => (PLAN.dias[d] || { tareas: [] }).tareas;
const nucleo = d => tareas(d).filter(t => !t.opc);
function avanceDia(d) {
  const n = nucleo(d); if (!n.length) return { h: 0, n: 0, p: 0, algo: false };
  let h = 0, algo = false;
  for (const t of tareas(d)) { const s = estado(d, t); if (s) algo = true; if (!t.opc) h += s; }
  return { h, n: n.length, p: Math.round(h / n.length * 100), algo };
}
const xpTarea = (t, s) => s ? Math.round((t.opc ? 15 : 10) * s) : 0;
function xpTotal() {
  let x = 0;
  for (const k in S.marks) { const m = S.marks[k]; if (!m.s) continue; const [d, id] = k.split("|"); const t = tareas(d).find(z => z.id === id); if (t) x += xpTarea(t, m.s); }
  return x;
}
const diaActivo = d => tareas(d).some(t => estado(d, t));
function rachaGlobal() {
  let d = hoyIso(), n = 0;
  if (!diaActivo(d)) d = sumaDias(d, -1);
  while (PLAN.dias[d] && diaActivo(d)) { n++; d = sumaDias(d, -1); }
  return n;
}
function mejorRacha() {
  let best = 0, cur = 0;
  for (const d of Object.keys(PLAN.dias).sort()) { if (d > hoyIso()) break; cur = diaActivo(d) ? cur + 1 : 0; best = Math.max(best, cur); }
  return best;
}
function rachaArea(a) { // sesiones seguidas de esa área (no cuenta días sin esa área)
  let n = 0;
  const ds = Object.keys(PLAN.dias).filter(d => d <= hoyIso()).sort().reverse();
  let primero = true;
  for (const d of ds) {
    const ts = tareas(d).filter(t => t.area === a && !t.opc); if (!ts.length) continue;
    const ok = ts.some(t => estado(d, t));
    if (!ok && primero && d === hoyIso()) { primero = false; continue; }
    primero = false; if (!ok) break; n++;
  }
  return n;
}
function diasSinNada() { // para detectar recaída
  let d = sumaDias(hoyIso(), -1), n = 0;
  while (PLAN.dias[d] && !diaActivo(d) && n < 60) { n++; d = sumaDias(d, -1); }
  return n;
}

/* ================= render: piezas ================= */
function topbar(titulo) {
  const r = rachaGlobal(), sc = SY.token ? (SY.err ? "err" : "ok") : "";
  return `<header class="top"><h1>${titulo}</h1><div class="chips">
    <button class="chip sync ${sc}" data-ir="mas" title="${SY.token ? (SY.err ? "Error de sincronización" : "Sincronizado") : "Sin sincronizar"}">${SY.token ? (SY.err ? "⚠️" : "☁️") : "☁️"}</button>
    <button class="chip fuego ${r ? "" : "off"}" data-ir="progreso" title="Racha de días">🔥 ${r}</button>
    <button class="chip xp" data-ir="progreso" title="Experiencia">💎 ${xpTotal()}</button></div></header>`;
}
function tiraDias(sel) {
  const l = lunesDe(sel), h = hoyIso();
  let o = `<nav class="dias" aria-label="Días de la semana">`;
  for (let i = 0; i < 7; i++) {
    const d = sumaDias(l, i), a = PLAN.dias[d] ? avanceDia(d) : { p: 0 };
    const cls = a.p >= 100 ? "lleno" : a.p > 0 ? "medio" : "";
    o += `<button class="dia ${d === sel ? "sel" : ""} ${d === h ? "hoy" : ""}" data-dia="${d}" aria-label="${fmtLargo(d)}, ${a.p}%">
      <span class="dn">${DS[i]}</span><span class="bola ${cls}" style="--pc:${a.p}%">${cls === "medio" ? `<span>${deIso(d).getDate()}</span>` : cls === "lleno" ? "✓" : deIso(d).getDate()}</span></button>`;
  }
  return o + `</nav>`;
}
function fraseCard() {
  if (fraseI === null) { const n = Math.floor((deIso(hoyIso()) - new Date(2026, 0, 1)) / 864e5); fraseI = n % FRASES.length; }
  const [q, a, e] = FRASES[fraseI];
  return `<section class="card frase"><span class="ic" aria-hidden="true">${e}</span><div><q>${esc(q)}</q><cite>— ${esc(a)}</cite></div>
    <button class="ib" data-acc="frase" aria-label="Otra frase">↻</button></section>`;
}
function recHtml(r) {
  if (r.t === "yt") return `<a class="yt" href="${esc(r.url)}" target="_blank" rel="noopener">
    <span class="th"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(r.id)}/mqdefault.jpg" alt="">${r.min ? `<span class="pl">${r.min} min</span>` : ""}</span>
    <span><span class="ti">${esc(r.titulo)}</span><span class="de"><img class="fav" src="${fav("youtube.com")}" alt="" style="width:14px;height:14px">${esc(r.de || (r.url.includes("&t=") ? "Empieza en el min " + Math.round(+r.url.split("&t=")[1].replace("s", "") / 60) : "YouTube"))}</span></span></a>`;
  return `<a class="web" href="${esc(r.url)}" target="_blank" rel="noopener"><img src="${fav(FAV[r.app] || "youtube.com")}" alt="">${esc(r.titulo)}<span class="go">↗</span></a>`;
}
function tareaHtml(d, t, i) {
  const s = estado(d, t), A = AREA[t.area];
  const recs = t.rec || [];
  const vis = recs.slice(0, 3), mas = recs.length - vis.length;
  return `<article class="card tarea ${s === 1 ? "hecha" : s ? "media" : ""}" data-t="${t.id}">
    <div class="ico" style="background:${A.c};border-bottom-color:${A.c2}" aria-hidden="true">${iconoTarea(t)}</div>
    <div><div class="area" style="color:${A.c}">${A.n}${t.opc ? " · opcional" : ""} <span class="num">${t.min} min${i < 9 ? ` · tecla ${i + 1}` : ""}</span></div>
      <div class="tt">${esc(t.txt)}</div>
      ${recs.length ? `<div class="recs">${vis.map(recHtml).join("")}${mas > 0 ? `<details><summary class="mut small">+${mas} videos más</summary><div class="recs">${recs.slice(3).map(recHtml).join("")}</div></details>` : ""}</div>` : t.area === "caminar" ? "" : `<div class="mut small">Práctica sin video: usa lo que ya viste.</div>`}
      <div class="acc">
        <button class="btn ${s === 1 ? "bl on" : ""}" data-m="1" aria-pressed="${s === 1}">${s === 1 ? "✓ Hecho" : "Hecho"}</button>
        <button class="btn bl sm ${s === .5 ? "on" : ""}" data-m=".5" aria-pressed="${s === .5}" title="Versión mínima (10 min) también cuenta">½ mínimo</button>
      </div></div></article>`;
}

/* ================= vistas ================= */
function vHoy() {
  const h = hoyIso(), inicio = PLAN.inicio;
  let d = dia;
  if (!PLAN.dias[d]) d = d < inicio ? inicio : Object.keys(PLAN.dias).pop();
  const a = avanceDia(d), ts = tareas(d), nuc = ts.filter(t => !t.opc), opc = ts.filter(t => t.opc);
  const lun = lunesDe(d), hito = (PLAN.dias[lun] || {}).hito;
  const titulo = d === h ? "Hoy" : d === sumaDias(h, 1) ? "Mañana" : d === sumaDias(h, -1) ? "Ayer" : fmtCorto(d);
  const sin = diasSinNada();
  let aviso = "";
  if (h < inicio && d === inicio) aviso = `<section class="card hito"><span style="font-size:28px">🚀</span><div>Tu plan empieza el lunes 21 de diciembre. Esto es lo que te toca ese día.</div></section>`;
  else if (d === h && sin >= 2 && !a.algo) aviso = `<section class="card" style="border-color:var(--b);background:var(--bl)"><b>Volver es lo que cuenta.</b><div class="mut small">Llevas ${sin} días sin marcar. No repongas nada: haz solo la versión mínima de hoy (10 min) y marca ½.</div></section>`;
  else if (d < h && !a.algo) aviso = `<section class="card" style="background:var(--soft)"><div class="mut small">Día pasado. Si lo hiciste y no lo marcaste, márcalo. Si no, no se acumula: sigue con hoy.</div></section>`;
  return topbar(titulo) + tiraDias(d) + aviso +
    (hito ? `<section class="card hito"><span style="font-size:24px">📌</span><div>${esc(hito)}</div></section>` : "") +
    `<section class="card meta" style="margin-top:12px"><div class="anillo" style="--v:${Math.min(100, a.p)}"><b>${a.p}%</b></div>
      <div style="flex:1"><h3>${fmtLargo(d)}</h3><div class="mut small">${a.h} de ${a.n} hechas · ${nuc.reduce((x, t) => x + t.min, 0)} min de núcleo</div>
      <div class="barra" style="margin-top:8px"><i style="width:${a.p}%"></i></div></div></section>` +
    `<div style="margin-top:12px">${fraseCard()}</div>` +
    `<h2>Lo de hoy</h2>${nuc.map((t, i) => tareaHtml(d, t, i)).join("")}` +
    (opc.length ? `<h2>Extra (si te sobra tiempo)</h2>${opc.map((t, i) => tareaHtml(d, t, nuc.length + i)).join("")}` : "") +
    `<p class="mut small" style="text-align:center;margin-top:20px">Teclas: <span class="tecla">←</span> <span class="tecla">→</span> día · <span class="tecla">1</span>–<span class="tecla">9</span> hecho · <span class="tecla">Shift</span>+número ½ · <span class="tecla">T</span> hoy</p>`;
}
function vSemana() {
  const l = semana, h = hoyIso();
  const wi = PLAN.semanas.findIndex(w => w.lunes === l), W = PLAN.semanas[wi];
  let tot = 0, hech = 0, o = "";
  for (let i = 0; i < 7; i++) {
    const d = sumaDias(l, i); if (!PLAN.dias[d]) continue;
    const a = avanceDia(d); tot += a.n; hech += a.h;
    o += `<section class="card sd ${d === h ? "hoy" : ""}"><h3><span>${fmtLargo(d)}</span><span class="mut small">${a.p}%</span></h3>` +
      tareas(d).map(t => { const s = estado(d, t); return `<button class="li" data-ver="${d}"><span class="ck ${s === 1 ? "s1" : s ? "s5" : ""}">${s === 1 ? "✓" : s ? "½" : ""}</span><span aria-hidden="true">${iconoTarea(t)}</span><span class="lt">${esc(t.txt)}</span></button>`; }).join("") + `</section>`;
  }
  const p = tot ? Math.round(hech / tot * 100) : 0;
  return topbar("Semana") + `<div class="semhead"><button class="ib" data-sem="-7" aria-label="Semana anterior">‹</button>
    <div style="text-align:center"><b>${W ? `Semana ${W.n} · ${esc(W.fase)}` : "Fuera del plan"}</b><div class="mut small">${fmtCorto(l)} – ${fmtCorto(sumaDias(l, 6))}</div></div>
    <button class="ib" data-sem="7" aria-label="Semana siguiente">›</button></div>` +
    (W && W.hito ? `<section class="card hito" style="margin-bottom:12px">📌 ${esc(W.hito)}</section>` : "") +
    `<section class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between"><b>Avance de la semana</b><b>${p}%</b></div><div class="barra" style="margin-top:8px"><i style="width:${p}%"></i></div></section>` +
    `<div class="semgrid">${o || `<div class="card vacio"><div class="e">🗓️</div>Sin tareas esta semana.</div>`}</div>`;
}
const UNIDADES = [
  ["Arranque", "dic 2026", d => d < "2027-01-01", "#58cc02", "#58a700"],
  ["Bimestre 1", "ene – feb", d => d >= "2027-01-01" && d < "2027-03-01", "#1cb0f6", "#1899d6"],
  ["Bimestre 2", "mar – abr", d => d >= "2027-03-01" && d < "2027-05-01", "#ce82ff", "#a568cc"],
  ["Bimestre 3", "may – jun", d => d >= "2027-05-01" && d < "2027-07-01", "#ff9600", "#e08600"],
  ["Bimestre 4", "jul – ago", d => d >= "2027-07-01" && d < "2027-09-01", "#ff4b4b", "#ea2b2b"],
  ["Bimestre 5", "sep – oct", d => d >= "2027-09-01" && d < "2027-11-01", "#00cd9c", "#00a37c"],
  ["Bimestre 6", "nov – dic", d => d >= "2027-11-01", "#2b70c9", "#1f5aa6"],
];
function avanceRango(ds) {
  let n = 0, h = 0; const hoy = hoyIso();
  for (const d of ds) { if (d > hoy) continue; const a = avanceDia(d); n += a.n; h += a.h; }
  return n ? Math.round(h / n * 100) : 0;
}
function vRuta() {
  const hoy = hoyIso(), lunHoy = lunesDe(hoy);
  const todos = Object.keys(PLAN.dias).sort();
  const sem1 = todos.filter(d => d < "2027-07-01"), sem2 = todos.filter(d => d >= "2027-07-01");
  const pSem = d => avanceRango(d), pAnio = avanceRango(todos);
  let o = topbar("Ruta") + `<section class="card"><div class="stat" style="grid-template-columns:repeat(3,1fr)">
    <div><span class="mut small">Semestre 1</span><b>${pSem(sem1)}%</b></div><div><span class="mut small">Semestre 2</span><b>${pSem(sem2)}%</b></div><div><span class="mut small">Año</span><b>${pAnio}%</b></div></div>
    <p class="mut small" style="margin:8px 0 0">El % cuenta solo los días que ya pasaron. ½ vale la mitad.</p></section>`;
  for (const [i, [nom, meses, f, c, c2]] of UNIDADES.entries()) {
    const ws = PLAN.semanas.filter(w => f(w.lunes) || (i === 0 && w.lunes < "2027-01-01"));
    if (!ws.length) continue;
    const ds = todos.filter(f), p = avanceRango(ds);
    const metas = (PLAN.metas[i - 1] || {}).items || (i === 0 ? ["Semana 1: solo 3 cambios", "Instalar Python + VS Code", "Romper el hielo con EOA"] : []);
    o += `<section class="unidad" style="background:${c}"><h3>${nom} · ${meses}</h3><p>${p}% completado</p><ul>${metas.map(m => `<li>${esc(m)}</li>`).join("")}</ul></section><div class="camino">`;
    ws.forEach((w, k) => {
      const dsw = Array.from({ length: 7 }, (_, j) => sumaDias(w.lunes, j)).filter(d => PLAN.dias[d]);
      const pw = avanceRango(dsw), fut = w.lunes > hoy, ahora = w.lunes === lunHoy;
      const x = [0, 60, 90, 60, 0, -60, -90, -60][k % 8];
      const sym = fut ? (w.hito ? "★" : "🔒") : pw >= 80 ? "👑" : pw > 0 ? "✓" : "★";
      o += `<button class="nodo ${fut && !ahora ? "fut" : ""} ${ahora ? "ahora" : ""}" style="--c:${pw >= 80 && !fut ? "#ffc800" : c};--c2:${pw >= 80 && !fut ? "#e5b400" : c2};transform:translateX(${x}px)" data-semana="${w.lunes}" aria-label="Semana ${w.n}, ${pw}%${w.hito ? ", " + esc(w.hito) : ""}" title="${w.hito ? esc(w.hito) : ""}">${sym}<span class="lab">Sem ${w.n}</span></button>`;
    });
    o += `</div>`;
  }
  return o;
}
function graficaSemanas() {
  const l = lunesDe(hoyIso()), cols = [];
  for (let i = 11; i >= 0; i--) {
    const lu = sumaDias(l, -7 * i); let x = 0;
    for (let j = 0; j < 7; j++) { const d = sumaDias(lu, j); for (const t of tareas(d)) x += xpTarea(t, estado(d, t)); }
    cols.push([lu, x]);
  }
  const max = Math.max(60, ...cols.map(c => c[1])), W = 320, H = 150, bw = W / 12;
  return `<svg class="graf" viewBox="0 0 ${W} ${H + 20}" width="100%" role="img" aria-label="Experiencia de las últimas 12 semanas">
    ${cols.map(([lu, x], i) => { const h = Math.max(2, x / max * H); return `<rect x="${i * bw + 4}" y="${H - h}" width="${bw - 8}" height="${h}" rx="6" fill="${i === 11 ? "var(--o)" : "var(--b)"}"><title>${fmtCorto(lu)}: ${x} XP</title></rect>${x ? `<text x="${i * bw + bw / 2}" y="${H - h - 4}" text-anchor="middle">${x}</text>` : ""}`; }).join("")}
    <text x="0" y="${H + 16}">${fmtCorto(cols[0][0])}</text><text x="${W}" y="${H + 16}" text-anchor="end">esta semana</text></svg>`;
}
function logros() {
  let L = { datos: [0, 0], cour: [0, 0], eoa: [0, 0], bib: [0, 0], vids: [new Set(), new Set()], cam: [0, 0], circ: [0, 0], horas: 0, piano: [0, 0], idi: [0, 0] };
  for (const d in PLAN.dias) for (const t of tareas(d)) {
    const s = estado(d, t) >= .5 ? 1 : 0;
    if (s) L.horas += t.min * estado(d, t);
    const ad = (k) => { L[k][1]++; L[k][0] += s; };
    if (t.area === "datos") ad("datos");
    if ((t.rec || []).some(r => r.app === "coursera")) ad("cour");
    if (t.txt.startsWith("English Open Academy (")) ad("eoa");
    if (t.area === "biblia") ad("bib");
    if (t.area === "caminar") ad("cam");
    if (t.area === "piano") ad("piano");
    if (t.area === "idioma") ad("idi");
    if (/^Círculo de .*cambios limpios/.test(t.txt)) ad("circ");
    for (const r of t.rec || []) if (r.t === "yt" && t.area !== "idioma") { L.vids[1].add(r.id); if (s) L.vids[0].add(r.id); }
  }
  const fila = (e, nom, a, b, cls = "") => { const p = b ? Math.round(a / b * 100) : 0; return `<div class="logro"><span class="e">${e}</span><div><b>${nom}</b><div class="barra ${cls}" style="margin-top:6px;height:12px"><i style="width:${p}%"></i></div></div><span class="v">${a} / ${b}</span></div>`; };
  return fila("💻", "Sesiones de programación", ...L.datos, "az") + fila("🎓", "Partes de Coursera", ...L.cour, "az") +
    fila("▶️", "Videos de cursos vistos", L.vids[0].size, L.vids[1].size, "") + fila("🇺🇸", "Bloques de English Open Academy", ...L.eoa, "") +
    fila("🗣️", "Días de francés/coreano", ...L.idi, "mo") + fila("🎹", "Sesiones de piano", ...L.piano, "mo") + fila("🎸", "Círculos de guitarra", ...L.circ, "na") +
    fila("📖", "Capítulos de la Biblia (de 1,189)", L.bib[0], 1189, "na") + fila("👟", "Caminatas", ...L.cam, "") +
    `<p class="mut small" style="margin:10px 0 0">Horas invertidas: <b>${Math.round(L.horas / 60)} h</b>. Meta 2027 del Excel: 27 de 45 cursos de YouTube, 2 de 105 de Coursera, 46 de 46 de EOA.</p>`;
}
function vProgreso() {
  const hoy = hoyIso(), ds = Object.keys(PLAN.dias).sort();
  const rg = rachaGlobal(), act = ds.filter(d => d <= hoy && diaActivo(d)).length, pas = ds.filter(d => d <= hoy).length;
  let mapa = "";
  const off = (deIso(ds[0]).getDay() + 6) % 7;
  for (let i = 0; i < off; i++) mapa += `<i style="visibility:hidden"></i>`;
  for (const d of ds) {
    const a = avanceDia(d), lv = !a.algo ? "" : a.p >= 100 ? "l3" : a.p >= 50 ? "l2" : "l1";
    mapa += `<i class="${lv} ${d > hoy ? "f" : ""} ${d === hoy ? "hoy" : ""}" title="${fmtCorto(d)}: ${a.p}%"></i>`;
  }
  const sin = diasSinNada();
  const msg = rg >= 7 ? "¡Semana completa de racha! Así se construye." : sin >= 2 ? `Tuviste ${sin} días sin marcar. Pasa; lo importante es regresar hoy con ½.` : rg ? "Vas bien. Lento pero constante." : "Marca algo hoy para encender tu racha.";
  const ar = ["datos", "ingles", "idioma", "biblia", "piano", "guitarra", "pbi", "anki"];
  return topbar("Progreso") +
    `<section class="card" style="display:flex;gap:14px;align-items:center"><span style="font-size:48px">${rg ? "🔥" : "🌱"}</span><div><b style="font-size:26px">${rg} día${rg === 1 ? "" : "s"} de racha</b><div class="mut small">${msg}</div></div></section>` +
    `<div class="stat" style="margin-top:12px"><div class="card"><span class="mut small">Experiencia</span><b>💎 ${xpTotal()}</b></div><div class="card"><span class="mut small">Mejor racha</span><b>🏆 ${mejorRacha()}</b></div>
     <div class="card"><span class="mut small">Días activos</span><b>📅 ${act}/${pas}</b></div><div class="card"><span class="mut small">Constancia</span><b>📈 ${pas ? Math.round(act / pas * 100) : 0}%</b></div></div>` +
    `<h2>Rachas por área</h2><div class="rachas">${ar.map(a => { const n = rachaArea(a); return `<div class="card racha"><span class="e">${AREA[a].e}</span><div><div class="n" style="color:${n ? AREA[a].c : "var(--tx3)"}">${n}</div><div class="mut small">${AREA[a].n}</div></div></div>`; }).join("")}</div>
     <p class="mut small">Programación, inglés y música cuentan sesiones seguidas (no días), porque no tocan diario.</p>` +
    `<h2>Tu año</h2><section class="card"><div class="mapa" aria-label="Mapa de días del año">${mapa}</div>
     <div class="leyenda">Menos <i style="background:var(--line)"></i><i style="background:#ffd38a"></i><i style="background:#ffb13b"></i><i style="background:var(--o)"></i> Más · los huecos son días sin marcar</div></section>` +
    `<h2>Experiencia por semana</h2><section class="card">${graficaSemanas()}</section>` +
    `<h2>Logros 2027</h2><section class="card">${logros()}</section>`;
}
const APPS = [
  ["English Challenge (EOA)", "https://englishchallenge.becalos.mx/acceso", "becalos.mx"],
  ["Coursera UANL", "https://www.coursera.org/programs/universidad-autonoma-de-nuevo-leon-learning-program-d19e8", "coursera.org"],
  ["Bible.com", "https://www.bible.com/es", "bible.com"], ["AnkiWeb", "https://ankiweb.net/decks", "ankiweb.net"],
  ["Busuu", "https://www.busuu.com/dashboard", "busuu.com"], ["Codédex", "https://www.codedex.io/courses", "codedex.io"],
  ["Mimo Python", "https://mimo.org/web/226/section/0", "mimo.org"], ["Coddy SQLite", "https://coddy.tech/journeys/sqlite/fundamentals", "coddy.tech"],
  ["HackerRank", "https://www.hackerrank.com/domains/python", "hackerrank.com"], ["LeetCode", "https://leetcode.com/", "leetcode.com"],
  ["CodinGame", "https://www.codingame.com/home", "codingame.com"], ["Typing Club", "https://www.edclub.com/sportal/program-3.game", "edclub.com"],
  ["Kaggle", "https://www.kaggle.com/", "kaggle.com"], ["GitHub", "https://github.com/", "github.com"],
];
let instalar = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); instalar = e; if (vista === "mas") render(); });
function vMas() {
  const perm = "Notification" in window ? Notification.permission : "no";
  const st = matchMedia("(display-mode: standalone)").matches;
  return topbar("Más") +
    `<h2>Tus apps</h2><div class="apps">${APPS.map(([n, u, d]) => `<a class="web" href="${u}" target="_blank" rel="noopener"><img src="${fav(d)}" alt="">${n}</a>`).join("")}</div>` +
    `<h2>Pantalla de inicio</h2><section class="card">${st ? `<b>✓ Ya está instalada como app.</b>` :
      instalar ? `<button class="btn full" data-acc="instalar">Agregar a pantalla de inicio</button>` :
      `<div class="small">En Chrome o Firefox del celular: menú <b>⋮</b> → <b>Agregar a pantalla de inicio</b> (o <b>Instalar app</b>). En iPad: Compartir → <b>Agregar a inicio</b>.</div>`}</section>` +
    `<h2>Sincronizar (cel, tablet y laptop)</h2><section class="card">${SY.token ? `
      <div class="fila"><div class="tx"><b>✓ Conectado</b><div class="mut small">Última vez: ${SY.ult ? new Date(SY.ult).toLocaleString("es-MX") : "—"}${SY.err ? ` · <span style="color:var(--r)">${esc(SY.err)}</span>` : ""}</div></div><button class="btn sm az" data-acc="sync">Sincronizar</button></div>
      <div class="fila"><div class="tx"><b>Vincular otro dispositivo</b><div class="mut small">Escanea el código con la cámara del otro dispositivo.</div></div><button class="btn sm bl" data-acc="qr">Mostrar código</button></div>
      <div id="qr"></div>
      <div class="fila"><div class="tx"><b>Desconectar este dispositivo</b><div class="mut small">Tu progreso se queda aquí y en la nube.</div></div><button class="btn sm ro" data-acc="salir">Desconectar</button></div>` : `
      <p class="small" style="margin-top:0">Tu progreso se guarda en un gist secreto de tu GitHub. Hazlo una sola vez:</p>
      <ol class="small" style="padding-left:20px"><li><a href="https://github.com/settings/tokens/new?scopes=gist&description=Plan%202027" target="_blank" rel="noopener">Abre este enlace</a>, en <b>Expiration</b> elige <b>No expiration</b> y toca <b>Generate token</b>.</li><li>Copia el código (empieza con <b>ghp_</b>) y pégalo aquí.</li><li>En tus otros dispositivos usa <b>Vincular</b> con el código QR (no tienes que repetir esto).</li></ol>
      <input class="in" id="tok" placeholder="ghp_…" autocomplete="off" spellcheck="false"><button class="btn full az" style="margin-top:10px" data-acc="conectar">Conectar</button>`}</section>` +
    `<h2>Notificaciones</h2><section class="card">
      <div class="fila"><div class="tx"><b>Avisos suaves</b><div class="mut small">7:10 am qué toca hoy · 1:20 pm tu sapo del día · 9:15 pm solo si no marcaste nada · domingo 6:30 pm resumen. No suenan como alarma.</div></div>
      <button class="btn sm ${perm === "granted" && SY.push ? "bl on" : ""}" data-acc="notif" ${perm === "denied" || perm === "no" ? "disabled" : ""}>${perm === "granted" && SY.push ? "✓ Activas" : "Activar"}</button></div>
      ${perm === "denied" ? `<p class="small" style="color:var(--r)">Las bloqueaste en el navegador: actívalas en Ajustes del sitio.</p>` : ""}
      ${!SY.token ? `<p class="mut small">Primero conecta la sincronización: así los avisos saben qué marcaste.</p>` : ""}
      <div class="fila"><div class="tx"><b>Sin sonido</b><div class="mut small">Solo aparecen, sin sonar ni vibrar.</div></div><input type="checkbox" class="sw" data-aj="silencio" ${S.ajustes.silencio ? "checked" : ""} aria-label="Sin sonido"></div>
      <div class="fila"><div class="tx"><b>Probar aviso</b><div class="mut small">Muestra un aviso de ejemplo ahora.</div></div><button class="btn sm bl" data-acc="probar" ${perm !== "granted" ? "disabled" : ""}>Probar</button></div></section>` +
    `<h2>Apariencia</h2><section class="card"><div class="fila"><b>Tema</b><select class="in" style="width:auto" data-aj="tema">
      ${[["auto", "Automático"], ["claro", "Claro"], ["oscuro", "Oscuro"]].map(([v, n]) => `<option value="${v}" ${S.ajustes.tema === v ? "selected" : ""}>${n}</option>`).join("")}</select></div></section>` +
    `<h2>Respaldo y ayuda</h2><section class="card">
      <div class="fila"><div class="tx"><b>Copiar diagnóstico</b><div class="mut small">Pégalo en el chat si algo falla. No incluye tu código de GitHub.</div></div><button class="btn sm az" data-acc="diag">Copiar</button></div>
      <div class="fila"><div class="tx"><b>Descargar respaldo</b><div class="mut small">Archivo con todo lo que marcaste.</div></div><button class="btn sm bl" data-acc="exportar">Descargar</button></div>
      <div class="fila"><div class="tx"><b>Restaurar respaldo</b></div><label class="btn sm bl">Elegir archivo<input type="file" accept="application/json" class="sr" data-acc="importar"></label></div></section>
    <p class="mut small" style="text-align:center;margin:20px 0">Plan 2027 · v${VERSION}</p>`;
}

/* ================= render principal ================= */
const VISTAS = { hoy: vHoy, semana: vSemana, ruta: vRuta, progreso: vProgreso, mas: vMas };
function lateral() {
  const s = $(".side"); if (!s || getComputedStyle(s).display === "none") return;
  const r = rachaGlobal(), a = avanceDia(PLAN.dias[hoyIso()] ? hoyIso() : PLAN.inicio);
  s.innerHTML = `<section class="card" style="display:flex;gap:12px;align-items:center"><span style="font-size:36px">${r ? "🔥" : "🌱"}</span><div><b style="font-size:20px">${r} días de racha</b><div class="mut small">Mejor: ${mejorRacha()}</div></div></section>
    <section class="card"><h3>Meta de hoy</h3><div class="barra" style="margin-top:10px"><i style="width:${a.p}%"></i></div><div class="mut small" style="margin-top:6px">${a.h} de ${a.n} · ${a.p}%</div></section>` + fraseCard();
}
function render() {
  if (!PLAN) return;
  document.documentElement.dataset.tema = S.ajustes.tema;
  const m = $(".main");
  try { m.innerHTML = VISTAS[vista](); }
  catch (e) { log("render", e.stack || e.message); m.innerHTML = `<div class="card vacio"><div class="e">😵</div><b>Algo falló al dibujar.</b><p class="mut small">Ve a Más → Copiar diagnóstico.</p></div>`; }
  document.querySelectorAll(".nav [data-ir]").forEach(b => b.setAttribute("aria-current", b.dataset.ir === vista ? "page" : "false"));
  lateral();
}
function ir(v) { vista = v; if (v === "hoy") dia = dia || hoyIso(); render(); scrollTo({ top: 0 }); history.replaceState(null, "", "#" + v); }

/* ================= celebración ================= */
function toast(t) { const el = $(".toast"); el.textContent = t; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2600); }
function celebrarSiToca(d) {
  const a = avanceDia(d);
  if (a.p >= 100 && !sessionStorage.getItem("cel" + d)) {
    sessionStorage.setItem("cel" + d, 1);
    const r = rachaGlobal();
    const div = document.createElement("div"); div.className = "cele";
    div.innerHTML = `<div class="card"><div class="big">🎉</div><h1>¡Día completo!</h1><p class="mut">${r} día${r === 1 ? "" : "s"} de racha · 💎 ${xpTotal()} XP</p><button class="btn full">Continuar</button></div>`;
    document.body.append(div);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      for (let i = 0; i < 40; i++) { const c = document.createElement("i"); c.className = "conf"; c.style.left = Math.random() * 100 + "vw"; c.style.background = ["#58cc02", "#1cb0f6", "#ff9600", "#ce82ff", "#ffc800", "#ff4b4b"][i % 6]; c.style.animationDelay = Math.random() * .5 + "s"; document.body.append(c); setTimeout(() => c.remove(), 2400); }
    div.addEventListener("click", () => div.remove());
  } else toast(["¡Bien! +10 XP 💎", "¡Eso! Un paso más 🐢", "Lento pero constante 💪", "¡Sumando! 🔥"][Math.floor(Math.random() * 4)]);
}

/* ================= eventos ================= */
document.addEventListener("click", async e => {
  const b = e.target.closest("button,[data-acc]"); if (!b) return;
  if (b.dataset.ir) return ir(b.dataset.ir);
  if (b.dataset.dia) { dia = b.dataset.dia; return render(); }
  if (b.dataset.ver) { dia = b.dataset.ver; return ir("hoy"); }
  if (b.dataset.semana) { semana = b.dataset.semana; return ir("semana"); }
  if (b.dataset.sem) { semana = sumaDias(semana, +b.dataset.sem); return render(); }
  if (b.dataset.m) {
    const art = b.closest("[data-t]"), d = PLAN.dias[dia] ? dia : PLAN.inicio, t = tareas(d).find(z => z.id === art.dataset.t);
    const v = +b.dataset.m; return marcar(d, t, estado(d, t) === v ? 0 : v);
  }
  const acc = b.dataset.acc; if (!acc || b.tagName === "INPUT") return;
  try { await ACC[acc]?.(b); } catch (er) { log("acción", acc + ": " + er.message); toast("No se pudo: " + er.message); }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.aj) { S.ajustes[el.dataset.aj] = el.type === "checkbox" ? el.checked : el.value; guardar(); planSync(); render(); if (el.dataset.aj === "silencio" && SY.push) suscribir().catch(er => log("push", er.message)); }
  if (el.dataset.acc === "importar") ACC.importar(el);
});
document.addEventListener("keydown", e => {
  if (e.target.matches("input,select,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (vista === "hoy") {
    if (k === "arrowleft") { dia = sumaDias(dia, -1); return render(); }
    if (k === "arrowright") { dia = sumaDias(dia, 1); return render(); }
    if (k === "t") { dia = hoyIso(); return render(); }
    const n = parseInt(e.code.replace(/\D/g, ""), 10);
    if (n >= 1 && n <= 9 && /Digit|Numpad/.test(e.code)) {
      const d = PLAN.dias[dia] ? dia : PLAN.inicio, ts = [...nucleo(d), ...tareas(d).filter(t => t.opc)], t = ts[n - 1];
      if (t) { const v = e.shiftKey ? .5 : 1; marcar(d, t, estado(d, t) === v ? 0 : v); }
      return;
    }
  }
  if (vista === "semana" && (k === "arrowleft" || k === "arrowright")) { semana = sumaDias(semana, k === "arrowleft" ? -7 : 7); return render(); }
  const m = { h: "hoy", s: "semana", r: "ruta", p: "progreso", a: "mas" }[k]; if (m) ir(m);
});
let tx0 = null;
document.addEventListener("touchstart", e => { if (vista === "hoy" && !e.target.closest(".recs")) tx0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!tx0) return; const dx = e.changedTouches[0].clientX - tx0[0], dy = e.changedTouches[0].clientY - tx0[1]; tx0 = null;
  if (Math.abs(dx) > 70 && Math.abs(dy) < 40) { dia = sumaDias(dia, dx < 0 ? 1 : -1); render(); }
}, { passive: true });

const ACC = {
  frase() { fraseI = (fraseI + 1) % FRASES.length; render(); },
  async instalar() { if (!instalar) return; instalar.prompt(); const r = await instalar.userChoice; log("app", "instalar: " + r.outcome); instalar = null; render(); },
  async conectar() {
    const t = $("#tok").value.trim(); if (!/^gh[po]_\w{20,}$|^github_pat_\w+$/.test(t)) return toast("Ese código no parece válido");
    SY.token = t; await sync(true); if (SY.err) { toast("No se pudo conectar: " + SY.err); } else toast("¡Conectado! ☁️");
  },
  async sync() { await sync(true); toast(SY.err ? "Error: " + SY.err : "Sincronizado ✓"); },
  salir() { delete SY.token; delete SY.gist; delete SY.push; guardarSY(); render(); toast("Desconectado"); },
  async qr() {
    const url = `${location.origin}${location.pathname}#vincular=${encodeURIComponent(btoa(JSON.stringify({ t: SY.token, g: SY.gist })))}`;
    if (!window.qrcode) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.onload = ok; s.onerror = () => no(new Error("no cargó el generador de QR")); document.head.append(s); });
    const q = qrcode(0, "M"); q.addData(url); q.make();
    $("#qr").innerHTML = `<div class="qr">${q.createSvgTag({ cellSize: 5, margin: 2 })}</div><p class="mut small" style="text-align:center">Este código da acceso a tu progreso: no lo compartas.</p>`;
  },
  async notif() {
    if (!SY.token) return toast("Primero conecta la sincronización");
    const p = await Notification.requestPermission(); log("push", "permiso: " + p);
    if (p !== "granted") return render();
    await suscribir(); render(); toast("Avisos activados 🔔");
  },
  async probar() {
    const reg = await navigator.serviceWorker.ready, d = PLAN.dias[hoyIso()] ? hoyIso() : PLAN.inicio;
    const t = nucleo(d)[0], yt = (t.rec || []).find(r => r.t === "yt");
    await reg.showNotification(`${AREA[t.area].e} Hoy toca: ${AREA[t.area].n}`, {
      body: `${t.txt} · ${t.min} min`, icon: "icon-192.png", badge: "badge.png", image: yt ? `https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg` : undefined,
      tag: "prueba", silent: !!S.ajustes.silencio, data: { url: "./#hoy" }, actions: [{ action: "abrir", title: "Abrir plan" }],
    });
  },
  diag() {
    const perm = "Notification" in window ? Notification.permission : "sin soporte";
    const txt = [`DIAGNÓSTICO PLAN 2027 v${VERSION}`, `Fecha: ${new Date().toISOString()}`, `Navegador: ${navigator.userAgent}`,
      `Pantalla: ${innerWidth}x${innerHeight} @${devicePixelRatio} · instalada: ${matchMedia("(display-mode: standalone)").matches}`,
      `SW: ${navigator.serviceWorker?.controller ? "activo" : "no"} · notificaciones: ${perm} · push: ${SY.push ? "sí" : "no"}`,
      `Sync: ${SY.token ? "conectado" : "no"} · gist: ${SY.gist ? "sí" : "no"} · última: ${SY.ult ? new Date(SY.ult).toISOString() : "-"} · error: ${SY.err || "-"}`,
      `Plan: ${PLAN ? Object.keys(PLAN.dias).length + " días v" + PLAN.version : "no cargó"} · marcas: ${Object.keys(S.marks).length} · racha: ${PLAN ? rachaGlobal() : "-"} · XP: ${PLAN ? xpTotal() : "-"}`,
      `Vista: ${vista} · día: ${dia} · tema: ${S.ajustes.tema} · en línea: ${navigator.onLine}`,
      `Últimos eventos (${diag.length}):`, ...diag.slice(-40).map(x => x.join(" | "))].join("\n");
    navigator.clipboard.writeText(txt).then(() => toast("Diagnóstico copiado ✓"), () => { prompt("Copia el texto:", txt); });
  },
  exportar() {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ marks: S.marks, ajustes: S.ajustes }, null, 1)], { type: "application/json" }));
    a.download = `plan2027-respaldo-${hoyIso()}.json`; a.click(); URL.revokeObjectURL(a.href);
  },
  async importar(el) {
    const f = el.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j.marks) throw new Error("archivo sin marcas"); mezclar(j); guardar(); planSync(); render(); toast("Respaldo restaurado ✓"); }
    catch (e) { log("datos", "importar: " + e.message); toast("Archivo no válido"); }
  },
};

/* ================= sincronización (gist secreto) ================= */
function guardarSY() { try { localStorage.setItem("p27sync", JSON.stringify(SY)); } catch {} }
function mezclar(r) {
  let cambio = false;
  for (const k in r.marks || {}) { const a = S.marks[k], b = r.marks[k]; if (!a || b.t > a.t) { S.marks[k] = b; cambio = true; } }
  if (r.ajustes && r.ajT > (S.ajT || 0)) { S.ajustes = { ...S.ajustes, ...r.ajustes }; S.ajT = r.ajT; cambio = true; }
  return cambio;
}
async function gh(path, opt = {}, intento = 0) {
  const r = await fetchT("https://api.github.com" + path, { ...opt, headers: { Authorization: "token " + SY.token, Accept: "application/vnd.github+json", ...(opt.body ? { "Content-Type": "application/json" } : {}) } });
  if ((r.status >= 500 || r.status === 429) && intento < 2) { log("sync", `reintento ${intento + 1} (${r.status})`); await new Promise(z => setTimeout(z, 1500 * (intento + 1))); return gh(path, opt, intento + 1); }
  if (r.status === 401) throw new Error("código de GitHub inválido o vencido");
  if (!r.ok) throw new Error("GitHub respondió " + r.status);
  return r.json();
}
let syncando = false, syncT = 0;
function planSync() { S.ajT = S.ajT || Date.now(); if (!SY.token) return; clearTimeout(syncT); syncT = setTimeout(() => sync(), 2500); }
async function sync(forzar) {
  if (!SY.token || syncando || (!navigator.onLine && !forzar)) return;
  syncando = true;
  try {
    if (!SY.gist) {
      const gs = await gh("/gists?per_page=100"), g = gs.find(x => x.description === GIST_DESC);
      SY.gist = g ? g.id : (await gh("/gists", { method: "POST", body: JSON.stringify({ description: GIST_DESC, public: false, files: { "progreso.json": { content: "{}" }, "subs.json": { content: "[]" } } }) })).id;
      log("sync", g ? "gist encontrado" : "gist creado");
    }
    const g = await gh("/gists/" + SY.gist), f = g.files["progreso.json"];
    let remoto = {};
    if (f) { const raw = f.truncated ? await (await fetchT(f.raw_url)).text() : f.content; try { remoto = JSON.parse(raw || "{}"); } catch { log("sync", "progreso remoto dañado: se reescribe"); } }
    const cambioLocal = mezclar(remoto);
    if (cambioLocal) { guardar(); render(); }
    const mio = JSON.stringify({ marks: S.marks, ajustes: S.ajustes, ajT: S.ajT, act: Date.now() });
    const igual = remoto.marks && JSON.stringify(remoto.marks) === JSON.stringify(S.marks) && JSON.stringify(remoto.ajustes) === JSON.stringify(S.ajustes);
    if (!igual) await gh("/gists/" + SY.gist, { method: "PATCH", body: JSON.stringify({ files: { "progreso.json": { content: mio } } }) });
    SY.ult = Date.now(); delete SY.err;
  } catch (e) { SY.err = e.message; log("sync", e.message); }
  finally { syncando = false; guardarSY(); if (vista === "mas") render(); else { const c = $(".chip.sync"); if (c) c.className = `chip sync ${SY.err ? "err" : "ok"}`; } }
}
function b64u(s) { const p = "=".repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function suscribir() {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
  await sync(true); if (SY.err) throw new Error(SY.err);
  const g = await gh("/gists/" + SY.gist); let subs = [];
  try { subs = JSON.parse(g.files["subs.json"]?.content || "[]"); } catch { log("push", "subs.json dañado"); }
  const j = sub.toJSON(), disp = /Android/.test(navigator.userAgent) ? "Android" : /iPad|iPhone/.test(navigator.userAgent) ? "iOS" : /Windows/.test(navigator.userAgent) ? "Windows" : "Otro";
  subs = subs.filter(s => s.endpoint !== j.endpoint); subs.push({ ...j, disp, silencio: !!S.ajustes.silencio, t: Date.now() });
  await gh("/gists/" + SY.gist, { method: "PATCH", body: JSON.stringify({ files: { "subs.json": { content: JSON.stringify(subs) } } }) });
  SY.push = true; guardarSY(); log("push", "suscrito (" + disp + ")");
}

/* ================= arranque ================= */
async function inicio() {
  document.documentElement.dataset.tema = S.ajustes.tema;
  const h = location.hash;
  if (h.startsWith("#vincular=")) {
    try { const v = JSON.parse(atob(decodeURIComponent(h.slice(10)))); SY.token = v.t; SY.gist = v.g; guardarSY(); log("sync", "dispositivo vinculado"); setTimeout(() => toast("¡Dispositivo vinculado! ☁️"), 600); }
    catch (e) { log("sync", "vínculo inválido: " + e.message); }
    history.replaceState(null, "", location.pathname + "#hoy");
  }
  const marca = h.match(/#hecho=(\d{4}-\d\d-\d\d)\|(\w+)/);
  const v0 = (location.hash.match(/^#(hoy|semana|ruta|progreso|mas)/) || [])[1]; if (v0) vista = v0;
  try {
    const r = await fetchT("plan.json", { cache: "no-cache" }, 20000);
    PLAN = await r.json();
    if (!PLAN.dias || !PLAN.semanas) throw new Error("plan.json sin días");
  } catch (e) { log("plan", e.message); $(".main").innerHTML = `<div class="card vacio"><div class="e">📡</div><b>No se pudo cargar el plan.</b><p class="mut small">Revisa tu conexión y recarga. Si sigue, copia el diagnóstico.</p><button class="btn" onclick="location.reload()">Recargar</button><button class="btn bl" data-acc="diag" style="margin-left:8px">Copiar diagnóstico</button></div>`; return; }
  if (!PLAN.dias[dia]) semana = lunesDe(PLAN.inicio);
  if (marca) { const [, d, id] = marca, t = tareas(d).find(z => z.id === id); if (t) { dia = d; marcar(d, t, 1); } history.replaceState(null, "", location.pathname + "#hoy"); }
  render(); sync();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (dia < hoyIso() && vista === "hoy") dia = hoyIso(); sync(); render(); } });
  setInterval(() => { if (document.visibilityState === "visible") sync(); }, 120000);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").then(r => log("sw", "registrado"), e => log("sw", "falló: " + e.message));
navigator.serviceWorker?.addEventListener("message", e => { if (e.data?.hecho) { const [d, id] = e.data.hecho.split("|"), t = PLAN && tareas(d).find(z => z.id === id); if (t) marcar(d, t, 1); } });
inicio();
