import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const src = path.join(root, 'src');

const read = (name) => fs.readFileSync(path.join(src, name), 'utf8');

const template = read('template.html');
const styles = read('styles.css').trim();
const scripts = ['stories.js', 'art.js', 'audio.js', 'app.js'].map(read).join('\n');

let html = template;
if (!html.includes('/*@@STYLES@@*/') || !html.includes('/*@@SCRIPTS@@*/')) {
  throw new Error('Template placeholders not found');
}
html = html.replace('/*@@STYLES@@*/', styles).replace('/*@@SCRIPTS@@*/', scripts);

fs.writeFileSync(path.join(root, 'index.html'), html, 'utf8');
const assetPath = path.join(root, 'android', 'app', 'src', 'main', 'assets', 'index.html');
if (fs.existsSync(path.dirname(assetPath))) {
  fs.writeFileSync(assetPath, html, 'utf8');
}
console.log('Built index.html:', html.length, 'chars');
