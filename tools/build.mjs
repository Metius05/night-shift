import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const src = path.join(root, 'src');
const content = path.join(root, 'content');

const read = (name) => fs.readFileSync(path.join(src, name), 'utf8');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function packFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => path.join(dir, name));
}

function readPack(file, kind) {
  const text = fs.readFileSync(file, 'utf8');
  if (Buffer.byteLength(text, 'utf8') > 512 * 1024) {
    throw new Error(`${kind} pack is too large: ${path.relative(root, file)}`);
  }
  let pack;
  try {
    pack = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON in ${path.relative(root, file)}: ${err.message}`);
  }
  if (pack && pack.id && path.basename(file, '.json') !== pack.id) {
    throw new Error(`File name does not match pack id: ${path.relative(root, file)}`);
  }
  return pack;
}

function validateWithRuntime(packs, engineSource) {
  const context = {
    window: {},
    console,
    URL,
    fetch,
    AbortController,
    setTimeout,
    clearTimeout,
    Number,
    Object,
    Array,
    String,
    JSON,
    Math,
    Date,
    isFinite,
    Error,
    Promise
  };
  vm.createContext(context);
  vm.runInContext(engineSource, context);
  const compile = vm.runInContext('storyCompilePack', context);
  return packs.map(({ pack, file, kind }) => {
    try {
      return { pack, file, kind, story: compile(pack) };
    } catch (err) {
      throw new Error(`Invalid story pack ${path.relative(root, file)}: ${err.message}`);
    }
  });
}

const baseFiles = packFiles(path.join(content, 'stories'));
const onlineFiles = packFiles(path.join(content, 'online'));
const base = baseFiles.map((file) => ({ pack: readPack(file, 'base'), file, kind: 'base' }));
const online = onlineFiles.map((file) => ({ pack: readPack(file, 'online'), file, kind: 'online' }));
const all = base.concat(online);

const idSeen = new Map();
const orderSeen = new Map();
for (const item of all) {
  if (!item.pack || typeof item.pack.id !== 'string') {
    throw new Error(`Missing pack id: ${path.relative(root, item.file)}`);
  }
  if (idSeen.has(item.pack.id)) {
    throw new Error(`Duplicate story id "${item.pack.id}": ${path.relative(root, idSeen.get(item.pack.id))} and ${path.relative(root, item.file)}`);
  }
  idSeen.set(item.pack.id, item.file);
  if (Number.isInteger(item.pack.order)) {
    if (orderSeen.has(item.pack.order)) {
      throw new Error(`Duplicate story order ${item.pack.order}: ${path.relative(root, orderSeen.get(item.pack.order))} and ${path.relative(root, item.file)}`);
    }
    orderSeen.set(item.pack.order, item.file);
  }
}

const engineSource = read('stories.js');
const validated = validateWithRuntime(all, engineSource);

const sorted = validated.slice().sort((a, b) => {
  const orderA = Number(a.story.order);
  const orderB = Number(b.story.order);
  if (orderA !== orderB) return orderA - orderB;
  return a.story.id < b.story.id ? -1 : (a.story.id > b.story.id ? 1 : 0);
});
const basePacks = sorted.filter((item) => item.kind === 'base').map((item) => item.pack);
const manifest = {
  schemaVersion: 1,
  stories: sorted.map((item) => ({
    id: item.story.id,
    title: item.story.title,
    version: item.story.version,
    order: item.story.order,
    url: 'stories/' + item.story.id + '.json'
  }))
};

const apiDir = path.join(root, 'docs', 'api');
const apiStoriesDir = path.join(apiDir, 'stories');
fs.mkdirSync(apiStoriesDir, { recursive: true });
for (const name of fs.readdirSync(apiStoriesDir)) {
  if (name.endsWith('.json')) fs.rmSync(path.join(apiStoriesDir, name), { force: true });
}
for (const item of sorted) {
  fs.writeFileSync(path.join(apiStoriesDir, item.story.id + '.json'), JSON.stringify(item.pack, null, 2) + '\n', 'utf8');
}
fs.writeFileSync(path.join(apiDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const template = read('template.html');
const styles = read('styles.css').trim();
const bundleLiteral = JSON.stringify(basePacks)
  .replace(/</g, '\\u003c')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');
const storyBundle = 'window.__BUNDLED_STORY_PACKS__ = ' + bundleLiteral + ';\n';
const scripts = storyBundle + ['stories.js', 'art.js', 'audio.js', 'app.js'].map(read).join('\n');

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
console.log('Built index.html:', html.length, 'chars; base stories:', basePacks.length, '; online stories:', online.length, '; API stories:', manifest.stories.length);
