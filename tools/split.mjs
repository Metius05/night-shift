import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('last-session');
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const cssMatch = html.match(/<style>([\s\S]*?)<\/style>/);
const jsMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!cssMatch || !jsMatch) throw new Error('Cannot find inline style/script');

const css = cssMatch[1].trim() + '\n';
const js = jsMatch[1];

function headerStart(source, title) {
  const idx = source.indexOf(title);
  if (idx < 0) throw new Error('Section not found: ' + title);
  return source.lastIndexOf('/* ============================================================', idx);
}

const storiesStart = headerStart(js, 'БИБЛИОТЕКА ДЕЛ');
const artStart = headerStart(js, 'ИЛЛЮСТРАЦИИ:');
const audioStart = headerStart(js, 'ЗВУК:');
const appStart = headerStart(js, 'ИНТЕРФЕЙС ИГРЫ');
if (!(storiesStart < artStart && artStart < audioStart && audioStart < appStart)) throw new Error('Section order unexpected');

const sections = {
  'stories.js': js.slice(storiesStart, artStart).trim() + '\n',
  'art.js': js.slice(artStart, audioStart).trim() + '\n',
  'audio.js': js.slice(audioStart, appStart).trim() + '\n',
  'app.js': js.slice(appStart).trim() + '\n'
};

fs.writeFileSync(path.join(root, 'src', 'styles.css'), css);
for (const [name, content] of Object.entries(sections)) {
  fs.writeFileSync(path.join(root, 'src', name), content);
}

const template = html
  .replace(/<style>[\s\S]*?<\/style>/, '<style>\n/*@@STYLES@@*/\n</style>')
  .replace(/<script>[\s\S]*?<\/script>/, '<script>\n/*@@SCRIPTS@@*/\n</script>');
fs.writeFileSync(path.join(root, 'src', 'template.html'), template);

console.log('CSS chars:', css.length);
for (const [name, content] of Object.entries(sections)) console.log(name, 'chars:', content.length);
