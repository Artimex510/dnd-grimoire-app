// === COMPENDIO INCANTESIMI (Open5e + Traduttore IT) & GUIDA RAZZE/CLASSI ===
(function () {
  let spellsData = [];
  let spellsLoaded = false;
  let spellsLimit = 50;
  let currentSpell = null;
  let currentSpellLang = 'en';

  const CLASS_GUIDES = [
    { id: 'barbarian', icon: '🪓', name: 'Barbaro', role: 'Tank / Danni Corpo a Corpo', stat: 'FOR, COS',
      desc: 'Guerriero feroce guidato dall\'Ira. Incassa il doppio dei danni fisici grazie alle resistenze e colpisce con armi pesanti.',
      ideal: 'Vuoi buttarti nella mischia senza paura e fare danni enormi con pochi fronzoli.' },
    { id: 'bard', icon: '🎵', name: 'Bardo', role: 'Supporto / Controllo / Tuttofare', stat: 'CAR, DES',
      desc: 'Incantatore versatile che potenzia gli alleati con l\'Ispirazione Bardica, domina le prove sociali e usa magie di controllo e cura.',
      ideal: 'Ami il gioco di ruolo, parlare con i PNG e avere sempre la risposta giusta per aiutare il gruppo.' },
    { id: 'cleric', icon: '✨', name: 'Chierico', role: 'Guaritore / Tank / Incantatore', stat: 'SAG, COS',
      desc: 'Campione divino in armatura. Cura, protegge, scaccia i non morti e infligge pesanti danni radiosi.',
      ideal: 'Vuoi essere la colonna portante del gruppo: resistente in prima linea e decisivo con le magie.' },
    { id: 'druid', icon: '🐺', name: 'Druido', role: 'Controllo / Trasformazione / Cura', stat: 'SAG, COS',
      desc: 'Guardiano della natura capace di trasformarsi in bestie con Forma Selvatica e controllare il campo di battaglia con elementi ed evocazioni.',
      ideal: 'Ti piace cambiare forma, evocare alleati naturali e gestire il terreno di scontro.' },
    { id: 'fighter', icon: '⚔️', name: 'Guerriero', role: 'Danni Costanti / Tank', stat: 'FOR o DES, COS',
      desc: 'Maestro di tutte le armi e armature. Fa più attacchi di chiunque altro e può agire due volte in un turno con Azione Impetuosa.',
      ideal: 'Cerchi una classe affidabile, personalizzabile (spada e scudo, arco, spadone) e sempre efficace.' },
    { id: 'monk', icon: '☯️', name: 'Monaco', role: 'Schermagliatore / Controllo', stat: 'DES, SAG',
      desc: 'Artista marziale fulmineo che combatte a mani nude, corre sui muri, devia frecce e stordisce i nemici spendendo Punti Ki.',
      ideal: 'Vuoi altissima mobilità, tanti attacchi rapidi e neutralizzare i boss con Colpo Stordente.' },
    { id: 'paladin', icon: '🛡️', name: 'Paladino', role: 'Tank / Danni Esplosivi / Supporto', stat: 'FOR, CAR, COS',
      desc: 'Cavaliere giurato con armatura pesante, aure protettive per gli alleati e Punizione Divina per infliggere danni devastanti.',
      ideal: 'Vuoi essere un muro quasi indistruttibile capace di sciogliere un nemico in un singolo turno.' },
    { id: 'ranger', icon: '🏹', name: 'Ranger', role: 'Esploratore / Danni a Distanza', stat: 'DES, SAG',
      desc: 'Cacciatore delle terre selvagge, abile con arco o due armi, dotato di magie naturali di supporto e tracciamento.',
      ideal: 'Ti piace colpire dalla distanza, esplorare, fare imboscate e avere un po\' di magia tattica.' },
    { id: 'rogue', icon: '🗡️', name: 'Ladro', role: 'Danni Singoli / Furtività / Abilità', stat: 'DES, INT o CAR',
      desc: 'Specialista di furtività, trappole e Attacco Furtivo. Non dipende da slot o riposi: è sempre pronto a colpire nei punti vitali.',
      ideal: 'Ami muoverti nell\'ombra, scassinare, evitare danni e fare un singolo colpo letale a turno.' },
    { id: 'sorcerer', icon: '🔮', name: 'Stregone', role: 'Danni Magici / Metamagia', stat: 'CAR, COS',
      desc: 'Incantatore dal potere innato. Conosce meno incantesimi del Mago ma li modifica con la Metamagia (lanci doppi, silenziosi o potenziati).',
      ideal: 'Vuoi scatenare incantesimi spettacolari piegando le regole della magia a tuo favore.' },
    { id: 'warlock', icon: '👁️', name: 'Warlock', role: 'Danni Costanti / Magia Breve', stat: 'CAR, COS',
      desc: 'Ha stretto un patto con un\'entità potente. Pochi slot incantesimo ma sempre al livello massimo e ricaricabili con Riposo Breve, più Deflagrazione Occulta.',
      ideal: 'Vuoi un personaggio dal fascino oscuro, personalizzabile con Suppliche Occulte e forte anche negli scontri lunghi.' },
    { id: 'wizard', icon: '📖', name: 'Mago', role: 'Controllo / Utilità / Danni ad Area', stat: 'INT, COS/DES',
      desc: 'Lo studioso supremo dell\'arcano. Ha la lista di incantesimi più vasta del gioco: dalla Palla di Fuoco al Teletrasporto, risolve qualsiasi problema.',
      ideal: 'Ami pianificare, avere una magia per ogni situazione e dominare il combattimento con l\'intelligenza.' }
  ];

  const RACE_GUIDES = [
    { id: 'human', icon: '🧑', name: 'Umano', bonus: 'Versatile (Tutti / +1 o Talento)',
      desc: 'Adattabili e ambiziosi, eccellono in qualsiasi classe. In 5.5e ottengono un Talento Origine extra e Ispirazione Eroica.',
      ideal: 'Qualsiasi classe: la scelta più flessibile del gioco.' },
    { id: 'elf', icon: '🧝', name: 'Elfo', bonus: 'DES / Percezione / Scurovisione',
      desc: 'Agili, longevi e affini alla magia. Immuni al sonno magico, vantaggio contro charme e riposo rapido con la Trance (4 ore).',
      ideal: 'Mago, Ranger, Ladro, Druido, Monaco.' },
    { id: 'dwarf', icon: '⛏️', name: 'Nano', bonus: 'COS / Resistenza Veleno / PF Extra',
      desc: 'Robusti e tenaci, resistenti al veleno, con Scurovisione e Punti Ferita extra per livello.',
      ideal: 'Guerriero, Barbaro, Chierico, Paladino.' },
    { id: 'halfling', icon: '🍀', name: 'Halfling', bonus: 'DES / Fortunato / Coraggioso',
      desc: 'Piccoli ma incredibilmente fortunati: possono ritirare gli 1 naturali sul d20 e hanno vantaggio contro la paura.',
      ideal: 'Ladro, Bardo, Ranger, Monaco.' },
    { id: 'dragonborn', icon: '🐉', name: 'Dragonide', bonus: 'Soffio Elementale / Resistenza',
      desc: 'Discendenti dei draghi con un\'arma a soffio elementale ad area e resistenza al proprio elemento (Fuoco, Freddo, Fulmine, ecc.).',
      ideal: 'Paladino, Barbaro, Guerriero, Stregone.' },
    { id: 'tiefling', icon: '😈', name: 'Tiefling', bonus: 'Resistenza Fuoco / Magia Innata',
      desc: 'Stirpe infernale dotata di Scurovisione, resistenza ai danni da fuoco e incantesimi innati man mano che sale di livello.',
      ideal: 'Warlock, Stregone, Bardo, Paladino.' },
    { id: 'gnome', icon: '⚙️', name: 'Gnomo', bonus: 'INT / Astuzia Gnomesca',
      desc: 'Curiosi e brillanti, hanno vantaggio ai Tiri Salvezza su INT, SAG e CAR contro la magia.',
      ideal: 'Mago, Artefice, Ladro.' },
    { id: 'orc', icon: '👹', name: 'Orco / Mezzorco', bonus: 'Tenacia / Scatto Adrenalinico',
      desc: 'Possenti guerrieri capaci di restare a 1 PF invece di cadere a 0 una volta al giorno e di infliggere critici brutali.',
      ideal: 'Barbaro, Guerriero, Paladino.' }
  ];

  // --- TRADUTTORE RAPIDO (riusa Google Translate invisibile) ---
  async function translateEnToIt(text) {
    if (!text || !text.trim()) return text;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=it&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Errore traduzione');
    const data = await res.json();
    return (data[0] || []).map(seg => seg[0]).join('');
  }

  // --- 1. COMPENDIO INCANTESIMI (Open5e) ---
  async function loadSpellsCompendium() {
    if (spellsLoaded) return;
    const status = document.getElementById('spellsCompStatus');
    if (status) status.textContent = '⏳ Caricamento incantesimi ufficiali...';

    try {
      let url = 'https://api.open5e.com/v1/spells/?limit=500&document__slug=wotc-srd';
      let all = [];
      while (url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Errore API');
        const json = await res.json();
        all = all.concat(json.results || []);
        url = json.next;
      }
      spellsData = all.sort((a, b) => a.level_int - b.level_int || a.name.localeCompare(b.name));
      spellsLoaded = true;
      renderSpellsCompendium(true);
    } catch {
      if (status) status.textContent = '⚠️ Impossibile caricare gli incantesimi. Controlla la connessione.';
    }
  }

  function renderSpellsCompendium(resetLimit = true) {
    const grid = document.getElementById('spellsCompGrid');
    const status = document.getElementById('spellsCompStatus');
    if (!grid) return;

    if (resetLimit) spellsLimit = 50;

    const q = (document.getElementById('spellCompSearch')?.value || '').trim().toLowerCase();
    const cls = (document.getElementById('spellCompClass')?.value || 'all').toLowerCase();
    const lvl = document.getElementById('spellCompLevel')?.value || 'all';

    const filtered = spellsData.filter(sp => {
      if (q && !sp.name.toLowerCase().includes(q)) return false;
      if (cls !== 'all' && !(sp.dnd_class || '').toLowerCase().includes(cls)) return false;
      if (lvl !== 'all' && String(sp.level_int) !== lvl) return false;
      return true;
    });

    if (status) status.textContent = `Incantesimi trovati: ${filtered.length} / ${spellsData.length}`;

    if (!filtered.length) {
      grid.innerHTML = `<p class="muted">Nessun incantesimo trovato con questi filtri.</p>`;
      return;
    }

    const visible = filtered.slice(0, spellsLimit);
    grid.innerHTML = visible.map(sp => `
      <div class="spell-comp-card" data-spell-slug="${sp.slug}">
        <div class="spell-comp-top">
          <strong>${sp.name}</strong>
          <span class="badge-pill">${sp.level_int === 0 ? 'Trucchetto' : `Liv. ${sp.level_int}`}</span>
        </div>
        <small class="muted">${sp.school} • ${sp.casting_time} • ${sp.range}</small>
        <div class="spell-comp-classes">${sp.dnd_class || ''}</div>
      </div>
    `).join('');

    if (filtered.length > spellsLimit) {
      const btn = document.createElement('button');
      btn.className = 'btn-gold';
      btn.style.gridColumn = '1 / -1';
      btn.textContent = `+ Mostra altri (${filtered.length - spellsLimit} rimanenti)`;
      btn.addEventListener('click', () => {
        spellsLimit += 50;
        renderSpellsCompendium(false);
      });
      grid.appendChild(btn);
    }

    grid.querySelectorAll('.spell-comp-card').forEach(card => {
      card.addEventListener('click', () => {
        const sp = spellsData.find(x => x.slug === card.dataset.spellSlug);
        if (sp) openSpellModal(sp);
      });
    });
  }

  function ensureSpellModal() {
    let modal = document.getElementById('spellCompModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'spellCompModal';
      modal.className = 'hidden';
      modal.innerHTML = `
        <div class="monster-modal-card">
          <div class="modal-header">
            <h3 id="spellModalTitle" style="margin:0; font-size:1.05rem;">Incantesimo</h3>
            <button class="btn-mini" id="btnCloseSpellModal">✕</button>
          </div>
          <div class="modal-body" id="spellModalBody"></div>
        </div>
      `;
      document.body.appendChild(modal);
      document.getElementById('btnCloseSpellModal').addEventListener('click', closeSpellModal);
      modal.addEventListener('click', e => {
        if (e.target.id === 'spellCompModal') closeSpellModal();
      });
    }
    return modal;
  }

  function renderSpellModalContent(sp, isIt) {
    document.getElementById('spellModalTitle').textContent = `${sp.name} (${sp.level_int === 0 ? 'Trucchetto' : `Liv. ${sp.level_int}`})`;
    const body = document.getElementById('spellModalBody');

    body.innerHTML = `
      <div class="monster-translate-bar" style="gap:8px; justify-content:space-between;">
        <button class="btn-gold" id="btnAddSpellToGrim" style="padding:7px 12px; font-size:0.82rem;">+ Aggiungi al Grimorio</button>
        <button class="btn-translate-monster" id="btnTranslateSpell">
          ${isIt ? '🇬🇧 Originale (EN)' : '🇮🇹 Traduci in Italiano'}
        </button>
      </div>
      <div class="monster-defenses">
        <p><strong>📚 Classi:</strong> ${sp.dnd_class || '-'}</p>
        <p><strong>⏱️ Tempo di Lancio:</strong> ${sp.casting_time} • <strong>🎯 Gittata:</strong> ${sp.range}</p>
        <p><strong>⏳ Durata:</strong> ${sp.duration} ${sp.concentration === 'yes' ? '(Concentrazione)' : ''}</p>
        <p><strong>🧩 Componenti:</strong> ${sp.components || '-'} ${sp.material ? `(${sp.material})` : ''}</p>
      </div>
      <h4 class="sub-section-title mt-12">📜 Effetto</h4>
      <p class="muted" style="white-space:pre-line;">${sp.desc || ''}</p>
      ${sp.higher_level ? `<h4 class="sub-section-title mt-12">⬆️ A Livelli Superiori</h4><p class="muted">${sp.higher_level}</p>` : ''}
    `;

    document.getElementById('btnAddSpellToGrim').addEventListener('click', e => {
      if (!Array.isArray(state.grimoire)) state.grimoire = [];
      state.grimoire.push({
        id: 'sp_' + Date.now(),
        name: sp.name,
        lvl: Number(sp.level_int) || 0,
        note: `${sp.casting_time} • ${sp.range} • ${sp.duration}`,
        prepared: true
      });
      if (typeof saveAndRender === 'function') saveAndRender();
      e.currentTarget.textContent = '✅ Aggiunto al Grimorio!';
      e.currentTarget.disabled = true;
    });

    document.getElementById('btnTranslateSpell').addEventListener('click', async e => {
      if (!currentSpell) return;
      const btn = e.currentTarget;
      if (currentSpellLang === 'it') {
        currentSpellLang = 'en';
        renderSpellModalContent(currentSpell, false);
        return;
      }
      btn.disabled = true;
      btn.textContent = '⏳ Traduzione...';
      try {
        if (!currentSpell._itCache) {
          const descIt = await translateEnToIt(currentSpell.desc || '');
          const higherIt = currentSpell.higher_level ? await translateEnToIt(currentSpell.higher_level) : '';
          currentSpell._itCache = { ...currentSpell, desc: descIt, higher_level: higherIt };
        }
        currentSpellLang = 'it';
        renderSpellModalContent(currentSpell._itCache, true);
      } catch {
        btn.disabled = false;
        btn.textContent = '⚠️ Riprova';
      }
    });
  }

  function openSpellModal(sp) {
    const modal = ensureSpellModal();
    currentSpell = sp;
    currentSpellLang = 'en';
    renderSpellModalContent(sp, false);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('spellModalBody').scrollTop = 0;
  }

  function closeSpellModal() {
    const modal = document.getElementById('spellCompModal');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // --- 2. GUIDA RAZZE & CLASSI ---
  function renderCodex(mode = 'classes') {
    const grid = document.getElementById('codexGrid');
    if (!grid) return;

    document.getElementById('btnCodexClasses')?.classList.toggle('active-tab-btn', mode === 'classes');
    document.getElementById('btnCodexRaces')?.classList.toggle('active-tab-btn', mode === 'races');

    if (mode === 'classes') {
      grid.innerHTML = CLASS_GUIDES.map(c => `
        <div class="codex-card">
          <div class="codex-top">
            <strong>${c.icon} ${c.name}</strong>
            <span class="badge-pill">${c.stat}</span>
          </div>
          <div class="codex-role">${c.role}</div>
          <p class="muted" style="margin:6px 0;">${c.desc}</p>
          <p style="font-size:0.82rem; margin:0 0 8px;"><strong>💡 Ideale se:</strong> ${c.ideal}</p>
          <button class="btn-mini" data-pick-class="${c.id}">✓ Usa questa Classe</button>
        </div>
      `).join('');

      grid.querySelectorAll('[data-pick-class]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sel = document.getElementById('classSelect');
          if (sel) {
            sel.value = btn.dataset.pickClass;
            sel.dispatchEvent(new Event('change'));
          }
          btn.textContent = '✅ Selezionata!';
        });
      });
    } else {
      grid.innerHTML = RACE_GUIDES.map(r => `
        <div class="codex-card">
          <div class="codex-top">
            <strong>${r.icon} ${r.name}</strong>
            <span class="badge-pill">${r.bonus}</span>
          </div>
          <p class="muted" style="margin:6px 0;">${r.desc}</p>
          <p style="font-size:0.82rem; margin:0 0 8px;"><strong>💡 Consigliata per:</strong> ${r.ideal}</p>
          <button class="btn-mini" data-pick-race="${r.id}">✓ Usa questa Razza</button>
        </div>
      `).join('');

      grid.querySelectorAll('[data-pick-race]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sel = document.getElementById('raceSelect');
          if (sel && [...sel.options].some(o => o.value === btn.dataset.pickRace)) {
            sel.value = btn.dataset.pickRace;
            sel.dispatchEvent(new Event('change'));
            btn.textContent = '✅ Selezionata!';
          } else {
            btn.textContent = 'ℹ️ Impostala come Razza Custom';
          }
        });
      });
    }
  }

  // --- 3. INIZIALIZZAZIONE ---
  document.addEventListener('DOMContentLoaded', () => {
    ['spellCompSearch', 'spellCompClass', 'spellCompLevel'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => renderSpellsCompendium(true));
      document.getElementById(id)?.addEventListener('change', () => renderSpellsCompendium(true));
    });

    document.querySelector('[data-tab="spells-compendium"]')?.addEventListener('click', loadSpellsCompendium);
    document.querySelector('[data-tab="codex"]')?.addEventListener('click', () => renderCodex('classes'));

    document.getElementById('btnCodexClasses')?.addEventListener('click', () => renderCodex('classes'));
    document.getElementById('btnCodexRaces')?.addEventListener('click', () => renderCodex('races'));

    renderCodex('classes');
  });
})();
