'use strict';

// ---- Progression formulas -------------------------------------------------

function babAt(type, L) {
  if (type === 'good') return L;
  if (type === 'avg') return Math.floor(3 * L / 4);
  return Math.floor(L / 2); // poor
}
function babRate(type) {
  return type === 'good' ? 1 : type === 'avg' ? 0.75 : 0.5;
}
const goodSave = (L) => 2 + Math.floor(L / 2);
const poorSave = (L) => Math.floor(L / 3);

// Resolve a UI entry {cls, levels, die?, bab?, fort?, ref?, will?, skill?} to a spec.
function specOf(entry) {
  if (entry.cls === 'custom') {
    return {
      name: 'Custom', die: entry.die, bab: entry.bab,
      fort: entry.fort, ref: entry.ref, will: entry.will,
      skill: entry.skill, classSkills: [],
    };
  }
  return CLASSES[entry.cls];
}

// ---- Per-side aggregation -------------------------------------------------

function computeSide(entries, fractional) {
  const out = {
    bab: 0, fort: 0, ref: 0, will: 0,
    levelDice: [], skillPerLevel: [], total: 0,
  };
  for (const e of entries) {
    const spec = specOf(e);
    for (let i = 0; i < e.levels; i++) {
      out.levelDice.push(spec.die);
      out.skillPerLevel.push(spec.skill);
    }
    out.total += e.levels;
  }

  if (fractional) {
    let bab = 0;
    const frac = { fort: 0, ref: 0, will: 0 };
    const anyGood = { fort: false, ref: false, will: false };
    for (const e of entries) {
      const spec = specOf(e);
      bab += babRate(spec.bab) * e.levels;
      for (const cat of ['fort', 'ref', 'will']) {
        frac[cat] += (spec[cat] === 'good' ? 0.5 : 1 / 3) * e.levels;
        if (spec[cat] === 'good') anyGood[cat] = true;
      }
    }
    out.bab = Math.floor(bab);
    for (const cat of ['fort', 'ref', 'will']) {
      out[cat] = (anyGood[cat] ? 2 : 0) + Math.floor(frac[cat]);
    }
  } else {
    for (const e of entries) {
      const spec = specOf(e);
      out.bab += babAt(spec.bab, e.levels);
      for (const cat of ['fort', 'ref', 'will']) {
        out[cat] += spec[cat] === 'good' ? goodSave(e.levels) : poorSave(e.levels);
      }
    }
  }
  return out;
}

// ---- Gestalt combination --------------------------------------------------

function gestalt(sides) {
  const n = sides.reduce((m, s) => Math.max(m, s.levelDice.length), 0);
  const dieCounts = {};
  let skillTotal = 0;
  for (let i = 0; i < n; i++) {
    const die = Math.max(...sides.map((s) => s.levelDice[i] || 0));
    if (die > 0) dieCounts[die] = (dieCounts[die] || 0) + 1;
    const skill = Math.max(...sides.map((s) => s.skillPerLevel[i] || 0));
    skillTotal += skill * (i === 0 ? 4 : 1);
  }
  const hd = Object.keys(dieCounts)
    .map(Number).sort((x, y) => y - x)
    .map((d) => `${dieCounts[d]}d${d}`);
  return {
    charLevel: n,
    bab: Math.max(...sides.map((s) => s.bab)),
    fort: Math.max(...sides.map((s) => s.fort)),
    ref: Math.max(...sides.map((s) => s.ref)),
    will: Math.max(...sides.map((s) => s.will)),
    hd, skillTotal,
  };
}

// Ghostfoot's Gestalt: a bonus side that gains a level at character levels
// 1, 5, 10, 15, 20… So track level k lands on character level 1 (k=1) or (k-1)*5.
const trackLevelsAt = (charLevel) => (charLevel > 0 ? 1 + Math.floor(charLevel / 5) : 0);
const milestoneCharLevel = (k) => (k === 1 ? 1 : (k - 1) * 5);

