const express = require('express');
const fs = require('fs');
const puppeteer = require('puppeteer');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// CONFIG
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static('public'));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/fonts', express.static(path.join(__dirname, 'fonts')));

// TEMPLATE
const template = fs.readFileSync('template.html', 'utf8');

// RENDER
function render(template, data) {
  let output = template;

  for (let key in data) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    output = output.replace(regex, data[key] || '');
  }

  return output;
}

// PREVIEW
app.post('/preview', (req, res) => {
  const html = render(template, req.body);
  res.send(html);
});

// PDF
app.post('/generar-pdf', async (req, res) => {
  const html = render(template, req.body);

  const browser = await puppeteer.launch({
    headless: true
  });

  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: 'networkidle0',
    timeout: 0
  });

  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true
  });

  await browser.close();

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename=archivo.pdf'
  });

  res.send(pdf);
});

// START
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server en puerto ${PORT}`);
});