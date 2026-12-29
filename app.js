import * as L from './logik.js?v=3';
import { faultier, TIERE } from './faultier.js?v=3';

const KEY = 'faulpelz', $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const FARBEN = ['Grün', 'Blau', 'Rot', 'Orange', 'Violett', 'Türkis', 'Gelb', 'Grau'];
const I = (d, w = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HAKEN = I('<path d="M5 12.5l5 5L19.5 7"/>', 3.2), PLUS = I('<path d="M12 5v14M5 12h14"/>', 2.8), ZU = I('<path d="M6 6l12 12M18 6L6 18"/>', 2.8);
const PUNKTE = I('<path d="M5 12h.01M12 12h.01M19 12h.01"/>', 3.6);
const heute = () => L.tagText(new Date());
const datum = (t, o) => { const [j, m, d] = t.split('-'); return new Date(j, m - 1, d).toLocaleDateString('de-DE', o); };
const lang = t => datum(t, { weekday: 'long', day: 'numeric', month: 'long' });

let z = L.leer(), stumm = false;
try {
  const roh = localStorage.getItem(KEY);
  if (roh) try { z = L.pruefe(JSON.parse(roh), heute()); } catch { localStorage.setItem(`${KEY}-defekt-${Date.now()}`, roh); }
} catch { stumm = true; }
function sichern() {
  try { localStorage.setItem(KEY, JSON.stringify(z)); stumm = false; } catch { stumm = true; }
  if (stumm) melde('Speichern klappt gerade nicht. Bitte eine Sicherung herunterladen.');
}

let reiter = 'heute', jetzt = heute(), tag = jetzt, liste = null, blatt = null, freut = null, uhr;
const aktiv = () => z.gewohnheiten.filter(h => !h.archiv);
const finde = id => z.gewohnheiten.find(h => h.id === id);
function melde(t) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(uhr); uhr = setTimeout(() => m.classList.remove('an'), 3200); }
function setze(h, t, w) { const l = z.log[h.id] ||= {}; if (w) l[t] = w; else delete l[t]; sichern(); }

// ---------- Bausteine ----------
const bild = (h, laune) => `<div class="bild f${h.farbe} ${freut === h.id ? 'freut' : ''}">${faultier(h.tier, laune)}</div>`;
function knopf(h, t) {
  const n = L.menge(z, h, t), an = L.erledigt(z, h, t);
  if (h.ziel === 1) return `<button class="haken ${an ? 'an' : ''}" data-a="haken" data-id="${h.id}" data-t="${t}" aria-pressed="${an}" aria-label="${esc(h.name)} erledigt">${HAKEN}</button>`;
  return `${n ? `<button class="minus" data-a="minus" data-id="${h.id}" data-t="${t}" aria-label="${esc(h.name)}: eins weniger">−</button>` : ''}<button class="haken ${an ? 'an' : ''}" data-a="mehr" data-id="${h.id}" data-t="${t}" aria-label="${esc(h.name)}: eins mehr, ${n} von ${h.ziel}">${an ? HAKEN : '+1'}</button>`;
}
function zeile(h, t, art) {
  const n = L.menge(z, h, t), ein = h.einheit ? ' ' + esc(h.einheit) : '';
  let u = esc(L.rhythmus(h));
  if (h.ziel > 1) u = `${n} / ${h.ziel}${ein}`;
  else if (h.art === 'woche' && h.mal > 1) u = `${L.inWoche(z, h, t)} von ${h.mal} diese Woche`;
  if (art === 'spaeter') {
    if (h.art === 'intervall') u = `Wieder dran am ${datum(L.faelligAm(z, h, t), { day: 'numeric', month: 'long' })}`;
    else if (h.art === 'woche') u = 'Für diese Woche geschafft';
  } else if (art === 'heute' && h.art === 'woche') u += ', wird knapp';
  else if (art === 'pause') u = 'Pause';
  return `<div class="karte f${h.farbe} ${art}">${bild(h, art === 'fertig' ? 'wach' : art === 'pause' ? 'schlaf' : 'muede')}<button class="info" data-a="detail" data-id="${h.id}"><b>${esc(h.name)}</b><span>${u}</span>${h.ziel > 1 ? `<div class="balken"><i style="width:${Math.min(100, n / h.ziel * 100)}%"></i></div>` : ''}</button>${knopf(h, t)}</div>`;
}
function punkt(h, t, inhalt, klick) {
  const w = (z.log[h.id] || {})[t], ok = L.erledigt(z, h, t), p = L.pause(z, h, t), kommt = t > jetzt;
  const muss = !kommt && t < jetzt && t >= L.beginn(z, h) && L.geplant(h, t);
  const k = ok ? 'ok' : p ? 'pause' : muss ? 'fehlt' : L.geplant(h, t) && !kommt ? 'offen' : 'frei';
  const wort = ok ? 'erledigt' : p ? 'Pause' : muss ? 'ausgelassen' : 'offen';
  const i = inhalt ?? (ok ? HAKEN : p ? 'II' : typeof w === 'number' ? w : '');
  return `<button class="punkt ${k}" data-a="${klick}" data-id="${h.id}" data-t="${t}" ${kommt ? 'disabled' : ''} aria-label="${lang(t)}: ${wort}">${inhalt == null ? WT[L.wochentag(t)] : ''}<i>${i}</i></button>`;
}

