const STORAGE_KEY = 'dnd_grimoire_character_v1';

let state = {
  edition: '5.5e',
  name: 'Eroe Senza Nome',
  level: 1,
  raceId: 'human',
  customRace: null,
  classId: 'cleric',
  subclass: '',
  playstyleId: 'healer',
  presetId: 'balanced',
  baseStats: { STR: 10, DEX: 12, CON: 14, INT: 10, WIS: 15, CHA: 10 },
  currentHp: null,
  usedSlots: {},
  conditions: [],
  concentration: false,
  inspiration: false,
  skills: {},
  coins: { pp: 0, gp: 15, sp: 0, cp: 0 },
  inventory: [
  { id: 'def1', name: 'Zaino da Esploratore', qty: 1, weight: 2.5, note: 'Razioni, giaciglio, otre' },
  { id: 'def2', name: 'Pozione di Guarigione', qty: 1, weight: 0.2, note: 'Recupera 2d4+2 PF' }
  ],
  feats: [],
  attacks: [
  { id: 'atk1', name: 'Arma Principale', bonus: 4, dmg: '1d8+2 • Crit x2' }
  ],
  ammo: [
  { id: 'ammo1', name: 'Frecce / Proiettili', qty: 20 }
  ],
  xp: { current: 0, next: 300 },
  bio: { alignment: '', deity: '', languages: 'Comune', appearance: '' },
  resistances: { fire: '', cold: '', acid: '', elec: '', sonic: '', poison: '', sr: '', dr: '' },
grimoire: [],
  notes: ''
};
let showOnlyActiveSkills = false;
let grimoireViewMode = 'prepared'; // 'prepared' | 'all'

// --- UTILITY MATEMATICHE ---
const calcMod = score => Math.floor((score - 10) / 2);
const fmtSign = n => (n >= 0 ? `+${n}` : `${n}`);

function getEdition() { return EDITIONS[state.edition]; }
function getRace() {
  if (state.raceId === 'custom' && state.customRace) return state.customRace;
  return RACES.find(r => r.id === state.raceId) || RACES[0];
}
function getClass() { return CLASSES[state.classId]; }
function getPlaystyle() {
  const cls = getClass();
  return cls.playstyles[state.playstyleId] || Object.values(cls.playstyles)[0];
}

function getAsiCount() {
  return getEdition().asiLevels.filter(lvl => state.level >= lvl).length;
}

// Distribuisce automaticamente i punti ASI sulle statistiche prioritarie dello stile
function getAsiBonuses() {
  const bonuses = { STR:0, DEX:0, CON:0, INT:0, WIS:0, CHA:0 };
  let points = getAsiCount() * 2;
  const race = getRace();
  const priority = getPlaystyle().priority;

  for (const stat of priority) {
    while (points > 0 && (state.baseStats[stat] + (race.bonuses[stat] || 0) + bonuses[stat]) < 20) {
      bonuses[stat]++;
      points--;
    }
  }
  return bonuses;
}

function getFinalStats() {
  const race = getRace();
  const asi = getAsiBonuses();
  const final = {};
  STATS.forEach(s => {
    final[s.key] = state.baseStats[s.key] + (race.bonuses[s.key] || 0) + (asi[s.key] || 0);
  });
  return { final, raceBonuses: race.bonuses, asiBonuses: asi };
}

function getPointsSpent() {
  const costs = state.edition === '3.5e'
    ? { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 6, 15: 8, 16: 10, 17: 13, 18: 16 }
    : getEdition().pointBuyCost;
  return STATS.reduce((sum, s) => sum + (costs[state.baseStats[s.key]] ?? 0), 0);
}

function calcMaxHP(finalStats) {
  const cls = getClass();
  const conMod = calcMod(finalStats.CON);
  const avgGain = Math.floor(cls.hitDie / 2) + 1;
  const dwarfBonus = getRace().id === 'dwarf' ? state.level : 0;
  return Math.max(1, (cls.hitDie + conMod) + ((state.level - 1) * (avgGain + conMod)) + dwarfBonus);
}

function getSpellSlots() {
  const cls = getClass();
  if (cls.casterType === 'none') return [];
  if (cls.casterType === 'pact') {
    const count = state.level === 1 ? 1 : state.level < 11 ? 2 : state.level < 17 ? 3 : 4;
    const slotLvl = Math.min(5, Math.ceil(state.level / 2));
    return [{ level: slotLvl, total: count, pact: true }];
  }
  const effectiveLvl = cls.casterType === 'full' ? state.level : Math.ceil(state.level / 2);
  if (cls.casterType === 'half' && state.level < 2) return [];
  const arr = FULL_CASTER_SLOTS[Math.min(20, Math.max(1, effectiveLvl))] || [];
  return arr.map((total, idx) => ({ level: idx + 1, total, pact: false }));
}

// --- GENERATORE 3 PRESET TATTICI ---
function buildPresets() {
  const ed = getEdition();
  const p = getPlaystyle().priority; // array ordinato da più importante a meno importante
  const is22 = ed.pointBuyBudget <= 22;

  const layouts = {
    aggressive: {
      id: 'aggressive',
      title: '🔥 Aggressiva (Min-Max)',
      tag: 'Massimo Impatto',
      arrays: is22 ? [15, 14, 12, 10, 8, 8] : [15, 15, 14, 8, 8, 8],
      reason: `Spinge al massimo ${p[0]} e ${p[1]} per avere i danni o la CD incantesimi più alti possibili, sacrificando ${p[4]} e ${p[5]}.`
    },
    balanced: {
      id: 'balanced',
      title: '⚖️ Equilibrata (Consigliata)',
      tag: 'Zero Debolezze',
      arrays: is22 ? [15, 13, 12, 10, 10, 8] : [15, 14, 13, 12, 10, 8],
      reason: `Ottimo picco su ${p[0]} mantenendo solidi ${p[1]}, ${p[2]} e un buon cuscinetto per i Tiri Salvezza secondari.`
    },
    defensive: {
      id: 'defensive',
      title: '🛡️ Contenitiva (Sopravvivenza)',
      tag: 'Alta Resistenza',
      arrays: is22 ? [14, 14, 13, 10, 10, 8] : [14, 14, 14, 12, 10, 8],
      reason: `Prioritizza Costituzione e Destrezza insieme a ${p[0]} per massimizzare Punti Ferita, Classe Armatura e Concentrazione.`
    }
  };

  const result = {};
  Object.values(layouts).forEach(l => {
    const map = {};
    const order = l.id === 'defensive'
      ? [p[0], 'CON', 'DEX', ...p.filter(k => ![p[0], 'CON', 'DEX'].includes(k))]
      : p;
    order.forEach((statKey, idx) => { map[statKey] = l.arrays[idx]; });
    result[l.id] = { ...l, stats: map };
  });
  return result;
}

