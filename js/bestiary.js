// === BESTIARIO MOSTRI (Open5e API + Immagini D&D 5e API + Traduttore IT) ===
let bestiaryData = [];
let bestiaryLoaded = false;
let bestiaryLimit = 60;
const CUSTOM_MONSTERS_KEY = 'dnd_grimoire_custom_monsters_v1';
let customMonsters = [];

function loadCustomMonsters() {
  try {
    const raw = localStorage.getItem(CUSTOM_MONSTERS_KEY);
    customMonsters = raw ? JSON.parse(raw) : [];
  } catch {
    customMonsters = [];
  }
}

function saveCustomMonsters() {
  localStorage.setItem(CUSTOM_MONSTERS_KEY, JSON.stringify(customMonsters));
}

function getAllMonsters() {
  return [...customMonsters, ...bestiaryData].sort((a, b) => a.name.localeCompare(b.name));
}
let currentMonster = null;
let currentMonsterLang = 'en';

const TYPE_IT = {
  aberration: 'Aberrazione', beast: 'Bestia', celestial: 'Celestiale',
  construct: 'Costrutto', dragon: 'Drago', elemental: 'Elementale',
  fey: 'Folletto', fiend: 'Immondo', giant: 'Gigante',
  humanoid: 'Umanoide', monstrosity: 'Mostruosità', ooze: 'Melma',
  plant: 'Pianta', undead: 'Non Morto'
};

const TYPE_ICON = {
  aberration: '👁️', beast: '🐺', celestial: '👼', construct: '🗿',
  dragon: '🐉', elemental: '🔥', fey: '🧚', fiend: '😈',
  giant: '🏔️', humanoid: '⚔️', monstrosity: '🦂', ooze: '🟢',
  plant: '🌿', undead: '💀'
};

async function loadBestiary() {
  if (bestiaryLoaded) return;
  const statusEl = document.getElementById('bestiaryStatus');
  if (statusEl) statusEl.textContent = '⏳ Caricamento catalogo completo Open5e...';

  try {
    let url = 'https://api.open5e.com/v1/monsters/?limit=500';
    let all = [];

    while (url) {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Errore API');
      const json = await res.json();
      all = all.concat(json.results || []);
      if (statusEl) statusEl.textContent = `⏳ Caricati ${all.length} mostri...`;
      url = json.next;
    }

    bestiaryData = all.sort((a, b) => a.name.localeCompare(b.name));
    bestiaryLoaded = true;
    renderBestiaryList(true);
  } catch (err) {
    if (statusEl) statusEl.textContent = '⚠️ Impossibile caricare il Bestiario. Verifica la connessione internet.';
  }
}

function getMonsterImgUrl(slug) {
  return `https://www.dnd5eapi.co/api/images/monsters/${slug}.png`;
}

// --- TRADUTTORE GOOGLE INVISIBILE (senza barre o widget) ---
async function gTranslateSingle(text) {
  if (!text || !text.trim()) return text;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=it&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Errore traduzione');
  const data = await res.json();
  return (data[0] || []).map(seg => seg[0]).join('');
}

async function translateBatchToIt(strings) {
  const results = new Array(strings.length).fill('');
  const nonEmpty = [];
  strings.forEach((s, i) => {
    if (s && s.trim()) nonEmpty.push({ i, text: s });
    else results[i] = s || '';
  });

  // Raggruppa in blocchi da max ~1200 caratteri per fare pochissime chiamate
  const batches = [];
  let current = [];
  let len = 0;
  for (const item of nonEmpty) {
    if (current.length && len + item.text.length > 1200) {
      batches.push(current);
      current = [];
      len = 0;
    }
    current.push(item);
    len += item.text.length + 6;
  }
  if (current.length) batches.push(current);

  for (const batch of batches) {
    if (batch.length === 1) {
      results[batch[0].i] = await gTranslateSingle(batch[0].text);
      continue;
    }
    const joined = batch.map(b => b.text).join('\n§§§\n');
    const translated = await gTranslateSingle(joined);
    const parts = translated.split(/\s*§{2,3}\s*/);
    if (parts.length === batch.length) {
      batch.forEach((b, idx) => { results[b.i] = parts[idx].trim(); });
    } else {
      // Fallback singolo se il separatore venisse alterato
      for (const b of batch) {
        results[b.i] = await gTranslateSingle(b.text);
      }
    }
  }
  return results;
}