// ---------- Seiten ----------
const VORLAGEN = [
  { name: 'Lesen', tier: 'lesen', farbe: 1, art: 'taeglich' },
  { name: 'Rausgehen', tier: 'raus', farbe: 0, art: 'taeglich' },
  { name: 'Wohnung putzen', tier: 'putzen', farbe: 2, art: 'woche', mal: 1 },
  { name: 'Sport', tier: 'sport', farbe: 3, art: 'woche', mal: 3 },
  { name: 'Wasser trinken', tier: 'trinken', farbe: 1, art: 'taeglich', ziel: 8, einheit: 'Gläser' },
  { name: 'Pflanzen gießen', tier: 'pflanzen', farbe: 5, art: 'intervall', alle: 7 },
  { name: 'Papierkram', tier: 'papierkram', farbe: 7, art: 'intervall', alle: 14 }
];
const kopfzeile = (titel, unter) => `<header class="kopf"><div><h1>${titel}</h1>${unter ? `<p class="leise">${unter}</p>` : ''}</div><div style="display:flex;gap:8px"><button class="rund" data-a="menue" aria-label="Einstellungen">${PUNKTE}</button><button class="rund" data-a="neu" aria-label="Neue Gewohnheit">${PLUS}</button></div></header>`;

function seiteHeute() {
  const hs = aktiv();
  if (!hs.length) {
    return kopfzeile('Faulpelz') + `<div class="leerbild">${faultier('allgemein', 'wach')}</div><p class="mitte"><b>Womit fangen wir an?</b></p><p class="mitte leise">Tippe auf eine Vorlage oder lege mit + deine eigene an. Zwei oder drei reichen für den Start.</p><h2>Vorlagen</h2>`
      + VORLAGEN.map((v, i) => { const h = fuelle(v); return `<button class="karte vorlage f${h.farbe}" data-a="vorlage" data-i="${i}">${bild(h, 'muede')}<span class="info"><b>${h.name}</b><span>${esc(L.rhythmus(h))}</span></span></button>`; }).join('');
  }
  const g = { heute: [], woche: [], spaeter: [], fertig: [], pause: [] };
  for (const h of hs) g[L.stand(z, h, tag)].push(h);
  const streifen = Array.from({ length: 7 }, (_, i) => L.plus(jetzt, i - 6)).map(t => {
    let ok = 0, soll = 0;
    for (const h of hs) { const s = L.stand(z, h, t); if (s === 'fertig') { ok++; soll++; } else if (s === 'heute') soll++; }
    return `<button class="tag" data-a="tag" data-t="${t}" aria-pressed="${t === tag}" aria-label="${lang(t)}">${WT[L.wochentag(t)]}<b>${+t.slice(8)}</b><i style="--p:${soll ? ok / soll * 100 : 0}%"></i></button>`;
  }).join('');
  const block = (titel, art) => g[art].length ? `<h2>${titel} <span>${g[art].length}</span></h2>` + g[art].map(h => zeile(h, tag, art)).join('') : '';
  const faul = !!z.faul[tag], monat = Object.keys(z.faul).filter(t => t.startsWith(tag.slice(0, 7))).length;
  const titel = tag === jetzt ? 'Heute' : tag === L.plus(jetzt, -1) ? 'Gestern' : datum(tag, { weekday: 'long' });
  const ruhig = !g.heute.length && !faul;
  const rw = L.rueckblickWoche(jetzt), frisch = tag === jetzt && [6, 0].includes(L.wochentag(jetzt)) && z.gesehen !== rw && hatRueckblick(rw);
  return kopfzeile(titel, lang(tag)) + `<div class="tage">${streifen}</div>`
    + (frisch ? `<button class="karte vorlage einladung f0" data-a="rueckblick"><div class="bild">${faultier('allgemein', 'wach')}</div><span class="info"><b>Dein Wochenrückblick ist da</b><span>Kurz schauen, wie es lief</span></span></button>` : '')
    + (ruhig ? `<div class="leerbild" style="width:130px">${faultier('ruhe', 'wach')}</div><p class="mitte"><b>${g.woche.length ? 'Heute muss nichts mehr.' : 'Alles erledigt. Zeit zum Abhängen.'}</b></p>` : '')
    + block('Dran', 'heute') + block('Irgendwann diese Woche', 'woche') + block('Erledigt', 'fertig') + block('Pause', 'pause') + block('Gerade nicht dran', 'spaeter')
    + `<div style="margin-top:22px"><button class="knopf zart" data-a="faul" aria-pressed="${faul}">${faul ? 'Fauler Tag ist an. Doch weitermachen?' : 'Fauler Tag: heute zählt nichts'.replace('heute', tag === jetzt ? 'heute' : 'dieser Tag')}</button><p class="mitte leise klein">${monat === 1 ? '1 fauler Tag' : `${monat} faule Tage`} in diesem Monat</p></div>`;
}

