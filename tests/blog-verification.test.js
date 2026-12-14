const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const articlesDir = fs.existsSync(path.join(rootDir, 'Articles'))
  ? path.join(rootDir, 'Articles')
  : path.join(rootDir, 'Articles MD');

console.log('================================================================');
console.log(' StampDutyCalc.in - Blog Articles & Navigation Verification');
console.log(' Verifying 15 WB/MH Articles + 5 Delhi NCR Guides, SEO & Metadata');
console.log('================================================================\n');

let totalPassed = 0;
let totalFailed = 0;

function assert(condition, message) {
  if (condition) {
    totalPassed++;
  } else {
    console.error(`✗ FAIL: ${message}`);
    totalFailed++;
  }
}

// 1. Verify source Markdown directory
assert(fs.existsSync(articlesDir), 'Articles directory exists');
const mdFiles = fs.readdirSync(articlesDir).filter(f => f.endsWith('.md'));
assert(mdFiles.length === 15, `Found exactly 15 Markdown files in Articles/ (Found: ${mdFiles.length})`);

// 1b. Verify Delhi NCR Markdown directory
const delhiArticlesDir = path.join(rootDir, 'delhi', 'Delhincr articles');
assert(fs.existsSync(delhiArticlesDir), 'Delhi NCR articles directory exists');
const delhiMdFiles = fs.readdirSync(delhiArticlesDir).filter(f => f.endsWith('.md'));
assert(delhiMdFiles.length === 5, `Found exactly 5 Markdown files in delhi/Delhincr articles/ (Found: ${delhiMdFiles.length})`);

// 2. Expected 12 Active Slugs mapping (3 MH duplicates consolidated into maharashtra-stamp-duty-guide-2026)
const expectedArticles = [
  'carpet-area-stamp-duty-west-bengal-2026',
  'gift-deed-stamp-duty-maharashtra-2026',
  'gift-deed-stamp-duty-west-bengal-2026',
  'kolkata-stamp-duty-2026',
  'maharashtra-ready-reckoner-rate-2026-27',
  'power-of-attorney-stamp-duty-west-bengal-2026',
  'property-registration-howrah-siliguri-2026',
  'rent-agreement-stamp-duty-maharashtra-2026',
  'mumbai-stamp-duty-2026',
  'wb-igr-market-value-e-assessment-2026',
  'west-bengal-stamp-duty-registration-charges-2026',
  'women-stamp-duty-rebate-maharashtra-2026'
];

assert(expectedArticles.length === 12, '12 expected slugs defined');

// 3. Verify each article HTML
for (const slug of expectedArticles) {
  const articlePath = path.join(rootDir, 'blogs', slug, 'index.html');
  assert(fs.existsSync(articlePath), `Article file exists: blogs/${slug}/index.html`);

  if (!fs.existsSync(articlePath)) continue;

  const content = fs.readFileSync(articlePath, 'utf8');

  // Verify SEO metadata
  assert(content.includes('<title>') && content.includes('StampDutyCalc.in'), `${slug} has title`);
  assert(content.includes('<meta name="description"'), `${slug} has meta description`);
  assert(content.includes(`<link rel="canonical" href="https://stampdutycalc.in/blogs/${slug}/">`), `${slug} has correct canonical URL`);
  assert(content.includes('<meta property="og:title"'), `${slug} has OG title`);
  assert(content.includes('<meta property="og:type" content="article">'), `${slug} has OG article type`);

  // Verify JSON-LD Schema
  assert(content.includes('"@type": "BlogPosting"'), `${slug} has BlogPosting JSON-LD`);
  assert(content.includes('"@type": "BreadcrumbList"'), `${slug} has BreadcrumbList JSON-LD`);

  // Verify Common Header
  assert(content.includes('<nav class="nav-state-bar" aria-label="States &amp; Regions">'), `${slug} has nav-state-bar`);
  assert(content.includes('href="/blogs/" class="nav-state-link active">Blogs</a>'), `${slug} has active Blogs nav link`);
  assert(content.includes('href="/about.html" class="nav-main-link">About</a>'), `${slug} has About link`);
  assert(content.includes('href="/contact-us.html" class="nav-main-link">Contact</a>'), `${slug} has Contact link`);
  if (slug === 'west-bengal-stamp-duty-registration-charges-2026') {
    assert(content.includes('class="lang-toggle"') && content.includes('id="lang-en"') && content.includes('id="lang-bn"'), `${slug} has language toggle`);
    assert(content.includes('hreflang="en-IN"') && content.includes('hreflang="bn-IN"'), `${slug} has en-IN and bn-IN hreflang tags`);
  } else {
    assert(!content.includes('class="lang-toggle"'), `${slug} does not show untranslated lang-toggle`);
  }
  assert(content.includes('class="header-cta"') && content.includes('Calculate Now'), `${slug} has Calculate Now button`);

  // Verify Common Breadcrumb & Content integrity
  assert(content.includes('<nav class="breadcrumb-nav"'), `${slug} has breadcrumb nav`);
  assert(content.includes('<h1'), `${slug} has h1 tag`);
  assert(content.includes('<div class="article-content">'), `${slug} has article-content`);
  assert(content.length > 5000, `${slug} has full substantive content (> 5000 chars, not truncated)`);
  assert(content.includes('class="calc-callout-card"'), `${slug} has calculator callout`);
  assert(content.includes('class="related-articles-section"'), `${slug} has related articles`);
  assert(content.includes('<footer>'), `${slug} has footer`);
}

