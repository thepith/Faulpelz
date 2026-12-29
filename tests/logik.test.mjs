import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../logik.js';
// 2026-12-29 ist ein Dienstag
const H = '2026-12-29';
const bau = (g, log = {}, faul = {}) => { const h = { id: 'a', name: 'x', ziel: 1, mal: 1, alle: 7, tage: [], art: 'taeglich', start: '2026-12-01', ...g }; return [{ v: 1, gewohnheiten: [h], log: { a: log }, faul }, h]; };
const jeden = (von, bis, n = 1) => { const o = {}; for (let t = von; t <= bis; t = L.plus(t, n)) o[t] = 1; return o; };

test('Datum: Zeitumstellung, Jahreswechsel, Montag', () => {
  assert.equal(L.plus('2026-03-28', 2), '2026-03-30'); assert.equal(L.plus('2026-12-31', 1), '2027-01-01');
  assert.equal(L.montag(H), '2026-12-28'); assert.equal(L.montag('2027-01-03'), '2026-12-28'); assert.equal(L.abstand('2026-10-24', '2026-10-26'), 2);
});
test('einmal pro Woche', () => {
  let [z, h] = bau({ art: 'woche' });
  assert.equal(L.stand(z, h, H), 'woche'); assert.equal(L.stand(z, h, '2027-01-03'), 'heute');
  assert.equal(L.rueckstand(z, h, H).text, 'Letzte Woche ausgefallen');
  z.log.a['2026-12-28'] = 1;
  assert.equal(L.stand(z, h, H), 'spaeter'); assert.equal(L.rueckstand(z, h, H), null);
});
test('neue Wochen-Gewohnheit ist nicht sofort im Rückstand', () => {
  const [z, h] = bau({ art: 'woche', start: '2026-12-26' }); assert.equal(L.rueckstand(z, h, H), null);
});
test('3-mal pro Woche wird am Ende dringend', () => {
  const [z, h] = bau({ art: 'woche', mal: 3 }, { '2026-12-28': 1 });
  assert.equal(L.stand(z, h, '2027-01-01'), 'woche'); assert.equal(L.stand(z, h, '2027-01-02'), 'heute');
});
test('Intervall', () => {
  const [z, h] = bau({ art: 'intervall', alle: 14 }, { '2026-12-12': 1 });
  assert.equal(L.stand(z, h, '2026-12-25'), 'spaeter'); assert.equal(L.stand(z, h, '2026-12-26'), 'heute');
  assert.equal(L.rueckstand(z, h, H).text, 'Seit 3 Tagen überfällig');
});
test('täglich: heute zählt noch nicht als ausgelassen, Pausen nie', () => {
  let [z, h] = bau({}, jeden('2026-12-01', '2026-12-28')); assert.equal(L.rueckstand(z, h, H), null);
  delete z.log.a['2026-12-27']; assert.equal(L.rueckstand(z, h, H).text, '1 von 7 Mal ausgelassen');
  z.faul['2026-12-27'] = true; assert.equal(L.rueckstand(z, h, H), null);
});
test('feste Wochentage', () => {
  const [z, h] = bau({ art: 'tage', tage: [0, 3] });
  assert.equal(L.stand(z, h, H), 'spaeter'); assert.equal(L.stand(z, h, '2026-12-31'), 'heute');
  assert.equal(L.rueckstand(z, h, H).text, '2 von 2 Mal ausgelassen');
});
test('Mengen: Teilmenge ist nicht erledigt', () => {
  const [z, h] = bau({ ziel: 8 }, { [H]: 5 }); assert.equal(L.erledigt(z, h, H), false); z.log.a[H] = 8; assert.equal(L.stand(z, h, H), 'fertig');
});
test('Stärke wächst, fällt sanft und bleibt bei Pause gleich', () => {
  const [z, h] = bau({ start: '2026-10-01' }, jeden('2026-10-01', '2026-12-28'));
  const voll = L.staerke(z, h, H); assert.ok(voll > 98);
  delete z.log.a['2026-12-28']; const luecke = L.staerke(z, h, H); assert.ok(luecke < voll && luecke > 90);
  z.log.a['2026-12-28'] = 'p'; assert.ok(L.staerke(z, h, H) > 98);
  assert.equal(L.staerke(...bau({}), H), 0);
});
test('Stärke: wöchentlich und Intervall erreichen auch hohe Werte', () => {
  let [z, h] = bau({ art: 'woche', start: '2026-01-05' }, jeden('2026-01-05', H, 7)); assert.ok(L.staerke(z, h, H) > 95);
  [z, h] = bau({ art: 'intervall', alle: 10, start: '2026-01-05' }, jeden('2026-01-05', H, 10)); assert.ok(L.staerke(z, h, H) > 95);
});
test('Import prüft Daten', () => {
  assert.throws(() => L.pruefe({}, H)); assert.throws(() => L.pruefe(null, H));
  const z = L.pruefe({ gewohnheiten: [{ id: 'a', name: 'x', art: 'quatsch', ziel: -3 }, { id: '"><b', name: 'y' }], log: { a: { [H]: 1, '2026-13-40': 1, '2026-12-01': 'p', '2026-12-02': -1 } } }, H);
  assert.equal(z.gewohnheiten.length, 1); assert.deepEqual(z.log.a, { [H]: 1, '2026-12-01': 'p' }); assert.equal(z.gewohnheiten[0].ziel, 1);
});

test('Wochenrückblick', () => {
  const SO = '2027-01-03', MO = '2026-12-28';
  assert.equal(L.rueckblickWoche(H), '2026-12-21'); assert.equal(L.rueckblickWoche(SO), MO); assert.equal(L.rueckblickWoche('2027-01-04'), MO);
  let [z, h] = bau({}, jeden(MO, '2027-01-02')), b = L.bilanz(z, h, MO, SO);
  assert.deepEqual([b.n, b.soll, b.offen, b.gut], [6, 6, true, true]);
  b = L.bilanz(z, h, MO, '2027-01-04'); assert.deepEqual([b.n, b.soll, b.offen], [6, 7, false]); assert.ok(b.plus > 0);
  [z, h] = bau({ art: 'woche' }); b = L.bilanz(z, h, MO, SO); assert.deepEqual([b.n, b.soll, b.offen], [0, 1, true]);
  b = L.bilanz(z, h, MO, '2027-01-05'); assert.deepEqual([b.offen, b.gut], [false, false]);
  [z, h] = bau({ art: 'intervall', alle: 14 }, { '2026-12-27': 1 }); assert.equal(L.bilanz(z, h, MO, SO), null);
  [z, h] = bau({ start: '2027-01-05' }); assert.equal(L.bilanz(z, h, MO, '2027-01-05'), null);
  [z, h] = bau({}, {}, jeden(MO, SO)); assert.equal(L.bilanz(z, h, MO, '2027-01-05'), null);
});