function seiteLiegt() {
  const hs = aktiv();
  if (!liste) liste = hs.map(h => ({ id: h.id, r: L.rueckstand(z, h, jetzt) })).filter(x => x.r).sort((a, b) => b.r.anteil - a.r.anteil);
  const da = liste.filter(x => finde(x.id) && !finde(x.id).archiv);
  const kopf = kopfzeile('Liegengeblieben', da.length ? 'Tippe auf einen Tag, um ihn nachzutragen.' : '');
  if (!da.length) return kopf + `<div class="leerbild">${faultier('allgemein', 'wach')}</div><p class="mitte"><b>Hier liegt nichts herum.</b></p><p class="mitte leise">Sobald du etwas auslässt, taucht es hier auf.</p>`;
  const karte = x => {
    const h = finde(x.id), r = L.rueckstand(z, h, jetzt), an = L.erledigt(z, h, jetzt);
    return `<div class="karte liegt f${h.farbe}"><div class="oben">${bild(h, an || !r ? 'wach' : 'schlaf')}<button class="info" data-a="detail" data-id="${h.id}"><b>${esc(h.name)}</b><span>${r ? r.text : 'Aufgeholt'}<br>${L.vorWieLange(L.zuletzt(z, h, jetzt), jetzt)}</span></button>${knopf(h, jetzt)}</div>
      <div class="punkte">${Array.from({ length: 7 }, (_, i) => punkt(h, L.plus(jetzt, i - 6), null, 'punkt')).join('')}</div>
      ${x.r.anteil >= .7 && r ? `<button class="text klein" data-a="bearbeiten" data-id="${h.id}">Zu viel vorgenommen? Rhythmus ändern</button>` : ''}</div>`;
  };
  const viel = da.filter(x => x.r.anteil >= .5), wenig = da.filter(x => x.r.anteil < .5);
  return kopf + (viel.length ? '<h2>Kommt zu kurz</h2>' + viel.map(karte).join('') : '') + (wenig.length ? '<h2>Ab und zu ausgelassen</h2>' + wenig.map(karte).join('') : '');
}