// --- RENDERING UI ---
function populateStaticSelects() {
  const raceSel = document.getElementById('raceSelect');
  raceSel.innerHTML = RACES.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
  if (state.customRace) {
    raceSel.innerHTML += `<option value="custom">✨ ${state.customRace.name} (Custom)</option>`;
  }
  raceSel.value = state.raceId;

  const classSel = document.getElementById('classSelect');
  classSel.innerHTML = Object.entries(CLASSES).map(([id, c]) => `<option value="${id}">${c.name}</option>`).join('');
  classSel.value = state.classId;

  document.querySelectorAll('.stat-select').forEach(sel => {
    sel.innerHTML = STATS.map(s => `<option value="${s.key}">${s.label} (${s.short})</option>`).join('');
  });
  document.getElementById('customRaceBonus1').value = 'STR';
  document.getElementById('customRaceBonus2').value = 'CON';
}

function populatePlaystyles() {
  const cls = getClass();
  const sel = document.getElementById('playstyleSelect');
  const entries = Object.entries(cls.playstyles);
  sel.innerHTML = entries.map(([id, ps]) => `<option value="${id}">${ps.label}</option>`).join('');
  if (!cls.playstyles[state.playstyleId]) state.playstyleId = entries[0][0];
  sel.value = state.playstyleId;
  document.getElementById('playstyleDesc').textContent = getPlaystyle().desc;
  const subSel = document.getElementById('subclassSelect');
  if (subSel) {
  subSel.innerHTML = cls.subclasses.map(sc => `<option value="${sc}">${sc}</option>`).join('');
  if (!cls.subclasses.includes(state.subclass)) state.subclass = cls.subclasses[0];
  subSel.value = state.subclass;
  subSel.disabled = state.level < 3;
  }
}

function renderPresets() {
  const presets = buildPresets();
  const container = document.getElementById('presetCardsContainer');
  container.innerHTML = Object.values(presets).map(pr => `
    <div class="preset-card ${state.presetId === pr.id ? 'selected' : ''}" data-preset="${pr.id}">
      <div class="preset-top">
        <strong>${pr.title}</strong>
        <span class="preset-tag">${pr.tag}</span>
      </div>
      <p class="muted">${pr.reason}</p>
    </div>
  `).join('');

  container.querySelectorAll('.preset-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.preset;
      state.presetId = id;
      state.baseStats = { ...presets[id].stats };
      state.currentHp = null;
      saveAndRender();
    });
  });

  const activePreset = presets[state.presetId];
  document.getElementById('buildExplanationBox').innerHTML = activePreset
    ? `<strong>💡 Analisi del Sistema (${activePreset.title}):</strong> ${activePreset.reason} Al livello ${state.level} ricevi <strong>+${getAsiCount() * 2} punti ASI</strong> applicati automaticamente alle tue caratteristiche chiave.`
    : `<strong>💡 Configurazione Manuale:</strong> Hai personalizzato i punteggi liberamente.`;
}

