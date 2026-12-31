/** Independent data model and pure domain logic. */
export const SCHEMA_VERSION = 1;
export const MAX_STATIONS = 20;
export const MAX_QUESTIONS = 40;

export function uid(prefix = 'id') {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)}`;
}

export function textPair(value, label, required = true) {
  if (!value || typeof value !== 'object') throw new Error(`${label}: traduction manquante`);
  let result = {};
  for (const lang of ['fr','ar']) {
    if (typeof value[lang] !== 'string') throw new Error(`${label}: texte ${lang} manquant`);
    const valueText = value[lang].trim();
    if (required && !valueText) throw new Error(`${label}: texte ${lang} vide`);
    if (valueText.length > 1000) throw new Error(`${label}: texte trop long`);
    result[lang] = valueText;
  }
  return result;
}

export function normalizeNumber(value) {
  return String(value ?? '').trim()
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0))
    .replace(/[,٫]/g, '.').replace(/[٫]/g, '.').replace(/[−–]/g, '-')
    .replace(/[\s\u200e\u200f\u202a-\u202e]/g, '');
}

export function numericValue(value) {
  const cleaned = normalizeNumber(value);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function isCorrect(input, answer) {
  const a = numericValue(input), b = numericValue(answer);
  return a !== null && b !== null && Math.abs(a-b) <= Math.max(1e-12, Math.abs(b)*1e-12);
}

export function validateLesson(input) {
  if (!input || input.schemaVersion !== SCHEMA_VERSION) throw new Error('Version de format non prise en charge.');
  const ids = new Set();
  const checkedId = (id, label) => {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || ids.has(id)) throw new Error(`${label}: identifiant absent, invalide ou dupliqué.`);
    ids.add(id); return id;
  };
  if (!Array.isArray(input.stations) || input.stations.length < 1 || input.stations.length > MAX_STATIONS) throw new Error('Le parcours doit contenir 1 à 20 stations.');
  return {
    schemaVersion: SCHEMA_VERSION,
    id: checkedId(input.id, 'Lesson'),
    title: textPair(input.title, 'Titre'),
    description: textPair(input.description, 'Description', false),
    stations: input.stations.map((station, i) => {
      if (!Array.isArray(station.questions) || station.questions.length < 1 || station.questions.length > MAX_QUESTIONS) throw new Error(`Station ${i+1}: 1 à 40 questions requises.`);
      return {
        id: checkedId(station.id, 'Station'),
        title: textPair(station.title, 'Station'),
        description: textPair(station.description, 'Description de station', false),
        questions: station.questions.map(q => {
          if (numericValue(q.answer) === null) throw new Error('Une réponse doit être un nombre décimal valide.');
          return {
            id: checkedId(q.id, 'Question'),
            prompt: textPair(q.prompt, 'Énoncé'),
            answer: normalizeNumber(q.answer),
            hint: textPair(q.hint, 'Indice', false),
            explanation: textPair(q.explanation, 'Explication', false)
          };
        })
      };
    })
  };
}

export function flattenQuestions(lesson) {
  return lesson.stations.flatMap((station, stationIndex) => station.questions.map((question, questionIndex) => ({station, question, stationIndex, questionIndex})));
}

export function signature(lesson) {
  let hash=2166136261;
  for (const char of JSON.stringify(lesson)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash,16777619); }
  return (hash>>>0).toString(36);
}

export function freshProgress(lesson) {
  return {version:1, lessonSignature:signature(lesson), index:0, attempts:0, hintUsed:false, results:[], finished:false};
}

export function restoreProgress(raw, lesson) {
  const total=flattenQuestions(lesson).length;
  if (!raw || raw.version!==1 || raw.lessonSignature!==signature(lesson) || !Array.isArray(raw.results) ||
      !Number.isInteger(raw.index) || raw.index<0 || raw.index>=total ||
      !Number.isInteger(raw.attempts) || raw.attempts<0 || raw.attempts>100000 ||
      raw.results.length>total || typeof raw.finished!=='boolean') return freshProgress(lesson);
  const items=flattenQuestions(lesson);
  if (!raw.results.every((r,i)=>r && r.questionId===items[i].question.id && typeof r.correct==='boolean' && Number.isInteger(r.attempts) && r.attempts>=0 && typeof r.hintUsed==='boolean')) return freshProgress(lesson);
  if (raw.finished ? raw.results.length!==total || raw.index!==total-1 : raw.results.length!==raw.index && raw.results.length!==raw.index+1) return freshProgress(lesson);
  return {...raw,hintUsed:!!raw.hintUsed};
}

export function score(progress) {
  return progress.results.reduce((sum,r)=>sum+(r.correct ? (r.attempts===1&&!r.hintUsed?3:2) : 0),0);
}
