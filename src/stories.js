/* ============================================================
   БИБЛИОТЕКА ДЕЛ И ОНЛАЙН-ИСТОРИИ
   ============================================================ */
const STORY_SCHEMA_VERSION = 1;
const STORY_MANIFEST_URL = 'https://metius05.github.io/night-shift/api/manifest.json';
const STORY_CACHE_PREFIX = 'last-session-online-story-v1:';
const STORY_MAX_MANIFEST_BYTES = 256 * 1024;
const STORY_MAX_PACK_BYTES = 512 * 1024;
const STORY_MAX_STORIES = 200;
const STORY_MAX_CHAPTERS = 40;
const STORY_MAX_PARAGRAPHS = 40;
const STORY_MAX_OPTIONS = 8;
const STORY_MAX_ENDINGS = 64;
const STORY_ART_IDS = ['desk', 'hotel', 'theatre', 'train', 'observatory', 'studio', 'console', 'reel', 'signal', 'bunker', 'tower'];
const STORY_MOODS = { good: true, bitter: true, bad: true, neutral: true };
const STORY_NOTE_KINDS = { proof: true, trust: true, both: true, neutral: true };

const STORIES = [];
let STORY = null;
let ENDINGS = null;
const STORY_REGISTRY = Object.create(null);
const STORY_REFRESH_TIMEOUT_MS = 10000;
const STORY_LIBRARY_STATE = {
  status: 'idle',
  checkedAt: null,
  error: null,
  added: [],
  updated: [],
  failed: []
};
let STORY_REFRESH_PROMISE = null;

const SERIES = {
  title: 'Ночная смена',
  subtitle: 'детективные истории',
  difficultyColors: {
    1: '#7bc78d',
    2: '#5bb9ad',
    3: '#f2b45f',
    4: '#e6a15c',
    5: '#e25d47'
  }
};

/* ---------- Текст и валидация ---------- */

function storyFail(path, message) {
  throw new Error(path + ': ' + message);
}

function storyIsObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function storyEscapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

// В текстах историй разрешены только em/strong/br. Остальные теги
// показываются как текст, чтобы удалённый пак не мог внедрить разметку.
function storySanitizeText(value) {
  const input = String(value);
  const tagRe = /<\/?[a-zA-Z][^>]*>/g;
  let out = '';
  let last = 0;
  let match;
  while ((match = tagRe.exec(input))) {
    out += input.slice(last, match.index).replace(/</g, '&lt;');
    const raw = match[0];
    const allowed = /^<\s*(\/?)\s*(em|strong|br)\s*>$/i.exec(raw);
    if (allowed) {
      const tag = allowed[2].toLowerCase();
      if (tag === 'br') out += allowed[1] ? '' : '<br>';
      else out += '<' + allowed[1] + tag + '>';
    } else {
      out += raw.replace(/</g, '&lt;');
    }
    last = match.index + raw.length;
  }
  return out + input.slice(last).replace(/</g, '&lt;');
}

function storyRequireObject(value, path) {
  if (!storyIsObject(value)) storyFail(path, 'должен быть объектом');
  return value;
}

function storyRequireArray(value, path, min, max) {
  if (!Array.isArray(value)) storyFail(path, 'должен быть массивом');
  if (value.length < min) storyFail(path, 'слишком мало элементов');
  if (value.length > max) storyFail(path, 'слишком много элементов');
  return value;
}

function storyReadText(value, path, opts) {
  opts = opts || {};
  if (typeof value !== 'string') storyFail(path, 'должно быть строкой');
  if (!opts.allowEmpty && !value.trim()) storyFail(path, 'пустая строка');
  if (value.length > (opts.max || 20000)) storyFail(path, 'слишком длинный текст');
  return storySanitizeText(value);
}

function storyReadOptionalText(value, path, opts) {
  if (value === undefined || value === null) return '';
  return storyReadText(value, path, opts);
}

function storyReadId(value, path) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(value)) {
    storyFail(path, 'недопустимый идентификатор');
  }
  return value;
}

function storyReadFlag(value, path) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(value)) {
    storyFail(path, 'недопустимое имя флага');
  }
  return value;
}

function storyReadInt(value, path, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) storyFail(path, 'ожидается целое число');
  return value;
}