// 3b. Verify 4 Delhi NCR Article Pages in /delhi/ (circle-rate-vs-transaction-value-delhi-2026 moved to /blogs/)
const expectedDelhiArticles = [
  'buying-in-ncr-delhi-vs-gurugram-vs-noida-2026',
  'mcd-vs-ndmc-vs-cantonment-delhi-stamp-duty-2026',
  'women-property-registration-delhi-stamp-duty-2026',
  'section-80c-tax-deductions-delhi-stamp-duty-2026'
];

for (const slug of expectedDelhiArticles) {
  const delhiPagePath = path.join(rootDir, 'delhi', slug, 'index.html');
  assert(fs.existsSync(delhiPagePath), `Delhi article file exists: delhi/${slug}/index.html`);

  if (!fs.existsSync(delhiPagePath)) continue;

  const content = fs.readFileSync(delhiPagePath, 'utf8');

  // Verify SEO metadata
  assert(content.includes('<title>') && content.includes('StampDutyCalc.in'), `Delhi ${slug} has title`);
  assert(content.includes('<meta name="description"'), `Delhi ${slug} has meta description`);
  assert(content.includes(`<link rel="canonical" href="https://stampdutycalc.in/delhi/${slug}/">`), `Delhi ${slug} has correct canonical URL`);
  assert(content.includes('<meta property="og:title"'), `Delhi ${slug} has OG title`);
  assert(content.includes('<meta property="og:type" content="article">'), `Delhi ${slug} has OG article type`);

  // Verify JSON-LD Schema
  assert(content.includes('"@type": "BlogPosting"'), `Delhi ${slug} has BlogPosting JSON-LD`);
  assert(content.includes('"@type": "BreadcrumbList"'), `Delhi ${slug} has BreadcrumbList JSON-LD`);

  // Verify Delhi Header
  assert(content.includes('<nav class="nav-state-bar" aria-label="States &amp; Regions">'), `Delhi ${slug} has nav-state-bar`);
  assert(content.includes('href="/delhi/" class="nav-state-link active" aria-current="page">Delhi</a>'), `Delhi ${slug} has active Delhi nav link`);
  assert(content.includes('href="/about.html" class="nav-main-link">About</a>'), `Delhi ${slug} has About link`);
  assert(content.includes('href="/contact-us.html" class="nav-main-link">Contact</a>'), `Delhi ${slug} has Contact link`);
  assert(!content.includes('class="lang-toggle"'), `Delhi ${slug} does not show untranslated lang-toggle`);
  assert(content.includes('class="header-cta"') && content.includes('Calculate Now'), `Delhi ${slug} has Calculate Now button`);

  // Verify Content integrity
  assert(content.includes('<nav class="breadcrumb-nav"'), `Delhi ${slug} has breadcrumb nav`);
  assert(content.includes('<h1'), `Delhi ${slug} has h1 tag`);
  assert(content.includes('<div class="article-content">'), `Delhi ${slug} has article-content`);
  assert(content.length > 5000, `Delhi ${slug} has full substantive content (> 5000 chars, not truncated)`);
  assert(content.includes('class="calc-callout-card"'), `Delhi ${slug} has calculator callout`);
  assert(content.includes('class="related-articles-section"'), `Delhi ${slug} has related articles`);
  assert(content.includes('<footer>'), `Delhi ${slug} has footer`);
}

