const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const pages = [
  { file: 'index.html', name: 'West Bengal', activeUrl: '/', activeText: 'West Bengal' },
  { file: 'maharashtra/index.html', name: 'Maharashtra', activeUrl: '/maharashtra/', activeText: 'Maharashtra' },
  { file: 'delhi/index.html', name: 'Delhi', activeUrl: '/delhi/', activeText: 'Delhi' },
  { file: 'blogs/index.html', name: 'Blogs Landing Page', activeUrl: '/blogs/', activeText: 'Blogs' },
  { file: 'about.html', name: 'About (Static)', activeUrl: null },
  { file: 'contact-us.html', name: 'Contact (Static)', activeUrl: null },
  { file: 'disclaimer.html', name: 'Disclaimer (Static)', activeUrl: null },
  { file: 'privacy-policy.html', name: 'Privacy Policy (Static)', activeUrl: null },
  { file: 'terms.html', name: 'Terms of Use (Static)', activeUrl: null },
  { file: 'blogs/west-bengal-circle-rates-guide/index.html', name: 'WB Circle Rates Blog', activeUrl: '/blogs/' },
  { file: 'blogs/circle-rate-vs-transaction-value-delhi-2026/index.html', name: 'Delhi Circle Rate Blog', activeUrl: '/blogs/' },
  { file: 'guides/mutation-west-bengal.html', name: 'Mutation Guide', activeUrl: '/' },
  { file: 'guides/property-registration-documents.html', name: 'Documents Guide', activeUrl: '/' },
  { file: 'guides/west-bengal-stamp-duty-guide-bn.html', name: 'Bengali Guide', activeUrl: '/' },
  { file: 'maharashtra/maharashtra-stamp-duty-guide-2026/index.html', name: 'Maharashtra Stamp Duty Guide 2026', activeUrl: '/maharashtra/' },
  { file: 'maharashtra/thane-stamp-duty-registration-guide-2026/index.html', name: 'Thane Stamp Duty Guide 2026', activeUrl: '/maharashtra/' }
];

const expectedLinks = [
  { href: '/', text: 'West Bengal' },
  { href: '/maharashtra/', text: 'Maharashtra' },
  { href: '/delhi/', text: 'Delhi' },
  { href: '/blogs/', text: 'Blogs' }
];

console.log('================================================================');
console.log(' StampDutyCalc.in - Navbar Structure & Active Link Verification');
console.log(' Supported: West Bengal, Maharashtra, Delhi, Blogs');
console.log('================================================================\n');

let totalPassed = 0;
let totalFailed = 0;

