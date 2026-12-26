// report_generator/generate.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('../frontend/node_modules/playwright');

const styles = require('./styles');
const svgs = require('./svg_assets');

const pages1 = require('./pages_1_to_10')(svgs);
const pages2 = require('./pages_11_to_20')(svgs);
const pages3 = require('./pages_21_to_35')(svgs);
const pages4 = require('./pages_36_to_50')(svgs);

const allPages = [...pages1, ...pages2, ...pages3, ...pages4];

console.log('Total page modules loaded:', allPages.length);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>AICTE IDEA LAB — PROJECT REPORT (50 PAGES)</title>
  <style>
    ${styles}
  </style>
</head>
<body>
  ${allPages.join('\n')}
</body>
</html>`;

const outputPath = path.resolve(__dirname, '../AICTE_IDEA_LAB_PROJECT_REPORT_50_PAGES.pdf');
const htmlDebugPath = path.resolve(__dirname, '../full_report_debug.html');

fs.writeFileSync(htmlDebugPath, html, 'utf8');
console.log('Wrote full HTML document for debugging:', htmlDebugPath);

(async () => {
  console.log('Launching Chrome to render PDF...');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  
  await page.setContent(html, { waitUntil: 'load' });
  
  // Wait slightly to ensure fonts & SVG rendering are complete
  await page.waitForTimeout(1000);

  console.log('Rendering PDF with exact A4 page size...');
  const pdfBuffer = await page.pdf({
    path: outputPath,
    format: 'A4',
    printBackground: true,
    margin: { top: 0, bottom: 0, left: 0, right: 0 },
    preferCSSPageSize: true
  });

  console.log('Successfully generated PDF!');
  console.log('Output Path:', outputPath);
  console.log('PDF File Size:', (pdfBuffer.length / 1024 / 1024).toFixed(2), 'MB');

  await browser.close();
})();
