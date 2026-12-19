// The Ang reader: one ang (page) of Sri Guru Granth Sahib Ji at a time, from BaniDB.
// Each line shows its Gurmukhi, English transliteration and English translation; each shabad
// on the ang is headed with its author (writer) and raag.
//
// BaniDB's public API needs no key: https://api.banidb.com/v2/angs/<ang>/G
// ("G" is the source ID for Sri Guru Granth Sahib Ji).

'use strict';

const API = 'https://api.banidb.com/v2';
const FIRST_ANG = 1;
const LAST_ANG = 1430;

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

// ---------- settings, remembered between visits ----------

const store = {
  get(key, fallback) { try { return localStorage.getItem(`ang:${key}`) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`ang:${key}`, value); } catch { /* not remembered */ } },
};

function setupOptions() {
  for (const [id, cls] of [['optTl', 'show-tl'], ['optEn', 'show-en']]) {
    const box = $(`#${id}`);
    box.checked = store.get(id, '1') === '1';
    document.body.classList.toggle(cls, box.checked);
    box.addEventListener('change', () => {
      document.body.classList.toggle(cls, box.checked);
      store.set(id, box.checked ? '1' : '0');
    });
  }
  const tr = $('#optTr');
  tr.value = store.get('tr', 'bdb');
  tr.addEventListener('change', () => { store.set('tr', tr.value); render(); });
}

// ---------- fetching ----------

const angCache = new Map();
function fetchAng(ang) {
  if (!angCache.has(ang)) {
    const p = fetch(`${API}/angs/${ang}/G`).then((r) => {
      if (!r.ok) throw new Error(`BaniDB returned ${r.status}`);
      return r.json();
    });
    p.catch(() => angCache.delete(ang)); // try again next time
    angCache.set(ang, p);
  }
  return angCache.get(ang);
}

// The ang endpoint usually carries the writer and raag on each line. If it ever doesn't,
// they're taken from the shabad itself.
const shabadInfoCache = new Map();
function fetchShabadInfo(id) {
  if (!shabadInfoCache.has(id)) {
    shabadInfoCache.set(id, fetch(`${API}/shabads/${id}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => d.shabadInfo || {})
      .catch(() => ({})));
  }
  return shabadInfoCache.get(id);
}

// ---------- shaping BaniDB's answer ----------

const english = (v) => v?.english || v?.en || '';

function translation(line, pick) {
  const en = line.translation?.en || {};
  return en[pick] || en.bdb || en.ssk || en.ms || '';
}

// Lines grouped into shabads, in page order. A shabad that began on an earlier ang is marked.
async function shabadsOf(data, ang) {
  const lines = data.page || data.verses || [];
  const groups = [];
  for (const line of lines) {
    const last = groups[groups.length - 1];
    if (last && last.id === line.shabadId) last.lines.push(line);
    else groups.push({ id: line.shabadId, lines: [line] });
  }
  await Promise.all(groups.map(async (g, i) => {
    // Heading lines (ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ, "ਸਿਰੀਰਾਗੁ ਮਹਲਾ ੧") carry no writer, so take it from any line.
    g.writer = g.lines.map((l) => english(l.writer)).find(Boolean) || '';
    g.raag = g.lines.map((l) => english(l.raag)).find(Boolean) || '';
    // Only the first shabad on an ang can have started on an earlier one.
    if (i === 0 || !g.writer || !g.raag) {
      const info = await fetchShabadInfo(g.id);
      g.writer ||= english(info.writer);
      g.raag ||= english(info.raag);
      g.startAng = info.pageNo;
    }
    g.continued = g.startAng != null && g.startAng < ang;
  }));
  return groups;
}

// ---------- drawing ----------

let current = FIRST_ANG;
let drawn = 0; // which request's answer is on screen, so a slow answer can't replace a newer one

function status(text) { $('#status').textContent = text || ''; }

async function render() {
  const ang = current;
  const ticket = ++drawn;
  $('#angInput').value = ang;
  $('#prevBtn').disabled = ang <= FIRST_ANG;
  $('#nextBtn').disabled = ang >= LAST_ANG;
  $('#angTitle').textContent = `Ang ${ang}`;
  document.title = `Ang ${ang} · Sri Guru Granth Sahib Ji`;
  status('Loading…');

  let groups;
  try {
    groups = await shabadsOf(await fetchAng(ang), ang);
  } catch (err) {
    if (ticket !== drawn) return;
    $('#angLines').replaceChildren();
    status(`Couldn't load Ang ${ang} from BaniDB (${err.message}). Check your connection and try again.`);
    return;
  }
  if (ticket !== drawn) return;

  const pick = $('#optTr').value;
  const out = document.createDocumentFragment();
  for (const g of groups) {
    const section = el('section', 'ang-shabad');
    const meta = el('div', 'ang-meta');
    if (g.writer) { const w = el('span'); w.append('Author: ', el('strong', null, g.writer)); meta.append(w); }
    if (g.raag) meta.append(el('span', null, `Raag: ${g.raag}`));
    meta.append(el('span', null, `Ang ${g.lines[0].pageNo ?? ang}`));
    if (g.continued) meta.append(el('span', 'ang-cont', `continued from Ang ${g.startAng}`));
    section.append(meta);

    for (const line of g.lines) {
      const row = el('div', 'ang-line');
      row.append(
        el('div', 'gm', line.verse?.unicode || line.verse?.gurmukhi || ''),
        el('div', 'tl', english(line.transliteration)),
        el('div', 'en', translation(line, pick)),
      );
      section.append(row);
    }
    out.append(section);
  }
  $('#angLines').replaceChildren(out);
  status(groups.length ? '' : `BaniDB has no lines for Ang ${ang}.`);

  // Load the next ang in the background so "next" is instant.
  if (ang < LAST_ANG) fetchAng(ang + 1).catch(() => {});
}

function go(ang) {
  const n = Math.min(LAST_ANG, Math.max(FIRST_ANG, Math.round(Number(ang)) || FIRST_ANG));
  if (location.hash !== `#${n}`) location.hash = `#${n}`; // hashchange draws it
  else if (n !== current || !drawn) { current = n; render(); }
}

function fromHash() {
  const n = parseInt(location.hash.slice(1), 10);
  current = n >= FIRST_ANG && n <= LAST_ANG ? n : FIRST_ANG;
  render();
}

// ---------- wiring ----------

setupOptions();
$('#angForm').addEventListener('submit', (e) => { e.preventDefault(); go($('#angInput').value); });
$('#prevBtn').addEventListener('click', () => go(current - 1));
$('#nextBtn').addEventListener('click', () => go(current + 1));
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea')) return;
  if (e.key === 'ArrowLeft') go(current - 1);
  if (e.key === 'ArrowRight') go(current + 1);
});
window.addEventListener('hashchange', fromHash);
fromHash();
