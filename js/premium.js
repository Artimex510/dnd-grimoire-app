// === MODULO PREMIUM: Multi-PG, Risorse Classe, Temp HP/Morte, Dadi Vant/Svant, Cheat Sheet ===
(function () {
  const ROSTER_KEY = 'dnd_grimoire_roster_v1';
  const ACTIVE_ID_KEY = 'dnd_grimoire_active_hero_v1';
  let diceMode = 'normal'; // 'normal' | 'adv' | 'dis'
  let diceHistory = [];

  // --- 1. DEFINIZIONE RISORSE DI CLASSE (per Classe e Livello) ---
  function getClassResourcesList() {
    const cls = state.classId;
    const lvl = Number(state.level) || 1;
    const { final } = getFinalStats();
    const mod = k => Math.max(1, calcMod(final[k] || 10));
    const list = [];

    if (cls === 'barbarian') {
      const rages = lvl < 3 ? 2 : lvl < 6 ? 3 : lvl < 12 ? 4 : lvl < 17 ? 5 : 6;
      list.push({ id: 'rage', name: '🔥 Ira', max: rages, rest: 'long' });
    } else if (cls === 'bard') {
      list.push({ id: 'bard_insp', name: '🎵 Ispirazione Bardica', max: mod('CHA'), rest: lvl >= 5 ? 'short' : 'long' });
    } else if (cls === 'cleric') {
      if (lvl >= 2) {
        const cd = lvl < 6 ? 1 : lvl < 18 ? 2 : 3;
        list.push({ id: 'chan_div', name: '✨ Incanalare Divinità', max: cd, rest: 'short' });
      }
    } else if (cls === 'druid') {
      if (lvl >= 2) {
        list.push({ id: 'wild_shape', name: '🐺 Forma Selvatica', max: lvl >= 17 ? 4 : lvl >= 6 ? 3 : 2, rest: 'short' });
      }
    } else if (cls === 'fighter') {
      list.push({ id: 'second_wind', name: '💚 Recuperare Energie', max: lvl >= 10 ? 3 : lvl >= 4 ? 2 : 1, rest: 'short' });
      if (lvl >= 2) {
        list.push({ id: 'action_surge', name: '⚡ Azione Impetuosa', max: lvl >= 17 ? 2 : 1, rest: 'short' });
      }
      if (lvl >= 9) {
        list.push({ id: 'indomitable', name: '🛡️ Indomabile', max: lvl >= 17 ? 3 : lvl >= 13 ? 2 : 1, rest: 'long' });
      }
    } else if (cls === 'monk') {
      if (lvl >= 2) {
        list.push({ id: 'ki', name: '☯️ Punti Ki / Focus', max: lvl, rest: 'short', counter: true });
      }
    } else if (cls === 'paladin') {
      list.push({ id: 'lay_hands', name: '🙏 Imposizione delle Mani (PF)', max: lvl * 5, rest: 'long', counter: true });
      if (lvl >= 3) {
        list.push({ id: 'pal_cd', name: '✨ Incanalare Divinità', max: lvl >= 11 ? 2 : 1, rest: 'short' });
      }
    } else if (cls === 'ranger') {
      list.push({ id: 'fav_enemy', name: '🏹 Marchio / Nemico Prescelto', max: Math.max(2, getEdition().profByLevel(lvl)), rest: 'long' });
    } else if (cls === 'rogue') {
      list.push({ id: 'lucky_stroke', name: '🗡️ Colpo di Fortuna / Risorsa', max: lvl >= 20 ? 1 : 0, rest: 'short' });
    } else if (cls === 'sorcerer') {
      if (lvl >= 2) {
        list.push({ id: 'sorc_pts', name: '🔮 Punti Stregoneria', max: lvl, rest: 'long', counter: true });
      }
    } else if (cls === 'warlock') {
      if (lvl >= 2) {
        list.push({ id: 'cunning_pact', name: '👁️ Astuzia Magica / Patto', max: 1, rest: 'long' });
      }
    } else if (cls === 'wizard') {
      list.push({ id: 'arcane_rec', name: '📖 Recupero Arcano', max: 1, rest: 'long' });
    }

    return list.filter(r => r.max > 0);
  }

  // --- 2. MULTI-PERSONAGGIO ---
  function getRoster() {
    try {
      const raw = localStorage.getItem(ROSTER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    const first = { id: 'hero_' + Date.now(), data: JSON.parse(JSON.stringify(state)) };
    localStorage.setItem(ROSTER_KEY, JSON.stringify([first]));
    localStorage.setItem(ACTIVE_ID_KEY, first.id);
    return [first];
  }

  function saveRoster(roster) {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
  }

  function syncCurrentToRoster() {
    const roster = getRoster();
    let activeId = localStorage.getItem(ACTIVE_ID_KEY) || roster[0].id;
    const idx = roster.findIndex(h => h.id === activeId);
    if (idx >= 0) {
      roster[idx].data = JSON.parse(JSON.stringify(state));
    } else {
      roster.push({ id: activeId, data: JSON.parse(JSON.stringify(state)) });
    }
    saveRoster(roster);
    renderHeroBar();
  }

  function renderHeroBar() {
    let bar = document.getElementById('heroRosterBar');
    if (!bar) {
      const nav = document.querySelector('.tabs-nav');
      if (!nav) return;
      bar = document.createElement('div');
      bar.id = 'heroRosterBar';
      bar.className = 'hero-roster-bar';
      nav.parentNode.insertBefore(bar, nav);
    }

    const roster = getRoster();
    const activeId = localStorage.getItem(ACTIVE_ID_KEY) || roster[0].id;

    bar.innerHTML = `
      <span class="roster-label">👥 Eroe:</span>
      <select id="heroSlotSelect" class="roster-select">
        ${roster.map(h => `<option value="${h.id}" ${h.id === activeId ? 'selected' : ''}>${h.data.name || 'Eroe'} (Liv.${h.data.level || 1})</option>`).join('')}
      </select>
      <button class="btn-mini" id="btnNewHero" title="Crea nuovo personaggio">+ Nuovo</button>
      <button class="btn-mini" id="btnDelHero" title="Elimina personaggio attuale">🗑️</button>
    `;

    document.getElementById('heroSlotSelect').addEventListener('change', e => {
      syncCurrentToRoster();
      const r = getRoster();
      const target = r.find(h => h.id === e.target.value);
      if (!target) return;
      localStorage.setItem(ACTIVE_ID_KEY, target.id);
      state = { ...state, ...JSON.parse(JSON.stringify(target.data)) };
      syncInputsFromState();
      populateStaticSelects();
      saveAndRender();
    });

    document.getElementById('btnNewHero').addEventListener('click', () => {
      const newName = prompt('Nome del nuovo personaggio:', 'Nuovo Eroe');
      if (!newName) return;
      syncCurrentToRoster();
      const r = getRoster();
      const newId = 'hero_' + Date.now();
      const fresh = JSON.parse(JSON.stringify(state));
      fresh.name = newName.trim();
      fresh.level = 1;
      fresh.currentHp = null;
      fresh.tempHp = 0;
      fresh.usedSlots = {};
      fresh.classResources = {};
      fresh.deathSaves = { pass: 0, fail: 0 };
      fresh.conditions = [];
      r.push({ id: newId, data: fresh });
      saveRoster(r);
      localStorage.setItem(ACTIVE_ID_KEY, newId);
      state = fresh;
      syncInputsFromState();
      populateStaticSelects();
      saveAndRender();
    });

    document.getElementById('btnDelHero').addEventListener('click', () => {
      const r = getRoster();
      if (r.length <= 1) {
        alert('Devi mantenere almeno un personaggio salvato.');
        return;
      }
      if (!confirm(`Eliminare definitivamente "${state.name}"?`)) return;
      const active = localStorage.getItem(ACTIVE_ID_KEY);
      const nextRoster = r.filter(h => h.id !== active);
      saveRoster(nextRoster);
      localStorage.setItem(ACTIVE_ID_KEY, nextRoster[0].id);
      state = { ...state, ...JSON.parse(JSON.stringify(nextRoster[0].data)) };
      syncInputsFromState();
      populateStaticSelects();
      saveAndRender();
    });
  }

  // --- 3. PANNELLO COMBATTIMENTO PREMIUM (Risorse, Temp HP, Morte, Dadi, Cheat Sheet) ---
  function renderPremiumCombatCard() {
    const sheetTab = document.getElementById('tab-sheet');
    if (!sheetTab) return;

    if (typeof state.tempHp !== 'number') state.tempHp = 0;
    if (!state.deathSaves) state.deathSaves = { pass: 0, fail: 0 };
    if (!state.classResources) state.classResources = {};

    let card = document.getElementById('premiumCombatCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'premiumCombatCard';
      card.className = 'card mt-12';
      sheetTab.prepend(card);
    }

    const resources = getClassResourcesList();
    const resHtml = resources.length
      ? resources.map(r => {
          const used = Math.min(r.max, Math.max(0, state.classResources[r.id] || 0));
          const rem = r.max - used;
          const restBadge = r.rest === 'short' ? 'Riposo Breve' : 'Riposo Lungo';
          if (r.counter) {
            return `
              <div class="res-track-row">
                <div><strong>${r.name}</strong> <small class="muted">(${restBadge})</small></div>
                <div class="inv-controls">
                  <button class="btn-mini" data-res-delta="${r.id}" data-val="1" data-max="${r.max}">-</button>
                  <span class="skill-rank-val">${rem} / ${r.max}</span>
                  <button class="btn-mini" data-res-delta="${r.id}" data-val="-1" data-max="${r.max}">+</button>
                </div>
              </div>`;
          }
          const orbs = Array.from({ length: r.max }, (_, i) =>
            `<span class="orb ${i < used ? 'used' : ''}" data-res-orb="${r.id}" data-idx="${i}"></span>`
          ).join('');
          return `
            <div class="res-track-row">
              <div><strong>${r.name}</strong> <small class="muted">(${restBadge})</small></div>
              <div class="slot-orbs">${orbs}</div>
            </div>`;
        }).join('')
      : `<p class="muted" style="margin:4px 0;">Nessuna risorsa speciale a questo livello.</p>`;

    const passDots = [0, 1, 2].map(i =>
      `<span class="ds-dot pass ${i < state.deathSaves.pass ? 'filled' : ''}" data-ds="pass" data-idx="${i}"></span>`
    ).join('');
    const failDots = [0, 1, 2].map(i =>
      `<span class="ds-dot fail ${i < state.deathSaves.fail ? 'filled' : ''}" data-ds="fail" data-idx="${i}"></span>`
    ).join('');

    card.innerHTML = `
      <div class="card-header">
        <h3>⚡ Risorse, Morte & Dadi Rapidi</h3>
        <button class="btn-gold" id="btnCheatSheet" style="padding:6px 10px; font-size:0.78rem;">📖 Azioni & Regole</button>
      </div>

      <div class="prem-sub-box">
        <div class="prem-title">✨ Risorse di Classe (${getClass().name} Liv.${state.level})</div>
        ${resHtml}
      </div>

      <div class="prem-two-col mt-12">
        <div class="prem-sub-box">
          <div class="prem-title">🛡️ PF Temporanei</div>
          <div class="inv-controls" style="justify-content:center; margin-top:6px;">
            <button class="btn-mini" id="btnTempHpMinus">-1</button>
            <strong style="font-size:1.2rem; color:var(--gold); min-width:36px; text-align:center;">${state.tempHp}</strong>
            <button class="btn-mini" id="btnTempHpPlus">+1</button>
            <button class="btn-mini" id="btnTempHpPlus5">+5</button>
          </div>
        </div>

        <div class="prem-sub-box">
          <div class="prem-title" style="display:flex; justify-content:space-between;">
            <span>💀 TS contro Morte</span>
            <button class="btn-mini" id="btnResetDS" style="font-size:0.7rem; padding:2px 6px;">Reset</button>
          </div>
          <div class="ds-row"><span>Successi</span><div class="ds-dots">${passDots}</div></div>
          <div class="ds-row"><span>Fallimenti</span><div class="ds-dots">${failDots}</div></div>
        </div>
      </div>

      <div class="prem-sub-box mt-12">
        <div class="prem-title">🎲 Vassoio Dadi Rapido</div>
        <div class="dice-mode-bar">
          <button class="dice-mode-btn ${diceMode === 'normal' ? 'active' : ''}" data-dmode="normal">Normale</button>
          <button class="dice-mode-btn ${diceMode === 'adv' ? 'active' : ''}" data-dmode="adv">🟢 Vantaggio</button>
          <button class="dice-mode-btn ${diceMode === 'dis' ? 'active' : ''}" data-dmode="dis">🔴 Svantaggio</button>
        </div>
        <div class="dice-tray-grid">
          ${[4, 6, 8, 10, 12, 20, 100].map(d => `<button class="dice-btn" data-die="${d}">d${d}</button>`).join('')}
        </div>
        <div id="diceTrayOutput" class="dice-output">${diceHistory[0] || 'Tocca un dado per tirare.'}</div>
        ${diceHistory.length > 1 ? `<div class="dice-history muted">Ultimi: ${diceHistory.slice(1, 5).join(' • ')}</div>` : ''}
      </div>
    `;

    // Eventi Risorse
    card.querySelectorAll('[data-res-orb]').forEach(orb => {
      orb.addEventListener('click', () => {
        const id = orb.dataset.resOrb;
        const idx = Number(orb.dataset.idx);
        const curr = state.classResources[id] || 0;
        state.classResources[id] = idx < curr ? idx : idx + 1;
        saveAndRender();
      });
    });

    card.querySelectorAll('[data-res-delta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.resDelta;
        const delta = Number(btn.dataset.val);
        const max = Number(btn.dataset.max);
        const curr = state.classResources[id] || 0;
        state.classResources[id] = Math.min(max, Math.max(0, curr + delta));
        saveAndRender();
      });
    });

    // Eventi Temp HP
    document.getElementById('btnTempHpMinus').addEventListener('click', () => {
      state.tempHp = Math.max(0, state.tempHp - 1);
      saveAndRender();
    });
    document.getElementById('btnTempHpPlus').addEventListener('click', () => {
      state.tempHp += 1;
      saveAndRender();
    });
    document.getElementById('btnTempHpPlus5').addEventListener('click', () => {
      state.tempHp += 5;
      saveAndRender();
    });

    // Eventi Death Saves
    card.querySelectorAll('[data-ds]').forEach(dot => {
      dot.addEventListener('click', () => {
        const type = dot.dataset.ds;
        const idx = Number(dot.dataset.idx);
        const curr = state.deathSaves[type] || 0;
        state.deathSaves[type] = idx < curr ? idx : idx + 1;
        saveAndRender();
      });
    });
    document.getElementById('btnResetDS').addEventListener('click', () => {
      state.deathSaves = { pass: 0, fail: 0 };
      saveAndRender();
    });

    // Eventi Vassoio Dadi
    card.querySelectorAll('[data-dmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        diceMode = btn.dataset.dmode;
        renderPremiumCombatCard();
      });
    });
    card.querySelectorAll('[data-die]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sides = Number(btn.dataset.die);
        const r1 = Math.floor(Math.random() * sides) + 1;
        let text = '';
        if (sides === 20 && diceMode !== 'normal') {
          const r2 = Math.floor(Math.random() * 20) + 1;
          const res = diceMode === 'adv' ? Math.max(r1, r2) : Math.min(r1, r2);
          const tag = diceMode === 'adv' ? '🟢 Vant' : '🔴 Svant';
          text = `${tag} d20: [${r1}, ${r2}] → <strong style="color:var(--gold); font-size:1.15rem;">${res}</strong>`;
        } else {
          const crit = sides === 20 && r1 === 20 ? ' 🔥 CRIT!' : sides === 20 && r1 === 1 ? ' 💀 CRIT FAIL!' : '';
          text = `🎲 d${sides}: <strong style="color:var(--gold); font-size:1.15rem;">${r1}</strong>${crit}`;
        }
        diceHistory.unshift(text);
        if (diceHistory.length > 6) diceHistory.pop();
        renderPremiumCombatCard();
      });
    });

    // Evento Cheat Sheet
    document.getElementById('btnCheatSheet').addEventListener('click', openCombatCheatSheet);

    // Mostra dettagli delle condizioni attive
    renderActiveConditionsTips();
  }

  function renderActiveConditionsTips() {
    const wrap = document.getElementById('conditionsWrap');
    if (!wrap || typeof CONDITIONS === 'undefined') return;
    let box = document.getElementById('activeCondTips');
    if (!box) {
      box = document.createElement('div');
      box.id = 'activeCondTips';
      box.className = 'active-cond-tips';
      wrap.after(box);
    }
    const active = CONDITIONS.filter(c => (state.conditions || []).includes(c.id));
    if (!active.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = active.map(c => `<div><strong>${c.name}:</strong> ${c.tip}</div>`).join('');
  }

  function openCombatCheatSheet() {
    const modal = document.getElementById('infoModal');
    if (!modal) return;
    document.getElementById('infoModalTitle').textContent = '📖 Azioni in Combattimento & Regole Rapide';
    document.getElementById('infoModalBody').innerHTML = `
      <p><strong>⚔️ Azione (1 per turno):</strong> Attaccare, Lanciare un Incantesimo, Scattare (raddoppia movimento), Disimpegnarsi (niente Attacchi di Opportunità), Schivare (svantaggio agli attacchi contro di te), Aiutare (dà vantaggio a un alleato), Nascondersi, Preparare un'azione.</p>
      <p><strong>⚡ Azione Bonus (max 1):</strong> Solo se una capacità, incantesimo o arma leggera (combattere con due armi) la concede.</p>
      <p><strong>🔄 Reazione (1 per round):</strong> Attacco di Opportunità (quando un nemico esce dalla tua portata), Scudo, Controincantesimo, ecc.</p>
      <p><strong>🛡️ Copertura:</strong> Mezza Copertura = <strong>+2 CA e TS DES</strong> • Tre Quarti = <strong>+5 CA e TS DES</strong> • Totale = non bersagliabile direttamente.</p>
      <p><strong>🤼 Lottare & Spingere:</strong> Sostituisce un attacco. In 5.5e il bersaglio fa un TS FOR o DES (CD 8 + Comp + Mod FOR); in 5e prova contrapposta Atletica vs Atletica/Acrobatica.</p>
      <p><strong>⛰️ Danni da Caduta:</strong> <strong>1d6 contundenti</strong> ogni 3 metri di caduta (max 20d6) e atterri Prono.</p>
      <p><strong>🏕️ Riposi:</strong> Breve (1 ora: spendi Dadi Vita, ricarica risorse brevi) • Lungo (8 ore: tutti i PF, tutti gli slot, metà Dadi Vita).</p>
    `;
    modal.classList.remove('hidden');
  }

  // --- 4. HOOK AUTOMATICO SU saveAndRender & RIPOSI ---
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.saveAndRender === 'function') {
      const origSaveAndRender = window.saveAndRender;
      window.saveAndRender = function () {
        origSaveAndRender();
        syncCurrentToRoster();
        renderPremiumCombatCard();
      };
    }

    // Ricarica risorse su Riposo Breve e Lungo
    document.getElementById('btnShortRest')?.addEventListener('click', () => {
      const list = getClassResourcesList();
      if (!state.classResources) state.classResources = {};
      list.filter(r => r.rest === 'short').forEach(r => { state.classResources[r.id] = 0; });
      saveAndRender();
    });

    document.getElementById('btnLongRest')?.addEventListener('click', () => {
      state.classResources = {};
      state.tempHp = 0;
      state.deathSaves = { pass: 0, fail: 0 };
      saveAndRender();
    });

    renderHeroBar();
    renderPremiumCombatCard();
  });
})();