function storyReadOptionalInt(value, path, min, max, fallback) {
  if (value === undefined) return fallback;
  return storyReadInt(value, path, min, max);
}

function storyReadBool(value, path) {
  if (typeof value !== 'boolean') storyFail(path, 'ожидается true или false');
  return value;
}

function storyReadArt(value, path) {
  if (typeof value !== 'string' || STORY_ART_IDS.indexOf(value) < 0) {
    storyFail(path, 'неизвестный идентификатор иллюстрации');
  }
  return value;
}

function storyReadTextArray(value, path, min, max) {
  const list = storyRequireArray(value, path, min, max);
  return list.map(function (item, index) {
    return storyReadText(item, path + '[' + index + ']');
  });
}

function storyReadTimeline(value, path) {
  const list = storyRequireArray(value, path, 1, 30);
  return list.map(function (item, index) {
    const itemPath = path + '[' + index + ']';
    storyRequireObject(item, itemPath);
    return {
      when: storyReadText(item.when, itemPath + '.when', { max: 500 }),
      text: storyReadText(item.text, itemPath + '.text')
    };
  });
}

/* ---------- Условия и правила финалов ---------- */

function storyValidateCondition(condition, path, depth) {
  depth = depth || 0;
  if (depth > 8) storyFail(path, 'слишком глубокая вложенность условий');
  storyRequireObject(condition, path);
  const keys = Object.keys(condition);
  if (!keys.length) storyFail(path, 'пустое условие');
  const allowed = ['all', 'any', 'not', 'finalChoice', 'flag', 'proof', 'trust'];
  keys.forEach(function (key) {
    if (allowed.indexOf(key) < 0) storyFail(path, 'неизвестный ключ условия: ' + key);
  });
  if (condition.all !== undefined) {
    storyRequireArray(condition.all, path + '.all', 1, 50);
    condition.all.forEach(function (child, index) {
      storyValidateCondition(child, path + '.all[' + index + ']', depth + 1);
    });
  }
  if (condition.any !== undefined) {
    storyRequireArray(condition.any, path + '.any', 1, 50);
    condition.any.forEach(function (child, index) {
      storyValidateCondition(child, path + '.any[' + index + ']', depth + 1);
    });
  }
  if (condition.not !== undefined) {
    storyValidateCondition(condition.not, path + '.not', depth + 1);
  }
  if (condition.finalChoice !== undefined) {
    storyReadId(condition.finalChoice, path + '.finalChoice');
  }
  if (condition.flag !== undefined) {
    storyReadFlag(condition.flag, path + '.flag');
  }
  ['proof', 'trust'].forEach(function (metric) {
    if (condition[metric] === undefined) return;
    const cmp = condition[metric];
    const cmpPath = path + '.' + metric;
    storyRequireObject(cmp, cmpPath);
    const ops = ['gte', 'gt', 'lte', 'lt', 'eq'];
    const cmpKeys = Object.keys(cmp);
    if (!cmpKeys.length) storyFail(cmpPath, 'пустое сравнение');
    cmpKeys.forEach(function (key) {
      if (ops.indexOf(key) < 0) storyFail(cmpPath, 'неизвестная операция: ' + key);
      if (typeof cmp[key] !== 'number' || !isFinite(cmp[key])) storyFail(cmpPath + '.' + key, 'ожидается число');
    });
  });
  return condition;
}

function storyCollectFinalChoices(condition, out) {
  if (!condition) return;
  if (condition.finalChoice !== undefined) out.push(condition.finalChoice);
  if (Array.isArray(condition.all)) condition.all.forEach(function (child) { storyCollectFinalChoices(child, out); });
  if (Array.isArray(condition.any)) condition.any.forEach(function (child) { storyCollectFinalChoices(child, out); });
  if (condition.not) storyCollectFinalChoices(condition.not, out);
}