// Spread a short track's per-level dice/skills onto their milestone character
// levels within a charLevel-length array (zeros elsewhere), so the per-level
// best-of in gestalt() only sees the track at the levels it actually advances.
function spreadToMilestones(dice, skills, charLevel) {
  const outDice = new Array(charLevel).fill(0);
  const outSkills = new Array(charLevel).fill(0);
  for (let k = 1; k <= dice.length; k++) {
    const idx = milestoneCharLevel(k) - 1;
    if (idx >= 0 && idx < charLevel) {
      outDice[idx] = dice[k - 1];
      outSkills[idx] = skills[k - 1];
    }
  }
  return { dice: outDice, skills: outSkills };
}

function iteratives(bab) {
  if (bab < 1) return `${bab >= 0 ? '+' : ''}${bab}`;
  const atks = [];
  for (let v = bab; v >= 1; v -= 5) atks.push(`+${v}`);
  return atks.join('/');
}

function mergeClassSkills(entries) {
  const set = new Set();
  for (const e of entries) {
    for (const s of specOf(e).classSkills) set.add(s);
  }
  return [...set].sort((x, y) => x.localeCompare(y));
}

// ---- DOM ------------------------------------------------------------------

const SAVE_LABELS = { good: 'Good', poor: 'Poor' };

function classSelect(selected) {
  const sel = document.createElement('select');
  sel.className = 'cls';
  for (const key of CLASS_ORDER) {
    const o = document.createElement('option');
    o.value = key; o.textContent = CLASSES[key].name;
    sel.appendChild(o);
  }
  const co = document.createElement('option');
  co.value = 'custom'; co.textContent = 'Custom…';
  sel.appendChild(co);
  sel.value = selected || CLASS_ORDER[0];
  return sel;
}

function customFields() {
  const wrap = document.createElement('div');
  wrap.className = 'custom-fields';
  wrap.innerHTML = `
    <label>HD d<input type="number" class="c-die" min="1" max="12" value="8"></label>
    <label>BAB
      <select class="c-bab"><option value="good">Good</option><option value="avg">Avg</option><option value="poor">Poor</option></select>
    </label>
    <label>Fort
      <select class="c-fort"><option value="good">Good</option><option value="poor">Poor</option></select>
    </label>
    <label>Ref
      <select class="c-ref"><option value="good">Good</option><option value="poor">Poor</option></select>
    </label>
    <label>Will
      <select class="c-will"><option value="good">Good</option><option value="poor">Poor</option></select>
    </label>
    <label>Skill/lvl <input type="number" class="c-skill" min="0" max="12" value="2"></label>`;
  return wrap;
}

function entryRow(clsKey, levels) {
  const row = document.createElement('div');
  row.className = 'entry';

  const sel = classSelect(clsKey);
  const lvl = document.createElement('input');
  lvl.type = 'number'; lvl.className = 'lvl'; lvl.min = '1'; lvl.max = '20';
  lvl.value = String(levels || 1);
  const lvlLabel = document.createElement('label');
  lvlLabel.className = 'lvl-label';
  lvlLabel.append('Levels ', lvl);

  const del = document.createElement('button');
  del.type = 'button'; del.className = 'del'; del.textContent = '×';
  del.title = 'Remove';
  del.addEventListener('click', () => { row.remove(); recompute(); });

  const top = document.createElement('div');
  top.className = 'entry-top';
  top.append(sel, lvlLabel, del);

  const custom = customFields();
  custom.style.display = sel.value === 'custom' ? '' : 'none';

  row.append(top, custom);

  sel.addEventListener('change', () => {
    custom.style.display = sel.value === 'custom' ? '' : 'none';
    recompute();
  });
  row.addEventListener('input', recompute);
  return row;
}

function readSide(container) {
  const entries = [];
  for (const row of container.querySelectorAll('.entry')) {
    const cls = row.querySelector('.cls').value;
    const levels = Math.max(0, parseInt(row.querySelector('.lvl').value, 10) || 0);
    if (levels === 0) continue;
    const e = { cls, levels };
    if (cls === 'custom') {
      e.die = parseInt(row.querySelector('.c-die').value, 10) || 8;
      e.bab = row.querySelector('.c-bab').value;
      e.fort = row.querySelector('.c-fort').value;
      e.ref = row.querySelector('.c-ref').value;
      e.will = row.querySelector('.c-will').value;
      e.skill = Math.max(0, parseInt(row.querySelector('.c-skill').value, 10) || 0);
    }
    entries.push(e);
  }
  return entries;
}

