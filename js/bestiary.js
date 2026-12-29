// === BESTIARIO MOSTRI (Open5e API + Immagini D&D 5e API) ===
let bestiaryData = [];
let bestiaryLoaded = false;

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
  if (statusEl) statusEl.textContent = '⏳ Caricamento Bestiario ufficiale in corso...';

  try {
    const res = await fetch('https://api.open5e.com/v1/monsters/?limit=500&document__slug=wotc-srd');
    const json = await res.json();
    bestiaryData = (json.results || []).sort((a, b) => a.name.localeCompare(b.name));
    bestiaryLoaded = true;
    renderBestiaryList();
  } catch (err) {
    if (statusEl) statusEl.textContent = '⚠️ Impossibile caricare il Bestiario. Verifica la connessione internet.';
  }
}

function getMonsterImgUrl(slug) {
  return `https://www.dnd5eapi.co/api/images/monsters/${slug}.png`;
}

function renderBestiaryList() {
  const grid = document.getElementById('bestiaryGrid');
  const statusEl = document.getElementById('bestiaryStatus');
  if (!grid) return;

  const q = (document.getElementById('bestSearch')?.value || '').trim().toLowerCase();
  const crFilter = document.getElementById('bestCrFilter')?.value || 'all';
  const typeFilter = document.getElementById('bestTypeFilter')?.value || 'all';
  const traitFilter = document.getElementById('bestTraitFilter')?.value || 'all';

  const filtered = bestiaryData.filter(m => {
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
    statusEl.textContent = `Mostri trovati: ${filtered.length} / ${bestiaryData.length} (Ordine alfabetico)`;
  }

  if (!filtered.length) {
    grid.innerHTML = `<p class="muted">Nessun mostro trovato con questi filtri.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(m => {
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
          </div>
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('.monster-card').forEach(card => {
    card.addEventListener('click', () => {
      const m = bestiaryData.find(x => x.slug === card.dataset.monsterSlug);
      if (m) openMonsterModal(m);
    });
  });
}

function openMonsterModal(m) {
  const modal = document.getElementById('monsterModal');
  const titleEl = document.getElementById('monsterModalTitle');
  const bodyEl = document.getElementById('monsterModalBody');
  if (!modal || !bodyEl) return;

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

  modal.classList.remove('hidden');
}

// Inizializza eventi del Bestiario
document.addEventListener('DOMContentLoaded', () => {
  ['bestSearch', 'bestCrFilter', 'bestTypeFilter', 'bestTraitFilter'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', renderBestiaryList);
    document.getElementById(id)?.addEventListener('change', renderBestiaryList);
  });

  document.getElementById('btnCloseMonsterModal')?.addEventListener('click', () => {
    document.getElementById('monsterModal').classList.add('hidden');
  });
  document.getElementById('monsterModal')?.addEventListener('click', e => {
    if (e.target.id === 'monsterModal') e.target.classList.add('hidden');
  });

  // Carica i mostri la prima volta che apri la Tab Bestiario
  document.querySelector('[data-tab="bestiary"]')?.addEventListener('click', loadBestiary);
});
