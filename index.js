const fs = require('fs');
const puppeteer = require('puppeteer');
const path = require('path');

const template = fs.readFileSync('template.html', 'utf8');

// 👉 convertir logo a base64
const logoPath = path.join(__dirname, 'assets/logo.png');
const logoBase64 = fs.readFileSync(logoPath).toString('base64');
const logoData = `data:image/png;base64,${logoBase64}`;

function render(template, data) {
  let output = template;

  // reemplazos dinámicos
  for (let key in data) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    output = output.replace(regex, data[key]);
  }

  return output;
}

(async () => {
  const html = render(template, {
    logo: logoData
  });

  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: 'networkidle0'
  });

  await page.pdf({
    path: 'output.pdf',
    width: '794px',
    height: '1123px',
    printBackground: true
  });

  await browser.close();

  console.log('✅ PDF generado correctamente');
})();