function renderStatsEditor() {
  const ed = getEdition();
  const spent = getPointsSpent();
  const remaining = ed.pointBuyBudget - spent;
  const { final, raceBonuses, asiBonuses } = getFinalStats();

  document.getElementById('pointBuyBudgetLabel').textContent = ed.pointBuyBudget;
  const remPill = document.getElementById('pointsRemainingPill');
  remPill.textContent = `Rimasti: ${remaining} / ${ed.pointBuyBudget}`;
  remPill.style.borderColor = remaining < 0 ? '#ff6b6b' : 'var(--border)';

  document.getElementById('asiBonusPill').textContent = `ASI Livello ${state.level}: +${getAsiCount() * 2}`;
  document.getElementById('levelSummaryHint').textContent =
    `${ed.profLabel}: +${ed.profByLevel(state.level)} • ASI ottenuti: ${getAsiCount()} • ${ed.note}`;

  const grid = document.getElementById('statsEditorGrid');
  grid.innerHTML = STATS.map(s => {
    const base = state.baseStats[s.key];
    const rBon = raceBonuses[s.key] || 0;
    const aBon = asiBonuses[s.key] || 0;
    const tot = final[s.key];
    return `
      <div class="stat-box">
        <h4>${s.short}</h4>
        <div class="stat-final">${tot}</div>
        <span class="stat-mod">${fmtSign(calcMod(tot))}</span>
        <div class="stat-controls">
          <button class="btn-mini" data-stat="${s.key}" data-delta="-1">-</button>
          <span>${base}</span>
          <button class="btn-mini" data-stat="${s.key}" data-delta="1">+</button>
        </div>
        <div class="stat-breakdown">Base ${base}${rBon ? ` +${rBon}R` : ''}${aBon ? ` +${aBon}L` : ''}</div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.btn-mini').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.stat;
      const d = Number(btn.dataset.delta);
      const next = state.baseStats[k] + d;
      const maxBase = state.edition === '3.5e' ? 18 : 15;
      if (next < 8 || next > maxBase) return;
      state.baseStats[k] = next;
      state.presetId = 'custom';
      saveAndRender();
    });
  });
}

function renderSheet() {
  const ed = getEdition();
  const cls = getClass();
  const race = getRace();
  const { final } = getFinalStats();
  const abCol = document.getElementById('classicAbilitiesCol');
  if (abCol) {
    abCol.innerHTML = STATS.map(s => {
      const score = final[s.key];
      return `
        <div class="ability-box">
          <div class="ab-name">${s.short}</div>
          <div class="ab-mod">${fmtSign(calcMod(score))}</div>
          <span class="ab-score">${score}</span>
        </div>`;
    }).join('');
  }
  const prof = ed.profByLevel(state.level);
  const maxHp = calcMaxHP(final);
  if (state.currentHp === null || state.currentHp > maxHp) state.currentHp = maxHp;

  document.getElementById('sheetCharTitle').textContent = state.name || 'Eroe Senza Nome';
  document.getElementById('sheetCharMeta').textContent =
  `${race.name} • ${cls.name}${state.level >= 3 && state.subclass ? ' — ' + state.subclass : ''} • Livello ${state.level} • ${ed.name}`;

  // Stima CA intelligente in base alla classe
  const dexMod = calcMod(final.DEX);
  let ac = 10 + dexMod, acDesc = '10 + DES';
  if (['fighter', 'paladin'].includes(state.classId)) { ac = 18; acDesc = 'Armatura Pesante (18)'; }
  else if (state.classId === 'cleric') { ac = 15 + Math.min(2, dexMod) + 2; acDesc = 'Media + DES(max 2) + Scudo'; }
  else if (state.classId === 'barbarian') { ac = 10 + dexMod + calcMod(final.CON); acDesc = 'Difesa Senza Armatura'; }
  else if (state.classId === 'wizard') { ac = 13 + dexMod; acDesc = 'Armatura Magica (13 + DES)'; }
  else { ac = 12 + dexMod; acDesc = 'Cuoio Borchiato (12 + DES)'; }

  document.getElementById('kpiAC').textContent = ac;
  document.getElementById('kpiACFormula').textContent = acDesc;
  document.getElementById('kpiHP').textContent = `${state.currentHp} / ${maxHp}`;
  document.getElementById('kpiHitDie').textContent = `Dado Vita: ${state.level}d${cls.hitDie}`;
  document.getElementById('kpiProfLabel').textContent = ed.profLabel;
  document.getElementById('kpiProf').textContent = `+${prof}`;
  document.getElementById('kpiInit').textContent = `Iniziativa: ${fmtSign(dexMod)}`;

  if (cls.spellStat) {
    const sMod = calcMod(final[cls.spellStat]);
    document.getElementById('kpiSpellDC').textContent = `CD ${8 + prof + sMod}`;
    document.getElementById('kpiSpellAtk').textContent = `Attacco Magico: ${fmtSign(prof + sMod)} (${cls.spellStat})`;
  } else {
    document.getElementById('kpiSpellDC').textContent = 'Marziale';
    document.getElementById('kpiSpellAtk').textContent = `Attacco Arma: ${fmtSign(prof + Math.max(calcMod(final.STR), dexMod))}`;
  }

  // Tiri Salvezza adattati all'edizione
  const summaryEl = document.getElementById('sheetStatsSummary');
  if (ed.savesMode === 'three') {
    document.getElementById('savesSectionTitle').textContent = 'Tiri Salvezza (3.5e)';
    const fort = Math.floor(state.level / 2) + 2 + calcMod(final.CON);
    const ref = Math.floor(state.level / 3) + calcMod(final.DEX);
    const will = Math.floor(state.level / 2) + 2 + calcMod(final.WIS);
    summaryEl.innerHTML = `
      <div class="sheet-stat-row"><strong>Tempra (COS)</strong><span>${fmtSign(fort)}</span></div>
      <div class="sheet-stat-row"><strong>Riflessi (DES)</strong><span>${fmtSign(ref)}</span></div>
      <div class="sheet-stat-row"><strong>Volontà (SAG)</strong><span>${fmtSign(will)}</span></div>`;
  } else {
    document.getElementById('savesSectionTitle').textContent = ed.savesMode === 'defenses' ? 'Caratteristiche & Difese (4e)' : 'Caratteristiche & Tiri Salvezza';
    summaryEl.innerHTML = STATS.map(s => {
      const mod = calcMod(final[s.key]);
      const isProf = cls.saves.includes(s.key);
      const saveVal = mod + (isProf ? prof : 0);
      return `
        <div class="sheet-stat-row">
          <span><strong>${s.label}</strong> (${final[s.key]})</span>
          <span>Mod: <strong>${fmtSign(mod)}</strong> • TS: <strong>${fmtSign(saveVal)}</strong> ${isProf ? '★' : ''}</span>
        </div>`;
    }).join('');
  }

  document.getElementById('sheetSpeed').textContent = `${race.speed}m`;
  document.getElementById('sheetTraitsDisplay').textContent = `Tratti ${race.name}: ${race.traits}`;
  document.getElementById('chkConcentration').checked = state.concentration;
  document.getElementById('chkInspiration').checked = state.inspiration;
  document.getElementById('charNotes').value = state.notes;

  // Condizioni
  const condWrap = document.getElementById('conditionsWrap');
  condWrap.innerHTML = CONDITIONS.map(c => `
    <button class="cond-chip ${state.conditions.includes(c.id) ? 'active' : ''}" data-cond="${c.id}" title="${c.tip}">
      ${c.name}
    </button>
  `).join('');
  condWrap.querySelectorAll('.cond-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cond;
      state.conditions = state.conditions.includes(id)
        ? state.conditions.filter(x => x !== id)
        : [...state.conditions, id];
      saveAndRender();
    });
  });
}

function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;
  const is35 = state.edition === '3.5e';
  const list = is35 ? SKILLS_35E : SKILLS_5E;
  const { final } = getFinalStats();
  const prof = getEdition().profByLevel(state.level);
  if (!state.skills) state.skills = {};

  document.getElementById('skillsSectionTitle').textContent =
    is35 ? 'Abilità 3.5e (Gradi + Caratteristica)' : 'Abilità (Skills)';

  const visible = showOnlyActiveSkills
    ? list.filter(sk => (state.skills[sk.id] || 0) > 0)
    : list;

  if (!visible.length) {
    grid.innerHTML = `<p class="muted">Nessuna abilità selezionata. Premi "Mostra: Tutte" per attivarne.</p>`;
    return;
  }

  grid.innerHTML = visible.map(sk => {
    const val = state.skills[sk.id] || 0;
    const mod = calcMod(final[sk.stat]);
    const total = is35 ? (mod + val) : (mod + (val * prof));
    const statShort = STATS.find(s => s.key === sk.stat)?.short || sk.stat;

    const controls = is35
      ? `<button class="btn-mini" data-sk-rank="${sk.id}" data-delta="-1">-</button>
         <span class="skill-rank-val" title="Gradi">${val}</span>
         <button class="btn-mini" data-sk-rank="${sk.id}" data-delta="1">+</button>`
      : `<button class="skill-prof-btn prof-${val}" data-sk-cycle="${sk.id}" title="Cicla Competenza">
           ${val === 0 ? '○' : val === 1 ? '★' : '★★'}
         </button>`;

    return `
      <div class="skill-row ${val > 0 ? 'active-skill' : ''}">
        <div class="skill-left">
          ${controls}
          <span class="skill-name">${sk.name}<span class="skill-stat-tag">(${statShort})</span></span>
        </div>
        <div class="skill-right">
          <span class="skill-total">${fmtSign(total)}</span>
          <button class="btn-mini" data-sk-roll="${sk.name}" data-sk-tot="${total}" title="Tira d20">🎲</button>
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('[data-sk-cycle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.skCycle;
      state.skills[id] = ((state.skills[id] || 0) + 1) % 3;
      saveAndRender();
    });
  });

  grid.querySelectorAll('[data-sk-rank]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.skRank;
      const d = Number(btn.dataset.delta);
      state.skills[id] = Math.max(0, Math.min(state.level + 3, (state.skills[id] || 0) + d));
      saveAndRender();
    });
  });

  grid.querySelectorAll('[data-sk-roll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d20 = Math.floor(Math.random() * 20) + 1;
      const tot = Number(btn.dataset.skTot);
      const banner = document.getElementById('skillRollBanner');
      banner.classList.remove('hidden');
      banner.innerHTML = `🎲 <strong>${btn.dataset.skRoll}:</strong> d20 (<strong>${d20}</strong>) ${fmtSign(tot)} = <strong style="color:var(--gold); font-size:1.1rem;">${d20 + tot}</strong>`;
    });
  });
}

