// Reine Rechenlogik ohne Oberfläche. Tage sind Texte "JJJJ-MM-TT", Wochen beginnen am Montag.
const zwei = n => String(n).padStart(2, '0');
export const tagText = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
const utc = t => { const [j, m, d] = t.split('-').map(Number); return Date.UTC(j, m - 1, d); };
export const plus = (t, n) => new Date(utc(t) + n * 864e5).toISOString().slice(0, 10);
export const abstand = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
export const wochentag = t => (new Date(utc(t)).getUTCDay() + 6) % 7; // 0 = Montag
export const montag = t => plus(t, -wochentag(t));

export const leer = () => ({ v: 1, gewohnheiten: [], log: {}, faul: {} });
const wert = (z, h, t) => (z.log[h.id] || {})[t];
export const menge = (z, h, t) => { const w = wert(z, h, t); return typeof w === 'number' ? w : 0; };
export const erledigt = (z, h, t) => menge(z, h, t) >= h.ziel;
export const pause = (z, h, t) => !erledigt(z, h, t) && (wert(z, h, t) === 'p' || !!z.faul[t]);
const erledigteTage = (z, h) => Object.keys(z.log[h.id] || {}).filter(t => erledigt(z, h, t)).sort();
export const beginn = (z, h) => { const e = erledigteTage(z, h)[0]; return e && e < h.start ? e : h.start; };
export const zuletzt = (z, h, bis) => erledigteTage(z, h).filter(t => t <= bis).pop() || null;
export const geplant = (h, t) => h.art === 'taeglich' || (h.art === 'tage' && h.tage.includes(wochentag(t)));
export const inWoche = (z, h, t) => { const m = montag(t); let n = 0; for (let i = 0; i < 7; i++) if (erledigt(z, h, plus(m, i))) n++; return n; };
export const faelligAm = (z, h, t) => { const l = zuletzt(z, h, t); return l ? plus(l, h.alle) : beginn(z, h); };

// Wohin gehört die Gewohnheit an diesem Tag? 'heute' | 'woche' | 'spaeter' | 'fertig' | 'pause'
export function stand(z, h, t) {
  if (erledigt(z, h, t)) return 'fertig';
  if (pause(z, h, t)) return 'pause';
  if (h.art === 'woche') {
    const fehlt = h.mal - inWoche(z, h, t), rest = 7 - wochentag(t);
    return fehlt <= 0 ? 'spaeter' : fehlt >= rest ? 'heute' : 'woche';
  }
  if (h.art === 'intervall') return faelligAm(z, h, t) <= t ? 'heute' : 'spaeter';
  return geplant(h, t) ? 'heute' : 'spaeter';
}

// Stärke 0–100: steigt mit jedem Mal, sinkt bei Lücken nur langsam. Pausen zählen nicht.
export function staerke(z, h, heute, ende = heute) {
  let s = 0;
  const schritt = (w, halb) => { const m = 0.5 ** (1 / halb); s = s * m + w * (1 - m); };
  const jeWoche = h.art === 'woche' ? h.mal : 7 / h.alle, halb = 10 * Math.sqrt(7 / jeWoche);
  let letzter = null;
  for (let t = beginn(z, h); t <= ende; t = plus(t, 1)) {
    const ok = erledigt(z, h, t);
    if (ok) letzter = t;
    if (pause(z, h, t)) continue;
    if (h.art === 'woche') {
      const n = inWoche(z, h, t), laeuft = plus(montag(t), 6) >= heute;
      if (laeuft && n < h.mal) continue;           // laufende Woche ist noch nicht verloren
      if (montag(t) < beginn(z, h) && n < h.mal) continue; // angebrochene erste Woche
      schritt(Math.min(1, n / h.mal), halb);
    } else if (h.art === 'intervall') {
      if (!letzter) { if (t < heute) schritt(0, halb); continue; }
      const alt = abstand(letzter, t);
      if (alt < h.alle) schritt(1, halb); else if (t < heute) schritt(0, halb);
    } else if (geplant(h, t)) {
      if (t < heute || ok) schritt(Math.min(1, menge(z, h, t) / h.ziel), 10);
    } else if (ok) schritt(1, 10);                 // Kür an einem freien Tag
  }
  return Math.round(s * 100);
}

// Was bleibt liegen? null = alles im Lot, sonst { anteil 0–1, text }
export function rueckstand(z, h, heute) {
  const ab = beginn(z, h);
  if (h.art === 'woche') {
    const m = plus(montag(heute), -7);
    if (ab > m) return null;
    let frei = 0; for (let i = 0; i < 7; i++) if (pause(z, h, plus(m, i))) frei++;
    const soll = Math.min(h.mal, 7 - frei), n = inWoche(z, h, m);
    if (n >= soll || inWoche(z, h, heute) >= h.mal) return null;
    return { anteil: (soll - n) / soll, text: h.mal === 1 ? 'Letzte Woche ausgefallen' : `Letzte Woche ${n} von ${soll} Mal` };
  }
  if (h.art === 'intervall') {
    if (pause(z, h, heute)) return null;
    const d = abstand(faelligAm(z, h, heute), heute);
    return d < 1 ? null : { anteil: Math.min(1, d / h.alle), text: `Seit ${d === 1 ? '1 Tag' : d + ' Tagen'} überfällig` };
  }
  let soll = 0, weg = 0;
  for (let i = 1; i <= 7; i++) {
    const t = plus(heute, -i);
    if (t < ab || !geplant(h, t) || pause(z, h, t)) continue;
    soll++; if (!erledigt(z, h, t)) weg++;
  }
  return weg ? { anteil: weg / soll, text: `${weg} von ${soll} Mal ausgelassen` } : null;
}

