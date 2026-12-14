/**
 * Regression Tests for Maharashtra Calculation Engine
 */

const assert = require('assert');

const { MH_CALCULATOR } = require('../assets/js/calculators/maharashtra.js');

function runMaharashtraTests() {
  console.log('--- Running Maharashtra Regression Tests ---');

  // Test 1: Mumbai City standard male purchase ₹1 Crore
  {
    const res = MH_CALCULATOR.computeStampDuty({
      val: 10000000,
      area: 'mumbai-city',
      gender: 'male',
      zone: 'urban',
      deed: 'sale'
    });
    // Mumbai City: 5% Base + 1% Metro Cess = 6% Total (₹6,00,000)
    assert.strictEqual(res.rawDuty, 600000, 'Mumbai city duty should be 6% (₹6,00,000)');
    // Reg fee: > 30L capped at ₹30,000
    assert.strictEqual(res.reg, 30000, 'Registration fee capped at ₹30,000');
    assert.strictEqual(res.total, 630000);
    console.log('✓ Test 1 Passed: Mumbai City ₹1 Cr standard calculation');
  }

  // Test 2: Navi Mumbai / Thane: 5% Base + 1% Metro Cess + 1% LBT = 7%
  {
    const res = MH_CALCULATOR.computeStampDuty({
      val: 5000000,
      area: 'navi-mumbai',
      gender: 'male',
      zone: 'urban',
      deed: 'sale'
    });
    assert.strictEqual(res.rawDuty, 350000, 'Navi Mumbai duty 7% on 50L = ₹3,50,000');
    assert.strictEqual(res.reg, 30000, 'Registration fee capped at ₹30,000');
    console.log('✓ Test 2 Passed: Navi Mumbai 7% duty + capped reg fee');
  }

  // Test 3: Female Buyer 1% Rebate
  {
    const res = MH_CALCULATOR.computeStampDuty({
      val: 5000000,
      area: 'mumbai-city',
      gender: 'female',
      zone: 'urban',
      deed: 'sale'
    });
    // Female gets 4% base + 1% metro = 5% (₹2,50,000)
    assert.strictEqual(res.rawDuty, 250000, 'Female buyer duty 5% on 50L = ₹2,50,000');
    console.log('✓ Test 3 Passed: Maharashtra female buyer 1% rebate');
  }

  // Test 4: Article 34 Gift Deed — Residential/Agricultural to close family (₹200 flat + ₹30k capped reg)
  {
    const res = MH_CALCULATOR.computeStampDuty({
      val: 10000000,
      area: 'mumbai-city',
      gender: 'male',
      zone: 'urban',
      deed: 'gift_relative',
      giftCategory: 'close_res'
    });
    assert.strictEqual(res.rawDuty, 200, 'Article 34 Second Proviso duty should be ₹200 flat');
    assert.strictEqual(res.reg, 30000, 'Registration fee capped at ₹30,000');
    assert.strictEqual(res.total, 30200, 'Total payable should be ₹30,200');
    console.log('✓ Test 4 Passed: Article 34 close family residential gift (₹200 + ₹30,000 reg)');
  }

  // Test 5: Article 34 Gift Deed — Parent/Sibling or commercial property to family (3% + ₹30k capped reg)
  {
    const res = MH_CALCULATOR.computeStampDuty({
      val: 10000000,
      area: 'mumbai-city',
      gender: 'male',
      zone: 'urban',
      deed: 'gift_relative',
      giftCategory: 'family_other'
    });
    assert.strictEqual(res.rawDuty, 300000, 'Article 34 First Proviso duty should be 3% (₹3,00,000)');
    assert.strictEqual(res.reg, 30000, 'Registration fee capped at ₹30,000');
    assert.strictEqual(res.total, 330000, 'Total payable should be ₹3,30,000');
    console.log('✓ Test 5 Passed: Article 34 sibling/parent/commercial family gift (3% + ₹30,000 reg)');
  }

  // Test 6: Pune & Nagpur 7% (5% base + 1% Metro Cess + 1% LBT)
  {
    const resPune = MH_CALCULATOR.computeStampDuty({ val: 5000000, area: 'pune', gender: 'male', zone: 'urban', deed: 'sale' });
    const resNagpur = MH_CALCULATOR.computeStampDuty({ val: 5000000, area: 'nagpur', gender: 'female', zone: 'urban', deed: 'sale' });
    assert.strictEqual(resPune.rawDuty, 350000, 'Pune male 7% on 50L = ₹3,50,000');
    assert.strictEqual(resNagpur.rawDuty, 300000, 'Nagpur female 6% on 50L = ₹3,00,000');
    console.log('✓ Test 6 Passed: Pune (7% male) and Nagpur (6% female) include Metro Cess + LBT');
  }

  // Test 7: Rural / Gram Panchayat (3% male, 2% female) & Municipal Council (4% male, 3% female)
  {
    const resGpMale = MH_CALCULATOR.computeStampDuty({ val: 2000000, area: 'other', gender: 'male', zone: 'rural', deed: 'sale' });
    const resGpFemale = MH_CALCULATOR.computeStampDuty({ val: 2000000, area: 'other', gender: 'female', zone: 'rural', deed: 'sale' });
    const resMcMale = MH_CALCULATOR.computeStampDuty({ val: 2000000, area: 'other', gender: 'male', zone: 'mun_council', deed: 'sale' });
    assert.strictEqual(resGpMale.rawDuty, 60000, 'Rural GP male 3% on 20L = ₹60,000');
    assert.strictEqual(resGpFemale.rawDuty, 40000, 'Rural GP female 2% on 20L = ₹40,000');
    assert.strictEqual(resMcMale.rawDuty, 80000, 'Mun Council male 4% on 20L = ₹80,000');
    console.log('✓ Test 7 Passed: Rural GP (3%/2%) and Municipal Council (4%) match Article 25');
  }

  // Test 8: Regression guard — no outdated "2% blood relative" gift wording in Maharashtra files
  {
    const fs = require('fs');
    const path = require('path');
    const root = path.resolve(__dirname, '..');
    const checkFiles = [
      'maharashtra/index.html',
      'assets/js/calculators/maharashtra.js',
      'blogs/gift-deed-stamp-duty-maharashtra-2026/index.html'
    ];
    for (const rel of checkFiles) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      assert.strictEqual(/Gift Deed\s*[—-]\s*Blood Relative/i.test(text), false, `${rel} must not use "Gift Deed — Blood Relative"`);
      assert.strictEqual(/blood.?relative[^.\n]{0,40}2\s?%/i.test(text), false, `${rel} must not claim 2% blood-relative gift duty`);
    }
    console.log('✓ Test 8 Passed: No outdated "2% blood relative" Maharashtra gift wording remains');
  }

  // Test 9: MH_RATES.GIFT_CONFIG flags & configurability (pending IGR fee table PDF verification)
  {
    const cfg = MH_CALCULATOR && window.MH_RATES && window.MH_RATES.GIFT_CONFIG;
    assert.ok(cfg, 'MH_RATES.GIFT_CONFIG must be exposed');
    assert.strictEqual(cfg.registrationFee.verified, false, 'Gift registration fee flag must remain verified: false until primary PDF check');
    assert.strictEqual(cfg.metroCessOnGift.verified, false, 'Gift metro cess flag must remain verified: false until primary PDF check');

    // Verify configurable toggle for flat ₹200 registration fee on ₹200 family gifts
    const origApply = cfg.registrationFee.applyToFlat200Gift;
    cfg.registrationFee.applyToFlat200Gift = false;
    const resFlatReg = MH_CALCULATOR.computeStampDuty({
      val: 10000000, area: 'mumbai-city', gender: 'male', zone: 'urban', deed: 'gift_relative', giftCategory: 'close_res'
    });
    cfg.registrationFee.applyToFlat200Gift = origApply;
    assert.strictEqual(resFlatReg.reg, 200, 'When applyToFlat200Gift=false, reg fee switches to ₹200');
    console.log('✓ Test 9 Passed: MH_RATES.GIFT_CONFIG unverified flags & configurable fee toggle verified');
  }
}

module.exports = { runMaharashtraTests };
if (require.main === module) {
  runMaharashtraTests();
}
