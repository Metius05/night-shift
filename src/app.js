/* ============================================================
   ИНТЕРФЕЙС ИГРЫ
   ============================================================ */
const SAVE_KEY = 'last-session-save-v1';
const SETTINGS_KEY = 'last-session-settings-v1';
const MAX_ENTITIES = 8;
const MOODS = { good: 'good', bitter: 'bitter', bad: 'bad', neutral: 'neutral' };

const ICON_PATHS = {
  soundOn: '<path d="M4 9.5v5h3.5l4.5 3.5V6L7.5 9.5H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.5a8 8 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9.5v5h3.5l4.5 3.5V6L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 10.5h17"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  arrow: '<path d="M5 12h13M12.5 6l6 6-6 6"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  restart: '<path d="M20 11a8 8 0 1 0-2.3 6.1"/><path d="M20 5v6h-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6"/><path d="M17.5 13.5A5.6 5.6 0 0 1 21 19"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'
};

function icon(name, extraClass) {
  return '<svg class="icon ' + (extraClass || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
}

function $(id) {
  return document.getElementById(id);
}

const appScreen = document.getElementById('screen');

function pluralRu(n, forms) {
  const abs = Math.abs(Number(n)) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
}

function storyCountText(count) {
  return count + ' ' + pluralRu(count, ['история', 'истории', 'историй']);
}

function storyCountUpper(count) {
  return count + ' ' + pluralRu(count, ['ИСТОРИЯ', 'ИСТОРИИ', 'ИСТОРИЙ']);
}

function detectiveStoriesText(count) {
  return count + ' ' + pluralRu(count, ['детективная история', 'детективные истории', 'детективных историй']);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function readSettings() {
  const raw = readJson(SETTINGS_KEY) || {};
  const chosenStory = STORIES.filter(function (story) { return story.id === raw.storyId; })[0] || STORIES[0];
  return {
    storyId: chosenStory.id,
    count: clampInt(raw.count, 1, MAX_ENTITIES, 4),
    mode: raw.mode === 'players' ? 'players' : 'teams',
    sound: raw.sound !== false
  };
}

function blankState(setup) {
  return {
    view: 'start',
    setup: { storyId: setup.storyId, count: setup.count, mode: setup.mode, sound: setup.sound },
    chapter: 0,
    phase: 'story',
    proof: 0,
    trust: 0,
    journal: [],
    history: [],
    flags: {},
    ending: null,
    finalChoice: null
  };
}

let state = blankState(readSettings());
setCurrentStory(state.setup.storyId);
let voting = null;
let pendingChoice = null;
let audioUnlocked = false;
let toastTimer = null;
let sheetMode = null;
let sheetPayload = null;
let pendingConfirm = null;
let lastFocusBeforeSheet = null;

function persistSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      storyId: STORY.id,
      count: state.setup.count,
      mode: state.setup.mode,
      sound: !!state.setup.sound
    }));
  } catch (err) { /* localStorage может быть недоступен — игра работает без сохранения */ }
}

function readSave() {
  const saved = readJson(SAVE_KEY);
  if (!saved || (saved.version !== 1 && saved.version !== 2)) return null;
  const storyId = saved.version === 1 ? 'last-session' : saved.storyId;
  const saveStory = STORIES.filter(function (story) { return story.id === storyId; })[0];
  if (!saveStory) return null;
  let chapter = -1;
  if (saved.chapterId) {
    chapter = saveStory.chapters.findIndex(function (ch) { return ch.id === saved.chapterId; });
  }
  if (chapter < 0) chapter = clampInt(saved.chapter, 0, saveStory.chapters.length - 1, -1);
  if (chapter < 0) return null;
  let phase = saved.phase === 'decision' || saved.phase === 'outcome' ? saved.phase : 'story';
  const setupRaw = saved.setup || {};
  const history = Array.isArray(saved.history) ? saved.history : [];
  const journal = Array.isArray(saved.journal) ? saved.journal : [];
  const chapterData = saveStory.chapters[chapter];
  if (chapter === 0 || !chapterData || !chapterData.decision) phase = 'story';
  if (phase === 'decision' && (!chapterData || !chapterData.decision)) phase = 'story';
  if (phase === 'outcome' && (!history.length || (chapterData && chapterData.decision && chapterData.decision.final))) phase = 'story';
  const setup = {
    storyId: saveStory.id,
    count: clampInt(setupRaw.count, 1, MAX_ENTITIES, 4),
    mode: setupRaw.mode === 'players' ? 'players' : 'teams',
    sound: setupRaw.sound !== false
  };
  return {
    version: 2,
    storyId: saveStory.id,
    setup: setup,
    chapter: chapter,
    phase: phase,
    proof: clampInt(saved.proof, 0, 20, 0),
    trust: clampInt(saved.trust, 0, 20, 0),
    journal: journal,
    history: history,
    flags: saved.flags && typeof saved.flags === 'object' ? saved.flags : {}
  };
}

function saveActiveGame() {
  if (state.view !== 'game') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      version: 2,
      storyId: STORY.id,
      storyVersion: STORY.version || 1,
      chapterId: STORY.chapters[state.chapter] ? STORY.chapters[state.chapter].id : null,
      setup: state.setup,
      chapter: state.chapter,
      phase: state.phase,
      proof: state.proof,
      trust: state.trust,
      journal: state.journal,
      history: state.history,
      flags: state.flags
    }));
  } catch (err) { /* без сохранения */ }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
}

/* ---------- Верхняя панель ---------- */

function renderTopbar() {
  const inGame = state.view === 'game';
  const soundOn = !!state.setup.sound;
  let actions = '';
  actions += '<button type="button" class="icon-btn" id="soundBtn" data-action="toggle-sound" aria-label="' + (soundOn ? 'Выключить звук' : 'Включить звук') + '" title="' + (soundOn ? 'Выключить звук' : 'Включить звук') + '">' + icon(soundOn ? 'soundOn' : 'soundOff') + '</button>';
  if (inGame) {
    const badge = state.proof > 0 ? '<span class="case-badge" aria-hidden="true">' + state.proof + '</span>' : '';
    actions += '<button type="button" class="icon-btn icon-btn--case' + (state.proof > 0 ? ' has-notes' : '') + '" id="caseBtn" data-action="open-case" aria-label="Материалы дела: улик ' + state.proof + ' из ' + STORY.maxProof + ', доверие ' + state.trust + ' из ' + STORY.maxTrust + '" title="Материалы дела">' + icon('folder') + badge + '</button>';
    actions += '<button type="button" class="icon-btn" id="menuBtn" data-action="open-menu" aria-label="Меню" title="Меню">' + icon('menu') + '</button>';
  }
  const total = STORIES.length;
  let freqFull = storyCountUpper(total) + ' · 5 УРОВНЕЙ';
  let freqShort = storyCountUpper(total);
  if (state.view === 'game') {
    freqFull = 'ДЕЛО ' + STORY.number + '/' + total + ' · ' + String(STORY.difficultyLabel || '').toUpperCase();
    freqShort = 'ДЕЛО ' + STORY.number + '/' + total;
  } else if (state.view === 'ending') {
    freqFull = 'ДЕЛО ' + STORY.number + '/' + total + ' · ФИНАЛ';
    freqShort = 'ДЕЛО ' + STORY.number + '/' + total;
  }
  const bar = $('topbar');
  if (!bar) return;
  bar.innerHTML =
    '<div class="topbar-inner">' +
      '<div class="brand" aria-label="' + SERIES.title + ' — ' + detectiveStoriesText(total) + '">' +
        '<svg class="brand-wave" viewBox="0 0 32 32" aria-hidden="true"><path d="M20.5 5.2a11.5 11.5 0 1 0 6.3 17.4A9.6 9.6 0 0 1 20.5 5.2z" fill="currentColor"/><circle cx="22.5" cy="10" r="1.6" fill="currentColor"/></svg>' +
        '<span class="brand-text"><span class="brand-name">НОЧНАЯ СМЕНА</span><span class="brand-freq"><span class="brand-freq-full">' + freqFull + '</span><span class="brand-freq-short">' + freqShort + '</span></span></span>' +
      '</div>' +
      '<div class="top-actions">' + actions + '</div>' +
    '</div>';
}

function updateSoundUI() {
  const soundOn = !!state.setup.sound;
  const btn = $('soundBtn');
  if (btn) {
    btn.innerHTML = icon(soundOn ? 'soundOn' : 'soundOff');
    btn.setAttribute('aria-label', soundOn ? 'Выключить звук' : 'Включить звук');
    btn.setAttribute('title', soundOn ? 'Выключить звук' : 'Включить звук');
  }
  const sw = $('soundSwitch');
  if (sw) {
    sw.setAttribute('aria-checked', soundOn ? 'true' : 'false');
  }
}