// Letzte Woche, auf die man zurückblicken kann: sonntags die laufende, sonst die vorige.
export const rueckblickWoche = heute => wochentag(heute) === 6 ? montag(heute) : plus(montag(heute), -7);
// Bilanz einer Woche ab Montag m. null = in dieser Woche nicht dran.
// offen = heute noch zu schaffen; ein offener heutiger Tag zählt nicht als ausgelassen.
export function bilanz(z, h, m, heute) {
  const so = plus(m, 6), ab = beginn(z, h), tage = Array.from({ length: 7 }, (_, i) => plus(m, i)).filter(t => t >= ab && t <= heute);
  if (!tage.length) return null;
  const n = tage.filter(t => erledigt(z, h, t)).length, laeuft = so >= heute;
  const heuteFrei = laeuft && !erledigt(z, h, heute) && !pause(z, h, heute);
  let soll, offen = false;
  if (h.art === 'woche') {
    soll = Math.min(h.mal, tage.filter(t => !pause(z, h, t)).length); offen = heuteFrei && n < soll;
  } else if (h.art === 'intervall') {
    const faellig = faelligAm(z, h, so) <= so && !tage.every(t => pause(z, h, t));
    soll = n || (faellig ? 1 : 0); offen = heuteFrei && !n && faellig;
  } else {
    const plan = tage.filter(t => geplant(h, t) && !pause(z, h, t));
    offen = heuteFrei && geplant(h, heute); soll = plan.length - (offen ? 1 : 0);
  }
  if (!soll && !n && !offen) return null;
  const plusStaerke = staerke(z, h, laeuft ? heute : plus(so, 1), laeuft ? heute : so) - staerke(z, h, m, plus(m, -1));
  return { n, soll, offen, gut: n >= soll * 0.8, plus: plusStaerke };
}

export const vorWieLange = (t, heute) => {
  if (!t) return 'Noch nie gemacht';
  const d = abstand(t, heute);
  return d === 0 ? 'Zuletzt heute' : d === 1 ? 'Zuletzt gestern' : `Zuletzt vor ${d} Tagen`;
};
const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export function rhythmus(h) {
  const m = h.ziel > 1 ? `, je ${h.ziel}${h.einheit ? ' ' + h.einheit : ''}` : '';
  if (h.art === 'taeglich') return 'Jeden Tag' + m;
  if (h.art === 'tage') return [...h.tage].sort().map(i => TAGE[i]).join(', ') + m;
  if (h.art === 'woche') return (h.mal === 1 ? 'Einmal pro Woche' : `${h.mal}-mal pro Woche`) + m;
  return (h.alle === 7 ? 'Alle 7 Tage' : h.alle === 14 ? 'Alle 2 Wochen' : `Alle ${h.alle} Tage`) + m;
}

const istTag = t => /^\d{4}-\d\d-\d\d$/.test(t) && !isNaN(utc(t)) && plus(t, 0) === t;
const zahl = (x, min, max, sonst) => { const n = Math.round(Number(x)); return n >= min && n <= max ? n : sonst; };
// Prüft gespeicherte oder importierte Daten und wirft bei Unbrauchbarem einen Fehler.
export function pruefe(roh, heute) {
  if (!roh || typeof roh !== 'object' || !Array.isArray(roh.gewohnheiten)) throw new Error('Keine Faulpelz-Datei');
  const z = leer(), ids = new Set();
  for (const g of roh.gewohnheiten) {
    if (!g || typeof g.name !== 'string' || !/^[\w-]{1,40}$/.test(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    const tage = Array.isArray(g.tage) ? [...new Set(g.tage.filter(i => Number.isInteger(i) && i >= 0 && i < 7))] : [];
    let art = ['taeglich', 'tage', 'woche', 'intervall'].includes(g.art) ? g.art : 'taeglich';
    if (art === 'tage' && !tage.length) art = 'taeglich';
    z.gewohnheiten.push({
      id: g.id, name: g.name.slice(0, 60), tier: String(g.tier || 'allgemein'), farbe: zahl(g.farbe, 0, 7, 0), art, tage,
      mal: zahl(g.mal, 1, 7, 1), alle: zahl(g.alle, 2, 365, 7), ziel: zahl(g.ziel, 1, 999, 1), einheit: String(g.einheit || '').slice(0, 20),
      start: istTag(g.start) ? g.start : heute, archiv: !!g.archiv, morgens: !!g.morgens
    });
    const l = z.log[g.id] = {}, alt = (roh.log || {})[g.id] || {};
    for (const t in alt) if (istTag(t) && (alt[t] === 'p' || (Number.isFinite(alt[t]) && alt[t] > 0))) l[t] = alt[t];
  }
  if (istTag(roh.gesehen)) z.gesehen = roh.gesehen;
  for (const t in roh.faul || {}) if (istTag(t) && roh.faul[t]) z.faul[t] = true;
  return z;
}