const hatRueckblick = m => aktiv().some(h => L.bilanz(z, h, m, jetzt));
function blattRueckblick() {
  const m = blatt.m, so = L.plus(m, 6), laeuft = so >= jetzt, letzte = L.rueckblickWoche(jetzt);
  const alle = aktiv().map(h => ({ h, b: L.bilanz(z, h, m, jetzt) })).filter(x => x.b);
  const offen = alle.filter(x => x.b.offen), gut = alle.filter(x => !x.b.offen && x.b.gut), kurz = alle.filter(x => !x.b.offen && !x.b.gut).sort((a, b) => a.b.n / a.b.soll - b.b.n / b.b.soll);
  const summe = w => aktiv().reduce((s, h) => s + (L.bilanz(z, h, w, jetzt)?.n || 0), 0), n = summe(m), alt = summe(L.plus(m, -7));
  const faul = Array.from({ length: 7 }, (_, i) => L.plus(m, i)).filter(t => z.faul[t]).length;
  const top = [...alle].sort((a, b) => b.b.plus - a.b.plus)[0];
  const satz = !n ? 'Eine Woche zum Ausruhen. Neue Woche, neuer Ast.' : kurz.length > gut.length + offen.length ? 'Eine gemächliche Woche. Jedes Mal hat trotzdem gezählt.' : kurz.length ? 'Ordentlich geklettert, mit ein paar Pausen.' : 'Eine richtig gute Woche.';
  const text = ({ h, b }) => { const s = Math.max(b.soll, b.n); return h.art === 'intervall' ? (b.n ? 'Erledigt' : b.offen ? 'Fällig' : 'War fällig') : b.soll ? `${b.n} von ${s} Mal` : 'Heute zum ersten Mal'; };
  const zeile = x => `<div class="karte f${x.h.farbe}">${bild(x.h, x.b.offen ? 'muede' : x.b.gut ? 'wach' : 'schlaf')}<button class="info" data-a="detail" data-id="${x.h.id}"><b>${esc(x.h.name)}</b><span>${text(x)}${x.b.plus > 0 ? `, Stärke +${x.b.plus}` : ''}</span></button>${x.b.offen ? knopf(x.h, jetzt) : ''}</div>`;
  const block = (t, l) => l.length ? `<h2>${t}</h2>${l.map(zeile).join('')}` : '';
  const pfeil = (k, um, d, aus) => `<button class="rund" data-a="woche" data-n="${k}" aria-label="${um}" ${aus ? 'disabled style="opacity:.3"' : ''}>${I(d, 2.8)}</button>`;
  const kurzDatum = t => datum(t, { day: 'numeric', month: 'short' });
  const schwer = kurz.find(x => x.b.soll && x.b.n / x.b.soll < .5);
  return blattKopf('Wochenrückblick') + `<div class="kopf">${pfeil(-7, 'Vorige Woche', '<path d="M15 5l-7 7 7 7"/>', !hatRueckblick(L.plus(m, -7)))}<b class="mitte">${kurzDatum(m)} bis ${kurzDatum(so)}</b>${pfeil(7, 'Nächste Woche', '<path d="M9 5l7 7-7 7"/>', m >= letzte)}</div>
  <div class="leerbild" style="width:140px">${faultier('allgemein', n ? 'wach' : 'schlaf')}</div><p class="mitte"><b>${satz}</b></p>
  <div class="zahlen"><div><b>${n}×</b>abgehakt</div><div><b>${alt}×</b>in der Woche davor</div><div><b>${faul}</b>${faul === 1 ? 'fauler Tag' : 'faule Tage'}</div></div>
  ${top && top.b.plus > 0 ? `<p class="mitte leise">Am weitesten geklettert: ${esc(top.h.name)}</p>` : ''}
  ${block('Geht heute noch', offen)}${block('Lief gut', gut)}${block('Kam zu kurz', kurz)}
  ${schwer ? `<p class="leise" style="margin-top:14px">${esc(schwer.h.name)} war gerade viel? Seltener ist auch gut.</p><button class="knopf zart" data-a="bearbeiten" data-id="${schwer.h.id}">Rhythmus ändern</button>` : ''}
  <div style="margin-top:16px"><button class="knopf" data-a="zu">${laeuft ? 'Schönen Sonntag' : 'Weiter geht’s'}</button></div>`;
}