// 3c. Verify Delhi Landing Page Editorial Content
const delhiLandingPath = path.join(rootDir, 'delhi', 'index.html');
assert(fs.existsSync(delhiLandingPath), 'delhi/index.html exists');
if (fs.existsSync(delhiLandingPath)) {
  const delhiLanding = fs.readFileSync(delhiLandingPath, 'utf8');
  assert(delhiLanding.includes('id="editorial-content"'), 'Delhi landing page has editorial-content section');
  for (const slug of expectedDelhiArticles) {
    assert(delhiLanding.includes(`/delhi/${slug}/`), `Delhi landing page contains link to /delhi/${slug}/`);
  }
}

// 3d. Verify 4 New Sector Guides (WB & Maharashtra)
const expectedNewArticles = [
  {
    slug: 'igr-west-bengal-portal-tutorial',
    region: 'west-bengal'
  },
  {
    slug: 'west-bengal-land-market-value-guide',
    region: 'west-bengal'
  },
  {
    slug: 'maharashtra-stamp-duty-guide-2026',
    region: 'maharashtra',
    regionalPath: 'maharashtra/maharashtra-stamp-duty-guide-2026/index.html',
    parentHub: 'maharashtra/index.html',
    parentLink: '/maharashtra/maharashtra-stamp-duty-guide-2026/'
  }
];

for (const item of expectedNewArticles) {
  // Check blog page
  const blogPath = path.join(rootDir, 'blogs', item.slug, 'index.html');
  assert(fs.existsSync(blogPath), `New article blog exists: blogs/${item.slug}/index.html`);

  if (fs.existsSync(blogPath)) {
    const content = fs.readFileSync(blogPath, 'utf8');
    assert(content.includes('<title>') && content.includes('StampDutyCalc.in'), `${item.slug} blog has title`);
    assert(content.includes('<meta name="description"'), `${item.slug} blog has meta description`);
    assert(content.includes(`<link rel="canonical" href="https://stampdutycalc.in/blogs/${item.slug}/">`), `${item.slug} blog has canonical`);
    assert(content.includes('<meta property="og:title"'), `${item.slug} blog has OG title`);
    assert(content.includes('<meta property="og:type" content="article">'), `${item.slug} blog has OG article type`);
    assert(content.includes('"@type": "BlogPosting"'), `${item.slug} blog has BlogPosting JSON-LD`);
    assert(content.includes('"@type": "BreadcrumbList"'), `${item.slug} blog has BreadcrumbList JSON-LD`);
    assert(content.includes('<nav class="nav-state-bar" aria-label="States &amp; Regions">'), `${item.slug} blog has nav-state-bar`);
    assert(content.includes('href="/blogs/" class="nav-state-link active">Blogs</a>') || content.includes('href="/blogs/" class="nav-state-link active" aria-current="page">Blogs</a>'), `${item.slug} blog has active Blogs link`);
    assert(content.includes('href="/about.html" class="nav-main-link">About</a>'), `${item.slug} blog has About link`);
    assert(content.includes('href="/contact-us.html" class="nav-main-link">Contact</a>'), `${item.slug} blog has Contact link`);
    assert(content.includes('class="calc-callout-card"'), `${item.slug} blog has calculator callout`);
    assert(content.includes('class="related-articles-section"'), `${item.slug} blog has related articles`);
    assert(content.includes('<footer>'), `${item.slug} blog has footer`);
    assert(content.length > 5000, `${item.slug} blog has content > 5000 chars`);
  }

  // Check regional page (when separate regional copy exists)
  if (item.regionalPath) {
    const regPath = path.join(rootDir, item.regionalPath);
    assert(fs.existsSync(regPath), `Regional page exists: ${item.regionalPath}`);
    if (fs.existsSync(regPath)) {
      const regContent = fs.readFileSync(regPath, 'utf8');
      assert(regContent.includes('<title>') && regContent.includes('StampDutyCalc.in'), `${item.regionalPath} has title`);
      assert(regContent.includes('<meta name="description"'), `${item.regionalPath} has meta description`);
      assert(regContent.includes('class="article-content"'), `${item.regionalPath} has article-content`);
      assert(regContent.length > 5000, `${item.regionalPath} has content > 5000 chars`);
    }

    // Check parent hub link
    const hubPath = path.join(rootDir, item.parentHub);
    assert(fs.existsSync(hubPath), `Parent hub exists: ${item.parentHub}`);
    if (fs.existsSync(hubPath)) {
      const hubContent = fs.readFileSync(hubPath, 'utf8');
      assert(hubContent.includes(item.parentLink), `${item.parentHub} links to ${item.parentLink}`);
    }
  }
}

