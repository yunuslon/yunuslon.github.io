#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const templatePath = path.join(rootDir, 'src', 'template.html');
const partialsDir = path.join(rootDir, 'src', 'partials');
const outputPath = path.join(rootDir, 'index.html');

function readPartial(filename) {
  const filePath = path.join(partialsDir, filename);
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (err) {
    console.error(`Error reading partial: ${filename}`, err.message);
    process.exit(1);
  }
}

function buildHTML() {
  let template = fs.readFileSync(templatePath, 'utf-8');

  // Replace include markers with partial contents
  const includes = [
    ['partials/header.html', readPartial('header.html')],
    ['partials/hero.html', readPartial('hero.html')],
    ['partials/tentang.html', readPartial('tentang.html')],
    ['partials/pengalaman.html', readPartial('pengalaman.html')],
    ['partials/proyek.html', readPartial('proyek.html')],
    ['partials/skill.html', readPartial('skill.html')],
    ['partials/kontak.html', readPartial('kontak.html')],
    ['partials/footer.html', readPartial('footer.html')],
  ];

  includes.forEach(([partial, content]) => {
    const marker = `<!-- @include ${partial} -->`;
    if (!template.includes(marker)) {
      console.warn(`Warning: marker not found for ${partial}`);
    }
    template = template.replace(marker, content);
  });

  fs.writeFileSync(outputPath, template, 'utf-8');
  console.log(`✓ Built index.html (${Math.round(template.length / 1024)}KB)`);
}

function watchMode() {
  console.log('Watching for changes...');
  
  const watch = (dir, callback) => {
    fs.watch(dir, { recursive: true }, (eventType, filename) => {
      if (filename && (filename.endsWith('.html') || filename === 'template.html')) {
        setTimeout(callback, 100); // debounce
      }
    });
  };

  watch(path.join(rootDir, 'src'), buildHTML);
}

// Run build
buildHTML();

// Watch mode if --watch flag passed
if (process.argv.includes('--watch')) {
  watchMode();
}
