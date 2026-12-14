const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const distDir = path.join(rootDir, 'dist_public_html');

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach(childItemName => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// Top level files to copy
const topFiles = [
  '.htaccess',
  'index.html',
  'about.html',
  'contact-us.html',
  'disclaimer.html',
  'privacy-policy.html',
  'terms.html',
  'ads.txt',
  'sitemap.xml',
  'robots.txt'
];

for (const f of topFiles) {
  const src = path.join(rootDir, f);
  const dest = path.join(distDir, f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Synced: ${f}`);
  }
}

// Folders to copy
const folders = ['assets', 'guides', 'maharashtra', 'delhi', 'blogs', 'bn', 'stamp-duty-registration-charges-pune', 'stamp-duty-registration-charges-new-town-salt-lake', 'uttar-pradesh-stamp-duty-calculator-igrsup', 'karnataka-stamp-duty-calculator-kaveri-2', 'tamil-nadu-stamp-duty-calculator-tnreginet'];
for (const folder of folders) {
  const src = path.join(rootDir, folder);
  const dest = path.join(distDir, folder);
  if (fs.existsSync(src)) {
    copyRecursiveSync(src, dest);
    console.log(`Synced folder: ${folder}`);
  }
}

console.log('Sync to dist_public_html complete!');