function renderInventory() {
  const listEl = document.getElementById('inventoryList');
  if (!listEl) return;

  const gearSel = document.getElementById('invCatalogSelect');
if (gearSel && gearSel.options.length <= 1 && typeof GEAR_CATALOG !== 'undefined') {
  GEAR_CATALOG.forEach((g, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = `${g.name} (${g.weight} kg)`;
    gearSel.appendChild(opt);
  });
}

  if (!state.coins) state.coins = { pp: 0, gp: 0, sp: 0, cp: 0 };
  if (!Array.isArray(state.inventory)) state.inventory = [];

  document.getElementById('coinPP').value = state.coins.pp || 0;
  document.getElementById('coinGP').value = state.coins.gp || 0;
  document.getElementById('coinSP').value = state.coins.sp || 0;
  document.getElementById('coinCP').value = state.coins.cp || 0;

  const { final } = getFinalStats();
  const maxCarry = Math.round(final.STR * 7.5);
  const totalWeight = state.inventory.reduce((sum, it) => sum + ((Number(it.qty) || 0) * (Number(it.weight) || 0)), 0);

  const badge = document.getElementById('carryWeightBadge');
  badge.textContent = `${totalWeight.toFixed(1)} kg / ${maxCarry} kg`;
  badge.classList.toggle('overweight', totalWeight > maxCarry);

  if (!state.inventory.length) {
    listEl.innerHTML = `<p class="muted">Lo zaino è vuoto. Aggiungi armi, pozioni, pergamene o oggetti qui sopra.</p>`;
    return;
  }

  listEl.innerHTML = state.inventory.map(it => {
    const subW = ((Number(it.qty) || 0) * (Number(it.weight) || 0)).toFixed(1);
    return `
      <div class="inv-row">
        <div class="inv-info">
          <strong>${it.name}</strong>
          ${it.note ? `<small>${it.note}</small>` : ''}
        </div>
        <div class="inv-controls">
          <span class="inv-weight-tag">${subW} kg</span>
          <button class="btn-mini" data-inv-qty="${it.id}" data-delta="-1">-</button>
          <span class="skill-rank-val">x${it.qty}</span>
          <button class="btn-mini" data-inv-qty="${it.id}" data-delta="1">+</button>
          <button class="btn-mini" data-inv-del="${it.id}" title="Rimuovi">🗑️</button>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('[data-inv-qty]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = state.inventory.find(x => x.id === btn.dataset.invQty);
      if (!item) return;
      item.qty = Math.max(0, (Number(item.qty) || 0) + Number(btn.dataset.delta));
      saveAndRender();
    });
  });

  listEl.querySelectorAll('[data-inv-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.inventory = state.inventory.filter(x => x.id !== btn.dataset.invDel);
      saveAndRender();
    });
  });
}

function renderFeats() {
  const classListEl = document.getElementById('classFeaturesList');
  const featsListEl = document.getElementById('featsList');
  if (!classListEl || !featsListEl) return;

// Popola il menu a tendina dei suggerimenti una sola volta
  const sel = document.getElementById('featPresetSelect');
  if (sel && sel.options.length <= 1) {
    COMMON_FEATS.forEach((f, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = f.name;
      sel.appendChild(opt);
    });
  }
  
  // 1. Privilegi di classe fino al livello attuale (+ prossimo sblocco)
  const allClsFeats = CLASS_FEATURES[state.classId] || [];
  const unlocked = allClsFeats.filter(f => f.lvl <= state.level);
  const nextLocked = allClsFeats.find(f => f.lvl > state.level);

  let clsHtml = unlocked.map(f => `
    <div class="feature-item">
      <div class="inv-info">
        <strong><span class="feat-badge-lvl">Liv. ${f.lvl}</span>${f.name}</strong>
        <small>${f.desc}</small>
      </div>
    </div>`).join('');

  if (nextLocked) {
    clsHtml += `
      <div class="feature-item locked-feature">
        <div class="inv-info">
          <strong><span class="feat-badge-lvl">Prossimo: Liv. ${nextLocked.lvl}</span>🔒 ${nextLocked.name}</strong>
          <small>${nextLocked.desc}</small>
        </div>
      </div>`;
  }
  classListEl.innerHTML = clsHtml || `<p class="muted">Nessun privilegio predefinito per questa classe.</p>`;

  // 2. Talenti scelti dal giocatore
  if (!Array.isArray(state.feats)) state.feats = [];
  if (!state.feats.length) {
    featsListEl.innerHTML = `<p class="muted">Nessun talento aggiunto. Scegli dai suggerimenti o scrivine uno sopra.</p>`;
    return;
  }

  featsListEl.innerHTML = state.feats.map(f => `
    <div class="feature-item">
      <div class="inv-info">
        <strong>⭐ ${f.name}</strong>
        ${f.desc ? `<small>${f.desc}</small>` : ''}
      </div>
      <button class="btn-mini" data-feat-del="${f.id}" title="Rimuovi">🗑️</button>
    </div>`).join('');

  featsListEl.querySelectorAll('[data-feat-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.feats = state.feats.filter(x => x.id !== btn.dataset.featDel);
      saveAndRender();
    });
  });
}

function renderCombatAndBio() {
  const atkEl = document.getElementById('attacksList');
  const ammoEl = document.getElementById('ammoList');
  if (!atkEl || !ammoEl) return;

  if (!Array.isArray(state.attacks)) state.attacks = [];
  if (!Array.isArray(state.ammo)) state.ammo = [];
  if (!state.xp) state.xp = { current: 0, next: 300 };
  if (!state.bio) state.bio = { alignment: '', deity: '', languages: '', appearance: '' };

  // 1. Lista Attacchi
  if (!state.attacks.length) {
    atkEl.innerHTML = `<p class="muted">Nessun attacco salvato. Aggiungi le tue armi o incantesimi d'attacco qui sopra.</p>`;
  } else {
    atkEl.innerHTML = state.attacks.map(a => `
      <div class="feature-item">
        <div class="inv-info">
          <strong><span class="atk-pill-bonus">${fmtSign(Number(a.bonus) || 0)}</span>${a.name}</strong>
          ${a.dmg ? `<small>Danno: ${a.dmg}</small>` : ''}
        </div>
        <div class="inv-controls">
          <button class="btn-mini" data-atk-roll="${a.name}" data-atk-bonus="${a.bonus}" data-atk-dmg="${a.dmg || ''}" title="Tira per colpire">🎲</button>
          <button class="btn-mini" data-atk-del="${a.id}" title="Rimuovi">🗑️</button>
        </div>
      </div>`).join('');

    atkEl.querySelectorAll('[data-atk-roll]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d20 = Math.floor(Math.random() * 20) + 1;
        const bonus = Number(btn.dataset.atkBonus) || 0;
        const dmg = btn.dataset.atkDmg ? ` • Danno: <strong>${btn.dataset.atkDmg}</strong>` : '';
        const tag = d20 === 20 ? ' 🔥 CRITICO NATURALE!' : d20 === 1 ? ' 💀 FALLIMENTO CRITICO!' : '';
        const banner = document.getElementById('atkRollBanner');
        banner.classList.remove('hidden');
        banner.innerHTML = `⚔️ <strong>${btn.dataset.atkRoll}:</strong> d20 (<strong>${d20}</strong>) ${fmtSign(bonus)} = <strong style="color:var(--gold); font-size:1.1rem;">${d20 + bonus}</strong>${tag}${dmg}`;
      });
    });

    atkEl.querySelectorAll('[data-atk-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.attacks = state.attacks.filter(x => x.id !== btn.dataset.atkDel);
        saveAndRender();
      });
    });
  }

  // 2. Lista Munizioni
  if (!state.ammo.length) {
    ammoEl.innerHTML = `<p class="muted">Nessuna munizione o carica tracciata.</p>`;
  } else {
    ammoEl.innerHTML = state.ammo.map(m => `
      <div class="feature-item">
        <div class="inv-info"><strong>${m.name}</strong></div>
        <div class="inv-controls">
          <button class="btn-mini" data-ammo-qty="${m.id}" data-delta="-1">-</button>
          <span class="skill-rank-val">x${m.qty}</span>
          <button class="btn-mini" data-ammo-qty="${m.id}" data-delta="1">+</button>
          <button class="btn-mini" data-ammo-del="${m.id}" title="Rimuovi">🗑️</button>
        </div>
      </div>`).join('');

    ammoEl.querySelectorAll('[data-ammo-qty]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = state.ammo.find(x => x.id === btn.dataset.ammoQty);
        if (!item) return;
        item.qty = Math.max(0, (Number(item.qty) || 0) + Number(btn.dataset.delta));
        saveAndRender();
      });
    });

    ammoEl.querySelectorAll('[data-ammo-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.ammo = state.ammo.filter(x => x.id !== btn.dataset.ammoDel);
        saveAndRender();
      });
    });
  }

  // 3. Barra XP & Bio
  const cur = Math.max(0, Number(state.xp.current) || 0);
  const nxt = Math.max(1, Number(state.xp.next) || 300);
  const pct = Math.min(100, Math.round((cur / nxt) * 100));

  document.getElementById('xpCurrent').value = cur;
  document.getElementById('xpNext').value = nxt;
  document.getElementById('xpBarFill').style.width = `${pct}%`;
  document.getElementById('xpPercentBadge').textContent = `${pct}%`;

  document.getElementById('bioAlignment').value = state.bio.alignment || '';
  document.getElementById('bioDeity').value = state.bio.deity || '';
  document.getElementById('bioLanguages').value = state.bio.languages || '';
  document.getElementById('bioAppearance').value = state.bio.appearance || '';
}

