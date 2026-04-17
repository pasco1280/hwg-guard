import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHWG, decorateForN8n, HWG_PATTERNS } from '../index.js';

test('clean caption passes', () => {
  const r = checkHWG('Frische Bio-Kräuter aus Bayern. Ernte von Hand, im Glas versiegelt.');
  assert.equal(r.compliant, true);
  assert.equal(r.flagged.length, 0);
  assert.equal(r.status, 'approved');
});

test('"heilt" is flagged', () => {
  const r = checkHWG('Dieser Tee heilt deine Erkältung in 3 Tagen.');
  assert.equal(r.compliant, false);
  assert.equal(r.status, 'needs_legal_review');
  assert.ok(r.flagged.some(f => /heilt/i.test(f.phrase)), 'should catch "heilt"');
});

test('"hilft gegen" catches indirect medical claims', () => {
  const r = checkHWG('Das Öl hilft gegen Stress und innere Unruhe.');
  assert.equal(r.compliant, false);
  assert.ok(r.flagged.some(f => f.reason === 'Wirkaussage'));
});

test('disease indications trigger', () => {
  for (const dz of ['Erkältung', 'Demenz', 'Infekt', 'Grippe', 'Depression']) {
    const r = checkHWG(`Wirkt gegen ${dz}.`);
    assert.equal(r.compliant, false, `expected ${dz} to trigger`);
  }
});

test('Hildegard + healing is flagged even without explicit verb', () => {
  const r = checkHWG('Hildegard von Bingen empfahl dies gegen alle möglichen Leiden.');
  assert.equal(r.compliant, false);
  assert.ok(r.flagged.some(f => /Hildegard/.test(f.phrase)));
});

test('"Krebs" — severe disease — always flagged', () => {
  const r = checkHWG('Studien zeigen positive Effekte bei Krebs.');
  assert.equal(r.compliant, false);
  assert.equal(r.flagged[0].reason, 'Schwere Krankheit');
});

test('arrays are joined before scanning', () => {
  const r = checkHWG(['Köstliche Kräuter.', '#heilt #bio']);
  assert.equal(r.compliant, false);
});

test('decorateForN8n returns augmented content object', () => {
  const out = decorateForN8n({
    caption: 'Hilft bei Schlaflosigkeit.',
    hashtags: ['#bio', '#kraeuter'],
    produkt_name: 'Test',
  });
  assert.equal(out.produkt_name, 'Test');
  assert.equal(out.status_for_db, 'needs_legal_review');
  assert.equal(out.compliance_status, 'needs_legal_review');
  assert.ok(Array.isArray(out.flagged_terms));
  assert.ok(out.flagged_terms.length >= 1);
});

test('decorateForN8n passes clean content through', () => {
  const out = decorateForN8n({ caption: 'Handgeerntet in den Alpen.', hashtags: [] });
  assert.equal(out.status_for_db, 'approved');
  assert.equal(out.compliance_status, 'compliant');
  assert.deepEqual(out.flagged_terms, []);
});

test('patterns are frozen — cannot be accidentally mutated', () => {
  assert.throws(() => { HWG_PATTERNS.push({ re: /foo/, reason: 'x' }); });
});

test('case-insensitive matching', () => {
  const r = checkHWG('HEILT schwere Krankheiten.');
  assert.equal(r.compliant, false);
});

test('exactly 14 patterns shipped', () => {
  assert.equal(HWG_PATTERNS.length, 14);
});