function storyConditionMatches(condition, state, finalChoice) {
  if (!condition) return true;
  if (Array.isArray(condition.all)) {
    for (let i = 0; i < condition.all.length; i += 1) {
      if (!storyConditionMatches(condition.all[i], state, finalChoice)) return false;
    }
  }
  if (Array.isArray(condition.any)) {
    let any = false;
    for (let i = 0; i < condition.any.length; i += 1) {
      if (storyConditionMatches(condition.any[i], state, finalChoice)) { any = true; break; }
    }
    if (!any) return false;
  }
  if (condition.not && storyConditionMatches(condition.not, state, finalChoice)) return false;
  if (condition.finalChoice !== undefined && condition.finalChoice !== finalChoice) return false;
  if (condition.flag !== undefined && !(state && state.flags && state.flags[condition.flag])) return false;
  for (let metricIndex = 0; metricIndex < 2; metricIndex += 1) {
    const metric = metricIndex === 0 ? 'proof' : 'trust';
    if (condition[metric] === undefined) continue;
    const cmp = condition[metric];
    const value = Number(state && state[metric]) || 0;
    if (cmp.gte !== undefined && !(value >= cmp.gte)) return false;
    if (cmp.gt !== undefined && !(value > cmp.gt)) return false;
    if (cmp.lte !== undefined && !(value <= cmp.lte)) return false;
    if (cmp.lt !== undefined && !(value < cmp.lt)) return false;
    if (cmp.eq !== undefined && value !== cmp.eq) return false;
  }
  return true;
}

function storyEvaluateEndingRules(rules, state, finalChoice) {
  for (let i = 0; i < rules.length; i += 1) {
    if (!rules[i].when || storyConditionMatches(rules[i].when, state, finalChoice)) return rules[i].ending;
  }
  return null;
}

function storyResolveParagraphs(paragraphs, state) {
  const out = [];
  paragraphs.forEach(function (paragraph) {
    if (typeof paragraph === 'string') {
      out.push(paragraph);
      return;
    }
    if (paragraph && Array.isArray(paragraph.parts)) {
      let text = '';
      paragraph.parts.forEach(function (part) {
        if (!part.when || storyConditionMatches(part.when, state, state ? state.finalChoice : null)) text += part.text;
      });
      if (text) out.push(text);
    }
  });
  return out;
}

function storyReadEndingParagraphs(value, path) {
  const list = storyRequireArray(value, path, 1, STORY_MAX_PARAGRAPHS);
  return list.map(function (item, index) {
    const itemPath = path + '[' + index + ']';
    if (typeof item === 'string') {
      return storyReadText(item, itemPath);
    }
    const block = storyRequireObject(item, itemPath);
    const parts = storyRequireArray(block.parts, itemPath + '.parts', 1, 20);
    return {
      parts: parts.map(function (part, partIndex) {
        const partPath = itemPath + '.parts[' + partIndex + ']';
        storyRequireObject(part, partPath);
        if (part.when !== undefined) storyValidateCondition(part.when, partPath + '.when');
        return {
          when: part.when === undefined ? null : part.when,
          text: storyReadText(part.text, partPath + '.text')
        };
      })
    };
  });
}

/* ---------- Главы, решения, финалы ---------- */

function storyReadOption(option, path, isFinal) {
  storyRequireObject(option, path);
  const result = {
    id: storyReadId(option.id, path + '.id'),
    title: storyReadText(option.title, path + '.title', { max: 1000 }),
    desc: storyReadText(option.desc, path + '.desc', { max: 4000 })
  };
  if (option.letter !== undefined) result.letter = storyReadText(option.letter, path + '.letter', { max: 8 });
  if (!isFinal) {
    result.outcome = storyReadText(option.outcome, path + '.outcome');
  } else if (option.outcome !== undefined) {
    result.outcome = storyReadText(option.outcome, path + '.outcome');
  }
  const proof = storyReadOptionalInt(option.proof, path + '.proof', -100, 100, null);
  const trust = storyReadOptionalInt(option.trust, path + '.trust', -100, 100, null);
  if (proof !== null) result.proof = proof;
  if (trust !== null) result.trust = trust;
  if (option.flags !== undefined) {
    const flags = storyRequireArray(option.flags, path + '.flags', 1, 20);
    result.flags = [];
    flags.forEach(function (flag, index) {
      const name = storyReadFlag(flag, path + '.flags[' + index + ']');
      if (result.flags.indexOf(name) >= 0) storyFail(path + '.flags[' + index + ']', 'повторяющийся флаг');
      result.flags.push(name);
    });
  }
  if (option.note !== undefined) {
    const note = storyRequireObject(option.note, path + '.note');
    result.note = {
      id: storyReadId(note.id, path + '.note.id'),
      title: storyReadText(note.title, path + '.note.title', { max: 500 }),
      text: storyReadText(note.text, path + '.note.text', { max: 4000 }),
      kind: note.kind === undefined ? 'proof' : storyReadText(note.kind, path + '.note.kind', { max: 20 })
    };
    if (!STORY_NOTE_KINDS[result.note.kind]) storyFail(path + '.note.kind', 'неизвестный тип заметки');
  }
  return result;
}