function getAutoResistances() {
  const is35 = state.edition === '3.5e';
  const r = state.raceId;
  const c = state.classId;
  const lvl = Number(state.level) || 1;
  const auto = {};
  const sources = [];

  // 1. Resistenze da Razza
  if (r === 'dwarf') {
    auto.poison = is35 ? '+2 TS' : 'Res';
    sources.push(`Nano (Veleno: ${auto.poison})`);
  } else if (r === 'tiefling') {
    if (is35) {
      auto.fire = '5'; auto.cold = '5'; auto.elec = '5';
      sources.push('Tiefling (Fuoco/Freddo/Elettr. 5)');
    } else {
      auto.fire = 'Res';
      sources.push('Tiefling (Fuoco: Res)');
    }
  } else if (r === 'dragonborn') {
    auto.fire = is35 ? '5' : 'Res';
    sources.push(`Dragonide (Elemento: ${auto.fire})`);
  }

  // 2. Resistenze da Classe & Livello
  if (c === 'barbarian') {
    if (is35 && lvl >= 7) {
      const drVal = Math.floor((lvl - 4) / 3);
      auto.dr = `${drVal}/-`;
      sources.push(`Barbaro Liv.${lvl} (RD ${auto.dr})`);
    } else if (!is35) {
      auto.dr = 'Ira: Res Fisico';
      sources.push('Barbaro (In Ira: Res danni fisici)');
    }
  }

  if (c === 'monk') {
    if (is35 && lvl >= 11) {
      auto.poison = 'Imm';
      sources.push('Monaco Liv.11+ (Imm. Veleno)');
    } else if (!is35 && lvl >= 10) {
      auto.poison = 'Imm';
      sources.push('Monaco Liv.10+ (Imm. Veleno)');
    }
    if (is35 && lvl >= 13) {
      auto.sr = String(lvl + 10);
      sources.push(`Monaco Liv.${lvl} (RI ${auto.sr})`);
    }
  }

  if (c === 'druid' && is35 && lvl >= 9) {
    auto.poison = 'Imm';
    sources.push('Druido Liv.9+ (Imm. Veleno)');
  }

  return { auto, sources };
}

function renderResistances() {
  if (!state.resistances) {
    state.resistances = { fire: '', cold: '', acid: '', elec: '', sonic: '', poison: '', sr: '', dr: '' };
  }

  const { auto, sources } = getAutoResistances();
  const banner = document.getElementById('autoResBanner');
  if (banner) {
    if (sources.length) {
      banner.classList.remove('hidden');
      banner.innerHTML = `🛡️ <strong>Base automatica (${state.edition}):</strong> ${sources.join(' • ')}. <small>Usa i campi sotto per anelli, pozioni o bonus extra.</small>`;
    } else {
      banner.classList.add('hidden');
    }
  }

  const map = [
    ['resFire', 'fire'], ['resCold', 'cold'], ['resAcid', 'acid'], ['resElec', 'elec'],
    ['resSonic', 'sonic'], ['resPoison', 'poison'], ['resSR', 'sr'], ['resDR', 'dr']
  ];

  map.forEach(([id, key]) => {
    const input = document.getElementById(id);
    if (!input) return;
    const box = input.closest('.res-box');
    const baseVal = auto[key] || '';

    // Rimuove eventuale vecchio badge prima di rigenerarlo
    box.querySelector('.res-auto-tag')?.remove();
    box.classList.toggle('has-auto', Boolean(baseVal));

    if (baseVal) {
      const tag = document.createElement('div');
      tag.className = 'res-auto-tag';
      tag.textContent = `Base: ${baseVal}`;
      input.before(tag);
      input.placeholder = '+ Extra (es. Anello)';
    } else {
      input.placeholder = key === 'dr' ? '-' : '0';
    }

    input.value = state.resistances[key] || '';
  });
}