// Ein Baum für bis zu fünf Faultiere. Jede Spalte hat einen Ast auf Höhe der Stärke.
const PLAETZE = [[], [2], [1, 3], [1, 2, 3], [0, 1, 3, 4], [0, 1, 2, 3, 4]];
function baum(hs) {
  const sitze = hs.map((h, i) => { const s = L.staerke(z, h, jetzt); return { h, s, p: PLAETZE[hs.length][i], unten: 32 + s * 2.3 }; });
  const aeste = sitze.map(({ p, unten }) => {
    const x = 50 + p * 100, y = 400 - unten, r = Math.sign(p - 2), ende = x + r * 40;
    if (!r) return `<path d="M210 ${y + 3}Q250 ${y + 9} 290 ${y + 3}" stroke-width="10"/>`;
    return `<path d="M250 ${y + 24}Q${250 + r * 40} ${y + 5} ${ende} ${y + 3}" stroke-width="9"/><path class="blatt" d="M${ende - r * 3} ${y + 3}q${r * 4} -15 ${r * 13} -13q${r * 1} 12 ${-r * 13} 13Z"/>`;
  }).join('');
  const k = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`;
  return `<div class="baum"><svg viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">
    <ellipse class="wiese" cx="250" cy="396" rx="245" ry="16"/><path class="stamm" d="M232 60C236 200 230 320 196 396Q250 384 304 396C270 320 264 200 268 60Z"/><g class="aeste">${aeste}</g>
    <g class="krone">${k(250, 42, 150, 41)}${k(95, 44, 92, 36)}${k(405, 44, 92, 36)}</g><g class="licht">${k(180, 30, 52, 20)}${k(320, 38, 46, 18)}${k(78, 38, 40, 15)}${k(425, 40, 38, 14)}</g></svg>
    ${sitze.map(({ h, s, p, unten }) => {
      const r = L.rueckstand(z, h, jetzt), laune = L.erledigt(z, h, jetzt) ? 'wach' : r && r.anteil >= .5 ? 'schlaf' : 'muede';
      return `<button class="platz" style="grid-column:${p + 1}" data-a="detail" data-id="${h.id}" aria-label="${esc(h.name)}, Stärke ${s} Prozent"><span class="luft"><span class="sitz" style="bottom:${unten}px">${faultier(h.tier, laune)}</span></span><b>${s} %</b><em>${esc(h.name)}</em></button>`;
    }).join('')}</div>`;
}

function seiteBaum() {
  const hs = aktiv();
  if (!hs.length) return kopfzeile('Baum') + `<div class="leerbild">${faultier('allgemein', 'muede')}</div><p class="mitte leise">Lege eine Gewohnheit an, dann klettert hier dein erstes Faultier.</p>`;
  const gruppen = []; for (let i = 0; i < hs.length; i += 5) gruppen.push(hs.slice(i, i + 5));
  return kopfzeile('Baum', 'Mit jedem Mal klettern sie höher.') + gruppen.map(baum).join('') + `${hatRueckblick(L.rueckblickWoche(jetzt)) ? '<button class="knopf zart" style="margin-top:16px" data-a="rueckblick">Wochenrückblick ansehen</button>' : '<p class="leise klein" style="margin-top:16px">Deinen ersten Wochenrückblick gibt es am Sonntag.</p>'}<h2>So wird geklettert</h2><p class="leise">Die Stärke zeigt, wie fest eine Gewohnheit sitzt. Sie wächst langsam und sinkt bei Lücken nur ein wenig. Ein verpasster Tag wirft dich also nie auf null zurück.</p>`;
}

function zeichne() {
  const fokus = document.activeElement?.dataset, merk = fokus?.a && { ...fokus };
  $('#seite').innerHTML = { heute: seiteHeute, liegt: seiteLiegt, baum: seiteBaum }[reiter]();
  const n = aktiv().filter(h => L.rueckstand(z, h, jetzt)).length;
  $('#leiste').innerHTML = [['heute', 'Heute', '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5.5 -6"/>'], ['liegt', 'Liegengeblieben', '<path d="M3 18h18M5 18c0-5 3-8 7-8s7 3 7 8M9 6h4l-4 0M15 3h4l-4 4h4"/>'], ['baum', 'Baum', '<path d="M12 21v-9M12 16l4-3M12 14a6 5.5 0 1 1 0-11 6 5.5 0 0 1 0 11Z"/>']]
    .map(([k, t, i]) => `<button data-a="reiter" data-k="${k}" ${k === reiter ? 'aria-current="page"' : ''}>${I(i, 2)}${t}${k === 'liegt' && n ? `<u aria-label="${n} offen">${n}</u>` : ''}</button>`).join('');
  if (merk && !$('#blatt').open) [...document.querySelectorAll(`[data-a="${merk.a}"]`)].find(e => ['id', 't', 'k'].every(k => e.dataset[k] === merk[k]))?.focus({ preventScroll: true });
  freut = null;
}

// ---------- Blätter ----------
const blattKopf = t => `<header class="kopf"><h1>${t}</h1><button class="rund" data-a="zu" aria-label="Schließen">${ZU}</button></header>`;
function zeigeBlatt(oben) {
  const d = $('#blatt'), y = d.scrollTop;
  d.innerHTML = `<div class="innen">${{ detail: blattDetail, rueckblick: blattRueckblick, form: blattForm, menue: blattMenue }[blatt.art]()}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = oben ? 0 : y;
}
const fertig = () => { if (blatt && !$('#blatt').open) { blatt = null; zeichne(); } };
const zu = () => { $('#blatt').close(); fertig(); };
$('#blatt').addEventListener('close', fertig); // auch bei Escape oder Zurück-Geste
$('#blatt').addEventListener('click', e => { if (e.target.id === 'blatt') zu(); });