function storyReadDecision(decision, path, chapterIndex, chapterCount) {
  storyRequireObject(decision, path);
  const id = storyReadId(decision.id, path + '.id');
  const isFinal = decision.final === undefined ? false : storyReadBool(decision.final, path + '.final');
  if (isFinal && chapterIndex !== chapterCount - 1) storyFail(path + '.final', 'финальное решение должно быть в последней главе');
  if (!isFinal && chapterIndex === chapterCount - 1) storyFail(path + '.final', 'последняя глава должна содержать финальное решение');
  const options = storyRequireArray(decision.options, path + '.options', 2, STORY_MAX_OPTIONS);
  const optionIds = Object.create(null);
  const result = {
    id: id,
    prompt: storyReadText(decision.prompt, path + '.prompt', { max: 1000 }),
    hint: storyReadText(decision.hint, path + '.hint', { max: 1000 }),
    final: isFinal,
    options: options.map(function (option, index) {
      const optionPath = path + '.options[' + index + ']';
      const parsed = storyReadOption(option, optionPath, isFinal);
      if (optionIds[parsed.id]) storyFail(optionPath + '.id', 'повторяющийся идентификатор варианта');
      optionIds[parsed.id] = true;
      return parsed;
    })
  };
  return result;
}

function storyReadChapters(value) {
  const list = storyRequireArray(value, 'chapters', 2, STORY_MAX_CHAPTERS);
  const chapterIds = Object.create(null);
  const decisionIds = Object.create(null);
  return list.map(function (chapter, index) {
    const path = 'chapters[' + index + ']';
    storyRequireObject(chapter, path);
    const id = storyReadId(chapter.id, path + '.id');
    if (chapterIds[id]) storyFail(path + '.id', 'повторяющийся идентификатор главы');
    chapterIds[id] = true;
    const hasDecision = chapter.decision !== null && chapter.decision !== undefined;
    if (index === 0 && hasDecision) storyFail(path + '.decision', 'в прологе не должно быть решения');
    if (index > 0 && !hasDecision) storyFail(path + '.decision', 'в этой главе должно быть решение');
    const result = {
      id: id,
      kicker: storyReadText(chapter.kicker, path + '.kicker', { max: 500 }),
      time: storyReadText(chapter.time, path + '.time', { max: 500 }),
      title: storyReadText(chapter.title, path + '.title', { max: 1000 }),
      art: storyReadArt(chapter.art, path + '.art'),
      artCaption: storyReadText(chapter.artCaption, path + '.artCaption', { max: 1000 }),
      paragraphs: storyReadTextArray(chapter.paragraphs, path + '.paragraphs', 1, STORY_MAX_PARAGRAPHS),
      buttonLabel: storyReadText(chapter.buttonLabel, path + '.buttonLabel', { max: 500 }),
      decision: null
    };
    if (chapter.decisionTime !== undefined) {
      result.decisionTime = storyReadText(chapter.decisionTime, path + '.decisionTime', { max: 500 });
    }
    if (hasDecision) {
      const decision = storyReadDecision(chapter.decision, path + '.decision', index, list.length);
      if (decisionIds[decision.id]) storyFail(path + '.decision.id', 'повторяющийся идентификатор решения');
      decisionIds[decision.id] = true;
      result.decision = decision;
    }
    return result;
  });
}