function renderGrimoire() {
  const listEl = document.getElementById('grimoireList');
  if (!listEl) return;
  const spSel = document.getElementById('grimCatalogSelect');
if (spSel && typeof SPELL_CATALOG !== 'undefined') {
  const classSpells = SPELL_CATALOG.filter(s => s.classes.includes(state.classId));
  const pool = classSpells.length ? classSpells : SPELL_CATALOG;
  spSel.innerHTML = `<option value="">📖 Scegli magia (${classSpells.length ? getClass().name : 'Tutte'})...</option>` +
    pool.map(s => {
      const realIdx = SPELL_CATALOG.indexOf(s);
      return `<option value="${realIdx}">[Liv. ${s.lvl}] ${s.name}</option>`;
    }).join('');
}
  if (!Array.isArray(state.grimoire)) state.grimoire = [];

  document.getElementById('btnGrimPrepared')?.classList.toggle('active-tab-btn', grimoireViewMode === 'prepared');
  document.getElementById('btnGrimAll')?.classList.toggle('active-tab-btn', grimoireViewMode === 'all');

  const items = grimoireViewMode === 'prepared'
    ? state.grimoire.filter(sp => sp.prepared || sp.lvl === 0)
    : state.grimoire;

  if (!items.length) {
    listEl.innerHTML = grimoireViewMode === 'prepared'
      ? `<p class="muted">Nessuna magia preparata. Passa a <strong>📚 Grimorio</strong> per aggiungerne e attivare la stella ⭐.</p>`
      : `<p class="muted">Il grimorio è vuoto. Aggiungi qui sopra le magie che conosci.</p>`;
    return;
  }

  const sorted = [...items].sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name));
  let html = '';
  let lastLvl = -1;

  sorted.forEach(sp => {
    if (sp.lvl !== lastLvl) {
      lastLvl = sp.lvl;
      html += `<div class="grim-lvl-header">${sp.lvl === 0 ? 'Trucchetti (Liv. 0)' : `Incantesimi di ${sp.lvl}° Livello`}</div>`;
    }
    const prepClass = sp.prepared ? 'is-prep' : '';
    const castBtn = sp.lvl > 0
      ? `<button class="btn-mini" data-grim-cast="${sp.id}" title="Lancia (consuma 1 slot)">⚡</button>`
      : '';
    html += `
      <div class="feature-item">
        <div class="inv-info">
          <strong>${sp.name}</strong>
          ${sp.note ? `<small>${sp.note}</small>` : ''}
        </div>
        <div class="inv-controls">
          ${castBtn}
          <button class="btn-mini btn-prep-toggle ${prepClass}" data-grim-prep="${sp.id}" title="Prepara / Togli">${sp.prepared ? '★' : '☆'}</button>
          <button class="btn-mini" data-grim-del="${sp.id}" title="Rimuovi">🗑️</button>
        </div>
      </div>`;
  });

  listEl.innerHTML = html;

  listEl.querySelectorAll('[data-grim-prep]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sp = state.grimoire.find(x => x.id === btn.dataset.grimPrep);
      if (!sp) return;
      sp.prepared = !sp.prepared;
      saveAndRender();
    });
  });

  listEl.querySelectorAll('[data-grim-cast]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sp = state.grimoire.find(x => x.id === btn.dataset.grimCast);
      if (!sp) return;
      const slots = getSpellSlots();
      const slotObj = slots.find(s => s.level === sp.lvl) || slots.find(s => s.pact);
      const banner = document.getElementById('spellCastBanner');
      banner.classList.remove('hidden');

      if (!slotObj) {
        banner.innerHTML = `⚠️ Nessuno slot di livello ${sp.lvl}° disponibile per <strong>${sp.name}</strong>.`;
        return;
      }
      const used = state.usedSlots[slotObj.level] || 0;
      if (used >= slotObj.total) {
        banner.innerHTML = `❌ Slot di livello ${slotObj.level}° esauriti! Fai un Riposo per ricaricarli.`;
        return;
      }
      state.usedSlots[slotObj.level] = used + 1;
      banner.innerHTML = `✨ Hai lanciato <strong>${sp.name}</strong>! (Slot Liv. ${slotObj.level}°: ${used + 1}/${slotObj.total} usati)`;
      saveAndRender();
    });
  });

  listEl.querySelectorAll('[data-grim-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.grimoire = state.grimoire.filter(x => x.id !== btn.dataset.grimDel);
      saveAndRender();
    });
  });
}

function renderSpellsAndGear() {
  const slots = getSpellSlots();
  const slotsEl = document.getElementById('spellSlotsContainer');

  if (!slots.length) {
    slotsEl.innerHTML = `<p class="muted">Questa classe a livello ${state.level} non utilizza slot incantesimo.</p>`;
  } else {
    slotsEl.innerHTML = slots.map(sl => {
      const used = state.usedSlots[sl.level] || 0;
      const orbs = Array.from({ length: sl.total }, (_, i) =>
        `<span class="orb ${i < used ? 'used' : ''}" data-slvl="${sl.level}" data-idx="${i}"></span>`
      ).join('');
      return `
        <div class="slot-row">
          <strong>${sl.pact ? `Slot Patto (Liv. ${sl.level})` : `Livello ${sl.level}°`}</strong>
          <div class="slot-orbs">${orbs}</div>
        </div>`;
    }).join('');

    slotsEl.querySelectorAll('.orb').forEach(orb => {
      orb.addEventListener('click', () => {
        const lvl = Number(orb.dataset.slvl);
        const idx = Number(orb.dataset.idx);
        const curr = state.usedSlots[lvl] || 0;
        state.usedSlots[lvl] = idx < curr ? idx : idx + 1;
        saveAndRender();
      });
    });
  }

  const ps = getPlaystyle();
  document.getElementById('recommendedGearContainer').innerHTML =
    `<ul class="compact-list">${ps.gear.map(g => `<li>${g}</li>`).join('')}</ul>`;

  const maxSpellLvl = slots.length ? Math.max(...slots.map(s => s.level)) : 0;
  document.getElementById('recommendedSpellsContainer').innerHTML = ps.spells.map(sp => {
    const locked = sp.lvl > maxSpellLvl && sp.lvl > 0;
    return `
      <div class="spell-card" style="opacity:${locked ? 0.55 : 1}">
        <div class="spell-meta">${sp.lvl === 0 ? 'Trucchetto / Abilità' : `Incantesimo Liv. ${sp.lvl}`} ${locked ? '(Sbloccato a livello più alto)' : '✓ Disponibile'}</div>
        <h4>${sp.name}</h4>
        <p class="muted">${sp.why}</p>
      </div>`;
  }).join('');
}

// --- CALCOLATORE VERIFICA TIRO ---
function computeRoll() {
  const d20 = Number(document.getElementById('calcD20').value) || 1;
  const statKey = document.getElementById('calcStat').value;
  const profMult = Number(document.getElementById('calcProfMode').value);
  const misc = Number(document.getElementById('calcMiscBonus').value) || 0;
  const dc = Number(document.getElementById('calcDC').value);

  const { final } = getFinalStats();
  const statMod = calcMod(final[statKey]);
  const prof = Math.floor(getEdition().profByLevel(state.level) * profMult);
  const total = d20 + statMod + prof + misc;

  let special = '';
  if (d20 === 20) special = '<p class="verdict-pass">🌟 20 NATURALE! Successo Critico sugli attacchi.</p>';
  else if (d20 === 1) special = '<p class="verdict-fail">💀 1 NATURALE! Fallimento automatico sugli attacchi.</p>';

  let verdict = '';
  if (dc > 0) {
    verdict = total >= dc
      ? `<p class="verdict-pass">✅ SUPERATO (Totale ${total} ≥ CD/CA ${dc})</p>`
      : `<p class="verdict-fail">❌ FALLITO (Totale ${total} < CD/CA ${dc})</p>`;
  }

  document.getElementById('calcOutput').innerHTML = `
    <div class="big-total">${total}</div>
    <div class="calc-formula">d20 (${d20}) ${fmtSign(statMod)} [${statKey}] ${prof ? fmtSign(prof) + ' [Comp]' : ''} ${misc ? fmtSign(misc) + ' [Extra]' : ''} = ${total}</div>
    ${special}
    ${verdict}
  `;
}

