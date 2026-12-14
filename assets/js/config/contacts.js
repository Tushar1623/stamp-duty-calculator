/**
 * Centralized Regional Contact Metadata for StampDutyCalc.in
 * Eliminates hardcoded WhatsApp/phone numbers across HTML templates and calculators.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var api = factory();
    root.REGIONAL_CONTACTS = api.REGIONAL_CONTACTS;
    root.isValidWhatsAppNumber = api.isValidWhatsAppNumber;
    root.buildWhatsAppUrl = api.buildWhatsAppUrl;
    root.hydrateRegionalContacts = api.hydrateRegionalContacts;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var E164_DIGITS = /^[1-9]\d{7,14}$/;
  var REPEATED_LOCAL = /^(\d)\1{6,}$/;
  var REPEATED_PAIR = /^(\d\d)\1{4,}$/;

  function hasSequentialDigits(str) {
    var asc = 1;
    var desc = 1;
    for (var i = 1; i < str.length; i++) {
      var prev = str.charCodeAt(i - 1);
      var curr = str.charCodeAt(i);
      asc = curr === prev + 1 ? asc + 1 : 1;
      desc = curr === prev - 1 ? desc + 1 : 1;
      if (asc >= 7 || desc >= 7) return true;
    }
    return false;
  }

  var REGIONAL_CONTACTS = {
    'west-bengal': {
      stateName: 'West Bengal',
      whatsappE164: '919230374700',
      displayPhone: '+91 92303 74700',
      email: 'admin@stampdutycalc.in'
    },
    maharashtra: {
      stateName: 'Maharashtra',
      whatsappE164: '919230374700',
      displayPhone: '+91 92303 74700',
      email: 'admin@stampdutycalc.in'
    },
    delhi: {
      stateName: 'Delhi',
      whatsappE164: '919230374700',
      displayPhone: '+91 92303 74700',
      email: 'admin@stampdutycalc.in'
    }
  };

  /**
   * Validates an E.164 WhatsApp number and rejects placeholder/dummy patterns.
   * @param {string|null|undefined} raw
   * @returns {boolean}
   */
  function isValidWhatsAppNumber(raw) {
    if (!raw || typeof raw !== 'string') return false;
    var digits = raw.replace(/\D/g, '');
    if (!E164_DIGITS.test(digits)) return false;
    var local = digits.length > 2 ? digits.slice(2) : digits;
    if (REPEATED_LOCAL.test(local)) return false;
    if (REPEATED_PAIR.test(local)) return false;
    if (hasSequentialDigits(local)) return false;
    return true;
  }

  /**
   * Builds a validated https://wa.me/<digits> deep link, or returns null if invalid.
   * @param {string} regionKey
   * @param {string} [prefilledText]
   * @returns {string|null}
   */
  function buildWhatsAppUrl(regionKey, prefilledText) {
    var contact = REGIONAL_CONTACTS[regionKey];
    var raw = contact ? contact.whatsappE164 : regionKey;
    if (!isValidWhatsAppNumber(raw)) return null;
    var base = 'https://wa.me/' + raw.replace(/\D/g, '');
    return prefilledText ? base + '?text=' + encodeURIComponent(prefilledText) : base;
  }

  /**
   * Hydrates all [data-wa-region] anchors and [data-display-phone] elements in the DOM.
   * Hides any anchor whose configured number is missing or invalid.
   * @param {string} [defaultRegion]
   */
  function hydrateRegionalContacts(defaultRegion) {
    if (typeof document === 'undefined') return;
    var nodes = document.querySelectorAll('[data-wa-region]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-wa-region') || defaultRegion;
      var text = el.getAttribute('data-wa-text') || '';
      var url = buildWhatsAppUrl(key, text);
      if (url) {
        el.setAttribute('href', url);
      } else {
        el.style.display = 'none';
        el.removeAttribute('href');
      }
    }
    if (defaultRegion && REGIONAL_CONTACTS[defaultRegion]) {
      var phoneNodes = document.querySelectorAll('[data-display-phone]');
      for (var j = 0; j < phoneNodes.length; j++) {
        phoneNodes[j].textContent = REGIONAL_CONTACTS[defaultRegion].displayPhone;
      }
    }
  }

  return {
    REGIONAL_CONTACTS: REGIONAL_CONTACTS,
    isValidWhatsAppNumber: isValidWhatsAppNumber,
    buildWhatsAppUrl: buildWhatsAppUrl,
    hydrateRegionalContacts: hydrateRegionalContacts
  };
});