function blattDetail() {
  const h = finde(blatt.id), m = blatt.monat, erster = m + '-01', leerfelder = L.wochentag(erster);
  const [j, mo] = m.split('-').map(Number), tage = new Date(j, mo, 0).getDate();
  const alle = Object.keys(z.log[h.id] || {}).filter(t => L.erledigt(z, h, t)), grenze = L.plus(jetzt, -29);
  return blattKopf(esc(h.name)) + `<div class="karte f${h.farbe}">${bild(h, L.erledigt(z, h, jetzt) ? 'wach' : 'muede')}<div class="info"><b>${esc(L.rhythmus(h))}</b><span>${L.vorWieLange(L.zuletzt(z, h, jetzt), jetzt)}</span></div>${h.archiv ? '' : knopf(h, jetzt)}</div>
  <div class="zahlen"><div><b>${L.staerke(z, h, jetzt)} %</b>Stärke</div><div><b>${alle.filter(t => t >= grenze).length}×</b>in 30 Tagen</div><div><b>${alle.length}×</b>insgesamt</div></div>
  <header class="kopf" style="margin:18px 0 6px"><button class="rund" data-a="monat" data-n="-1" aria-label="Voriger Monat">${I('<path d="M15 5l-7 7 7 7"/>', 2.8)}</button><b>${datum(erster, { month: 'long', year: 'numeric' })}</b><button class="rund" data-a="monat" data-n="1" aria-label="Nächster Monat" ${m >= jetzt.slice(0, 7) ? 'disabled style="opacity:.3"' : ''}>${I('<path d="M9 5l7 7-7 7"/>', 2.8)}</button></header>
  <div class="monat f${h.farbe}">${WT.map(t => `<span>${t}</span>`).join('')}${'<span></span>'.repeat(leerfelder)}${Array.from({ length: tage }, (_, i) => punkt(h, L.plus(erster, i), i + 1, 'kalender')).join('')}</div>
  <p class="leise klein">Tippen wechselt zwischen erledigt, Pause und offen.</p>
  <div style="margin-top:16px"><button class="knopf zart" data-a="bearbeiten" data-id="${h.id}">Bearbeiten</button></div>`;
}