for (const p of pages) {
  const filePath = path.join(rootDir, p.file);
  if (!fs.existsSync(filePath)) {
    console.error(`✗ FAIL: File not found: ${p.file}`);
    totalFailed++;
    continue;
  }

  const html = fs.readFileSync(filePath, 'utf8');

  // 1. Check for nav-state-bar
  if (!html.includes('<nav class="nav-state-bar" aria-label="States &amp; Regions">')) {
    console.error(`✗ FAIL: ${p.file} missing <nav class="nav-state-bar"> element`);
    totalFailed++;
    continue;
  }

  // 2. Check that old dropdown is completely gone
  if (html.includes('nav-state-select') || html.includes('nav-state-wrap')) {
    console.error(`✗ FAIL: ${p.file} still contains legacy nav-state dropdown`);
    totalFailed++;
    continue;
  }

  // 3. Check all 3 links exist
  let missingLink = false;
  for (const l of expectedLinks) {
    if (!html.includes(`href="${l.href}"`) || !html.includes(`>${l.text}</a>`)) {
      console.error(`✗ FAIL: ${p.file} missing link for ${l.text} (${l.href})`);
      missingLink = true;
      totalFailed++;
    }
  }
  if (missingLink) continue;

  // 4. Ensure no deleted jurisdiction links remain
  if (html.includes('href="/chennai/"') || html.includes('href="/bangalore/"')) {
    console.error(`✗ FAIL: ${p.file} still contains removed links (Chennai or Bengaluru)`);
    totalFailed++;
    continue;
  }

  // 5. Check active link
  if (p.activeUrl) {
    const activeRegex = new RegExp(`href="${p.activeUrl}"[^>]*class="[^"]*active[^"]*"[^>]*aria-current="page"`);
    const activeRegexAlt = new RegExp(`class="[^"]*active[^"]*"[^>]*href="${p.activeUrl}"[^>]*aria-current="page"`);
    const activeRegexAlt2 = new RegExp(`href="${p.activeUrl}"[^>]*aria-current="page"[^>]*class="[^"]*active[^"]*"`);
    if (!activeRegex.test(html) && !activeRegexAlt.test(html) && !activeRegexAlt2.test(html)) {
      console.error(`✗ FAIL: ${p.file} active state not properly assigned to ${p.activeUrl}`);
      totalFailed++;
      continue;
    }
  } else {
    // Static pages: ensure no link is active
    if (html.includes('class="nav-state-link active"')) {
      console.error(`✗ FAIL: ${p.file} unexpectedly has active state on a static page`);
      totalFailed++;
      continue;
    }
  }

  // 5b. Check common nav-main-links (About & Contact)
  if (!html.includes('<nav class="nav-main-links" aria-label="Main Navigation">')) {
    console.error(`✗ FAIL: ${p.file} missing <nav class="nav-main-links"> element`);
    totalFailed++;
    continue;
  }
  if (!html.includes('href="/about.html"') || !html.includes('>About</a>')) {
    console.error(`✗ FAIL: ${p.file} missing link for About (/about.html)`);
    totalFailed++;
    continue;
  }
  if (!html.includes('href="/contact-us.html"') || !html.includes('>Contact</a>')) {
    console.error(`✗ FAIL: ${p.file} missing link for Contact (/contact-us.html)`);
    totalFailed++;
    continue;
  }

  // Check active states for About and Contact
  if (p.file === 'about.html') {
    if (!html.includes('href="/about.html" class="nav-main-link active" aria-current="page"')) {
      console.error(`✗ FAIL: about.html does not have active state on About link`);
      totalFailed++;
      continue;
    }
  } else if (p.file === 'contact-us.html') {
    if (!html.includes('href="/contact-us.html" class="nav-main-link active" aria-current="page"')) {
      console.error(`✗ FAIL: contact-us.html does not have active state on Contact link`);
      totalFailed++;
      continue;
    }
  } else {
    // Non-about/contact pages: neither About nor Contact should be active
    if (html.includes('href="/about.html" class="nav-main-link active"') || html.includes('href="/contact-us.html" class="nav-main-link active"')) {
      console.error(`✗ FAIL: ${p.file} unexpectedly has active state on About or Contact`);
      totalFailed++;
      continue;
    }
  }

  // 5c. Check language selector (lang-toggle): only allowed on pages with a full translation
  const hasTranslation = p.file === 'index.html' || p.file === 'guides/west-bengal-stamp-duty-guide-bn.html';
  if (hasTranslation) {
    if (!html.includes('class="lang-toggle"') || !html.includes('class="lang-btn')) {
      console.error(`✗ FAIL: ${p.file} missing language toggle component in header`);
      totalFailed++;
      continue;
    }
  } else {
    if (html.includes('class="lang-toggle"')) {
      console.error(`✗ FAIL: ${p.file} unexpectedly has lang-toggle without a translated page`);
      totalFailed++;
      continue;
    }
  }

  // 5d. Check common Calculate Now button (header-cta)
  if (!html.includes('header-cta') || !html.includes('Calculate Now')) {
    console.error(`✗ FAIL: ${p.file} missing Calculate Now button in header`);
    totalFailed++;
    continue;
  }

  console.log(`✓ PASS: ${p.name} (${p.file}) has verified horizontal nav bar, About/Contact, Language Selector & Calculate Now`);
  totalPassed++;
}

// 6. Verify CSS rules in assets/css/style.css
const cssContent = fs.readFileSync(path.join(rootDir, 'assets', 'css', 'style.css'), 'utf8');
const requiredCssSelectors = [
  '.nav-state-bar',
  '.nav-state-link',
  '.nav-state-sep',
  '.nav-state-link.active',
  '.nav-state-link[aria-current="page"]',
  '@media (max-width: 959px)',
  'overflow-x: auto',
  'scrollbar-width: none'
];

let missingCss = false;
for (const sel of requiredCssSelectors) {
  if (!cssContent.includes(sel)) {
    console.error(`✗ FAIL: style.css missing selector/rule: ${sel}`);
    missingCss = true;
    totalFailed++;
  }
}

if (!missingCss) {
  console.log('✓ PASS: style.css contains all desktop, mobile scroll, and active state styles');
  totalPassed++;
}

console.log(`\nResults: ${totalPassed} passed, ${totalFailed} failed.`);
if (totalFailed > 0) process.exit(1);
