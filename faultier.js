// Die Faultiere: ein gemeinsamer Körper, je Tier eigene Kleidung und Gegenstände.
// Launen: 'wach' (erledigt), 'muede' (offen), 'schlaf' (liegengeblieben)
const FELL = '#a48c75', FELL2 = '#8b735e', BAUCH = '#c9b59e', GESICHT = '#f0e2cd', FLECK = '#6b5445', DUNKEL = '#2e2420', KRALLE = '#f4ead9';

// Arm von der Schulter bis zur Hand, mit drei Krallen in Richtung w (Grad)
const arm = (x1, y1, cx, cy, x2, y2, w) => {
  const k = [-24, 0, 24].map(d => {
    const r = (w + d) * Math.PI / 180, r0 = (w + d * 1.6) * Math.PI / 180;
    const ax = x2 + Math.cos(r0) * 4, ay = y2 + Math.sin(r0) * 4;
    return `M${ax.toFixed(1)} ${ay.toFixed(1)}l${(Math.cos(r) * 7).toFixed(1)} ${(Math.sin(r) * 7).toFixed(1)}`;
  }).join('');
  return `<path d="${k}" stroke="${KRALLE}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" stroke="${FELL2}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
};
const L = { // linke Arme (im Bild links)
  halt: arm(37, 78, 26, 92, 42, 94, 0), ruhe: arm(37, 78, 24, 90, 32, 103, 90),
  hoch: arm(37, 80, 14, 74, 15, 42, -90), stab: arm(37, 78, 22, 92, 20, 80, -60)
};
const R = {
  halt: arm(83, 78, 94, 92, 78, 94, 180), ruhe: arm(83, 78, 96, 90, 88, 103, 90),
  hoch: arm(83, 80, 106, 74, 105, 42, -90), stab: arm(83, 78, 98, 92, 100, 80, -120)
};
const blatt = (x, y, w, f = '#5fa052') => `<path transform="translate(${x} ${y}) rotate(${w})" d="M0 0Q7 -9 18 0Q7 9 0 0Z" fill="${f}"/>`;
const herz = (x, y, s, f = '#e2566b') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6C-14 -4 -8 -14 0 -7C8 -14 14 -4 0 6Z" fill="${f}"/>`;

export const TIERE = {
  allgemein: { name: 'Allgemein', l: 'halt', r: 'halt', vorn: `<path d="M60 104V84" stroke="#4b7f42" stroke-width="3" stroke-linecap="round"/>${blatt(60, 92, -150)}${blatt(60, 88, -30)}${blatt(60, 86, -90, '#79b868')}` },
  lesen: { name: 'Lesen', l: 'halt', r: 'halt',
    vorn: `<path d="M60 84Q48 76 34 81V104Q48 99 60 107Q72 99 86 104V81Q72 76 60 84Z" fill="#c2473f"/><path d="M60 82Q49 75 37 79V100Q49 96 60 103Q71 96 83 100V79Q71 75 60 82Z" fill="#fffaf0"/><path d="M60 82V103M42 85l12 1M42 91l12 1M78 85l-12 1M78 91l-12 1" stroke="#b9a68f" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
    kopf: `<g fill="none" stroke="#2f4a7a" stroke-width="2.6"><circle cx="48" cy="48" r="9.5"/><circle cx="72" cy="48" r="9.5"/><path d="M57.5 47Q60 45 62.5 47"/></g>` },
  putzen: { name: 'Putzen', l: 'ruhe', r: 'stab',
    hinten: `<path d="M101 22V92" stroke="#b67b3f" stroke-width="4.5" stroke-linecap="round"/><path d="M93 90H109L114 114H88Z" fill="#edc04f"/><path d="M92 94H110" stroke="#c2473f" stroke-width="4"/><path d="M96 101V113M101 101V113M106 101V113" stroke="#c9982d" stroke-width="1.8"/>`,
    kopf: `<path d="M29 38Q34 14 60 15Q86 14 91 38Q60 24 29 38Z" fill="#d95f7d"/><path d="M88 32l13 -5 -3 11 5 7 -14 -6Z" fill="#b94765"/><g fill="#fff"><circle cx="46" cy="25" r="2.3"/><circle cx="60" cy="21" r="2.3"/><circle cx="74" cy="25" r="2.3"/></g>` },
  raus: { name: 'Rausgehen', l: 'hoch', r: 'halt',
    hinten: `<rect x="28" y="66" width="64" height="40" rx="14" fill="#2f8f9c"/>`,
    vorn: `<path d="M44 74Q41 88 45 102M76 74Q79 88 75 102" stroke="#1f6975" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    kopf: `<circle cx="60" cy="5" r="7" fill="#fff3d6"/><path d="M31 34Q31 8 60 8Q89 8 89 34Z" fill="#f0a92e"/><path d="M42 14L48 30M60 9V29M78 14L72 30" stroke="#d98d17" stroke-width="2.4" stroke-linecap="round"/><path d="M31 35Q60 23 89 35" stroke="#fff3d6" stroke-width="8" stroke-linecap="round" fill="none"/>` },
  sport: { name: 'Sport', l: 'hoch', r: 'hoch',
    hinten: '', vorn: '', kopf: `<path d="M30 38Q60 24 90 38L89 45Q60 31 31 45Z" fill="#2f86c9"/><path d="M34 40Q60 28 86 40" stroke="#fff" stroke-width="1.8" fill="none"/>`,
    ganzvorn: `<path d="M12 13H108" stroke="#7b8794" stroke-width="5"/><g fill="#39434d"><rect x="3" y="1" width="8" height="24" rx="3"/><rect x="11" y="5" width="6" height="16" rx="2"/><rect x="109" y="1" width="8" height="24" rx="3"/><rect x="103" y="5" width="6" height="16" rx="2"/></g>`, l2: arm(37, 82, 13, 72, 24, 20, -90), r2: arm(83, 82, 107, 72, 96, 20, -90) },
  gesundheit: { name: 'Gesundheit', l: 'halt', r: 'halt', vorn: `${herz(60, 97, 2.1)}<path d="M44 92h9l4 -7 5 14 4 -7h10" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` },
  schlafen: { name: 'Schlafen', l: 'halt', r: 'halt', vorn: `<path d="M34 82Q60 77 86 82Q90 94 86 107Q60 112 34 107Q30 94 34 82Z" fill="#e8edfb"/><path d="M42 88Q50 93 46 101M78 88Q71 93 75 101" stroke="#b9c4e4" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    kopf: `<path d="M31 37Q40 6 72 9Q100 13 101 42Q93 30 82 28Q86 32 89 37Q60 24 31 37Z" fill="#5b62b5"/><path d="M30 39Q60 25 90 39" stroke="#e8edfb" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="101" cy="45" r="6" fill="#e8edfb"/>` },
  trinken: { name: 'Trinken', l: 'halt', r: 'halt', vorn: `<path d="M66 84L73 66" stroke="#e2566b" stroke-width="3.5" stroke-linecap="round"/><path d="M46 76H74L71 110H49Z" fill="#dff1fa"/><path d="M47 85Q54 82 60 85T73 85L71 110H49Z" fill="#4aa8dc"/><circle cx="56" cy="95" r="2" fill="#dff1fa"/><circle cx="64" cy="101" r="1.6" fill="#dff1fa"/>` },
  kochen: { name: 'Kochen', l: 'halt', r: 'stab',
    vorn: `<path d="M38 88H78Q78 109 58 109Q38 109 38 88Z" fill="#3f8f86"/><path d="M41 88Q46 78 52 85Q57 76 63 84Q70 77 75 88Z" fill="#76b454"/><circle cx="58" cy="85" r="4.5" fill="#dd4b3e"/>`,
    hinten: `<path d="M102 60V94" stroke="#b67b3f" stroke-width="4" stroke-linecap="round"/><ellipse cx="102" cy="55" rx="6.5" ry="9" fill="#c98d50"/>`,
    kopf: `<path d="M39 32V20Q28 16 34 7Q41 0 49 5Q60 -4 71 5Q79 0 86 7Q92 16 81 20V32Q60 25 39 32Z" fill="#fff"/><path d="M39 31Q60 24 81 31V24Q60 18 39 24Z" fill="#dfe4e6"/>` },
  lernen: { name: 'Lernen', l: 'halt', r: 'stab',
    hinten: `<g transform="rotate(14 100 74)"><rect x="96" y="54" width="8" height="40" fill="#f0b632"/><path d="M96 54L100 44L104 54Z" fill="#f4dcb8"/><path d="M98.6 47.500L100 44L101.4 47.500Z" fill="#2e2420"/><rect x="96" y="92" width="8" height="6" rx="2" fill="#e2768a"/></g>`,
    vorn: `<rect x="36" y="82" width="40" height="27" rx="3" fill="#3c6ea8"/><rect x="41" y="82" width="35" height="27" rx="2" fill="#4f86c6"/><rect x="49" y="88" width="19" height="7" rx="2" fill="#fff"/>`,
    kopf: `<path d="M42 21V31Q60 23 78 31V21Z" fill="#2c3440"/><path d="M60 5L98 18L60 30L22 18Z" fill="#3a4554"/><path d="M60 18L90 21V36" stroke="#f0b632" stroke-width="2.6" fill="none"/><circle cx="90" cy="38" r="3.5" fill="#f0b632"/>` },
  musik: { name: 'Musik', l: 'halt', r: 'stab',
    vorn: `<g transform="rotate(-32 60 94)"><rect x="66" y="90" width="50" height="7" rx="2" fill="#7a4a2a"/><rect x="112" y="87" width="11" height="13" rx="3" fill="#5c361d"/><circle cx="46" cy="94" r="16" fill="#d08a3e"/><circle cx="66" cy="94" r="12" fill="#d08a3e"/><circle cx="58" cy="94" r="6" fill="#5c361d"/><path d="M40 92H114M40 95.500H114" stroke="#f4ead9" stroke-width=".9"/></g>`,
    kopf: `<path d="M30 46Q28 14 60 14Q92 14 90 46" stroke="#39434d" stroke-width="5" fill="none"/><rect x="22" y="38" width="12" height="21" rx="6" fill="#e2566b"/><rect x="86" y="38" width="12" height="21" rx="6" fill="#e2566b"/>` },
  pflanzen: { name: 'Pflanzen', l: 'halt', r: 'halt',
    vorn: `<path d="M60 90V74" stroke="#4b7f42" stroke-width="3"/>${blatt(60, 86, -155)}${blatt(60, 84, -25)}${blatt(60, 78, -90, '#79b868')}<path d="M45 90H75L71 110H49Z" fill="#c96a43"/><rect x="43" y="87" width="34" height="7" rx="2" fill="#db7d54"/>`,
    kopf: `<ellipse cx="60" cy="29" rx="40" ry="8" fill="#e3bd62"/><path d="M41 28Q42 9 60 9Q78 9 79 28Q60 33 41 28Z" fill="#efcd79"/><path d="M41 25Q60 31 79 25" stroke="#c2473f" stroke-width="4" fill="none"/>` },
  freunde: { name: 'Freunde', paar: true },
  ruhe: { name: 'Ruhe', zu: true, l2: arm(37, 78, 14, 88, 21, 101, 200), r2: arm(83, 78, 106, 88, 99, 101, -20),
    vorn: '', kopf: `<g transform="translate(60 17)"><g fill="#f08fb0"><ellipse cx="-9" cy="2" rx="9" ry="4.5" transform="rotate(25 -9 2)"/><ellipse cx="9" cy="2" rx="9" ry="4.5" transform="rotate(-25 9 2)"/></g><path d="M0 7Q-9 -3 0 -13Q9 -3 0 7Z" fill="#f7b3ca"/></g>` },
  papierkram: { name: 'Papierkram', l: 'halt', r: 'halt',
    vorn: `<g transform="rotate(-5 60 93)"><rect x="41" y="76" width="38" height="33" rx="2" fill="#d5dbe0"/></g><rect x="41" y="77" width="38" height="33" rx="2" fill="#fff"/><path d="M48 85H66M48 91H72M48 97H72" stroke="#9aa6b1" stroke-width="2.2" stroke-linecap="round"/><path d="M62 103l3 3 6 -7" stroke="#3f8f57" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    kopf: `<path d="M31 37Q60 22 89 37L87 30Q60 16 33 30Z" fill="#2f6f58"/><path d="M27 41Q60 26 93 41Q60 33 27 41Z" fill="#4fa583"/>` },
  kreativ: { name: 'Kreativ', l: 'halt', r: 'stab',
    hinten: `<path d="M101 62V98" stroke="#b67b3f" stroke-width="4" stroke-linecap="round"/><path d="M97 60Q96 50 102 43Q107 52 105 60Z" fill="#e2566b"/><rect x="97" y="59" width="8" height="6" fill="#aab4bd"/>`,
    vorn: `<path d="M34 94Q34 79 56 79Q79 79 79 94Q79 101 70 100Q64 100 66 105Q66 110 56 110Q34 110 34 94Z" fill="#e6c79c"/><circle cx="46" cy="91" r="4" fill="#2f86c9"/><circle cx="57" cy="86" r="4" fill="#f0b632"/><circle cx="69" cy="91" r="4" fill="#5fa052"/><circle cx="51" cy="102" r="4" fill="#e2566b"/>`,
    kopf: `<path d="M31 32Q22 13 55 10Q95 7 91 29Q76 25 60 26Q44 26 31 32Z" fill="#c2473f"/><path d="M58 11L61 3" stroke="#c2473f" stroke-width="4" stroke-linecap="round"/>` }
};

const augen = laune => laune === 'wach'
  ? `<circle cx="48" cy="48" r="4" fill="${DUNKEL}"/><circle cx="72" cy="48" r="4" fill="${DUNKEL}"/><circle cx="49.5" cy="46.5" r="1.4" fill="#fff"/><circle cx="73.5" cy="46.5" r="1.4" fill="#fff"/>`
  : laune === 'muede'
  ? `<path d="M43.5 47.500H52.500A4.5 4.5 0 0 1 43.5 47.500ZM67.5 47.500H76.500A4.5 4.5 0 0 1 67.5 47.500Z" fill="${DUNKEL}"/><path d="M43 47H53M67 47H77" stroke="${GESICHT}" stroke-width="1.6" stroke-linecap="round"/>`
  : `<path d="M43.5 47Q48 52 52.5 47M67.5 47Q72 52 76.5 47" stroke="${KRALLE}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
const mund = laune => laune === 'wach'
  ? `<path d="M51 60Q60 71 69 60Z" fill="#7d3f3a"/><path d="M50 60Q60 63 70 60" stroke="${DUNKEL}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
  : `<path d="M${laune === 'muede' ? '52 61Q60 66 68 61' : '56 62Q60 64 64 62'}" stroke="${DUNKEL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const kopf = laune => `<path d="M50 23Q52 13 58 20Q61 11 65 20Q71 15 70 24Z" fill="${FELL}"/><ellipse cx="60" cy="46" rx="32" ry="26" fill="${FELL}"/><ellipse cx="60" cy="50" rx="25" ry="18.5" fill="${GESICHT}"/>
  <ellipse cx="46" cy="50" rx="10.5" ry="6.5" transform="rotate(-24 46 50)" fill="${FLECK}"/><ellipse cx="74" cy="50" rx="10.5" ry="6.5" transform="rotate(24 74 50)" fill="${FLECK}"/>
  ${augen(laune)}<ellipse cx="60" cy="55" rx="5" ry="3.4" fill="${DUNKEL}"/>${mund(laune)}`;
const fuss = (x) => `<path d="M${x - 5} 114v4M${x} 115v4M${x + 5} 114v4" stroke="${KRALLE}" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="110" rx="11" ry="7" fill="${FELL2}"/>`;
const rumpf = `<ellipse cx="60" cy="89" rx="30" ry="25" fill="${FELL}"/><ellipse cx="60" cy="92" rx="19" ry="18" fill="${BAUCH}"/>${fuss(44)}${fuss(76)}`;
// Kletterhaltung: eine Hand greift nach oben, die Füße stemmen sich seitlich in die Rinde
const beine = arm(44, 98, 24, 92, 25, 110, 200) + arm(76, 98, 96, 92, 95, 110, -20);
const rumpfKlettert = `${beine}<ellipse cx="60" cy="86" rx="29" ry="25" fill="${FELL}"/><ellipse cx="60" cy="89" rx="18.5" ry="18" fill="${BAUCH}"/>`;
const greift = arm(37, 80, 10, 70, 15, 26, -90);
const hantel = `<path d="M88 78H112" stroke="#7b8794" stroke-width="5"/><g fill="#39434d"><rect x="82" y="67" width="9" height="22" rx="3"/><rect x="109" y="67" width="9" height="22" rx="3"/></g>`;
const zzz = `<g class="zzz" transform="translate(9 0)" fill="none" stroke="#7d8fc4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M95 22h8l-8 9h8"/><path d="M107 8h6l-6 7h6"/></g>`;

const koerper = (t, laune) => `${t.hinten || ''}${rumpf}${t.vorn || ''}${t.l2 || L[t.l] || ''}${t.r2 || R[t.r] || ''}${kopf(laune)}${t.kopf || ''}${t.ganzvorn || ''}`;

const klettert = (t, laune, sport) => `${sport ? '' : (t.hinten || '')}${rumpfKlettert}${t.vorn || ''}${greift}${sport ? hantel : ''}${sport ? R.stab : t.r2 || R[t.r] || ''}${kopf(laune)}${t.kopf || ''}`;

export function faultier(art, laune = 'muede', amBaum = false) {
  const t = TIERE[art] || TIERE.allgemein;
  if (t.zu && laune === 'muede') laune = 'schlaf';
  const innen = t.paar
    ? amBaum ? `<g transform="translate(-9 27) scale(.76)">${klettert({ r: 'ruhe' }, laune)}</g><g transform="translate(46 30) scale(.64)">${klettert({ r: 'ruhe', kopf: `<path d="M74 24l12 -8 2 12 9 6 -13 3Z" fill="#e2566b"/>` }, laune)}</g>${herz(66, 18, 1.2)}`
    : `<g transform="translate(-9 27) scale(.76)">${koerper({ l: 'ruhe', r: 'ruhe' }, laune)}</g><g transform="translate(43 42) scale(.64)">${koerper({ l: 'ruhe', r: 'ruhe', kopf: `<path d="M74 24l12 -8 2 12 9 6 -13 3Z" fill="#e2566b"/>` }, laune)}</g>${herz(64, 24, 1.3)}${herz(80, 12, .8, '#f08fb0')}`
    : (amBaum ? klettert(t, laune, art === 'sport') : koerper(t, laune)) + (laune === 'schlaf' && !t.zu && (amBaum || art !== 'sport') ? zzz : '');
  return `<svg class="tier ${laune}" viewBox="-4 -5 128 128" aria-hidden="true">${innen}</svg>`;
}