// --- SALVATAGGIO & JSON ---
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { state = { ...state, ...JSON.parse(raw) }; } catch {}
  }
}

function saveAndRender() {
  saveState();
  populatePlaystyles();
  renderPresets();
  renderStatsEditor();
  renderSheet();
  renderSkills();
  renderInventory();
  renderFeats();
  renderCombatAndBio();
  renderResistances();
  renderGrimoire();
  renderSpellsAndGear();
}

// --- EVENTI ---
function bindEvents() {
  // Navigazione Tab
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  document.getElementById('editionSelect').addEventListener('change', e => {
    state.edition = e.target.value;
    const presets = buildPresets();
    state.baseStats = { ...presets.balanced.stats };
    state.presetId = 'balanced';
    saveAndRender();
  });

  document.getElementById('charName').addEventListener('input', e => {
    state.name = e.target.value;
    saveState();
    renderSheet();
  });

  document.getElementById('charLevel').addEventListener('change', e => {
    state.level = Math.min(20, Math.max(1, Number(e.target.value) || 1));
    e.target.value = state.level;
    state.currentHp = null;
    saveAndRender();
  });

  document.getElementById('raceSelect').addEventListener('change', e => {
    state.raceId = e.target.value;
    state.currentHp = null;
    saveAndRender();
  });

  document.getElementById('classSelect').addEventListener('change', e => {
    state.classId = e.target.value;
    state.playstyleId = Object.keys(CLASSES[state.classId].playstyles)[0];
    const presets = buildPresets();
    state.baseStats = { ...presets.balanced.stats };
    state.presetId = 'balanced';
    state.currentHp = null;
    state.usedSlots = {};
    saveAndRender();
  });

  document.getElementById('playstyleSelect').addEventListener('change', e => {
    state.playstyleId = e.target.value;
    const presets = buildPresets();
    state.baseStats = { ...presets.balanced.stats };
    state.presetId = 'balanced';
    saveAndRender();
  });

  // Razza Personalizzata
  document.getElementById('btnToggleCustomRace').addEventListener('click', () => {
    document.getElementById('customRacePanel').classList.toggle('hidden');
  });

  document.getElementById('btnSaveCustomRace').addEventListener('click', () => {
    const name = document.getElementById('customRaceName').value.trim() || 'Razza Personalizzata';
    const b1 = document.getElementById('customRaceBonus1').value;
    const b2 = document.getElementById('customRaceBonus2').value;
    const bonuses = {};
    bonuses[b1] = (bonuses[b1] || 0) + 2;
    bonuses[b2] = (bonuses[b2] || 0) + 1;

    state.customRace = {
      id: 'custom',
      name,
      speed: Number(document.getElementById('customRaceSpeed').value) || 9,
      bonuses,
      traits: document.getElementById('customRaceTraits').value.trim() || 'Tratti personalizzati.'
    };
    state.raceId = 'custom';
    populateStaticSelects();
    document.getElementById('customRacePanel').classList.add('hidden');
    saveAndRender();
  });

  // HP & Riposi
  document.getElementById('btnHpMinus').addEventListener('click', () => {
    state.currentHp = Math.max(0, (state.currentHp ?? 0) - 1);
    saveAndRender();
  });
  document.getElementById('btnHpPlus').addEventListener('click', () => {
    const maxHp = calcMaxHP(getFinalStats().final);
    state.currentHp = Math.min(maxHp, (state.currentHp ?? 0) + 1);
    saveAndRender();
  });
  document.getElementById('btnShortRest').addEventListener('click', e => {
    if (getClass().casterType === 'pact') state.usedSlots = {};
    const maxHp = calcMaxHP(getFinalStats().final);
    const oldHp = state.currentHp ?? maxHp;
    const heal = Math.ceil(getClass().hitDie / 2);
    state.currentHp = Math.min(maxHp, oldHp + heal);
    const gained = state.currentHp - oldHp;
    saveAndRender();

    const btn = e.currentTarget;
    const orig = btn.textContent;
    btn.textContent = gained > 0 ? `✅ +${gained} PF!` : '✅ PF già al max!';
    setTimeout(() => { btn.textContent = orig; }, 1800);
  });

  document.getElementById('btnLongRest').addEventListener('click', e => {
    state.currentHp = calcMaxHP(getFinalStats().final);
    state.usedSlots = {};
    state.conditions = [];
    saveAndRender();

    const btn = e.currentTarget;
    const orig = btn.textContent;
    btn.textContent = '✅ Tutto ripristinato!';
    setTimeout(() => { btn.textContent = orig; }, 1800);
  });

  document.getElementById('chkConcentration').addEventListener('change', e => {
    state.concentration = e.target.checked; saveState();
  });
  document.getElementById('chkInspiration').addEventListener('change', e => {
    state.inspiration = e.target.checked; saveState();
  });
  document.getElementById('charNotes').addEventListener('input', e => {
    state.notes = e.target.value; saveState();
  });

  // Calcolatore
  document.getElementById('btnRollD20').addEventListener('click', () => {
    document.getElementById('calcD20').value = Math.floor(Math.random() * 20) + 1;
    computeRoll();
  });
  document.getElementById('btnComputeRoll').addEventListener('click', computeRoll);

  // Export / Import JSON
  document.getElementById('btnExportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.name || 'personaggio').toLowerCase().replace(/\s+/g, '_')}_liv${state.level}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('importJsonInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        state = { ...state, ...imported };
        syncInputsFromState();
        populateStaticSelects();
        saveAndRender();
        alert(`Personaggio "${state.name}" caricato con successo!`);
      } catch {
        alert('File JSON non valido.');
      }
    };
    reader.readAsText(file);
  });

  // Modali Info (?)
  document.querySelectorAll('[data-info]').forEach(btn => {
    btn.addEventListener('click', () => {
      const guide = INFO_GUIDES[btn.dataset.info];
      if (!guide) return;
      document.getElementById('infoModalTitle').textContent = guide.title;
      document.getElementById('infoModalBody').innerHTML = guide.html;
      document.getElementById('infoModal').classList.remove('hidden');
    });
  });

  document.getElementById('btnCloseModal').addEventListener('click', () => {
    document.getElementById('infoModal').classList.add('hidden');
  });
  document.getElementById('infoModal').addEventListener('click', e => {
    if (e.target.id === 'infoModal') e.target.classList.add('hidden');
  });
  document.getElementById('subclassSelect')?.addEventListener('change', e => {
  state.subclass = e.target.value;
  saveAndRender();
});
document.getElementById('btnPrintPdf')?.addEventListener('click', () => {
  window.print();
});
  document.getElementById('btnFilterSkills')?.addEventListener('click', e => {
  showOnlyActiveSkills = !showOnlyActiveSkills;
  e.currentTarget.textContent = showOnlyActiveSkills ? 'Mostra: Solo Attive' : 'Mostra: Tutte';
  renderSkills();
});
  ['PP', 'GP', 'SP', 'CP'].forEach(code => {
  document.getElementById('coin' + code)?.addEventListener('input', e => {
    if (!state.coins) state.coins = { pp: 0, gp: 0, sp: 0, cp: 0 };
    state.coins[code.toLowerCase()] = Math.max(0, Number(e.target.value) || 0);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  });
});