const fuelle = v => ({ id: '', name: '', tier: 'allgemein', farbe: 0, art: 'taeglich', tage: [], mal: 1, alle: 7, ziel: 1, einheit: '', start: heute(), archiv: false, ...v });
function blattForm() {
  const f = blatt.f, w = (k, v, t) => `<button type="button" data-a="feld" data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}">${t}</button>`;
  const zaehler = (k, t, um) => `<div class="zaehler"><button type="button" data-a="dreh" data-k="${k}" data-n="-1" aria-label="${um}: weniger">−</button><output>${t}</output><button type="button" data-a="dreh" data-k="${k}" data-n="1" aria-label="${um}: mehr">+</button></div>`;
  return blattKopf(f.id ? 'Bearbeiten' : 'Neue Gewohnheit') + `<form id="form">
  <label for="name" style="margin-top:0">Name</label><input id="name" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="z. B. 10 Minuten lesen" value="${esc(f.name)}">
  <fieldset><legend>Wie oft?</legend><div class="wahl">${w('art', 'taeglich', 'Jeden Tag')}${w('art', 'tage', 'Feste Tage')}${w('art', 'woche', 'Pro Woche')}${w('art', 'intervall', 'Alle … Tage')}</div>
  ${f.art === 'tage' ? `<div class="wahl sieben">${WT.map((t, i) => `<button type="button" data-a="wtag" data-i="${i}" aria-pressed="${f.tage.includes(i)}">${t}</button>`).join('')}</div>` : ''}
  ${f.art === 'woche' ? zaehler('mal', f.mal === 1 ? 'Einmal pro Woche' : `${f.mal}-mal pro Woche`, 'Mal pro Woche') + '<p class="leise klein">Der Wochentag ist egal.</p>' : ''}
  ${f.art === 'intervall' ? zaehler('alle', `Alle ${f.alle} Tage`, 'Abstand in Tagen') + '<p class="leise klein">Gezählt ab dem letzten Mal.</p>' : ''}</fieldset>
  <fieldset><legend>Wie viel pro Tag?</legend>${zaehler('ziel', f.ziel === 1 ? 'Einmal abhaken' : `${f.ziel} ${esc(f.einheit) || 'Mal'}`, 'Menge')}
  ${f.ziel > 1 ? `<label for="einheit">Einheit</label><input id="einheit" type="text" maxlength="20" autocomplete="off" placeholder="z. B. Gläser" value="${esc(f.einheit)}">` : ''}</fieldset>
  <fieldset><legend>Faultier</legend><div class="tiere f${f.farbe}">${Object.entries(TIERE).map(([k, t]) => `<button type="button" data-a="feld" data-k="tier" data-v="${k}" aria-pressed="${f.tier === k}">${faultier(k, f.tier === k ? 'wach' : 'muede')}${t.name}</button>`).join('')}</div></fieldset>
  <fieldset><legend>Farbe</legend><div class="farben">${FARBEN.map((n, i) => `<button type="button" class="f${i}" data-a="farbe" data-i="${i}" aria-pressed="${f.farbe === i}" aria-label="${n}"></button>`).join('')}</div></fieldset>
  <div style="margin-top:24px"><button class="knopf" type="submit">Speichern</button>
  ${f.id ? `<button type="button" class="knopf zart" data-a="hoeher">In der Liste nach oben</button><button type="button" class="knopf zart" data-a="archiv">${f.archiv ? 'Aus dem Archiv holen' : 'Archivieren'}</button><button type="button" class="knopf weg" data-a="loeschen">${blatt.sicher ? 'Wirklich mit allen Einträgen löschen' : 'Löschen'}</button>` : ''}</div></form>`;
}
function blattMenue() {
  const alt = z.gewohnheiten.filter(h => h.archiv);
  return blattKopf('Einstellungen') + `<h2 style="margin-top:0">Sicherung</h2><p class="leise">Alles bleibt auf diesem Gerät. Eine Sicherung schützt dich, falls du das Handy wechselst oder den Browser leerst.</p>
  <div style="margin-top:12px"><button class="knopf" data-a="export">Sicherung herunterladen</button><button class="knopf zart" data-a="import">Sicherung einspielen</button></div>
  ${alt.length ? `<h2>Archiv</h2>${alt.map(h => `<button class="karte vorlage" data-a="detail" data-id="${h.id}">${bild(h, 'schlaf')}<span class="info"><b>${esc(h.name)}</b><span>${esc(L.rhythmus(h))}</span></span></button>`).join('')}` : ''}
  <h2>Erinnerungen</h2><p class="leise">Faulpelz meldet sich nicht von selbst. Stell dir dafür eine tägliche Erinnerung in der App deiner Wahl.</p>`;
}