function recompute() {
  const fractional = document.getElementById('fractional').checked;
  const aEntries = readSide(document.getElementById('side-a'));
  const bEntries = readSide(document.getElementById('side-b'));

  const a = computeSide(aEntries, fractional);
  const b = computeSide(bEntries, fractional);
  const charLevel = Math.max(a.total, b.total);

  const sides = [a, b];
  const entriesForSkills = [...aEntries, ...bEntries];
  const warnings = [];
  if (a.total !== b.total) {
    warnings.push(`Sides A and B differ (A is ${a.total}, B is ${b.total}). Gestalt sides should match — results assume the longer side.`);
  }

  const ghostOn = document.getElementById('ghostfoot').checked;
  if (ghostOn) {
    const cEntries = readSide(document.getElementById('side-c'));
    const c = computeSide(cEntries, fractional);
    const budget = trackLevelsAt(charLevel);
    const spread = spreadToMilestones(c.levelDice, c.skillPerLevel, charLevel);
    sides.push({ bab: c.bab, fort: c.fort, ref: c.ref, will: c.will, levelDice: spread.dice, skillPerLevel: spread.skills, total: c.total });
    entriesForSkills.push(...cEntries);
    document.getElementById('track-budget').textContent = `— ${budget} level${budget === 1 ? '' : 's'} at CL ${charLevel}`;
    if (c.total !== budget) {
      warnings.push(`Ghostfoot track has ${c.total} level(s); the schedule grants ${budget} at character level ${charLevel} (levels 1, 5, 10, 15, 20…).`);
    }
  }

  const g = gestalt(sides);

  const set = (id, v) => { document.getElementById(id).textContent = v; };
  const sign = (v) => (v >= 0 ? `+${v}` : `${v}`);

  set('r-level', g.charLevel);
  set('r-bab', iteratives(g.bab));
  set('r-fort', sign(g.fort));
  set('r-ref', sign(g.ref));
  set('r-will', sign(g.will));
  set('r-hd', g.hd.length ? `${g.charLevel} HD — ${g.hd.join(', ')}` : '—');
  set('r-skill', `${g.skillTotal} ranks`);

  const skills = mergeClassSkills(entriesForSkills);
  const skillBox = document.getElementById('r-classskills');
  skillBox.innerHTML = '';
  if (skills.length) {
    for (const s of skills) {
      const span = document.createElement('span');
      span.className = 'skill-chip';
      span.textContent = s;
      skillBox.appendChild(span);
    }
  } else {
    skillBox.textContent = '—';
  }

  const warn = document.getElementById('warning');
  if (warnings.length) {
    warn.style.display = '';
    warn.innerHTML = warnings.join('<br>');
  } else {
    warn.style.display = 'none';
  }
}

function addEntry(sideId, clsKey, levels) {
  document.getElementById(sideId).appendChild(entryRow(clsKey, levels));
}

function init() {
  addEntry('side-a', 'fighter', 6);
  addEntry('side-b', 'wizard', 6);
  document.getElementById('add-a').addEventListener('click', () => { addEntry('side-a', 'fighter', 1); recompute(); });
  document.getElementById('add-b').addEventListener('click', () => { addEntry('side-b', 'wizard', 1); recompute(); });
  document.getElementById('add-c').addEventListener('click', () => { addEntry('side-c', 'rogue', 1); recompute(); });
  document.getElementById('fractional').addEventListener('change', recompute);

  const ghost = document.getElementById('ghostfoot');
  ghost.addEventListener('change', () => {
    document.getElementById('ghostfoot-panel').style.display = ghost.checked ? '' : 'none';
    if (ghost.checked && document.getElementById('side-c').children.length === 0) {
      addEntry('side-c', 'rogue', 1);
    }
    recompute();
  });

  recompute();
}

document.addEventListener('DOMContentLoaded', init);