document.getElementById('btnAddInvItem')?.addEventListener('click', () => {
  const nameEl = document.getElementById('invItemName');
  const name = nameEl.value.trim();
  if (!name) return;
  if (!Array.isArray(state.inventory)) state.inventory = [];
  state.inventory.push({
    id: 'item_' + Date.now(),
    name,
    qty: Math.max(1, Number(document.getElementById('invItemQty').value) || 1),
    weight: Math.max(0, Number(document.getElementById('invItemWeight').value) || 0),
    note: document.getElementById('invItemNote').value.trim()
  });
  nameEl.value = '';
  document.getElementById('invItemNote').value = '';
  saveAndRender();
});
  document.getElementById('featPresetSelect')?.addEventListener('change', e => {
    const idx = e.target.value;
    if (idx === '') return;
    const preset = COMMON_FEATS[Number(idx)];
    if (preset) {
      document.getElementById('featNameInput').value = preset.name;
      document.getElementById('featDescInput').value = preset.desc;
    }
    e.target.value = '';
  });

document.getElementById('btnAddFeat')?.addEventListener('click', () => {
  const nameEl = document.getElementById('featNameInput');
  const descEl = document.getElementById('featDescInput');
  const name = nameEl.value.trim();
  if (!name) return;
  if (!Array.isArray(state.feats)) state.feats = [];
  state.feats.push({ id: 'feat_' + Date.now(), name, desc: descEl.value.trim() });
  nameEl.value = '';
  descEl.value = '';
  saveAndRender();
});
  document.getElementById('btnAddAtk')?.addEventListener('click', () => {
  const nameEl = document.getElementById('atkNameInput');
  const name = nameEl.value.trim();
  if (!name) return;
  if (!Array.isArray(state.attacks)) state.attacks = [];
  state.attacks.push({
    id: 'atk_' + Date.now(),
    name,
    bonus: Number(document.getElementById('atkBonusInput').value) || 0,
    dmg: document.getElementById('atkDmgInput').value.trim()
  });
  nameEl.value = '';
  document.getElementById('atkDmgInput').value = '';
  saveAndRender();
});

document.getElementById('btnAddAmmo')?.addEventListener('click', () => {
  const nameEl = document.getElementById('ammoNameInput');
  const name = nameEl.value.trim();
  if (!name) return;
  if (!Array.isArray(state.ammo)) state.ammo = [];
  state.ammo.push({
    id: 'ammo_' + Date.now(),
    name,
    qty: Math.max(0, Number(document.getElementById('ammoQtyInput').value) || 0)
  });
  nameEl.value = '';
  saveAndRender();
});

['xpCurrent', 'xpNext'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', () => {
    if (!state.xp) state.xp = { current: 0, next: 300 };
    state.xp.current = Math.max(0, Number(document.getElementById('xpCurrent').value) || 0);
    state.xp.next = Math.max(1, Number(document.getElementById('xpNext').value) || 300);
    const pct = Math.min(100, Math.round((state.xp.current / state.xp.next) * 100));
    document.getElementById('xpBarFill').style.width = `${pct}%`;
    document.getElementById('xpPercentBadge').textContent = `${pct}%`;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  });
});

[
  ['bioAlignment', 'alignment'],
  ['bioDeity', 'deity'],
  ['bioLanguages', 'languages'],
  ['bioAppearance', 'appearance']
].forEach(([elId, key]) => {
  document.getElementById(elId)?.addEventListener('input', e => {
    if (!state.bio) state.bio = { alignment: '', deity: '', languages: '', appearance: '' };
    state.bio[key] = e.target.value;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  });
});
  [
  ['resFire', 'fire'], ['resCold', 'cold'], ['resAcid', 'acid'], ['resElec', 'elec'],
  ['resSonic', 'sonic'], ['resPoison', 'poison'], ['resSR', 'sr'], ['resDR', 'dr']
].forEach(([elId, key]) => {
  document.getElementById(elId)?.addEventListener('input', e => {
    if (!state.resistances) state.resistances = {};
    state.resistances[key] = e.target.value;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  });
});

document.getElementById('btnGrimPrepared')?.addEventListener('click', () => {
  grimoireViewMode = 'prepared';
  renderGrimoire();
});
document.getElementById('btnGrimAll')?.addEventListener('click', () => {
  grimoireViewMode = 'all';
  renderGrimoire();
});

document.getElementById('btnAddGrimSpell')?.addEventListener('click', () => {
  const nameEl = document.getElementById('grimSpellName');
  const name = nameEl.value.trim();
  if (!name) return;
  if (!Array.isArray(state.grimoire)) state.grimoire = [];
  const lvl = Number(document.getElementById('grimSpellLvl').value) || 0;
  state.grimoire.push({
    id: 'sp_' + Date.now(),
    name,
    lvl,
    note: document.getElementById('grimSpellNote').value.trim(),
    prepared: true
  });
  nameEl.value = '';
  document.getElementById('grimSpellNote').value = '';
  saveAndRender();
});
  document.getElementById('grimCatalogSelect')?.addEventListener('change', e => {
  if (e.target.value === '' || typeof SPELL_CATALOG === 'undefined') return;
  const sp = SPELL_CATALOG[Number(e.target.value)];
  if (sp) {
    document.getElementById('grimSpellName').value = sp.name;
    document.getElementById('grimSpellLvl').value = sp.lvl;
    document.getElementById('grimSpellNote').value = sp.note;
  }
  e.target.value = '';
});

document.getElementById('invCatalogSelect')?.addEventListener('change', e => {
  if (e.target.value === '' || typeof GEAR_CATALOG === 'undefined') return;
  const g = GEAR_CATALOG[Number(e.target.value)];
  if (g) {
    document.getElementById('invItemName').value = g.name;
    document.getElementById('invItemWeight').value = g.weight;
    document.getElementById('invItemNote').value = g.note;
  }
  e.target.value = '';
});
}

function syncInputsFromState() {
  document.getElementById('editionSelect').value = state.edition;
  document.getElementById('charName').value = state.name;
  document.getElementById('charLevel').value = state.level;
}

// --- AVVIO ---
loadState();
populateStaticSelects();
syncInputsFromState();
bindEvents();
saveAndRender();