// ---------- Aktionen ----------
const neu = () => { zeichne(); if (blatt) zeigeBlatt(); };
const oeffne = (b) => { blatt = b; zeigeBlatt(true); };
const detail = id => oeffne({ art: 'detail', id, monat: jetzt.slice(0, 7) });
const AKTION = {
  reiter: d => { reiter = d.k; liste = null; zeichne(); scrollTo(0, 0); },
  tag: d => { tag = d.t; zeichne(); },
  haken: d => { const h = finde(d.id), an = L.erledigt(z, h, d.t); setze(h, d.t, an ? 0 : 1); if (!an) freut = h.id; neu(); },
  mehr: d => { const h = finde(d.id), n = L.menge(z, h, d.t) + 1; setze(h, d.t, n); if (n === h.ziel) freut = h.id; neu(); },
  minus: d => { const h = finde(d.id); setze(h, d.t, Math.max(0, L.menge(z, h, d.t) - 1)); neu(); },
  punkt: d => { const h = finde(d.id), an = L.erledigt(z, h, d.t); setze(h, d.t, an ? 0 : h.ziel); if (!an) freut = h.id; neu(); },
  kalender: d => { const h = finde(d.id), w = (z.log[h.id] || {})[d.t]; setze(h, d.t, L.erledigt(z, h, d.t) ? 'p' : w === 'p' ? 0 : h.ziel); neu(); },
  faul: () => { if (z.faul[tag]) delete z.faul[tag]; else z.faul[tag] = true; sichern(); zeichne(); },
  detail: d => detail(d.id),
  monat: d => { const [j, m] = blatt.monat.split('-').map(Number); blatt.monat = L.tagText(new Date(j, m - 1 + +d.n, 1)).slice(0, 7); zeigeBlatt(); },
  neu: () => oeffne({ art: 'form', f: fuelle({ farbe: z.gewohnheiten.length % 8 }) }),
  vorlage: d => oeffne({ art: 'form', f: fuelle(VORLAGEN[d.i]) }),
  bearbeiten: d => oeffne({ art: 'form', f: structuredClone(finde(d.id)) }),
  rueckblick: () => { const m = L.rueckblickWoche(jetzt); z.gesehen = m; sichern(); oeffne({ art: 'rueckblick', m }); },
  woche: d => { blatt.m = L.plus(blatt.m, +d.n); zeigeBlatt(true); },
  menue: () => oeffne({ art: 'menue' }),
  zu,
  feld: d => { const f = blatt.f; if (d.k === 'tier' && !f.name.trim() && d.v !== 'allgemein') f.name = TIERE[d.v].name; f[d.k] = d.v; zeigeBlatt(); },
  farbe: d => { blatt.f.farbe = +d.i; zeigeBlatt(); },
  wtag: d => { const f = blatt.f, i = +d.i; f.tage = f.tage.includes(i) ? f.tage.filter(x => x !== i) : [...f.tage, i]; zeigeBlatt(); },
  dreh: d => { const f = blatt.f, [min, max] = { mal: [1, 7], alle: [2, 365], ziel: [1, 999] }[d.k]; const s = d.k === 'ziel' && (f.ziel > 20 || (f.ziel === 20 && d.n > 0)) ? 5 : 1; f[d.k] = Math.min(max, Math.max(min, f[d.k] + d.n * s)); zeigeBlatt(); },
  hoeher: () => { const a = z.gewohnheiten, i = a.findIndex(h => h.id === blatt.f.id); if (i > 0) { a.unshift(...a.splice(i, 1)); sichern(); } melde('Steht jetzt ganz oben.'); },
  archiv: () => { const h = finde(blatt.f.id); h.archiv = !h.archiv; sichern(); zu(); melde(h.archiv ? 'Archiviert. Du findest sie in den Einstellungen.' : 'Wieder da.'); },
  loeschen: () => { if (!blatt.sicher) { blatt.sicher = true; return zeigeBlatt(); } const id = blatt.f.id; z.gewohnheiten = z.gewohnheiten.filter(h => h.id !== id); delete z.log[id]; sichern(); zu(); melde('Gelöscht.'); },
  export: () => {
    const name = `Faulpelz ${jetzt}.json`, text = JSON.stringify(z, null, 1), datei = new File([text], name, { type: 'application/json' });
    const laden = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [datei] })) navigator.share({ files: [datei] }).catch(e => { if (e.name !== 'AbortError') laden(); }); else laden();
  },
  import: () => $('#datei').click()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) AKTION[b.dataset.a](b.dataset); });
document.addEventListener('input', e => { if (blatt?.f && ['name', 'einheit'].includes(e.target.id)) blatt.f[e.target.id] = e.target.value; });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = blatt.f; f.name = f.name.trim(); f.einheit = f.einheit.trim();
  if (!f.name) { melde('Gib der Gewohnheit noch einen Namen.'); return $('#name').focus(); }
  if (f.art === 'tage' && !f.tage.length) return melde('Wähle mindestens einen Wochentag.');
  if (f.id) Object.assign(finde(f.id), f);
  else { f.id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); f.start = jetzt; z.gewohnheiten.push(f); navigator.storage?.persist?.().catch(() => {}); }
  sichern(); liste = null; zu();
});
$('#datei').addEventListener('change', async e => {
  const d = e.target.files[0]; e.target.value = ''; if (!d) return;
  try {
    const n = L.pruefe(JSON.parse(await d.text()), jetzt);
    if (z.gewohnheiten.length && !confirm(`Die Sicherung enthält ${n.gewohnheiten.length} Gewohnheiten und ersetzt alles, was jetzt in der App steht. Einspielen?`)) return;
    z = n; sichern(); liste = null; tag = jetzt; zu(); zeichne(); melde('Sicherung eingespielt.');
  } catch { melde('Diese Datei ist keine Faulpelz-Sicherung.'); }
});
function tagwechsel() { const h = heute(); if (h === jetzt) return; if (tag === jetzt || tag < L.plus(h, -6)) tag = h; jetzt = h; liste = null; if (!blatt) zeichne(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) tagwechsel(); });
setInterval(tagwechsel, 30000);
addEventListener('storage', e => { if (e.key === KEY && e.newValue) try { z = L.pruefe(JSON.parse(e.newValue), jetzt); if (blatt) zu(); else zeichne(); } catch {} });

zeichne();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
