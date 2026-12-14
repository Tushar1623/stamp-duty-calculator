/**
 * Guardrail Test: Detects placeholder / dummy phone numbers across source & dist_public_html,
 * and unit-tests REGIONAL_CONTACTS, isValidWhatsAppNumber, and buildWhatsAppUrl.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const EXTS = new Set(['.html', '.js', '.ts', '.json', '.md']);
const SKIP_DIRS = new Set(['.git', 'node_modules']);

const PLACEHOLDER_PATTERNS = [
  /([1-9])\1{6,}/g,                 // 7+ repeated non-zero digits (9999999999, 8888888888, etc.)
  /(?<!\d)0{8,10}(?!\d)/g,          // standalone 8-10 zeros (not 10000000 / 20000000 amounts)
  /\b(?:91)?1234567890\b/g,
  /\b(?:91)?0123456789\b/g,
  /\b(?:91)?9876543210\b/g,
  /wa\.me\/(?:91)?(?:0{8,}|9{8,}|12345)/gi
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (EXTS.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function runPlaceholderContactTests() {
  console.log('--- Running Placeholder Contact Guardrail Tests ---');

  const { REGIONAL_CONTACTS, isValidWhatsAppNumber, buildWhatsAppUrl } = require('../assets/js/config/contacts.js');

  // Unit tests for validator & URL builder
  for (const bad of ['919999999999', '911234567890', '+91 99999 99999', '910000000000', '', null, undefined]) {
    assert.strictEqual(isValidWhatsAppNumber(bad), false, `Expected invalid for ${String(bad)}`);
  }
  assert.strictEqual(isValidWhatsAppNumber('+91 92303 74700'), true, 'Accepts formatted valid Indian number');
  assert.strictEqual(buildWhatsAppUrl('919999999999'), null, 'buildWhatsAppUrl returns null for placeholder');

  for (const [region, cfg] of Object.entries(REGIONAL_CONTACTS)) {
    assert.strictEqual(isValidWhatsAppNumber(cfg.whatsappE164), true, `Valid E.164 WhatsApp number for ${region}`);
    assert.strictEqual(buildWhatsAppUrl(region), `https://wa.me/${cfg.whatsappE164}`, `No-message wa.me URL for ${region}`);
    const url = buildWhatsAppUrl(region, 'Test checklist');
    assert.strictEqual(url, `https://wa.me/${cfg.whatsappE164}?text=Test%20checklist`, `Valid wa.me URL for ${region}`);
  }

  // Scan both source and dist_public_html
  const failures = [];
  for (const file of walk(ROOT)) {
    if (file === __filename) continue;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const re of PLACEHOLDER_PATTERNS) {
        re.lastIndex = 0;
        const m = re.exec(line);
        if (m) {
          failures.push(`${path.relative(ROOT, file)}:${idx + 1} matched "${m[0]}"`);
        }
      }
      const waMatches = line.match(/wa\.me\/(\d+)/g) || [];
      for (const wm of waMatches) {
        const digits = wm.replace('wa.me/', '');
        if (digits !== '919230374700') {
          failures.push(`${path.relative(ROOT, file)}:${idx + 1} unexpected wa.me target "${wm}"`);
        }
      }
    });
  }

  assert.strictEqual(failures.length, 0, 'Placeholder phone numbers found:\n' + failures.join('\n'));
  console.log('✓ PASS: Contacts validator tested & 0 placeholder phone numbers found across source and dist_public_html.');
}

if (require.main === module) {
  runPlaceholderContactTests();
}

module.exports = { runPlaceholderContactTests };