async function getTranslatedMonster(m) {
  if (m._itCache) return m._itCache;

  const flat = [
    m.size || '',
    m.alignment || '',
    m.damage_vulnerabilities || '',
    m.damage_resistances || '',
    m.damage_immunities || '',
    m.condition_immunities || '',
    m.senses || '',
    m.languages || '',
    m.desc || ''
  ];

  const specials = m.special_abilities || [];
  const actions = m.actions || [];
  specials.forEach(a => { flat.push(a.name || '', a.desc || ''); });
  actions.forEach(a => { flat.push(a.name || '', a.desc || ''); });

  const tr = await translateBatchToIt(flat);
  let k = 0;
  const translated = {
    ...m,
    size: tr[k++],
    alignment: tr[k++],
    damage_vulnerabilities: tr[k++],
    damage_resistances: tr[k++],
    damage_immunities: tr[k++],
    condition_immunities: tr[k++],
    senses: tr[k++],
    languages: tr[k++],
    desc: tr[k++],
    special_abilities: specials.map(() => ({ name: tr[k++], desc: tr[k++] })),
    actions: actions.map(() => ({ name: tr[k++], desc: tr[k++] }))
  };

  m._itCache = translated;
  return translated;
}

// --- LISTA & FILTRI ---
function renderBestiaryList(resetLimit = true) {
  const grid = document.getElementById('bestiaryGrid');
  const statusEl = document.getElementById('bestiaryStatus');
  if (!grid) return;

  if (resetLimit) bestiaryLimit = 60;

  const q = (document.getElementById('bestSearch')?.value || '').trim().toLowerCase();
  const crFilter = document.getElementById('bestCrFilter')?.value || 'all';
  const typeFilter = document.getElementById('bestTypeFilter')?.value || 'all';
  const traitFilter = document.getElementById('bestTraitFilter')?.value || 'all';

  const allMonsters = getAllMonsters();
  const filtered = allMonsters.filter(m => {
    if (q && !m.name.toLowerCase().includes(q)) return false;

    const cr = Number(m.cr) || 0;
    if (crFilter === 'low' && cr > 2) return false;
    if (crFilter === 'mid' && (cr <= 2 || cr > 7)) return false;
    if (crFilter === 'high' && (cr <= 7 || cr > 14)) return false;
    if (crFilter === 'epic' && cr <= 14) return false;

    const mType = (m.type || '').toLowerCase();
    if (typeFilter !== 'all' && !mType.includes(typeFilter)) return false;

    if (traitFilter === 'vuln' && !m.damage_vulnerabilities) return false;
    if (traitFilter === 'res' && !m.damage_resistances) return false;
    if (traitFilter === 'imm' && !m.damage_immunities) return false;

    return true;
  });

  if (statusEl) {
    statusEl.textContent = `Mostri trovati: ${filtered.length} / ${allMonsters.length} (Catalogo Open5e)`;
  }

  if (!filtered.length) {
    grid.innerHTML = `<p class="muted">Nessun mostro trovato con questi filtri.</p>`;
    return;
  }

  const visible = filtered.slice(0, bestiaryLimit);

  grid.innerHTML = visible.map(m => {
    const tKey = (m.type || '').toLowerCase().split(' ')[0];
    const tLabel = TYPE_IT[tKey] || m.type;
    const icon = TYPE_ICON[tKey] || '👾';
    const imgUrl = getMonsterImgUrl(m.slug);

    return `
      <div class="monster-card" data-monster-slug="${m.slug}">
        <div class="monster-thumb-wrap">
          <img src="${imgUrl}" alt="${m.name}" loading="lazy"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
          <div class="monster-thumb-fallback" style="display:none;">${icon}</div>
        </div>
        <div class="monster-card-info">
          <strong>${m.name}</strong>
          <small>${tLabel} • GS ${m.challenge_rating}</small>
          <div class="monster-mini-tags">
            <span>🛡️ CA ${m.armor_class}</span>
            <span>❤️ ${m.hit_points} PF</span>
            ${m.damage_vulnerabilities ? '<span class="tag-vuln">⚠️ Debolezza</span>' : ''}
            ${m.isCustom ? '<span class="tag-custom">⭐ Custom</span>' : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  if (filtered.length > bestiaryLimit) {
    const moreBtn = document.createElement('button');
    moreBtn.className = 'btn-gold';
    moreBtn.style.gridColumn = '1 / -1';
    moreBtn.textContent = `+ Mostra altri (${filtered.length - bestiaryLimit} rimanenti)`;
    moreBtn.addEventListener('click', () => {
      bestiaryLimit += 60;
      renderBestiaryList(false);
    });
    grid.appendChild(moreBtn);
  }

  grid.querySelectorAll('.monster-card').forEach(card => {
    card.addEventListener('click', () => {
      const m = getAllMonsters().find(x => x.slug === card.dataset.monsterSlug);
      if (m) openMonsterModal(m);
    });
  });
}

// --- MODALE DETTAGLIO MOSTRO ---
function renderMonsterModalContent(m, isIt) {
  const titleEl = document.getElementById('monsterModalTitle');
  const bodyEl = document.getElementById('monsterModalBody');
  if (!bodyEl) return;

  const tKey = (m.type || '').toLowerCase().split(' ')[0];
  const tLabel = TYPE_IT[tKey] || m.type;
  const imgUrl = getMonsterImgUrl(m.slug);

  const fmtMod = v => {
    const mod = Math.floor(((Number(v) || 10) - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  titleEl.textContent = `${m.name} (GS ${m.challenge_rating})`;

  const traitsHtml = (m.special_abilities || []).map(a =>
    `<div class="m-action-item"><strong>${a.name}:</strong> ${a.desc}</div>`
  ).join('');

  const actionsHtml = (m.actions || []).map(a =>
    `<div class="m-action-item"><strong>${a.name}:</strong> ${a.desc}</div>`
  ).join('');

  bodyEl.innerHTML = `
    <div class="monster-translate-bar" style="gap:8px;">
  ${m.isCustom ? `<button class="btn-del-custom" id="btnDeleteCustomMonster">🗑️ Elimina</button>` : ''}
  <button class="btn-translate-monster" id="btnTranslateMonster">
    ${isIt ? '🇬🇧 Mostra Originale (EN)' : '🇮🇹 Traduci in Italiano'}
  </button>
</div>

    <div class="monster-modal-hero">
      <img src="${imgUrl}" alt="${m.name}" onerror="this.style.display='none'" />
      <div>
        <p class="muted" style="margin:0 0 6px;">${m.size} • ${tLabel} • ${m.alignment}</p>
        <div class="monster-kpi-row">
          <span class="badge-pill">🛡️ CA ${m.armor_class}</span>
          <span class="badge-pill">❤️ ${m.hit_points} PF (${m.hit_dice})</span>
          <span class="badge-pill">⚡ GS ${m.challenge_rating}</span>
        </div>
      </div>
    </div>

    <div class="monster-stats-bar">
      <div><small>FOR</small><strong>${m.strength}</strong><span>(${fmtMod(m.strength)})</span></div>
      <div><small>DES</small><strong>${m.dexterity}</strong><span>(${fmtMod(m.dexterity)})</span></div>
      <div><small>COS</small><strong>${m.constitution}</strong><span>(${fmtMod(m.constitution)})</span></div>
      <div><small>INT</small><strong>${m.intelligence}</strong><span>(${fmtMod(m.intelligence)})</span></div>
      <div><small>SAG</small><strong>${m.wisdom}</strong><span>(${fmtMod(m.wisdom)})</span></div>
      <div><small>CAR</small><strong>${m.charisma}</strong><span>(${fmtMod(m.charisma)})</span></div>
    </div>

    <div class="monster-defenses">
      <p><strong>⚠️ Debolezze (Vulnerabilità):</strong> ${m.damage_vulnerabilities || 'Nessuna'}</p>
      <p><strong>🛡️ Resistenze ai Danni:</strong> ${m.damage_resistances || 'Nessuna'}</p>
      <p><strong>🚫 Immunità ai Danni:</strong> ${m.damage_immunities || 'Nessuna'}</p>
      <p><strong>🧠 Immunità Condizioni:</strong> ${m.condition_immunities || 'Nessuna'}</p>
      <p><strong>👁️ Sensi:</strong> ${m.senses || '-'}</p>
      <p><strong>🗣️ Linguaggi:</strong> ${m.languages || '-'}</p>
    </div>

    ${m.desc ? `<h4 class="sub-section-title mt-12">📜 Descrizione</h4><p class="muted">${m.desc}</p>` : ''}
    ${traitsHtml ? `<h4 class="sub-section-title mt-12">✨ Tratti Speciali</h4>${traitsHtml}` : ''}
    ${actionsHtml ? `<h4 class="sub-section-title mt-12">⚔️ Azioni</h4>${actionsHtml}` : ''}
  `;

 document.getElementById('btnTranslateMonster')?.addEventListener('click', async e => {
    if (!currentMonster) return;
    const btn = e.currentTarget;
    if (currentMonsterLang === 'it') {
      currentMonsterLang = 'en';
      renderMonsterModalContent(currentMonster, false);
      return;
    }
    btn.disabled = true;
    btn.textContent = '⏳ Traduzione in corso...';
    try {
      const translated = await getTranslatedMonster(currentMonster);
      currentMonsterLang = 'it';
      renderMonsterModalContent(translated, true);
    } catch {
      btn.disabled = false;
      btn.textContent = '⚠️ Errore traduzione, riprova';
    }
  });

  document.getElementById('btnDeleteCustomMonster')?.addEventListener('click', () => {
    if (!confirm(`Eliminare "${m.name}" dal Bestiario?`)) return;
    customMonsters = customMonsters.filter(x => x.slug !== m.slug);
    saveCustomMonsters();
    closeMonsterModal();
    renderBestiaryList(true);
  });
}

function openMonsterModal(m) {
  const modal = document.getElementById('monsterModal');
  const bodyEl = document.getElementById('monsterModalBody');
  if (!modal || !bodyEl) return;

  // Assicura che il modale sia figlio diretto di body (sempre centrato sullo schermo)
  if (modal.parentElement !== document.body) {
    document.body.appendChild(modal);
  }

  currentMonster = m;
  currentMonsterLang = 'en';
  renderMonsterModalContent(m, false);

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  bodyEl.scrollTop = 0;
}

function closeMonsterModal() {
  const modal = document.getElementById('monsterModal');
  if (modal) modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// Inizializza eventi del Bestiario
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('monsterModal');
  if (modal && modal.parentElement !== document.body) {
    document.body.appendChild(modal);
  }

  ['bestSearch', 'bestCrFilter', 'bestTypeFilter', 'bestTraitFilter'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', renderBestiaryList);
    document.getElementById(id)?.addEventListener('change', renderBestiaryList);
  });

  document.getElementById('btnCloseMonsterModal')?.addEventListener('click', closeMonsterModal);
  modal?.addEventListener('click', e => {
    if (e.target.id === 'monsterModal') closeMonsterModal();
  });

  // Carica i mostri la prima volta che apri la Tab Bestiario
  document.querySelector('[data-tab="bestiary"]')?.addEventListener('click', loadBestiary);

  // --- MOSTRI PERSONALIZZATI ---
  loadCustomMonsters();

  const cmPanel = document.getElementById('customMonsterPanel');
  document.getElementById('btnToggleCustomMonster')?.addEventListener('click', () => {
    cmPanel?.classList.toggle('hidden');
  });
  document.getElementById('btnCancelCustomMonster')?.addEventListener('click', () => {
    cmPanel?.classList.add('hidden');
  });

  document.getElementById('btnSaveCustomMonster')?.addEventListener('click', () => {
    const name = document.getElementById('cmName').value.trim();
    if (!name) return;

    const crRaw = document.getElementById('cmCR').value.trim() || '1';
    const newMonster = {
      slug: 'custom_' + Date.now(),
      isCustom: true,
      name,
      type: document.getElementById('cmType').value || 'monstrosity',
      size: document.getElementById('cmSize').value.trim() || 'Media',
      alignment: 'Personalizzato',
      challenge_rating: crRaw,
      cr: parseFloat(crRaw) || 0,
      armor_class: Number(document.getElementById('cmAC').value) || 12,
      hit_points: Number(document.getElementById('cmHP').value) || 30,
      hit_dice: 'Custom',
      strength: 10, dexterity: 10, constitution: 10,
      intelligence: 10, wisdom: 10, charisma: 10,
      damage_vulnerabilities: document.getElementById('cmVuln').value.trim(),
      damage_resistances: document.getElementById('cmRes').value.trim(),
      damage_immunities: document.getElementById('cmImm').value.trim(),
      condition_immunities: '',
      senses: '-',
      languages: '-',
      desc: document.getElementById('cmDesc').value.trim(),
      special_abilities: [],
      actions: []
    };

    customMonsters.push(newMonster);
    saveCustomMonsters();

    ['cmName', 'cmCR', 'cmAC', 'cmHP', 'cmSize', 'cmVuln', 'cmRes', 'cmImm', 'cmDesc'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    cmPanel?.classList.add('hidden');
    renderBestiaryList(true);
  });
});

  // Carica i mostri la prima volta che apri la Tab Bestiario
  document.querySelector('[data-tab="bestiary"]')?.addEventListener('click', loadBestiary);
});