function storyReadEndings(value) {
  storyRequireObject(value, 'endings');
  const ids = Object.keys(value);
  if (!ids.length || ids.length > STORY_MAX_ENDINGS) storyFail('endings', 'нужно от 1 до ' + STORY_MAX_ENDINGS + ' финалов');
  const endings = {};
  ids.forEach(function (id) {
    storyReadId(id, 'endings');
    const path = 'endings.' + id;
    const ending = storyRequireObject(value[id], path);
    const mood = storyReadText(ending.mood, path + '.mood', { max: 20 });
    if (!STORY_MOODS[mood]) storyFail(path + '.mood', 'неизвестное настроение');
    endings[id] = {
      label: storyReadText(ending.label, path + '.label', { max: 1000 }),
      title: storyReadText(ending.title, path + '.title', { max: 1000 }),
      lead: storyReadText(ending.lead, path + '.lead', { max: 4000 }),
      mood: mood,
      paragraphs: storyReadEndingParagraphs(ending.paragraphs, path + '.paragraphs'),
      pullquote: storyReadText(ending.pullquote, path + '.pullquote', { max: 4000 })
    };
  });
  return endings;
}

function storyReadTruth(value) {
  storyRequireObject(value, 'truth');
  return {
    intro: storyReadText(value.intro, 'truth.intro'),
    timeline: storyReadTimeline(value.timeline, 'truth.timeline'),
    closing: storyReadText(value.closing, 'truth.closing')
  };
}

function storyReadEndingRules(value, endingIds, finalOptions) {
  const list = storyRequireArray(value, 'endingRules', 1, 100);
  const finalSet = Object.create(null);
  finalOptions.forEach(function (option) { finalSet[option.id] = true; });
  const mentioned = Object.create(null);
  let hasDefault = false;
  const parsed = list.map(function (rule, index) {
    const path = 'endingRules[' + index + ']';
    storyRequireObject(rule, path);
    const ending = storyReadId(rule.ending, path + '.ending');
    if (!endingIds[ending]) storyFail(path + '.ending', 'ссылка на неизвестный финал: ' + ending);
    let when = null;
    if (rule.when !== undefined) {
      when = storyValidateCondition(rule.when, path + '.when', 0);
      const choices = [];
      storyCollectFinalChoices(when, choices);
      if (!choices.length) hasDefault = true;
      choices.forEach(function (choice) {
        if (!finalSet[choice]) storyFail(path + '.when', 'неизвестный финальный выбор: ' + choice);
        mentioned[choice] = true;
      });
    } else {
      hasDefault = true;
    }
    return when === null ? { ending: ending } : { when: when, ending: ending };
  });
  if (!hasDefault) {
    finalOptions.forEach(function (option) {
      if (!mentioned[option.id]) storyFail('endingRules', 'нет правила для финального выбора ' + option.id);
    });
  }
  return parsed;
}

function storyCompilePack(raw) {
  storyRequireObject(raw, 'pack');
  if (raw.schemaVersion !== STORY_SCHEMA_VERSION) {
    storyFail('schemaVersion', 'поддерживается только версия ' + STORY_SCHEMA_VERSION);
  }
  const id = storyReadId(raw.id, 'id');
  const version = storyReadInt(raw.version, 'version', 1, 1000000000);
  const order = storyReadInt(raw.order, 'order', 0, 1000000000);
  const chapters = storyReadChapters(raw.chapters);
  const finalChapter = chapters[chapters.length - 1];
  const finalOptions = finalChapter.decision.options;
  if (!finalChapter.decision.final) storyFail('chapters', 'нет финального решения');
  const endings = storyReadEndings(raw.endings);
  const endingIds = Object.create(null);
  Object.keys(endings).forEach(function (endingId) { endingIds[endingId] = true; });
  const endingRules = storyReadEndingRules(raw.endingRules, endingIds, finalOptions);
  const truth = storyReadTruth(raw.truth);
  const story = {
    id: id,
    version: version,
    order: order,
    title: storyReadText(raw.title, 'title', { max: 1000 }),
    difficulty: storyReadInt(raw.difficulty, 'difficulty', 1, 5),
    difficultyLabel: storyReadText(raw.difficultyLabel, 'difficultyLabel', { max: 500 }),
    minutes: storyReadText(raw.minutes, 'minutes', { max: 500 }),
    coverArt: storyReadArt(raw.coverArt, 'coverArt'),
    coverCaption: storyReadText(raw.coverCaption, 'coverCaption', { max: 1000 }),
    description: storyReadText(raw.description, 'description', { max: 4000 }),
    outro: storyReadText(raw.outro, 'outro', { max: 4000 }),
    finalVoteLabel: storyReadText(raw.finalVoteLabel, 'finalVoteLabel', { max: 1000 }),
    finalButtonLabel: storyReadText(raw.finalButtonLabel, 'finalButtonLabel', { max: 1000 }),
    chapters: chapters,
    truth: truth,
    endings: endings,
    decideEnding: function (state, finalChoice) {
      const ending = storyEvaluateEndingRules(endingRules, state, finalChoice);
      return ending || Object.keys(endings)[0];
    }
  };
  if (raw.endingArt !== undefined) story.endingArt = storyReadArt(raw.endingArt, 'endingArt');
  if (raw.endingArtCaption !== undefined) story.endingArtCaption = storyReadText(raw.endingArtCaption, 'endingArtCaption', { max: 1000 });

  Object.keys(endings).forEach(function (endingId) {
    const ending = endings[endingId];
    let conditional = false;
    ending.paragraphs.forEach(function (paragraph) {
      if (paragraph && typeof paragraph === 'object') conditional = true;
    });
    if (conditional) {
      (function (endingObject) {
        endingObject.make = function (state) {
          return { paragraphs: storyResolveParagraphs(endingObject.paragraphs, state) };
        };
      })(ending);
    }
  });
  return story;
}