// 4. Verify Blogs Landing Page
const blogsIndexPath = path.join(rootDir, 'blogs', 'index.html');
assert(fs.existsSync(blogsIndexPath), 'blogs/index.html exists');
if (fs.existsSync(blogsIndexPath)) {
  const blogsIndex = fs.readFileSync(blogsIndexPath, 'utf8');
  assert(blogsIndex.includes('Stamp Duty &amp; Property <em>Guides</em>') || blogsIndex.includes('Stamp Duty &amp; Property Guides'), 'Blogs hub has correct H1');
  assert(blogsIndex.includes('id="blogSearchInput"'), 'Blogs hub has client-side search input');
  assert(blogsIndex.includes('id="blogEmptyState"'), 'Blogs hub has zero results empty state');
  assert(!blogsIndex.includes('class="lang-toggle"'), 'Blogs hub does not show untranslated lang-toggle');
  assert(blogsIndex.includes('class="header-cta"') && blogsIndex.includes('Calculate Now'), 'Blogs hub has Calculate Now button');

  // Verify all 15 cards present
  for (const slug of expectedArticles) {
    assert(blogsIndex.includes(`/blogs/${slug}/`), `Blogs hub contains card link to /blogs/${slug}/`);
  }
  for (const item of expectedNewArticles) {
    assert(blogsIndex.includes(`/blogs/${item.slug}/`), `Blogs hub contains card link to /blogs/${item.slug}/`);
  }

  // Verify categories
  const categories = ['west-bengal', 'maharashtra', 'delhi', 'property-registration', 'property-documents', 'gift-deeds', 'rent-agreements', 'valuation'];
  for (const cat of categories) {
    assert(blogsIndex.includes(`data-category="${cat}"`), `Blogs hub contains filter button for category: ${cat}`);
  }
}

// 5. Verify Sitemap.xml
const sitemapPath = path.join(rootDir, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'sitemap.xml exists');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  assert(sitemap.includes('<loc>https://stampdutycalc.in/blogs/</loc>'), 'sitemap.xml includes /blogs/');
  for (const slug of expectedArticles) {
    assert(sitemap.includes(`<loc>https://stampdutycalc.in/blogs/${slug}/</loc>`), `sitemap.xml includes /blogs/${slug}/`);
  }
  for (const slug of expectedDelhiArticles) {
    assert(sitemap.includes(`<loc>https://stampdutycalc.in/delhi/${slug}/</loc>`), `sitemap.xml includes /delhi/${slug}/`);
  }
  for (const item of expectedNewArticles) {
    assert(sitemap.includes(`<loc>https://stampdutycalc.in/blogs/${item.slug}/</loc>`), `sitemap.xml includes /blogs/${item.slug}/`);
    if (item.regionalPath) {
      assert(sitemap.includes(`<loc>https://stampdutycalc.in/${item.regionalPath.replace('/index.html', '/')}</loc>`), `sitemap.xml includes regional URL for ${item.slug}`);
    }
  }
  assert(sitemap.includes('<loc>https://stampdutycalc.in/blogs/circle-rate-vs-transaction-value-delhi-2026/</loc>'), 'sitemap.xml includes /blogs/circle-rate-vs-transaction-value-delhi-2026/');
  assert(sitemap.includes('<loc>https://stampdutycalc.in/blogs/west-bengal-circle-rates-guide/</loc>'), 'sitemap.xml includes /blogs/west-bengal-circle-rates-guide/');
  assert(!sitemap.includes('chennai'), 'sitemap.xml has no chennai links');
  assert(!sitemap.includes('bangalore'), 'sitemap.xml has no bangalore links');
  assert(sitemap.includes('<loc>https://stampdutycalc.in/karnataka-stamp-duty-calculator-kaveri-2/</loc>'), 'sitemap.xml includes /karnataka-stamp-duty-calculator-kaveri-2/');
  assert(sitemap.includes('<loc>https://stampdutycalc.in/uttar-pradesh-stamp-duty-calculator-igrsup/</loc>'), 'sitemap.xml includes /uttar-pradesh-stamp-duty-calculator-igrsup/');
  assert(sitemap.includes('<loc>https://stampdutycalc.in/tamil-nadu-stamp-duty-calculator-tnreginet/</loc>'), 'sitemap.xml includes /tamil-nadu-stamp-duty-calculator-tnreginet/');
}

// 6. Verify robots.txt
const robotsPath = path.join(rootDir, 'robots.txt');
assert(fs.existsSync(robotsPath), 'robots.txt exists');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  assert(!robots.includes('Disallow: /blogs'), 'robots.txt does not block /blogs/');
}

console.log(`\nBlog Verification Results: ${totalPassed} passed, ${totalFailed} failed.`);

if (totalFailed > 0) {
  process.exit(1);
}