function focusScreen() {
  requestAnimationFrame(function () {
    try { appScreen.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  });
}

function difficultyMarkup(story) {
  const color = SERIES.difficultyColors[story.difficulty] || 'var(--amber)';
  let dots = '';
  for (let i = 1; i <= 5; i += 1) dots += '<i' + (i <= story.difficulty ? ' class="is-on"' : '') + '></i>';
  return '<span class="difficulty" style="--level-color:' + color + '">' +
    '<span class="difficulty-dots" aria-hidden="true">' + dots + '</span>' +
    '<span class="difficulty-label">Уровень ' + story.difficulty + '/5 · ' + story.difficultyLabel + '</span>' +
  '</span>';
}

function storyStatsItems(story) {
  return '<li>' + story.minutes + ' минут</li>' +
    '<li>' + story.decisionCount + ' ' + pluralRu(story.decisionCount, ['решение', 'решения', 'решений']) + '</li>' +
    '<li>' + story.endingCount + ' ' + pluralRu(story.endingCount, ['финал', 'финала', 'финалов']) + '</li>';
}

function renderStart() {
  const save = readSave();
  const setup = state.setup;
  let continueHTML = '';
  if (save) {
    const saveStory = getStoryById(save.storyId);
    const savedChapter = saveStory.chapters[save.chapter] || saveStory.chapters[0];
    continueHTML =
      '<section class="continue-banner" aria-label="Незаконченное расследование">' +
        '<div class="continue-copy">' +
          '<span class="kicker">Незаконченное дело</span>' +
          '<div class="continue-title">Дело №' + saveStory.number + ' · ' + saveStory.title + '</div>' +
          '<div class="continue-meta">' + savedChapter.kicker + ' · улик: ' + save.proof + ' из ' + saveStory.maxProof + ' · доверие: ' + save.trust + ' из ' + saveStory.maxTrust + '</div>' +
        '</div>' +
        '<button type="button" class="btn btn--secondary" data-action="continue">Продолжить' + icon('arrow', 'btn__arrow') + '</button>' +
      '</section>';
  }

  appScreen.innerHTML =
    '<section class="start">' +
      '<figure class="hero-frame">' +
        renderArt('desk', 'Ночной стол с папками дел') +
        '<figcaption class="hero-stamp">' + storyCountText(STORIES.length) + ' · 5 уровней сложности</figcaption>' +
      '</figure>' +
      '<div class="start-head">' +
        '<div class="eyebrow">Детективная антология для компании</div>' +
        '<h1 class="hero-title"><span class="t1">Ночная</span><span class="t2">смена</span></h1>' +
        '<p class="start-lead">В игре ' + storyCountText(STORIES.length) + ' — пять уровней сложности. От уютной пропажи в горном отеле до экспертного дела с двойным дном. Встроенные истории работают офлайн, новые можно загрузить из сети. Выберите дело по силам, соберите команду и раскройте его за один вечер.</p>' +
        '<ul class="fact-row" aria-label="Коротко об игре">' +
          '<li>' + storyCountText(STORIES.length) + '</li><li>5 уровней</li><li>1 телефон</li><li>играется офлайн</li>' +
        '</ul>' +
      '</div>' +
      continueHTML +
      '<section class="story-pick" aria-labelledby="selectedStoryTitle">' +
        '<div class="story-pick-head"><span class="kicker">Выбранное дело</span><span class="story-pick-count">' + STORY.number + ' из ' + STORIES.length + '</span></div>' +
        '<article class="story-card">' +
          '<div class="story-card__art">' +
            renderArt(STORY.coverArt, STORY.coverCaption) +
            '<span class="story-card__number">Дело №' + STORY.number + '</span>' +
          '</div>' +
          '<div class="story-card__body">' +
            '<div class="story-card__meta">' + difficultyMarkup(STORY) + '<span class="story-minutes">' + STORY.minutes + ' минут</span></div>' +
            '<h2 class="story-card__title" id="selectedStoryTitle">' + STORY.title + '</h2>' +
            '<p class="story-card__text">' + STORY.description + '</p>' +
            '<ul class="story-card__stats" aria-label="Параметры дела">' + storyStatsItems(STORY) + '</ul>' +
            '<div class="story-card__actions"><button type="button" class="btn btn--secondary btn--block" data-action="open-stories">' + icon('folder') + 'Выбрать другую историю</button></div>' +
          '</div>' +
        '</article>' +
      '</section>' +
      '<section class="setup-card" aria-labelledby="setupTitle">' +
        '<div class="setup-head">' +
          '<span class="kicker">Настройка игры</span>' +
          '<h2 class="setup-title" id="setupTitle">Сколько вас?</h2>' +
        '</div>' +
        '<div class="setup-fields">' +
          '<div class="field">' +
            '<div class="field-label">' +
              '<span class="field-title" id="countTitle">Число команд</span>' +
              '<span class="field-note" id="countNote">Телефон передаём по очереди</span>' +
            '</div>' +
            '<div class="stepper" role="group" aria-label="Количество участников">' +
              '<button type="button" class="step-btn" id="decBtn" data-action="count-dec" aria-label="Уменьшить количество">−</button>' +
              '<output class="step-value" id="countValue" aria-live="polite">' + setup.count + '</output>' +
              '<button type="button" class="step-btn" id="incBtn" data-action="count-inc" aria-label="Увеличить количество">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="field field--stack" id="formatField">' +
            '<div class="field-label">' +
              '<span class="field-title">Формат</span>' +
              '<span class="field-note">Команды или каждый за себя</span>' +
            '</div>' +
            '<div class="segmented" role="radiogroup" aria-label="Формат игры">' +
              '<button type="button" class="seg-btn" role="radio" id="modeTeams" data-action="set-mode" data-mode="teams" aria-checked="' + (setup.mode === 'teams' ? 'true' : 'false') + '">Команды</button>' +
              '<button type="button" class="seg-btn" role="radio" id="modePlayers" data-action="set-mode" data-mode="players" aria-checked="' + (setup.mode === 'players' ? 'true' : 'false') + '">Каждый за себя</button>' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<div class="field-label">' +
              '<span class="field-title">Атмосфера</span>' +
              '<span class="field-note">Тихий ночной фон, дождь и сигналы</span>' +
            '</div>' +
            '<button type="button" class="switch" id="soundSwitch" data-action="toggle-sound" role="switch" aria-checked="' + (setup.sound ? 'true' : 'false') + '" aria-label="Звук и атмосфера"></button>' +
          '</div>' +
        '</div>' +
        '<p class="setup-meta" id="setupMeta"></p>' +
        '<button type="button" class="btn btn--primary btn--block setup-start" id="startBtn" data-action="start"><span id="startBtnLabel">Начать расследование</span>' + icon('arrow', 'btn__arrow') + '</button>' +
        '<p class="setup-hint" id="setupHint">До 8 команд. Если вас больше — объединитесь. Один телефон на всех. Интернет нужен только для новых историй.</p>' +
      '</section>' +
      '<div class="start-foot">' +
        '<button type="button" class="link-btn" data-action="open-rules">Как играть</button>' +
        '<span>Прогресс сохраняется в этом браузере</span>' +
      '</div>' +
    '</section>';

  updateStartUI();
}

function updateStartUI() {
  if (state.view !== 'start') return;
  const count = state.setup.count;
  const mode = state.setup.mode;
  const solo = count === 1;
  const isTeams = mode === 'teams';
  const countTitle = $('countTitle');
  const countNote = $('countNote');
  const countValue = $('countValue');
  if (!countValue) return;

  countValue.textContent = String(count);
  $('decBtn').disabled = count <= 1;
  $('incBtn').disabled = count >= MAX_ENTITIES;
  $('formatField').hidden = solo;
  $('modeTeams').setAttribute('aria-checked', mode === 'teams' ? 'true' : 'false');
  $('modePlayers').setAttribute('aria-checked', mode === 'players' ? 'true' : 'false');
  countTitle.textContent = isTeams ? 'Число команд' : 'Число игроков';
  countNote.textContent = isTeams ? 'Телефон передаём по очереди' : 'Каждый голосует по очереди';

  if (solo) {
    countTitle.textContent = 'Игроков';
    countNote.textContent = 'Один игрок — без голосования';
    $('setupMeta').innerHTML = '<strong>Соло-режим.</strong> Один игрок принимает все решения сам.';
  } else {
    const entityForms = isTeams ? ['команда', 'команды', 'команд'] : ['игрок', 'игрока', 'игроков'];
    const entityNoun = pluralRu(count, entityForms);
    const voteNoun = pluralRu(count, ['голос', 'голоса', 'голосов']);
    $('setupMeta').innerHTML = '<strong>' + count + ' ' + entityNoun + '</strong> · ' + count + ' ' + voteNoun + ' · при равенстве решает ' + (isTeams ? 'команда' : 'игрок') + ' 1.';
  }
  const hint = $('setupHint');
  if (hint) {
    hint.textContent = solo
      ? 'Один игрок, один телефон. Прогресс сохраняется автоматически.'
      : (isTeams
        ? 'До 8 команд. Если вас больше — объединитесь. Один телефон на всех. Интернет нужен только для новых историй.'
        : 'До 8 игроков. Телефон передаём по очереди. Один телефон на всех. Интернет нужен только для новых историй.');
  }

  const save = readSave();
  const label = $('startBtnLabel');
  if (label) label.textContent = save ? 'Начать новое расследование' : 'Начать расследование';
  updateSoundUI();
}

function renderAll(opts) {
  opts = opts || {};
  renderTopbar();
  if (state.view === 'start') {
    renderStart();
  } else if (state.view === 'ending') {
    renderEnding();
  } else {
    renderGame();
  }
  updateSoundUI();
  if (!opts.keepScroll) {
    try { window.scrollTo(0, 0); } catch (err) { /* ignore */ }
  }
  if (opts.focus !== false) focusScreen();
}

/* ---------- Общие элементы экранов ---------- */

function progressHTML() {
  let segments = '';
  for (let i = 0; i < STORY.chapters.length; i += 1) {
    const cls = i < state.chapter ? ' is-done' : (i === state.chapter ? ' is-current' : '');
    segments += '<span class="seg' + cls + '"></span>';
  }
  return '<div class="progress-wrap" role="progressbar" aria-valuemin="1" aria-valuemax="' + STORY.chapters.length + '" aria-valuenow="' + (state.chapter + 1) + '" aria-label="Прогресс игры">' +
    '<div class="segbar" aria-hidden="true">' + segments + '</div>' +
    '<span class="progress-text">' + (state.chapter + 1) + ' / ' + STORY.chapters.length + '</span>' +
  '</div>';
}

function allDoneProgressHTML() {
  let segments = '';
  for (let i = 0; i < STORY.chapters.length; i += 1) segments += '<span class="seg is-done"></span>';
  return '<div class="progress-wrap" role="progressbar" aria-valuemin="1" aria-valuemax="' + STORY.chapters.length + '" aria-valuenow="' + STORY.chapters.length + '" aria-label="Прогресс игры"><div class="segbar" aria-hidden="true">' + segments + '</div><span class="progress-text">' + STORY.chapters.length + ' / ' + STORY.chapters.length + '</span></div>';
}

function sceneFigureHTML(art, caption) {
  return '<figure class="scene-frame">' + renderArt(art, caption) + '<figcaption class="scene-caption">' + caption + '</figcaption></figure>';
}

function optionBody(opt) {
  return '<span class="option-letter" aria-hidden="true">' + (opt.letter || opt.id) + '</span>' +
    '<span class="option-main"><span class="option-title">' + opt.title + '</span><span class="option-desc">' + opt.desc + '</span></span>';
}

function noteLabel(kind) {
  if (kind === 'trust') return 'Свидетель';
  if (kind === 'both') return 'Улика и доверие';
  if (kind === 'neutral') return 'Заметка';
  return 'Улика в деле';
}

function noteClass(kind) {
  if (kind === 'trust') return ' note-card--trust';
  if (kind === 'neutral') return ' note-card--neutral';
  return '';
}

function noteCardHTML(note) {
  if (!note) return '';
  const kind = note.kind || 'proof';
  const iconName = kind === 'trust' ? 'users' : (kind === 'neutral' ? 'info' : (kind === 'both' ? 'folder' : 'check'));
  return '<div class="note-card' + noteClass(kind) + '">' +
    '<div class="note-label">' + icon(iconName) + noteLabel(kind) + '</div>' +
    '<div class="note-title">' + note.title + '</div>' +
    '<p class="note-text">' + note.text + '</p>' +
  '</div>';
}

function effectsRowHTML(proofDelta, trustDelta) {
  const parts = [];
  if (proofDelta > 0) parts.push('<span class="effect effect--proof">+' + proofDelta + ' ' + pluralRu(proofDelta, ['улика', 'улики', 'улик']) + '</span>');
  if (trustDelta > 0) parts.push('<span class="effect effect--trust">доверие +' + trustDelta + '</span>');
  if (!parts.length) return '<div class="effect-row"><span class="effect effect--neutral">без новых улик</span></div>';
  return '<div class="effect-row">' + parts.join('') + '</div>';
}

function entityName(index, style) {
  const isTeams = state.setup.mode === 'teams' && state.setup.count > 1;
  let noun = isTeams ? 'команда' : 'игрок';
  if (style === 'dat') noun = isTeams ? 'команде' : 'игроку';
  else if (style === 'ins') noun = isTeams ? 'командой' : 'игроком';
  else if (style === 'acc') noun = isTeams ? 'команду' : 'игрока';
  if (style !== 'lower' && style !== 'dat' && style !== 'ins' && style !== 'acc') {
    noun = noun.charAt(0).toUpperCase() + noun.slice(1);
  }
  return noun + ' ' + (index + 1);
}

function voteSummaryText(entry) {
  if (!entry.votes) return 'Ваш выбор';
  const votes = entry.votes;
  if (votes.tieBreak) {
    return votes.total + ' ' + pluralRu(votes.total, ['голос', 'голоса', 'голосов']) + ' · ничья, решающий голос — за ' + entityName(0, 'ins');
  }
  const chosenCount = votes.counts && votes.counts[entry.chosen] !== undefined ? votes.counts[entry.chosen] : 0;
  return chosenCount + ' из ' + votes.total + ' голосов · большинство';
}

/* ---------- Игровые экраны ---------- */

function renderGame() {
  const chapter = STORY.chapters[state.chapter];
  if (!chapter) {
    state.chapter = 0;
    state.phase = 'story';
  }
  const current = STORY.chapters[state.chapter];
  if (state.phase === 'decision' && current.decision) {
    appScreen.innerHTML = decisionViewHTML(current);
  } else if (state.phase === 'outcome' && state.history.length) {
    appScreen.innerHTML = outcomeViewHTML(current);
  } else {
    state.phase = 'story';
    appScreen.innerHTML = storyViewHTML(current);
  }
}

function storyViewHTML(chapter) {
  return progressHTML() +
    '<article class="story-view">' +
      '<header class="chapter-head">' +
        '<div class="kicker-row"><span class="kicker">' + chapter.kicker + '</span><span class="time-chip">' + chapter.time + '</span></div>' +
        '<h1 class="chapter-title">' + chapter.title + '</h1>' +
      '</header>' +
      sceneFigureHTML(chapter.art, chapter.artCaption) +
      '<div class="story-copy">' + chapter.paragraphs.map(function (p, i) { return '<p class="para" style="--i:' + i + '">' + p + '</p>'; }).join('') + '</div>' +
      '<footer class="story-footer"><button type="button" class="btn btn--primary" data-action="story-next">' + chapter.buttonLabel + icon('arrow', 'btn__arrow') + '</button></footer>' +
    '</article>';
}

function decisionViewHTML(chapter) {
  const decision = chapter.decision;
  const isFinal = !!decision.final;
  const solo = state.setup.count === 1;
  const isTeams = state.setup.mode === 'teams';

  let cards = '';
  decision.options.forEach(function (opt) {
    if (solo) {
      const selected = pendingChoice === opt.id;
      cards += '<button type="button" class="option-card' + (selected ? ' is-selected' : '') + '" data-action="select-option" data-option="' + opt.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        optionBody(opt) +
        '<span class="option-indicator" aria-hidden="true"></span>' +
      '</button>';
    } else {
      cards += '<div class="option-card is-static">' + optionBody(opt) + '</div>';
    }
  });

  let extras = '';
  if (isFinal) {
    extras += '<div class="status-chips">' +
      '<span class="status-chip status-chip--proof"><span class="dot"></span>Улик: ' + state.proof + ' / ' + STORY.maxProof + '</span>' +
      '<span class="status-chip status-chip--trust"><span class="dot"></span>Доверие: ' + state.trust + ' / ' + STORY.maxTrust + '</span>' +
    '</div>';
  }
  if (!solo) {
    extras += '<div class="vote-info">' + icon('users') + '<span><strong>' + state.setup.count + ' ' + pluralRu(state.setup.count, isTeams ? ['команда', 'команды', 'команд'] : ['игрок', 'игрока', 'игроков']) + '</strong> · по очереди на одном телефоне. При ничьей решает ' + (isTeams ? 'команда' : 'игрок') + '&nbsp;1.</span></div>';
  }

  let footerButton = '';
  if (solo) {
    footerButton = '<button type="button" class="btn btn--primary" id="confirmChoiceBtn" data-action="confirm-choice"' + (pendingChoice ? '' : ' disabled') + '>' + (isFinal ? (STORY.finalButtonLabel || 'Завершить историю') : 'Подтвердить выбор') + icon('arrow', 'btn__arrow') + '</button>';
  } else {
    footerButton = '<button type="button" class="btn btn--primary" data-action="begin-vote">Начать голосование' + icon('arrow', 'btn__arrow') + '</button>';
  }

  return progressHTML() +
    '<section class="decision-view">' +
      '<header class="decision-head">' +
        '<div class="kicker-row"><span class="kicker">' + chapter.kicker + '</span><span class="time-chip time-chip--amber">' + (chapter.decisionTime || chapter.time) + '</span></div>' +
        '<h1 class="decision-title">' + decision.prompt + '</h1>' +
        '<p class="decision-hint">' + decision.hint + '</p>' +
        extras +
      '</header>' +
      '<div class="options">' + cards + '</div>' +
      '<footer class="decision-footer">' + footerButton + '</footer>' +
    '</section>';
}

function updateSoloSelectionUI() {
  const buttons = appScreen.querySelectorAll('[data-action="select-option"]');
  buttons.forEach(function (btn) {
    const on = btn.dataset.option === pendingChoice;
    btn.classList.toggle('is-selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const confirm = $('confirmChoiceBtn');
  if (confirm) confirm.disabled = !pendingChoice;
}

function outcomeViewHTML(chapter) {
  const entry = state.history[state.history.length - 1];
  return progressHTML() +
    '<section class="outcome-view">' +
      '<header class="outcome-head">' +
        '<div class="kicker-row"><span class="kicker">' + chapter.kicker + '</span><span class="time-chip">' + (chapter.decisionTime || chapter.time) + '</span></div>' +
        '<span class="outcome-kicker-label">' + icon('check') + 'Решение принято</span>' +
        '<h1 class="outcome-title">' + entry.chosenTitle + '</h1>' +
        '<div class="vote-summary">' + voteSummaryText(entry) + '</div>' +
      '</header>' +
      '<div class="outcome-copy"><p>' + entry.outcome + '</p></div>' +
      effectsRowHTML(entry.proofDelta, entry.trustDelta) +
      noteCardHTML(entry.note) +
      '<footer class="outcome-footer"><button type="button" class="btn btn--primary" data-action="outcome-next">Продолжить' + icon('arrow', 'btn__arrow') + '</button></footer>' +
    '</section>';
}

/* ---------- Финалы ---------- */

function computeEnding(s, finalChoice) {
  const key = STORY.decideEnding(s, finalChoice);
  const base = STORY.endings[key];
  const extra = base.make ? base.make(s) : {};
  return Object.assign({}, base, extra, { key: key, choice: finalChoice });
}

function truthPanelHTML() {
  const truth = STORY.truth;
  return '<section class="truth-panel" aria-labelledby="truthTitle">' +
    '<span class="section-kicker">Досье</span>' +
    '<h2 class="section-title" id="truthTitle">Что было на самом деле</h2>' +
    '<p class="truth-intro">' + truth.intro + '</p>' +
    '<ol class="truth-timeline">' +
      truth.timeline.map(function (item) {
        return '<li class="truth-item"><div class="truth-when">' + item.when + '</div><p class="truth-text">' + item.text + '</p></li>';
      }).join('') +
    '</ol>' +
    '<p class="truth-closing">' + truth.closing + '</p>' +
  '</section>';
}

function pathPanelHTML() {
  const items = state.history.map(function (entry) {
    return '<li class="path-item">' +
      '<span class="path-num" aria-hidden="true">' + String(entry.chapter).padStart(2, '0') + '</span>' +
      '<div class="path-body">' +
        '<p class="path-question">' + entry.prompt + '</p>' +
        '<p class="path-choice">' + entry.chosenTitle + '</p>' +
        '<p class="path-meta">' + voteSummaryText(entry) + '</p>' +
      '</div>' +
    '</li>';
  }).join('');
  const proofPct = STORY.maxProof ? Math.min(100, Math.round(state.proof / STORY.maxProof * 100)) : 0;
  const trustPct = STORY.maxTrust ? Math.min(100, Math.round(state.trust / STORY.maxTrust * 100)) : 0;
  return '<section class="path-panel" aria-labelledby="pathTitle">' +
    '<span class="section-kicker">Ваш путь</span>' +
    '<h2 class="section-title" id="pathTitle">Как вы к этому пришли</h2>' +
    '<ol class="path-list">' + items + '</ol>' +
    '<div class="ending-metrics">' +
      '<div class="metric"><div class="metric-label">Улики</div><div class="metric-value">' + state.proof + '<small>из ' + STORY.maxProof + '</small></div><div class="metric-bar"><span style="width:' + proofPct + '%"></span></div></div>' +
      '<div class="metric metric--trust"><div class="metric-label">Доверие</div><div class="metric-value">' + state.trust + '<small>из ' + STORY.maxTrust + '</small></div><div class="metric-bar"><span style="width:' + trustPct + '%"></span></div></div>' +
    '</div>' +
  '</section>';
}

function renderEnding() {
  const ending = state.ending;
  if (!ending) {
    state.view = 'game';
    state.chapter = 0;
    state.phase = 'story';
    renderGame();
    return;
  }
  const mood = MOODS[ending.mood] || 'neutral';
  const endingArt = STORY.endingArt || STORY.coverArt || 'tower';
  const endingArtCaption = STORY.endingArtCaption || STORY.coverCaption || 'Ночной город';
  appScreen.innerHTML =
    '<section class="ending ending-mood-' + mood + '">' +
      allDoneProgressHTML() +
      '<header class="ending-hero">' +
        '<div class="ending-hero-art">' + renderArt(endingArt, endingArtCaption) + '</div>' +
        '<div class="ending-hero-copy">' +
          '<span class="ending-tag">' + ending.label + '</span>' +
          '<h1 class="ending-title">' + ending.title + '</h1>' +
          '<p class="ending-lead">' + ending.lead + '</p>' +
        '</div>' +
      '</header>' +
      '<div class="ending-copy">' + ending.paragraphs.map(function (p, i) { return '<p class="para" style="--i:' + i + '">' + p + '</p>'; }).join('') + '</div>' +
      '<blockquote class="pullquote">' + ending.pullquote + '</blockquote>' +
      truthPanelHTML() +
      pathPanelHTML() +
      '<p class="ending-foot-note">' + (STORY.outro || 'Спасибо, что были в игре.') + '</p>' +
      '<div class="ending-actions">' +
        '<button type="button" class="btn btn--primary" data-action="replay">Сыграть ещё раз' + icon('restart') + '</button>' +
        '<button type="button" class="btn btn--secondary" data-action="copy-summary">' + icon('copy') + 'Скопировать итог</button>' +
      '</div>' +
    '</section>';
}

/* ---------- Голосование ---------- */

function updateScrollLock() {
  const sheetOpen = $('sheetLayer') && !$('sheetLayer').hidden;
  const voteOpen = $('voteLayer') && !$('voteLayer').hidden;
  const locked = !!(sheetOpen || voteOpen);
  document.documentElement.classList.toggle('scroll-lock', locked);
  const appRoot = document.querySelector('.app');
  if (appRoot) {
    try { appRoot.inert = locked; } catch (err) { /* старые WebView просто пропустят */ }
  }
}

function hideVoteLayer() {
  const layer = $('voteLayer');
  if (!layer) return;
  layer.hidden = true;
  layer.innerHTML = '';
  updateScrollLock();
}

function getFocusable(root) {
  return Array.prototype.slice.call(root.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')).filter(function (el) {
    return el.getClientRects().length > 0;
  });
}

function focusFirst(root, preferredSelector) {
  if (!root) return;
  let target = preferredSelector ? root.querySelector(preferredSelector) : null;
  if (target && target.disabled) target = null;
  if (!target) target = root.querySelector('[data-autofocus]:not([disabled])');
  if (!target) {
    const list = getFocusable(root);
    target = list[0] || null;
  }
  if (target) {
    try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }
}

function formatList(items) {
  if (!items.length) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return items[0] + ' и ' + items[1];
  return items.slice(0, -1).join(', ') + ' и ' + items[items.length - 1];
}

function computeVoteResult(v) {
  const chapter = STORY.chapters[v.chapter];
  const decision = chapter.decision;
  const counts = {};
  decision.options.forEach(function (opt) { counts[opt.id] = 0; });
  v.ballots.forEach(function (ballot) {
    if (counts[ballot.option] !== undefined) counts[ballot.option] += 1;
  });
  let max = 0;
  Object.keys(counts).forEach(function (key) {
    if (counts[key] > max) max = counts[key];
  });
  const winners = decision.options.filter(function (opt) { return counts[opt.id] === max; }).map(function (opt) { return opt.id; });
  return { counts: counts, max: max, winners: winners, total: v.ballots.length };
}

function votePips(v) {
  let pips = '';
  for (let i = 0; i < state.setup.count; i += 1) {
    const cls = i < v.entity ? ' is-done' : (i === v.entity ? ' is-current' : '');
    pips += '<span class="pip' + cls + '"></span>';
  }
  return '<div class="vote-progress" aria-hidden="true"><div class="pips">' + pips + '</div><span class="vote-progress-text">Голос ' + (v.entity + 1) + ' / ' + state.setup.count + '</span></div>';
}

function voteCardsHTML(decision, selected, actionName) {
  return decision.options.map(function (opt) {
    const on = selected === opt.id;
    return '<button type="button" class="option-card' + (on ? ' is-selected' : '') + '" data-action="' + actionName + '" data-option="' + opt.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      optionBody(opt) +
      '<span class="option-indicator" aria-hidden="true"></span>' +
    '</button>';
  }).join('');
}

function renderVoteLayer() {
  const layer = $('voteLayer');
  if (!layer) return;
  if (!voting) {
    layer.hidden = true;
    layer.innerHTML = '';
    updateScrollLock();
    return;
  }

  const chapter = STORY.chapters[voting.chapter];
  const decision = chapter.decision;
  let inner = '';
  let preferred = '[data-autofocus]';

  if (voting.stage === 'pick') {
    preferred = '[data-action="vote-select"]';
    inner =
      '<section class="vote-card" role="dialog" aria-modal="true" aria-labelledby="voteTitle">' +
        votePips(voting) +
        '<div class="vote-top"><span class="vote-step">' + (voting.final ? (STORY.finalVoteLabel || 'Финальный выбор') : 'Голосование') + '</span><span class="vote-entity-chip">' + entityName(voting.entity) + '</span></div>' +
        '<h2 class="vote-title" id="voteTitle">' + decision.prompt + '</h2>' +
        '<p class="vote-question">' + (voting.final ? 'Ваш голос определит финал. Обсудите варианты вслух.' : 'Обсудите варианты вслух и проголосуйте. Остальные увидят только итог.') + '</p>' +
        '<div class="vote-options">' + voteCardsHTML(decision, voting.selected, 'vote-select') + '</div>' +
        '<div class="vote-confirm-wrap"><button type="button" class="btn btn--primary btn--block" id="voteConfirmBtn" data-action="vote-confirm"' + (voting.selected ? '' : ' disabled') + '>Подтвердить голос' + icon('arrow', 'btn__arrow') + '</button></div>' +
        '<p class="vote-hint">После подтверждения телефон перейдёт следующему. Выбранный вариант останется скрыт до итога.</p>' +
      '</section>';
  } else if (voting.stage === 'pass') {
    inner =
      '<section class="pass-card" role="dialog" aria-modal="true" aria-labelledby="votePassTitle">' +
        '<div class="kicker">Передача хода</div>' +
        '<p class="pass-number" aria-hidden="true">' + (voting.entity + 1) + '</p>' +
        '<p class="pass-of">из ' + state.setup.count + ' · ' + entityName(voting.entity, 'lower') + '</p>' +
        '<h2 class="pass-title" id="votePassTitle">' + entityName(voting.entity) + ', ваш ход</h2>' +
        '<p class="pass-text">Предыдущий голос скрыт. Передайте телефон — и выберите вариант.</p>' +
        '<div class="pass-actions"><button type="button" class="btn btn--primary" data-action="vote-pass" data-autofocus>Продолжить' + icon('arrow', 'btn__arrow') + '</button></div>' +
      '</section>';
  } else if (voting.stage === 'tally') {
    const result = computeVoteResult(voting);
    const tie = result.winners.length > 1;
    const rows = decision.options.map(function (opt) {
      const count = result.counts[opt.id] || 0;
      const isWinner = !tie && result.winners[0] === opt.id;
      const isTied = tie && result.winners.indexOf(opt.id) >= 0;
      const pct = result.total ? Math.round(count / result.total * 100) : 0;
      return '<div class="tally-row' + (isWinner ? ' is-winner' : '') + (isTied ? ' is-tied' : '') + '">' +
        '<div class="tally-head"><span class="tally-opt"><span class="tally-letter">' + (opt.letter || String.fromCharCode(65 + decision.options.indexOf(opt))) + '</span><span class="tally-name">' + opt.title + '</span></span><span class="tally-count">' + count + ' ' + pluralRu(count, ['голос', 'голоса', 'голосов']) + '</span></div>' +
        '<div class="tally-bar"><span style="width:' + pct + '%"></span></div>' +
      '</div>';
    }).join('');
    const tiedTitles = result.winners.map(function (id) {
      const found = decision.options.filter(function (o) { return o.id === id; })[0];
      return found ? '«' + found.title + '»' : '';
    });
    const winningTitle = tiedTitles[0] || '';
    const note = tie
      ? '<strong>Ничья:</strong> ' + formatList(tiedTitles) + '. Решающий голос — за ' + entityName(0, 'ins') + '.'
      : '<strong>Большинство</strong> — за вариантом ' + winningTitle + '. ' + result.counts[result.winners[0]] + ' из ' + result.total + ' голосов.';
    const action = tie ? 'vote-tiepass' : 'vote-tally-continue';
    const actionLabel = tie ? 'Передать телефон ' + entityName(0, 'dat') : (voting.final ? (STORY.finalButtonLabel || 'Завершить историю') : 'Узнать, что вы нашли');
    inner =
      '<section class="tally-card" role="dialog" aria-modal="true" aria-labelledby="voteTallyTitle">' +
        '<div class="vote-top"><span class="vote-step">Итог голосования</span><span class="vote-entity-chip">' + state.setup.count + ' ' + pluralRu(state.setup.count, ['голос', 'голоса', 'голосов']) + '</span></div>' +
        '<h2 class="tally-title" id="voteTallyTitle">' + (tie ? 'Голоса разделились' : 'Голоса собраны') + '</h2>' +
        '<p class="tally-sub">' + decision.prompt + '</p>' +
        '<div class="tally-list">' + rows + '</div>' +
        '<div class="tally-note ' + (tie ? 'tally-note--tie' : 'tally-note--win') + '">' + note + '</div>' +
        '<div class="tally-actions"><button type="button" class="btn btn--primary" data-action="' + action + '" data-autofocus>' + actionLabel + icon('arrow', 'btn__arrow') + '</button></div>' +
      '</section>';
  } else if (voting.stage === 'tiepass') {
    inner =
      '<section class="pass-card" role="dialog" aria-modal="true" aria-labelledby="voteTieTitle">' +
        '<div class="kicker">Решающий голос</div>' +
        '<p class="pass-number" aria-hidden="true">1</p>' +
        '<p class="pass-of">' + entityName(0, 'lower') + '</p>' +
        '<h2 class="pass-title" id="voteTieTitle">Ничья</h2>' +
        '<p class="pass-text">Голоса разделились. Передайте телефон: ' + entityName(0, 'lower') + ' выбирает между равными вариантами.</p>' +
        '<div class="pass-actions"><button type="button" class="btn btn--primary" data-action="vote-tiebreak" data-autofocus>Продолжить' + icon('arrow', 'btn__arrow') + '</button></div>' +
      '</section>';
  } else if (voting.stage === 'tiebreak') {
    preferred = '[data-action="vote-tie-select"]';
    const result = computeVoteResult(voting);
    const tiedOptions = decision.options.filter(function (opt) { return voting.tieOptions.indexOf(opt.id) >= 0; });
    const cardSource = { options: tiedOptions };
    const titles = tiedOptions.map(function (opt) { return '«' + opt.title + '»'; });
    inner =
      '<section class="vote-card" role="dialog" aria-modal="true" aria-labelledby="voteTitle">' +
        '<div class="vote-top"><span class="vote-step">Решающий голос</span><span class="vote-entity-chip">' + entityName(0) + '</span></div>' +
        '<h2 class="vote-title" id="voteTitle">' + decision.prompt + '</h2>' +
        '<p class="vote-question">Ничья. ' + entityName(0) + ' выбирает между равными вариантами: ' + formatList(titles) + '.</p>' +
        '<div class="vote-options">' + voteCardsHTML(cardSource, voting.tieSelected, 'vote-tie-select') + '</div>' +
        '<div class="vote-confirm-wrap"><button type="button" class="btn btn--primary btn--block" id="tieConfirmBtn" data-action="vote-tie-confirm"' + (voting.tieSelected ? '' : ' disabled') + '>Подтвердить решающий голос' + icon('arrow', 'btn__arrow') + '</button></div>' +
      '</section>';
  }

  layer.innerHTML = '<div class="layer-backdrop"></div><div class="layer-inner layer-inner--center">' + inner + '</div>';
  layer.hidden = false;
  updateScrollLock();
  requestAnimationFrame(function () { focusFirst(layer, preferred); });
}

function startVote() {
  const chapter = STORY.chapters[state.chapter];
  if (!chapter || !chapter.decision || state.setup.count < 2) return;
  voting = {
    chapter: state.chapter,
    final: !!chapter.decision.final,
    stage: 'pick',
    entity: 0,
    selected: null,
    ballots: [],
    tieOptions: [],
    winner: null,
    tieSelected: null
  };
  renderVoteLayer();
}

function updateVoteSelectionUI() {
  if (!voting) return;
  const tieBreak = voting.stage === 'tiebreak';
  const selected = tieBreak ? voting.tieSelected : voting.selected;
  const actionName = tieBreak ? 'vote-tie-select' : 'vote-select';
  const buttons = $('voteLayer').querySelectorAll('[data-action="' + actionName + '"]');
  buttons.forEach(function (btn) {
    const on = btn.dataset.option === selected;
    btn.classList.toggle('is-selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const confirm = $(tieBreak ? 'tieConfirmBtn' : 'voteConfirmBtn');
  if (confirm) confirm.disabled = !selected;
}

function handleVoteConfirm() {
  if (!voting || voting.stage !== 'pick' || !voting.selected) return;
  AudioEngine.vote();
  vibrate(16);
  voting.ballots.push({ entity: voting.entity, option: voting.selected });
  if (voting.entity < state.setup.count - 1) {
    voting.entity += 1;
    voting.stage = 'pass';
    voting.selected = null;
    renderVoteLayer();
  } else {
    const result = computeVoteResult(voting);
    voting.stage = 'tally';
    voting.selected = null;
    voting.tieOptions = result.winners.length > 1 ? result.winners : [];
    voting.winner = result.winners.length === 1 ? result.winners[0] : null;
    renderVoteLayer();
  }
}

function handleVotePass() {
  if (!voting || voting.stage !== 'pass') return;
  voting.stage = 'pick';
  voting.selected = null;
  renderVoteLayer();
}

function finalizeVoting(winner, isTieBreak) {
  if (!voting) return;
  const v = voting;
  const result = computeVoteResult(v);
  const info = { counts: result.counts, total: result.total, tieBreak: !!isTieBreak };
  const wasFinal = v.final;
  voting = null;
  hideVoteLayer();
  if (wasFinal) {
    finishFinal(winner, info);
  } else {
    resolveDecision(winner, info);
  }
}

function handleVoteTallyContinue() {
  if (!voting || voting.stage !== 'tally') return;
  const result = computeVoteResult(voting);
  if (result.winners.length !== 1) return;
  finalizeVoting(result.winners[0], false);
}

function handleVoteTiePass() {
  if (!voting || voting.stage !== 'tally') return;
  const result = computeVoteResult(voting);
  if (result.winners.length < 2) return;
  voting.tieOptions = result.winners;
  voting.stage = 'tiepass';
  renderVoteLayer();
}

function handleVoteTiebreak() {
  if (!voting || voting.stage !== 'tiepass') return;
  voting.stage = 'tiebreak';
  voting.tieSelected = null;
  renderVoteLayer();
}

function handleVoteTieConfirm() {
  if (!voting || voting.stage !== 'tiebreak' || !voting.tieSelected) return;
  AudioEngine.vote();
  vibrate(16);
  finalizeVoting(voting.tieSelected, true);
}

function resolveDecision(optionId, voteInfo) {
  const chapter = STORY.chapters[state.chapter];
  if (!chapter || !chapter.decision) return;
  const decision = chapter.decision;
  const option = decision.options.filter(function (o) { return o.id === optionId; })[0];
  if (!option) return;

  const proofDelta = Number(option.proof) || 0;
  const trustDelta = Number(option.trust) || 0;
  state.proof += proofDelta;
  state.trust += trustDelta;
  (option.flags || []).forEach(function (flag) { state.flags[flag] = true; });

  let note = null;
  if (option.note) {
    note = { id: option.note.id, title: option.note.title, text: option.note.text, kind: option.note.kind || 'proof' };
    if (!state.journal.some(function (item) { return item.id === note.id; })) {
      state.journal.push({
        id: note.id,
        title: note.title,
        text: note.text,
        kind: note.kind,
        chapter: state.chapter,
        proofDelta: proofDelta,
        trustDelta: trustDelta
      });
    }
  }

  state.history.push({
    chapter: state.chapter,
    decisionId: decision.id,
    prompt: decision.prompt,
    chosen: option.id,
    chosenTitle: option.title,
    outcome: option.outcome,
    proofDelta: proofDelta,
    trustDelta: trustDelta,
    note: note,
    votes: voteInfo || null,
    final: false
  });
  state.phase = 'outcome';
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  saveActiveGame();
  AudioEngine.chime();
  renderAll();
}

function finishFinal(optionId, voteInfo) {
  const chapter = STORY.chapters[STORY.chapters.length - 1];
  if (!chapter || !chapter.decision) return;
  const decision = chapter.decision;
  const option = decision.options.filter(function (o) { return o.id === optionId; })[0];
  if (!option) return;

  state.history.push({
    chapter: STORY.chapters.length - 1,
    decisionId: decision.id,
    prompt: decision.prompt,
    chosen: option.id,
    chosenTitle: option.title,
    outcome: '',
    proofDelta: 0,
    trustDelta: 0,
    note: null,
    votes: voteInfo || null,
    final: true
  });
  state.finalChoice = optionId;
  state.ending = computeEnding(state, optionId);
  state.view = 'ending';
  state.phase = 'ending';
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  clearSave();
  persistSettings();
  renderAll();
  AudioEngine.ending(state.ending.mood);
  if (state.ending.mood === 'good') vibrate([16, 45, 16]);
}

/* ---------- Переходы и запуск игры ---------- */

function gameSetupSnapshot() {
  return { storyId: state.setup.storyId, count: state.setup.count, mode: state.setup.mode, sound: !!state.setup.sound };
}

function beginNewGame() {
  closeSheet();
  const setup = gameSetupSnapshot();
  setCurrentStory(setup.storyId);
  clearSave();
  state = blankState(setup);
  state.view = 'game';
  state.chapter = 0;
  state.phase = 'story';
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  persistSettings();
  saveActiveGame();
  renderAll();
  AudioEngine.chime();
}

function continueGame() {
  const saved = readSave();
  if (!saved) {
    showToast('Сохранение не найдено');
    renderAll();
    return;
  }
  const sound = !!state.setup.sound;
  closeSheet();
  setCurrentStory(saved.storyId);
  state = {
    view: 'game',
    setup: { storyId: saved.storyId, count: saved.setup.count, mode: saved.setup.mode, sound: sound },
    chapter: saved.chapter,
    phase: saved.phase,
    proof: saved.proof,
    trust: saved.trust,
    journal: saved.journal,
    history: saved.history,
    flags: saved.flags,
    ending: null,
    finalChoice: null
  };
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  AudioEngine.chime();
  renderAll();
}

function replayToStart() {
  const setup = gameSetupSnapshot();
  closeSheet();
  clearSave();
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  state = blankState(setup);
  state.view = 'start';
  setCurrentStory(setup.storyId);
  persistSettings();
  renderAll();
}

function exitToStart() {
  if (state.view !== 'game') return;
  saveActiveGame();
  const setup = gameSetupSnapshot();
  closeSheet();
  pendingChoice = null;
  voting = null;
  hideVoteLayer();
  state = blankState(setup);
  state.view = 'start';
  setCurrentStory(setup.storyId);
  persistSettings();
  renderAll();
}

function chooseStory(id) {
  if (state.view !== 'start') return;
  if (!STORIES.some(function (story) { return story.id === id; })) return;
  const scrollY = window.scrollY || 0;
  const story = setCurrentStory(id);
  state.setup.storyId = story.id;
  persistSettings();
  closeSheet();
  renderAll({ scroll: false });
  try { window.scrollTo(0, scrollY); } catch (err) { /* ignore */ }
}

function advanceStory() {
  if (state.view !== 'game' || state.phase !== 'story') return;
  if (state.chapter === 0) {
    state.chapter = 1;
    state.phase = 'story';
  } else {
    state.phase = 'decision';
  }
  pendingChoice = null;
  saveActiveGame();
  AudioEngine.chime();
  renderAll();
}

function advanceOutcome() {
  if (state.view !== 'game' || state.phase !== 'outcome') return;
  if (state.chapter >= STORY.chapters.length - 1) return;
  state.chapter += 1;
  state.phase = 'story';
  pendingChoice = null;
  saveActiveGame();
  AudioEngine.chime();
  renderAll();
}

function confirmSoloChoice() {
  if (state.setup.count !== 1 || state.view !== 'game' || state.phase !== 'decision' || !pendingChoice) return;
  const chapter = STORY.chapters[state.chapter];
  if (!chapter || !chapter.decision) return;
  const optionId = pendingChoice;
  if (chapter.decision.final) {
    finishFinal(optionId, null);
  } else {
    resolveDecision(optionId, null);
  }
}

/* ---------- Листы: блокнот, меню, правила, подтверждение ---------- */

function askConfirm(params) {
  openSheet('confirm', params);
}

function openSheet(mode, payload) {
  if ((mode === 'case' || mode === 'menu') && state.view !== 'game') return;
  if (mode === 'stories' && state.view !== 'start') return;
  if (!sheetMode) lastFocusBeforeSheet = document.activeElement;
  sheetMode = mode;
  sheetPayload = payload || null;
  pendingConfirm = mode === 'confirm' && payload && typeof payload.onConfirm === 'function' ? payload.onConfirm : null;
  renderSheet();
  updateScrollLock();
  const preferred = mode === 'confirm' ? '[data-autofocus]' : '[data-autofocus]';
  requestAnimationFrame(function () { focusFirst($('sheetLayer'), preferred); });
}

function closeSheet() {
  if (!sheetMode) return;
  sheetMode = null;
  sheetPayload = null;
  pendingConfirm = null;
  const layer = $('sheetLayer');
  if (layer) {
    layer.hidden = true;
    layer.innerHTML = '';
  }
  updateScrollLock();
  const previous = lastFocusBeforeSheet;
  lastFocusBeforeSheet = null;
  if (previous && previous.isConnected) {
    requestAnimationFrame(function () {
      try { previous.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    });
  } else {
    focusScreen();
  }
}

function caseDrawerHTML() {
  const proofPct = STORY.maxProof ? Math.min(100, Math.round(state.proof / STORY.maxProof * 100)) : 0;
  const trustPct = STORY.maxTrust ? Math.min(100, Math.round(state.trust / STORY.maxTrust * 100)) : 0;
  let journal = '';
  if (!state.journal.length) {
    journal = '<div class="empty-note">Пока пусто. Улики, свидетели и заметки появятся здесь после первых решений.</div>';
  } else {
    journal = '<div class="journal-list">' + state.journal.map(function (item) {
      const kind = item.kind || 'proof';
      const cls = kind === 'trust' ? ' journal-item--trust' : (kind === 'neutral' ? ' journal-item--neutral' : '');
      const chapter = STORY.chapters[item.chapter] || STORY.chapters[0];
      return '<article class="journal-item' + cls + '">' +
        '<div class="journal-meta"><span>' + noteLabel(kind) + '</span><span class="journal-chapter">' + chapter.kicker + '</span></div>' +
        '<h3 class="journal-title">' + item.title + '</h3>' +
        '<p class="journal-text">' + item.text + '</p>' +
      '</article>';
    }).join('') + '</div>';
  }

  let chronicle = '';
  if (!state.history.length) {
    chronicle = '<div class="empty-note">Здесь появится хроника ваших решений.</div>';
  } else {
    chronicle = '<ol class="chronicle">' + state.history.map(function (entry) {
      return '<li class="chronicle-item">' +
        '<span class="chronicle-num" aria-hidden="true">' + String(entry.chapter).padStart(2, '0') + '</span>' +
        '<div><span class="chronicle-choice">' + entry.chosenTitle + '</span><span class="chronicle-meta">' + entry.prompt + ' · ' + voteSummaryText(entry) + '</span></div>' +
      '</li>';
    }).join('') + '</ol>';
  }

  return '<div class="layer-backdrop"></div>' +
    '<div class="layer-inner layer-inner--sheet">' +
      '<section class="drawer" role="dialog" aria-modal="true" aria-labelledby="caseTitle">' +
        '<header class="drawer-head">' +
          '<div><span class="kicker">Блокнот следователя</span><h2 class="drawer-title" id="caseTitle">Материалы дела</h2></div>' +
          '<button type="button" class="close-btn" data-action="sheet-close" aria-label="Закрыть материалы дела" data-autofocus>' + icon('close') + '</button>' +
        '</header>' +
        '<div class="drawer-body">' +
          '<div class="drawer-metrics">' +
            '<div class="metric"><div class="metric-label">Улики</div><div class="metric-value">' + state.proof + '<small>из ' + STORY.maxProof + '</small></div><div class="metric-bar"><span style="width:' + proofPct + '%"></span></div></div>' +
            '<div class="metric metric--trust"><div class="metric-label">Доверие</div><div class="metric-value">' + state.trust + '<small>из ' + STORY.maxTrust + '</small></div><div class="metric-bar"><span style="width:' + trustPct + '%"></span></div></div>' +
          '</div>' +
          '<div class="drawer-section">' +
            '<h3 class="drawer-section-title">Улики и свидетели</h3>' +
            journal +
          '</div>' +
          '<div class="drawer-section">' +
            '<h3 class="drawer-section-title">Хроника решений</h3>' +
            chronicle +
          '</div>' +
          '<p class="drawer-foot-note">Блокнот обновляется после каждого решения. Чем больше улик и доверия — тем сильнее ваша позиция в финале.</p>' +
        '</div>' +
      '</section>' +
    '</div>';
}

function menuHTML() {
  return '<div class="layer-backdrop"></div>' +
    '<div class="layer-inner layer-inner--center">' +
      '<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">' +
        '<div class="modal-top"><span class="kicker">Пауза</span><button type="button" class="close-btn" data-action="sheet-close" aria-label="Закрыть меню" data-autofocus>' + icon('close') + '</button></div>' +
        '<h2 class="modal-title" id="sheetTitle">Игра на паузе</h2>' +
        '<p class="modal-text">Можно вернуться в любой момент — прогресс сохранится в этом браузере.</p>' +
        '<div class="menu-list">' +
          '<button type="button" class="btn btn--primary" data-action="sheet-close">Продолжить' + icon('arrow', 'btn__arrow') + '</button>' +
          '<button type="button" class="btn btn--secondary" data-action="open-rules">' + icon('info') + 'Как играть</button>' +
          '<button type="button" class="btn btn--quiet" data-action="leave-game">' + icon('folder') + 'Ко всем историям</button>' +
          '<button type="button" class="btn btn--quiet" data-action="ask-restart">' + icon('restart') + 'Начать заново</button>' +
        '</div>' +
      '</section>' +
    '</div>';
}

function rulesHTML() {
  return '<div class="layer-backdrop"></div>' +
    '<div class="layer-inner layer-inner--center">' +
      '<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">' +
        '<div class="modal-top"><span class="kicker">Памятка</span><button type="button" class="close-btn" data-action="sheet-close" aria-label="Закрыть правила" data-autofocus>' + icon('close') + '</button></div>' +
        '<h2 class="modal-title" id="sheetTitle">Как играть</h2>' +
        '<ol class="rules-list">' +
          '<li><strong>Пять уровней сложности.</strong> От «Разминки» до «Эксперта»: чем выше уровень, тем больше решений, финалов и скрытых деталей. Историю можно выбрать на старте.</li>' +
          '<li><strong>Один телефон на всех.</strong> Читайте историю вслух — она разбита на части.</li>' +
          '<li><strong>После каждой части — решение.</strong> Обсудите варианты. В режиме команд телефон по очереди передают каждой команде, в режиме «каждый за себя» — каждому игроку. Голос каждого скрыт до итога.</li>' +
          '<li><strong>Большинство побеждает.</strong> При ничьей решающий голос — за первой командой (или первым игроком).</li>' +
          '<li><strong>Улики и доверие важны.</strong> Они копятся в блокноте и определяют, какой из финалов истории вы увидите.</li>' +
          '<li><strong>В финале вы узнаете всю правду</strong> — даже если герои истории так и не услышат её.</li>' +
        '</ol>' +
        '<div class="modal-actions"><button type="button" class="btn btn--primary" data-action="sheet-close">Понятно</button></div>' +
      '</section>' +
    '</div>';
}

function storySyncStatusText() {
  const status = getStoryLibraryStatus();
  if (status.status === 'checking') return 'Проверяем обновления…';
  if (status.status === 'offline') return 'Нет сети. Доступны встроенные и сохранённые истории.';
  if (status.status === 'error') return 'Не удалось проверить обновления. Доступны сохранённые истории.';
  if (status.status === 'updated') {
    const parts = [];
    if (status.added.length) parts.push('добавлено: ' + status.added.length);
    if (status.updated.length) parts.push('обновлено: ' + status.updated.length);
    let text = 'Библиотека обновлена' + (parts.length ? ' (' + parts.join(', ') + ')' : '');
    if (status.failed.length) text += '. Не загружено: ' + status.failed.length;
    return text + '.';
  }
  if (status.status === 'ready') return 'Обновлений нет. Загруженные истории доступны офлайн.';
  return 'Новые истории можно загрузить из сети и сохранить для офлайна.';
}

function storySyncHTML() {
  const status = getStoryLibraryStatus();
  const busy = status.status === 'checking';
  return '<div class="stories-sync">' +
    '<p class="stories-sync__state" aria-live="polite">' + escapeHTML(storySyncStatusText()) + '</p>' +
    '<button type="button" class="link-btn" data-action="refresh-stories"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Проверяем…' : 'Проверить обновления') + '</button>' +
  '</div>';
}

function handleStoryLibraryResult(result, manual) {
  const changed = !!(result && ((result.added && result.added.length) || (result.updated && result.updated.length)));
  if (changed && state.view === 'start') {
    setCurrentStory(state.setup.storyId);
    renderAll({ keepScroll: true, focus: false });
  }
  if (sheetMode === 'stories') renderSheet();
  if (manual) {
    if (result.status === 'updated') {
      const added = result.added.length;
      const updated = result.updated.length;
      if (added && !updated) showToast('Загружено новых историй: ' + added);
      else if (updated && !added) showToast('Обновлено историй: ' + updated);
      else showToast('Библиотека обновлена');
    } else if (result.status === 'ready') {
      showToast('Обновлений нет');
    } else if (result.status === 'offline') {
      showToast('Нет сети — доступны сохранённые истории');
    } else {
      showToast('Не удалось проверить обновления');
    }
  } else if (changed && state.view === 'start') {
    showToast('Библиотека обновлена');
  }
}

function triggerStoryRefresh(manual) {
  if (getStoryLibraryStatus().status === 'checking') return;
  const promise = refreshStoryLibrary();
  if (sheetMode === 'stories') renderSheet();
  promise.then(function (result) {
    handleStoryLibraryResult(result, manual);
  });
}

function storiesHTML() {
  const cards = STORIES.map(function (story) {
    const selected = story.id === STORY.id;
    const color = SERIES.difficultyColors[story.difficulty] || 'var(--amber)';
    return '<button type="button" class="story-option' + (selected ? ' is-selected' : '') + '" data-action="select-story" data-story="' + story.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '" style="--level-color:' + color + '">' +
      '<span class="story-option__top"><span class="story-option__num">Дело №' + story.number + ' из ' + STORIES.length + '</span><span class="story-option__check" aria-hidden="true">' + (selected ? icon('check') : '') + '</span></span>' +
      '<span class="story-option__title">' + story.title + '</span>' +
      difficultyMarkup(story) +
      '<span class="story-option__desc">' + story.description + '</span>' +
      '<span class="story-option__stats">' + story.decisionCount + ' ' + pluralRu(story.decisionCount, ['решение', 'решения', 'решений']) + ' · ' + story.endingCount + ' ' + pluralRu(story.endingCount, ['финал', 'финала', 'финалов']) + ' · ' + story.minutes + ' мин</span>' +
    '</button>';
  }).join('');
  return '<div class="layer-backdrop"></div>' +
    '<div class="layer-inner layer-inner--sheet">' +
      '<section class="drawer" role="dialog" aria-modal="true" aria-labelledby="storiesTitle">' +
        '<header class="drawer-head">' +
          '<div><span class="kicker">' + storyCountText(STORIES.length) + ' · 5 уровней</span><h2 class="drawer-title" id="storiesTitle">Библиотека дел</h2></div>' +
          '<button type="button" class="close-btn" data-action="sheet-close" aria-label="Закрыть библиотеку дел" data-autofocus>' + icon('close') + '</button>' +
        '</header>' +
        '<div class="drawer-body">' +
          '<p class="stories-intro">Сложность растёт от «Разминки» до «Эксперта». В каждой истории свои решения, улики, финалы и полное досье в конце.</p>' +
          storySyncHTML() +
          '<div class="story-list">' + cards + '</div>' +
        '</div>' +
      '</section>' +
    '</div>';
}

function confirmHTML(params) {
  const p = params || {};
  return '<div class="layer-backdrop"></div>' +
    '<div class="layer-inner layer-inner--center">' +
      '<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">' +
        '<span class="kicker">' + (p.kicker || 'Подтверждение') + '</span>' +
        '<h2 class="modal-title" id="sheetTitle">' + (p.title || 'Вы уверены?') + '</h2>' +
        '<div class="modal-text"><p>' + (p.text || '') + '</p></div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn--primary" data-action="confirm-yes">' + (p.confirmLabel || 'Да') + '</button>' +
          '<button type="button" class="btn btn--secondary" data-action="sheet-close" data-autofocus>' + (p.cancelLabel || 'Отмена') + '</button>' +
        '</div>' +
      '</section>' +
    '</div>';
}

function summaryHTML(params) {
  const text = params && params.text ? params.text : '';
  return '<div class="layer-backdrop" data-action="sheet-close"></div>' +
    '<div class="layer-inner layer-inner--center">' +
      '<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">' +
        '<div class="modal-top"><span class="kicker">Итог игры</span><button type="button" class="close-btn" data-action="sheet-close" aria-label="Закрыть итог" data-autofocus>' + icon('close') + '</button></div>' +
        '<h2 class="modal-title" id="sheetTitle">Ваш итог</h2>' +
        '<p class="modal-text">Автоматически скопировать не удалось. Выделите текст и скопируйте вручную — или просто покажите итог друзьям.</p>' +
        '<textarea class="summary-text" id="summaryText" readonly rows="11">' + escapeHTML(text) + '</textarea>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn--secondary" data-action="summary-select">' + icon('copy') + 'Выделить текст</button>' +
          '<button type="button" class="btn btn--primary" data-action="sheet-close">Готово</button>' +
        '</div>' +
      '</section>' +
    '</div>';
}

function renderSheet() {
  const layer = $('sheetLayer');
  if (!layer) return;
  if (!sheetMode) {
    layer.hidden = true;
    layer.innerHTML = '';
    return;
  }
  let html = '';
  if (sheetMode === 'case') html = caseDrawerHTML();
  else if (sheetMode === 'menu') html = menuHTML();
  else if (sheetMode === 'rules') html = rulesHTML();
  else if (sheetMode === 'stories') html = storiesHTML();
  else if (sheetMode === 'confirm') html = confirmHTML(sheetPayload || {});
  else if (sheetMode === 'summary') html = summaryHTML(sheetPayload || {});
  layer.innerHTML = html;
  layer.hidden = false;
}

/* ---------- Звук, тосты, буфер обмена ---------- */

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  if (state.setup.sound) AudioEngine.setEnabled(true);
}

function setSound(on) {
  state.setup.sound = !!on;
  if (state.setup.sound) {
    audioUnlocked = true;
    AudioEngine.setEnabled(true);
  } else {
    AudioEngine.setEnabled(false);
  }
  persistSettings();
  if (state.view === 'game') saveActiveGame();
  updateSoundUI();
}

function toggleSound() {
  setSound(!state.setup.sound);
}

function vibrate(pattern) {
  if (!navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch (err) { /* ignore */ }
}

function showToast(message) {
  const toast = $('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2600);
}

function buildSummary() {
  const ending = state.ending;
  if (!ending) return '';
  const lines = [];
  lines.push('«' + SERIES.title + '» · Дело №' + STORY.number + ' «' + STORY.title + '»');
  lines.push('Финал: «' + ending.title + '» — ' + ending.label);
  lines.push('Улик: ' + state.proof + '/' + STORY.maxProof + ' · Доверие: ' + state.trust + '/' + STORY.maxTrust);
  lines.push('');
  lines.push('Мой путь:');
  state.history.forEach(function (entry, index) {
    lines.push((index + 1) + '. ' + entry.chosenTitle + ' — ' + voteSummaryText(entry));
  });
  return lines.join('\n');
}

function fallbackCopy(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch (err) {
    return false;
  }
}

function copySummary() {
  const text = buildSummary();
  if (!text) return;
  const done = function () { showToast('Итог скопирован'); };
  const failed = function () { openSheet('summary', { text: text }); };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(function () {
      if (fallbackCopy(text)) done(); else failed();
    });
  } else if (fallbackCopy(text)) {
    done();
  } else {
    failed();
  }
}

/* ---------- Обработчики ---------- */

function handleStartClick() {
  const save = readSave();
  if (save) {
    askConfirm({
      kicker: 'Новое дело',
      title: 'Начать новое расследование?',
      text: 'Незаконченное дело будет потеряно. Продолжить старое можно только до начала новой игры.',
      confirmLabel: 'Начать новое',
      cancelLabel: 'Остаться в старом',
      onConfirm: beginNewGame
    });
  } else {
    beginNewGame();
  }
}

function handleAction(action, el) {
  unlockAudio();
  switch (action) {
    case 'count-dec':
    case 'count-inc': {
      if (state.view !== 'start') return;
      const delta = action === 'count-inc' ? 1 : -1;
      const next = Math.min(MAX_ENTITIES, Math.max(1, state.setup.count + delta));
      if (next === state.setup.count) return;
      state.setup.count = next;
      persistSettings();
      updateStartUI();
      break;
    }
    case 'set-mode': {
      if (state.view !== 'start') return;
      const mode = el.dataset.mode === 'players' ? 'players' : 'teams';
      if (mode === state.setup.mode) return;
      state.setup.mode = mode;
      persistSettings();
      updateStartUI();
      break;
    }
    case 'toggle-sound':
      toggleSound();
      break;
    case 'start':
      handleStartClick();
      break;
    case 'continue':
      continueGame();
      break;
    case 'open-rules':
      openSheet('rules');
      break;
    case 'open-stories':
      if (state.view === 'start') openSheet('stories');
      break;
    case 'refresh-stories':
      triggerStoryRefresh(true);
      break;
    case 'select-story':
      chooseStory(el.dataset.story);
      break;
    case 'open-menu':
      if (state.view === 'game') openSheet('menu');
      break;
    case 'open-case':
      if (state.view === 'game') openSheet('case');
      break;
    case 'leave-game':
      exitToStart();
      break;
    case 'sheet-close':
      closeSheet();
      break;
    case 'ask-restart':
      askConfirm({
        kicker: 'Начать заново',
        title: 'Сбросить расследование?',
        text: 'Весь прогресс, найденные улики и доверие свидетелей будут потеряны. Начнём новое дело с чистого листа?',
        confirmLabel: 'Начать заново',
        cancelLabel: 'Остаться в игре',
        onConfirm: beginNewGame
      });
      break;
    case 'confirm-yes': {
      const callback = pendingConfirm;
      closeSheet();
      if (typeof callback === 'function') callback();
      break;
    }
    case 'story-next':
      advanceStory();
      break;
    case 'select-option': {
      if (state.view !== 'game' || state.phase !== 'decision' || state.setup.count !== 1) return;
      const optionId = el.dataset.option;
      const chapter = STORY.chapters[state.chapter];
      if (!chapter || !chapter.decision || !chapter.decision.options.some(function (o) { return o.id === optionId; })) return;
      pendingChoice = optionId;
      updateSoloSelectionUI();
      break;
    }
    case 'confirm-choice':
      confirmSoloChoice();
      break;
    case 'begin-vote':
      if (state.setup.count > 1) startVote();
      break;
    case 'outcome-next':
      advanceOutcome();
      break;
    case 'vote-select':
      if (!voting || voting.stage !== 'pick') return;
      voting.selected = el.dataset.option;
      updateVoteSelectionUI();
      break;
    case 'vote-confirm':
      handleVoteConfirm();
      break;
    case 'vote-pass':
      handleVotePass();
      break;
    case 'vote-tally-continue':
      handleVoteTallyContinue();
      break;
    case 'vote-tiepass':
      handleVoteTiePass();
      break;
    case 'vote-tiebreak':
      handleVoteTiebreak();
      break;
    case 'vote-tie-select':
      if (!voting || voting.stage !== 'tiebreak') return;
      voting.tieSelected = el.dataset.option;
      updateVoteSelectionUI();
      break;
    case 'vote-tie-confirm':
      handleVoteTieConfirm();
      break;
    case 'replay':
      replayToStart();
      break;
    case 'copy-summary':
      copySummary();
      break;
    case 'summary-select': {
      const area = $('summaryText');
      if (area) {
        area.focus();
        area.select();
        try { area.setSelectionRange(0, area.value.length); } catch (err) { /* ignore */ }
      }
      break;
    }
    default:
      break;
  }
}

document.addEventListener('pointerdown', function (e) {
  unlockAudio();
  const target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (target) AudioEngine.click();
}, { passive: true, capture: true });

document.addEventListener('click', function (e) {
  if (sheetMode && e.target && e.target.closest && e.target.closest('#sheetLayer') && !e.target.closest('.modal-card, .drawer')) {
    closeSheet();
    return;
  }
  const target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'sheet-close' || action === 'confirm-yes') {
    // Кнопки внутри карточек обрабатываются здесь же; клик по фону закрывает лист.
  }
  handleAction(action, target);
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (sheetMode) closeSheet();
    return;
  }
  if (e.key === 'Tab') {
    const layer = !$('sheetLayer').hidden ? $('sheetLayer') : (!$('voteLayer').hidden ? $('voteLayer') : null);
    if (!layer) return;
    const items = getFocusable(layer);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !layer.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !layer.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }
});

/* ---------- Запуск ---------- */

/* Кнопка «Назад» в Android-приложении: не выходим из игры случайно. */
window.onAndroidBack = function () {
  if (sheetMode) {
    closeSheet();
    return 'handled';
  }
  if (voting) {
    showToast('Сначала завершите голосование');
    return 'handled';
  }
  if (state.view === 'game') {
    openSheet('menu');
    return 'handled';
  }
  if (state.view === 'ending') {
    replayToStart();
    return 'handled';
  }
  return 'exit';
};

document.addEventListener('visibilitychange', function () {
  if (!audioUnlocked) return;
  if (document.hidden) {
    AudioEngine.setEnabled(false);
  } else if (state.setup.sound) {
    AudioEngine.setEnabled(true);
  }
});

renderAll({ scroll: false, focus: false });
triggerStoryRefresh(false);