/* ---------- Каталог ---------- */

function storyPrepareCatalog() {
  const list = [];
  Object.keys(STORY_REGISTRY).forEach(function (id) {
    list.push(STORY_REGISTRY[id]);
  });
  list.sort(function (a, b) {
    if (a.order !== b.order) return a.order - b.order;
    if (a.story.id < b.story.id) return -1;
    if (a.story.id > b.story.id) return 1;
    return 0;
  });
  STORIES.length = 0;
  list.forEach(function (entry, index) {
    const story = entry.story;
    const regular = story.chapters.filter(function (chapter) { return chapter.decision && !chapter.decision.final; });
    story.number = index + 1;
    story.decisionCount = story.chapters.filter(function (chapter) { return !!chapter.decision; }).length;
    story.endingCount = Object.keys(story.endings).length;
    story.maxProof = regular.reduce(function (sum, chapter) {
      return sum + Math.max.apply(null, chapter.decision.options.map(function (option) { return Number(option.proof) || 0; }));
    }, 0);
    story.maxTrust = regular.reduce(function (sum, chapter) {
      return sum + Math.max.apply(null, chapter.decision.options.map(function (option) { return Number(option.trust) || 0; }));
    }, 0);
    STORIES.push(story);
  });
  if (!STORY || !STORIES.some(function (story) { return story.id === STORY.id; })) {
    STORY = STORIES[0] || null;
    ENDINGS = STORY ? STORY.endings : null;
  }
  return STORIES;
}

function storyApplyPack(raw) {
  const story = storyCompilePack(raw);
  const exists = !!STORY_REGISTRY[story.id];
  if (exists && STORY_REGISTRY[story.id].version >= story.version) {
    return { applied: false, added: false, updated: false, story: STORY_REGISTRY[story.id].story };
  }
  STORY_REGISTRY[story.id] = { story: story, version: story.version, order: story.order };
  return { applied: true, added: !exists, updated: exists, story: story };
}

function storyBootstrapBundled() {
  if (typeof window === 'undefined' || !Array.isArray(window.__BUNDLED_STORY_PACKS__)) return;
  window.__BUNDLED_STORY_PACKS__.forEach(function (pack, index) {
    try {
      storyApplyPack(pack);
    } catch (err) {
      console.error('Не удалось загрузить встроенную историю #' + index + ':', err);
    }
  });
}

function storyCacheKey(id) {
  return STORY_CACHE_PREFIX + id;
}

function storyCachePack(raw) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(storyCacheKey(raw.id), JSON.stringify(raw));
  } catch (err) {
    console.warn('Не удалось сохранить историю в кэш:', err);
  }
}

