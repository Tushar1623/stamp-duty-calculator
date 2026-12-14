/**
 * StampDutyCalc.in - Modular Regional & City Calculator Widgets
 * Centralizes client-side calculation handlers for city, gift deed,
 * Bengali (/bn/), and pan-India state hub pages.
 */
(function (global) {
  'use strict';

  function fmtINR(n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  function numVal(id) {
    var el = document.getElementById(id);
    return el ? (parseFloat(el.value) || 0) : 0;
  }

  function strVal(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* 1. Maharashtra Gift Deed (Article 34) */
  function calcMHGift() {
    var rel = strVal('mhGiftRel');
    var city = strVal('mhGiftCity');
    var val = numVal('mhGiftVal');
    var convRates = { mumbai: 0.06, pune_thane: 0.07, other_mc: 0.05, council: 0.04, rural: 0.03 };
    var cessRates = { mumbai: 0.01, pune_thane: 0.02, other_mc: 0.01, council: 0, rural: 0 };
    var cessRate = cessRates[city] || 0;

    if (rel === 'close_res') {
      setText('mhG_base', fmtINR(200));
      setText('mhG_cess', cessRate > 0 ? 'Confirm with SRO (urban cess zone)' : '₹0 (Rural)');
      setText('mhG_reg', '₹200 (or up to ₹30,000 per SRO)');
      setText('mhG_total', fmtINR(400));
      return;
    }

    var baseDuty = rel === 'other_family' ? val * 0.03 : val * (convRates[city] || 0.05);
    var regFee = val > 3000000 ? 30000 : val * 0.01;
    var cessAmt = val * cessRate;
    setText('mhG_base', fmtINR(baseDuty));
    setText('mhG_cess', fmtINR(cessAmt) + (cessRate > 0 ? ' (included in urban rate / confirm SRO)' : ''));
    setText('mhG_reg', fmtINR(regFee));
    setText('mhG_total', fmtINR(baseDuty + regFee));
  }

  /* 2. West Bengal Gift Deed / Danpatra */
  function calcWBGift() {
    var rel = strVal('wbGiftRel');
    var val = numVal('wbGiftVal');
    var rate = 0.005;
    if (rel === 'non_family_urban') {
      rate = val > 10000000 ? 0.07 : 0.06;
    } else if (rel === 'non_family_rural') {
      rate = val > 10000000 ? 0.06 : 0.05;
    }
    var duty = val * rate;
    var reg = val * 0.01;
    setText('wbG_rate', (rate * 100).toFixed(1).replace('.0', '') + '%');
    setText('wbG_duty', fmtINR(duty));
    setText('wbG_reg', fmtINR(reg));
    setText('wbG_total', fmtINR(duty + reg));
  }

  /* 3. Bengali Jomi Registry Calculator (/bn/) */
  function calcBN() {
    var val = numVal('bnVal');
    var area = strVal('bnArea');
    var deed = strVal('bnDeed');
    var rate = 0.06;
    if (deed === 'gift') {
      rate = 0.005;
    } else if (area === 'urban') {
      rate = val > 10000000 ? 0.07 : 0.06;
    } else {
      rate = val > 10000000 ? 0.06 : 0.05;
    }
    var duty = val * rate;
    var reg = val * 0.01;
    setText('bn_rate', (rate * 100).toFixed(1).replace('.0', '') + '%');
    setText('bn_duty', fmtINR(duty));
    setText('bn_reg', fmtINR(reg));
    setText('bn_total', fmtINR(duty + reg));
  }

  /* 4. Thane City Calculator */
  function calcThane() {
    var zone = strVal('thZone');
    var pType = strVal('thPurchaseType');
    var buyer = strVal('thBuyer');
    var val = numVal('thVal');
    var baseRates = { tmc: 0.07, council: 0.04, rural: 0.03 };
    var rate = baseRates[zone] || 0.07;
    if (buyer === 'female') rate -= 0.01;

    var duty = val * rate;
    var reg = val > 3000000 ? 30000 : val * 0.01;
    var splitText = zone === 'tmc'
      ? (buyer === 'female' ? '6% (4% + 1% LBT + 1% Metro)' : '7% (5% + 1% LBT + 1% Metro)')
      : zone === 'council'
        ? (buyer === 'female' ? '3% (Municipal Council Female)' : '4% (Municipal Council Male)')
        : (buyer === 'female' ? '2% (Gram Panchayat Female)' : '3% (Gram Panchayat Male)');

    setText('th_rate', splitText);
    setText('th_duty', fmtINR(duty));
    setText('th_reg', fmtINR(reg));
    setText('th_total', fmtINR(duty + reg));
    setText('th_note', pType === 'resale'
      ? 'Resale flat selected: GST does not apply on ready-to-move resale apartments with an Occupancy Certificate.'
      : 'Under-construction flat selected: Builder GST (typically 1% affordable / 5% non-affordable) is billed separately from stamp duty.');
  }

  /* 5. Mumbai City Calculator */
  function calcMumbai() {
    var buyer = strVal('mumBuyer');
    var val = numVal('mumVal');
    var rate = buyer === 'female' ? 0.05 : 0.06;
    var duty = val * rate;
    var reg = val > 3000000 ? 30000 : val * 0.01;
    setText('mum_rate', buyer === 'female' ? '5% (4% Base + 1% Metro Cess)' : '6% (5% Base + 1% Metro Cess)');
    setText('mum_duty', fmtINR(duty));
    setText('mum_reg', fmtINR(reg));
    setText('mum_total', fmtINR(duty + reg));
  }

  /* 6. Pune City Calculator */
  function calcPune() {
    var zone = strVal('puneZone');
    var buyer = strVal('puneBuyer');
    var val = numVal('puneVal');
    var baseRates = { pmc: 0.07, council: 0.04, rural: 0.03 };
    var rate = baseRates[zone] || 0.07;
    if (buyer === 'female') rate -= 0.01;
    var duty = val * rate;
    var reg = val > 3000000 ? 30000 : val * 0.01;
    setText('pn_rate', (rate * 100).toFixed(0) + '%');
    setText('pn_duty', fmtINR(duty));
    setText('pn_reg', fmtINR(reg));
    setText('pn_total', fmtINR(duty + reg));
  }

  /* 7. Kolkata City Calculator */
  function calcKolkata() {
    var area = strVal('kolArea');
    var val = numVal('kolVal');
    var rate = area === 'panchayat'
      ? (val <= 10000000 ? 0.05 : 0.06)
      : (val <= 10000000 ? 0.06 : 0.07);
    var duty = val * rate;
    var reg = val * 0.01;
    setText('kol_rate', (rate * 100).toFixed(0) + '%');
    setText('kol_duty', fmtINR(duty));
    setText('kol_reg', fmtINR(reg));
    setText('kol_total', fmtINR(duty + reg));
  }

  /* 8. New Town, Salt Lake & Rajarhat Calculator */
  function calcNT() {
    var zone = strVal('ntZone');
    var val = numVal('ntVal');
    var rate = zone === 'panchayat'
      ? (val <= 10000000 ? 0.05 : 0.06)
      : (val <= 10000000 ? 0.06 : 0.07);
    var duty = val * rate;
    var reg = val * 0.01;
    setText('nt_rate', (rate * 100).toFixed(0) + '%');
    setText('nt_duty', fmtINR(duty));
    setText('nt_reg', fmtINR(reg));
    setText('nt_total', fmtINR(duty + reg));
  }

  /* 9. Uttar Pradesh (IGRSUP) Calculator */
  function calcUP() {
    var cat = strVal('upBuyer');
    var val = numVal('upVal');
    var duty = 0, reg = 0, dutyNote = '';
    if (cat === 'male') {
      duty = val * 0.07; reg = val * 0.01; dutyNote = '7%';
    } else if (cat === 'female') {
      var rebate = Math.min(val * 0.01, 100000);
      duty = (val * 0.07) - rebate; reg = val * 0.01;
      dutyNote = val <= 10000000 ? '6% (1% Women Rebate)' : '7% minus ₹1,00,000 cap rebate';
    } else if (cat === 'joint') {
      duty = val * 0.065; reg = val * 0.01; dutyNote = '6.5%';
    } else {
      duty = 5000; reg = Math.min(val * 0.01, 20000) + 1000; dutyNote = 'Flat ₹5,000';
    }
    setText('up_duty', fmtINR(duty) + ' (' + dutyNote + ')');
    setText('up_reg', fmtINR(reg));
    setText('up_total', fmtINR(duty + reg));
  }

  /* 10. Karnataka (Kaveri 2.0) Calculator */
  function calcKA() {
    var pType = strVal('kaType');
    var area = strVal('kaArea');
    var val = numVal('kaVal');
    var baseRate = 0.05;
    if (pType === 'first_sale') {
      if (val <= 2000000) baseRate = 0.02;
      else if (val <= 4500000) baseRate = 0.03;
    }
    var duty = val * baseRate;
    var cess = duty * 0.10;
    var surcharge = duty * (area === 'urban' ? 0.02 : 0.03);
    var reg = val * 0.02;
    var total = duty + cess + surcharge + reg;
    var effPct = val > 0 ? ((total / val) * 100).toFixed(2) : '0.00';
    setText('ka_duty', fmtINR(duty) + ' (' + (baseRate * 100).toFixed(0) + '%)');
    setText('ka_cess', fmtINR(cess + surcharge) + ' (' + fmtINR(cess) + ' + ' + fmtINR(surcharge) + ')');
    setText('ka_reg', fmtINR(reg));
    setText('ka_total', fmtINR(total) + ' (' + effPct + '%)');
  }

  /* 11. Tamil Nadu (TNREGINET) Calculator */
  function calcTN() {
    var deed = strVal('tnDeed');
    var women = strVal('tnWomen');
    var val = numVal('tnVal');
    var duty = 0, reg = 0, dLabel = '', rLabel = '';
    if (deed === 'family_settle') {
      duty = Math.min(val * 0.01, 40000);
      reg = Math.min(val * 0.01, 10000);
      dLabel = '1%, cap ₹40K'; rLabel = '1%, cap ₹10K';
    } else if (deed === 'new_flat') {
      var dRate = val <= 5000000 ? 0.04 : (val <= 30000000 ? 0.05 : 0.07);
      var rRate = (women === 'yes' && val <= 1000000) ? 0.01 : 0.02;
      duty = val * dRate; reg = val * rRate;
      dLabel = (dRate * 100).toFixed(0) + '%'; rLabel = (rRate * 100).toFixed(0) + '%';
    } else {
      var rRateSale = (women === 'yes' && val <= 1000000) ? 0.01 : 0.02;
      duty = val * 0.07; reg = val * rRateSale;
      dLabel = '7%'; rLabel = (rRateSale * 100).toFixed(0) + '%';
    }
    var total = duty + reg;
    var pct = val > 0 ? ((total / val) * 100).toFixed(1).replace('.0', '') : '0';
    setText('tn_duty', fmtINR(duty) + ' (' + dLabel + ')');
    setText('tn_reg', fmtINR(reg) + ' (' + rLabel + ')');
    setText('tn_total', fmtINR(total) + ' (' + pct + '%)');
  }

  /* Expose handlers globally for inline form attributes */
  global.calcMHGift = calcMHGift;
  global.calcWBGift = calcWBGift;
  global.calcBN = calcBN;
  global.calcThane = calcThane;
  global.calcMumbai = calcMumbai;
  global.calcPune = calcPune;
  global.calcKolkata = calcKolkata;
  global.calcNT = calcNT;
  global.calcUP = calcUP;
  global.calcKA = calcKA;
  global.calcTN = calcTN;

  function initWidgets() {
    var map = [
      ['mhGiftForm', calcMHGift],
      ['wbGiftForm', calcWBGift],
      ['bnCalcForm', calcBN],
      ['thaneForm', calcThane],
      ['mumbaiForm', calcMumbai],
      ['puneForm', calcPune],
      ['kolForm', calcKolkata],
      ['ntForm', calcNT],
      ['upForm', calcUP],
      ['kaForm', calcKA],
      ['tnForm', calcTN]
    ];
    for (var i = 0; i < map.length; i++) {
      if (document.getElementById(map[i][0])) {
        map[i][1]();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidgets);
  } else {
    initWidgets();
  }
})(window);
