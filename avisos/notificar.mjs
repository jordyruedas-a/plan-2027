// Manda los avisos suaves del Plan 2027 (lo corre GitHub Actions). Hora: America/Monterrey.
import webpush from "web-push";
import { readFileSync } from "node:fs";

const { GIST_ID, VAPID_PUBLIC, VAPID_PRIVATE, TIPO_FORZADO } = process.env;
webpush.setVapidDetails("mailto:avisos@plan2027.invalid", VAPID_PUBLIC, VAPID_PRIVATE);
const plan = JSON.parse(readFileSync(new URL("../plan.json", import.meta.url)));

const ahora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Monterrey" }));
const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
const h = ahora.getHours(), dow = ahora.getDay(), finde = dow === 0 || dow === 6;
let tipo = TIPO_FORZADO || (h >= 6 && h < 9 && !finde ? "manana" : h >= 9 && h < 12 && finde ? "manana" : h >= 12 && h < 16 ? "sapo"
  : h >= 17 && h < 20 && dow === 0 ? "semana" : h >= 20 || h < 2 ? "noche" : null);
console.log("hora local", ahora.toISOString(), "tipo", tipo);
if (!tipo) process.exit(0);

const r = await fetch(`https://api.github.com/gists/${GIST_ID}`, { headers: { Accept: "application/vnd.github+json" } });
if (!r.ok) { console.error("gist", r.status); process.exit(1); }
const g = await r.json();
const leer = async f => { if (!f) return null; return JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content || "null"); };
const prog = (await leer(g.files["progreso.json"])) || {}, subs = (await leer(g.files["subs.json"])) || [];
if (!subs.length) { console.log("sin suscripciones"); process.exit(0); }
const marks = prog.marks || {};
const est = (d, t) => (marks[`${d}|${t.id}`] || {}).s || 0;
const dia = plan.dias[hoy]; if (!dia) { console.log("fuera del plan"); process.exit(0); }
const nuc = dia.tareas.filter(t => !t.opc), hechas = nuc.filter(t => est(hoy, t));
const E = { datos: "💻", ingles: "🇺🇸", pbi: "📊", piano: "🎹", guitarra: "🎸", extra: "⚡", idioma: "🗣️", biblia: "📖", anki: "🧠", caminar: "👟" };
const N = { datos: "Programación", ingles: "Inglés", pbi: "Power BI", piano: "Piano", guitarra: "Guitarra", extra: "Extra", idioma: "Idiomas", biblia: "Biblia", anki: "Anki", caminar: "Caminar" };
const principal = nuc.find(t => ["datos", "ingles", "pbi", "piano", "guitarra"].includes(t.area)) || nuc[0];
const thumb = t => { const y = (t?.rec || []).find(x => x.t === "yt"); return y ? `https://i.ytimg.com/vi/${y.id}/hqdefault.jpg` : undefined; };
const racha = () => { let n = 0, d = new Date(ahora); d.setDate(d.getDate() - 1);
  for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, x = plan.dias[k];
    if (!x || !x.tareas.some(t => est(k, t))) break; n++; d.setDate(d.getDate() - 1); } return n; };

let msg = null;
if (tipo === "manana") {
  const lista = nuc.map(t => E[t.area]).join(" ");
  msg = { title: `☀️ Hoy: ${N[principal.area]} · ${principal.min} min`, body: `${principal.txt}\n${lista} ${nuc.length} cosas · empieza por la primera`, image: thumb(principal), tag: "manana" };
} else if (tipo === "sapo") {
  if (est(hoy, principal)) process.exit(0);
  msg = { title: `🐸 Tu sapo de hoy: ${E[principal.area]} ${N[principal.area]}`, body: `${principal.txt} (${principal.min} min). Si no da, 10 min y marca ½.`, image: thumb(principal), tag: "sapo", hecho: `${hoy}|${principal.id}` };
} else if (tipo === "noche") {
  if (hechas.length) process.exit(0);
  const rc = racha();
  msg = { title: rc ? `🔥 Tu racha de ${rc} días te espera` : "🌱 ¿Aunque sea ½ hoy?", body: "10 minutos de lo que sea cuentan. Lo de ayer no se acumula.", tag: "noche" };
} else if (tipo === "semana") {
  let n = 0, hh = 0; const d0 = new Date(ahora); d0.setDate(d0.getDate() - 6);
  for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    for (const t of (plan.dias[k]?.tareas || []).filter(t => !t.opc)) { n++; hh += est(k, t); } }
  const p = n ? Math.round(hh / n * 100) : 0;
  msg = { title: `📊 Tu semana: ${p}%`, body: p >= 70 ? "¡Semanón! Mañana empieza otra igual de tranquila." : "Cada semana empieza de cero. ¿Qué cambio pequeño haces esta?", tag: "semana", url: "./#progreso" };
}
let ok = 0;
for (const s of subs) {
  try { await webpush.sendNotification(s, JSON.stringify({ ...msg, silent: !!s.silencio }), { TTL: 3 * 3600, urgency: "normal" }); ok++; }
  catch (e) { console.error("push", s.disp, e.statusCode, e.body?.slice?.(0, 120)); }
}
console.log(`enviados ${ok}/${subs.length}`);