function storyLoadCached() {
  if (typeof localStorage === 'undefined') return;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || key.indexOf(STORY_CACHE_PREFIX) !== 0) continue;
      const rawText = localStorage.getItem(key);
      if (!rawText) continue;
      try {
        const raw = JSON.parse(rawText);
        if (raw && raw.id && key === storyCacheKey(raw.id)) storyApplyPack(raw);
      } catch (err) {
        console.warn('Повреждённый кэш истории ' + key, err);
      }
    }
  } catch (err) {
    console.warn('Кэш историй недоступен:', err);
  }
}

/* ---------- Сеть и манифест ---------- */

function storyManifestUrl() {
  if (typeof window !== 'undefined' && window.NIGHT_SHIFT_STORY_MANIFEST_URL) {
    return String(window.NIGHT_SHIFT_STORY_MANIFEST_URL);
  }
  return STORY_MANIFEST_URL;
}

function storyOfflineError(message) {
  const err = new Error(message || 'Нет сети');
  err.storyOffline = true;
  return err;
}

async function storyFetchText(url, maxBytes) {
  if (typeof fetch !== 'function') throw storyOfflineError('fetch недоступен');
  let controller = null;
  if (typeof AbortController === 'function') controller = new AbortController();
  let timer = null;
  try {
    const request = fetch(url, {
      cache: 'no-store',
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      signal: controller ? controller.signal : undefined
    });
    const timeout = new Promise(function (_, reject) {
      timer = setTimeout(function () {
        if (controller) controller.abort();
        reject(storyOfflineError('Превышено время ожидания'));
      }, STORY_REFRESH_TIMEOUT_MS);
    });
    let response;
    try {
      response = await Promise.race([request, timeout]);
    } catch (err) {
      if (err && (err.name === 'AbortError' || err.name === 'TypeError')) throw storyOfflineError('Нет сети');
      throw err;
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const text = await response.text();
    if (text.length > maxBytes) throw new Error('Ответ слишком большой');
    return text;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function storyNormalizeManifest(raw, manifestUrl) {
  storyRequireObject(raw, 'manifest');
  if (raw.schemaVersion !== STORY_SCHEMA_VERSION) storyFail('manifest.schemaVersion', 'неподдерживаемая версия');
  const list = storyRequireArray(raw.stories, 'manifest.stories', 0, STORY_MAX_STORIES);
  let base;
  try {
    base = new URL(manifestUrl);
  } catch (err) {
    storyFail('manifest.url', 'некорректный адрес манифеста');
  }
  if (base.protocol !== 'https:' && base.protocol !== 'http:') storyFail('manifest.url', 'манифест должен быть доступен по HTTPS');
  if (base.protocol === 'http:') {
    const host = base.hostname;
    if (host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]') storyFail('manifest.url', 'HTTP разрешён только для локальной разработки');
  }
  const ids = Object.create(null);
  return list.map(function (entry, index) {
    const path = 'manifest.stories[' + index + ']';
    storyRequireObject(entry, path);
    const id = storyReadId(entry.id, path + '.id');
    if (ids[id]) storyFail(path + '.id', 'повторяющийся идентификатор истории');
    ids[id] = true;
    const version = storyReadInt(entry.version, path + '.version', 1, 1000000000);
    if (typeof entry.url !== 'string' || !entry.url.trim()) storyFail(path + '.url', 'пустой адрес');
    let resolved;
    try {
      resolved = new URL(entry.url, manifestUrl);
    } catch (err) {
      storyFail(path + '.url', 'некорректный адрес');
    }
    if (resolved.protocol !== base.protocol || resolved.origin !== base.origin) {
      storyFail(path + '.url', 'пак должен находиться на том же источнике, что и манифест');
    }
    return { id: id, version: version, url: resolved.href };
  });
}

function storyApplyRemotePack(raw, entry) {
  if (!storyIsObject(raw) || raw.id !== entry.id || raw.version !== entry.version) {
    throw new Error('Содержимое пака не совпадает с манифестом');
  }
  const result = storyApplyPack(raw);
  if (result.applied) storyCachePack(raw);
  return result;
}

async function storyCheckUpdates() {
  const manifestUrl = storyManifestUrl();
  const manifestText = await storyFetchText(manifestUrl, STORY_MAX_MANIFEST_BYTES);
  let manifestRaw;
  try {
    manifestRaw = JSON.parse(manifestText);
  } catch (err) {
    throw new Error('Некорректный JSON манифеста');
  }
  const entries = storyNormalizeManifest(manifestRaw, manifestUrl);
  const added = [];
  const updated = [];
  const failed = [];
  let appliedAny = false;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const current = STORY_REGISTRY[entry.id];
    if (current && current.version >= entry.version) continue;
    try {
      const rawText = await storyFetchText(entry.url, STORY_MAX_PACK_BYTES);
      let raw;
      try {
        raw = JSON.parse(rawText);
      } catch (err) {
        throw new Error('Некорректный JSON истории');
      }
      const result = storyApplyRemotePack(raw, entry);
      if (!result.applied) continue;
      if (result.added) added.push(entry.id); else updated.push(entry.id);
      appliedAny = true;
    } catch (err) {
      const failedEntry = { id: entry.id, version: entry.version, reason: err && err.message ? err.message : 'Ошибка загрузки' };
      if (err && err.storyOffline) failedEntry.offline = true;
      failed.push(failedEntry);
    }
  }
  if (appliedAny) storyPrepareCatalog();
  let status = 'ready';
  if (added.length || updated.length) status = 'updated';
  else if (failed.length) status = 'error';
  return { status: status, added: added, updated: updated, failed: failed, checkedAt: Date.now() };
}

function refreshStoryLibrary() {
  if (STORY_REFRESH_PROMISE) return STORY_REFRESH_PROMISE;
  STORY_LIBRARY_STATE.status = 'checking';
  STORY_LIBRARY_STATE.error = null;
  STORY_LIBRARY_STATE.added = [];
  STORY_LIBRARY_STATE.updated = [];
  STORY_LIBRARY_STATE.failed = [];
  STORY_REFRESH_PROMISE = storyCheckUpdates().then(function (result) {
    STORY_LIBRARY_STATE.status = result.status;
    STORY_LIBRARY_STATE.checkedAt = result.checkedAt;
    STORY_LIBRARY_STATE.added = result.added;
    STORY_LIBRARY_STATE.updated = result.updated;
    STORY_LIBRARY_STATE.failed = result.failed;
    STORY_LIBRARY_STATE.error = result.failed.length && !result.added.length && !result.updated.length ? 'Не удалось загрузить истории' : null;
    STORY_REFRESH_PROMISE = null;
    return result;
  }, function (err) {
    const offline = !!(err && err.storyOffline);
    STORY_LIBRARY_STATE.status = offline ? 'offline' : 'error';
    STORY_LIBRARY_STATE.checkedAt = Date.now();
    STORY_LIBRARY_STATE.added = [];
    STORY_LIBRARY_STATE.updated = [];
    STORY_LIBRARY_STATE.failed = [];
    STORY_LIBRARY_STATE.error = err && err.message ? err.message : 'Ошибка проверки обновлений';
    STORY_REFRESH_PROMISE = null;
    return {
      status: STORY_LIBRARY_STATE.status,
      added: [],
      updated: [],
      failed: [],
      checkedAt: STORY_LIBRARY_STATE.checkedAt,
      error: STORY_LIBRARY_STATE.error
    };
  });
  return STORY_REFRESH_PROMISE;
}

function getStoryLibraryStatus() {
  return {
    status: STORY_LIBRARY_STATE.status,
    checkedAt: STORY_LIBRARY_STATE.checkedAt,
    error: STORY_LIBRARY_STATE.error,
    added: STORY_LIBRARY_STATE.added.slice(),
    updated: STORY_LIBRARY_STATE.updated.slice(),
    failed: STORY_LIBRARY_STATE.failed.slice()
  };
}

/* ---------- Доступ к текущей истории ---------- */

function getStoryById(id) {
  return STORIES.filter(function (story) { return story.id === id; })[0] || STORIES[0] || null;
}

function setCurrentStory(id) {
  STORY = getStoryById(id);
  ENDINGS = STORY ? STORY.endings : null;
  return STORY;
}

function storyInitLibrary() {
  storyBootstrapBundled();
  storyLoadCached();
  storyPrepareCatalog();
  if (!STORY) {
    STORY = STORIES[0] || null;
    ENDINGS = STORY ? STORY.endings : null;
  }
}

storyInitLibrary();
