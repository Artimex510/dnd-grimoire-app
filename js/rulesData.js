const STATS = [
  { key: 'STR', label: 'Forza', short: 'FOR' },
  { key: 'DEX', label: 'Destrezza', short: 'DES' },
  { key: 'CON', label: 'Costituzione', short: 'COS' },
  { key: 'INT', label: 'Intelligenza', short: 'INT' },
  { key: 'WIS', label: 'Saggezza', short: 'SAG' },
  { key: 'CHA', label: 'Carisma', short: 'CAR' }
];

const EDITIONS = {
  '5.5e': {
    name: 'D&D 5.5e (2024)',
    pointBuyBudget: 27,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: 'Bonus Competenza',
    profByLevel: lvl => Math.ceil(lvl / 4) + 1,
    asiLevels: [4, 8, 12, 16, 19],
    savesMode: 'six',
    note: 'Bonus caratteristiche legati al Background (+2/+1), Maestrie d\'arma e incantesimi aggiornati.'
  },
  '5e': {
    name: 'D&D 5e (2014)',
    pointBuyBudget: 27,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: 'Bonus Competenza',
    profByLevel: lvl => Math.ceil(lvl / 4) + 1,
    asiLevels: [4, 8, 12, 16, 19],
    savesMode: 'six',
    note: 'Edizione classica 2014 con bonus razziali fissi e sistema Vantaggio/Svantaggio.'
  },
  '3.5e': {
    name: 'D&D 3.5e',
    pointBuyBudget: 28,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:6, 15:8 },
    profLabel: 'BAB Stimato',
    profByLevel: lvl => Math.floor(lvl * 0.75),
    asiLevels: [4, 8, 12, 16, 20],
    savesMode: 'three',
    note: 'Usa Bonus di Attacco Base (BAB), 3 Tiri Salvezza (Tempra, Riflessi, Volontà) e gradi abilità.'
  },
  '4e': {
    name: 'D&D 4e',
    pointBuyBudget: 22,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: '½ Livello',
    profByLevel: lvl => Math.floor(lvl / 2),
    asiLevels: [4, 8, 14, 18],
    savesMode: 'defenses',
    note: 'Poteri A Volontà, Incontro e Giornalieri. Aggiunge ½ livello a quasi tutti i tiri e Difese.'
  }
};

const RACES = [
  { id: 'human', name: 'Umano', speed: 9, bonuses: { STR: 1, CON: 1, DEX: 1 }, traits: 'Versatile, Talento Origine extra (5.5e), Ispirazione Eroica dopo Riposo Lungo.' },
  { id: 'elf', name: 'Elfo', speed: 9, bonuses: { DEX: 2, INT: 1 }, traits: 'Scurovisione 18m, Retaggio Fatato (Vantaggio vs Charme), Trance 4 ore.' },
  { id: 'dwarf', name: 'Nano', speed: 9, bonuses: { CON: 2, WIS: 1 }, traits: 'Scurovisione 36m, Resistenza al Veleno, +1 PF extra per livello (Robustezza Nanica).' },
  { id: 'dragonborn', name: 'Dragonide', speed: 9, bonuses: { STR: 2, CHA: 1 }, traits: 'Arma a Soffio elementale, Resistenza al danno del proprio lignaggio, Scurovisione 18m.' },
  { id: 'tiefling', name: 'Tiefling', speed: 9, bonuses: { CHA: 2, INT: 1 }, traits: 'Scurovisione 18m, Eredità Planare (incantesimi innati), Resistenza elementale.' },
  { id: 'halfling', name: 'Halfling', speed: 9, bonuses: { DEX: 2, CHA: 1 }, traits: 'Fortunato (ritiri gli 1 naturali sul d20), Coraggioso, Agilità Halfling.' },
  { id: 'gnome', name: 'Gnomo', speed: 9, bonuses: { INT: 2, CON: 1 }, traits: 'Scurovisione 18m, Astuzia Gnomesca (Vantaggio ai TS su INT, SAG e CAR).' },
  { id: 'orc', name: 'Orco', speed: 9, bonuses: { STR: 2, CON: 1 }, traits: 'Scatto Adrenalinico (Azione Bonus), Tenacia Implacabile (resti a 1 PF), Scurovisione 36m.' }
];

const CLASSES = {
  cleric: {
    name: 'Chierico', hitDie: 8, casterType: 'full', spellStat: 'WIS', saves: ['WIS', 'CHA'],
    playstyles: {
      healer: {
        label: 'Curatore Puro & Supporto',
        desc: 'Massimizza cure, rimozione condizioni e sopravvivenza del party mantenendo alta la Concentrazione.',
        priority: ['WIS', 'CON', 'DEX', 'STR', 'CHA', 'INT'],
        gear: ['Armatura Media (Mezza Armatura) + Scudo (CA ~19)', 'Simbolo Sacro inciso sullo scudo', 'Mazza o Pugnale di riserva'],
        spells: [
          { name: 'Parola Guaritrice', lvl: 1, why: 'Cura con Azione Bonus a distanza: rialza un alleato a terra senza perdere la tua Azione.' },
          { name: 'Benedizione', lvl: 1, why: '+1d4 a tutti i tiri per colpire e TS di 3 alleati. Statisticamente il miglior buff del gioco.' },
          { name: 'Aiuto', lvl: 2, why: 'Aumenta i PF massimi di 3 alleati per 8 ore senza Concentrazione.' },
          { name: 'Parola Guaritrice di Massa', lvl: 3, why: 'Cura l\'intero gruppo in un singolo turno con Azione Bonus.' },
          { name: 'Rianimare Morti / Revivify', lvl: 3, why: 'Assicurazione sulla vita del party (porta diamanti da 300 mo!).' }
        ]
      },
      frontline: {
        label: 'Chierico da Prima Linea (Tank/Danni)',
        desc: 'Armatura pesante e Guardiani Spirituali nel mezzo della mischia per fare danni costanti ad area.',
        priority: ['WIS', 'CON', 'STR', 'DEX', 'CHA', 'INT'],
        gear: ['Armatura Pesante (Corazza a Piastre o Maglia) + Scudo', 'Martello da Guerra', 'Simbolo Sacro'],
        spells: [
          { name: 'Guardiani Spirituali', lvl: 3, why: 'Il re dei danni del Chierico: rallenta e infligge 3d8 radiosi a chiunque ti stia vicino.' },
          { name: 'Arma Spirituale', lvl: 2, why: 'Attacco extra con Azione Bonus che scala con la tua Saggezza.' },
          { name: 'Dardo Tracciante', lvl: 1, why: '4d6 danni radiosi e dà Vantaggio al prossimo attacco di un alleato.' }
        ]
      }
    }
  },
  wizard: {
    name: 'Mago', hitDie: 6, casterType: 'full', spellStat: 'INT', saves: ['INT', 'WIS'],
    playstyles: {
      blaster: {
        label: 'Blaster / Danni ad Area',
        desc: 'Punta tutto su CD altissima per spazzare via gruppi di nemici con incantesimi elementali.',
        priority: ['INT', 'DEX', 'CON', 'WIS', 'CHA', 'STR'],
        gear: ['Armatura Magica (incantesimo) per CA 13 + DES', 'Bastone Arcano (+1 se disponibile)', 'Libro degli Incantesimi'],
        spells: [
          { name: 'Palla di Fuoco', lvl: 3, why: '8d6 danni ad area in 6m di raggio: lo standard d\'oro dal livello 5 in poi.' },
          { name: 'Dardo Incantato', lvl: 1, why: 'Colpisce sempre automaticamente, perfetto per spezzare la Concentrazione nemica.' },
          { name: 'Scudo', lvl: 1, why: '+5 alla CA come Reazione: ti salva la vita quando un boss ti prende di mira.' },
          { name: 'Passo Velato', lvl: 2, why: 'Teletrasporto di 9m con Azione Bonus per uscire subito dalla mischia.' }
        ]
      },
      control: {
        label: 'Controllore del Campo & Utilità',
        desc: 'Neutralizza i nemici prima che agiscano, manipolando terreno, azioni e magie avversarie.',
        priority: ['INT', 'CON', 'DEX', 'WIS', 'CHA', 'STR'],
        gear: ['Focus Arcano / Sfera', 'Mantello di Protezione', 'Componenti per rituali'],
        spells: [
          { name: 'Trama Ipnotica', lvl: 3, why: 'Disattiva un intero gruppo di nemici con un solo TS fallito.' },
          { name: 'Controincantesimo', lvl: 3, why: 'Annulla le magie letali dei maghi nemici come Reazione.' },
          { name: 'Ragnatela', lvl: 2, why: 'Blocca i nemici in area, dando Vantaggio agli attacchi del tuo gruppo.' },
          { name: 'Trova Famiglio', lvl: 1, why: 'Rituale gratuito: il gufo fa l\'azione Aiutare in combattimento senza subire attacchi.' }
        ]
      }
    }
  },
  fighter: {
    name: 'Guerriero', hitDie: 10, casterType: 'none', spellStat: null, saves: ['STR', 'CON'],
    playstyles: {
      dps: {
        label: 'Danni Esplosivi (Arma a Due Mani)',
        desc: 'Massimizza Forza, Attacco Extra e Azione Impetuosa per abbattere il bersaglio principale in 1 turno.',
        priority: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'],
        gear: ['Spadone (2d6) o Alabarda (portata 3m)', 'Armatura Pesante (Corazza a Piastre)', 'Giavellotti per bersagli a distanza'],
        spells: [{ name: 'Nessuna magia (Classe Marziale)', lvl: 0, why: 'Sfrutta Recuperare Energie, Azione Impetuosa e le Maestrie d\'Arma (5.5e).' }]
      },
      tank: {
        label: 'Bastione Difensivo (Spada e Scudo)',
        desc: 'CA altissima e tanti PF per bloccare i nemici e proteggere gli incantatori.',
        priority: ['STR', 'CON', 'WIS', 'DEX', 'CHA', 'INT'],
        gear: ['Spada Lunga + Scudo (+2 CA)', 'Armatura Pesante', 'Stile di Combattimento: Difesa (+1 CA)'],
        spells: [{ name: 'Nessuna magia (Classe Marziale)', lvl: 0, why: 'Usa Attacchi di Opportunità e manovre/maestrie per inchiodare i nemici su di te.' }]
      }
    }
  },
  paladin: {
    name: 'Paladino', hitDie: 10, casterType: 'half', spellStat: 'CHA', saves: ['WIS', 'CHA'],
    playstyles: {
      smite: {
        label: 'Punizione Divina & Aura (Liv. 6 Top!)',
        desc: 'Dal livello 6 ottieni Aura di Protezione: sommi il tuo Carisma a TUTTI i tiri salvezza tuoi e degli alleati vicini.',
        priority: ['STR', 'CHA', 'CON', 'WIS', 'DEX', 'INT'],
        gear: ['Armatura Pesante + Scudo (o Spadone)', 'Simbolo Sacro', 'Spada Lunga / Martello da Guerra'],
        spells: [
          { name: 'Punizione Divina', lvl: 1, why: 'Esplodi danni radiosi extra sui colpi critici.' },
          { name: 'Benedizione', lvl: 1, why: 'Sommato alla tua Aura di livello 6, rende il party quasi immune ai TS.' },
          { name: 'Trova Destriero', lvl: 2, why: 'Cavalcatura intelligente evocabile per mobilità enorme.' }
        ]
      }
    }
  },
  rogue: {
    name: 'Ladro', hitDie: 8, casterType: 'none', spellStat: null, saves: ['DEX', 'INT'],
    playstyles: {
      assassin: {
        label: 'Attacco Furtivo & Mobilità',
        desc: 'Colpisce con Destrezza massima, infligge d6 bonus con Furtivo e si nasconde/disimpegna con Azione Bonus.',
        priority: ['DEX', 'CON', 'WIS', 'INT', 'CHA', 'STR'],
        gear: ['Stocco (1d8) o 2 Spade Corte', 'Arco Corto', 'Armatura di Cuoio Borchiato (12 + DES)', 'Arnesi da Scasso'],
        spells: [{ name: 'Nessuna magia (Esperto)', lvl: 0, why: 'Punta su Azione Scaltra e Schivata Prodigiosa (dimezzi il danno di un attacco come Reazione).' }]
      }
    }
  },
  barbarian: {
    name: 'Barbaro', hitDie: 12, casterType: 'none', spellStat: null, saves: ['STR', 'CON'],
    playstyles: {
      berserker: {
        label: 'Ira Inarrestabile (Tank / Danni)',
        desc: 'Dimezza i danni fisici in Ira e attacca con Vantaggio grazie ad Attacco Irruento.',
        priority: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'],
        gear: ['Ascia Bipenne (1d12) o Spadone', 'Difesa Senza Armatura (10 + DES + COS) o Mezza Armatura', 'Asce da Lancio'],
        spells: [{ name: 'Nessuna magia (Ira)', lvl: 0, why: 'In Ira non puoi lanciare o mantenere concentrazione su magie: punta tutto su forza bruta e resistenza.' }]
      }
    }
  },
  warlock: {
    name: 'Warlock', hitDie: 8, casterType: 'pact', spellStat: 'CHA', saves: ['WIS', 'CHA'],
    playstyles: {
      eldritch: {
        label: 'Deflagrazione Occulta (DPS Costante)',
        desc: 'Recupera tutti gli slot con Riposo Breve e spara raggi potenziati da Suppliche Occulte.',
        priority: ['CHA', 'CON', 'DEX', 'WIS', 'INT', 'STR'],
        gear: ['Armatura di Cuoio Borchiato', 'Focus Arcano', 'Pugnale'],
        spells: [
          { name: 'Deflagrazione Occulta', lvl: 0, why: 'Il miglior trucchetto del gioco: al livello 6 spari 2 raggi da 1d10 + CAR ciascuno.' },
          { name: 'Sortilegio (Hex)', lvl: 1, why: '+1d6 necrotico su ogni raggio che colpisce.' },
          { name: 'Fame di Hadar', lvl: 3, why: 'Controllo d\'area devastante: acceca e danneggia automaticamente i nemici.' }
        ]
      }
    }
  },
  bard: {
    name: 'Bardo', hitDie: 8, casterType: 'full', spellStat: 'CHA', saves: ['DEX', 'CHA'],
    playstyles: {
      support: {
        label: 'Supporto, Face & Controllo',
        desc: 'Ispirazione Bardica per salvare i tiri del party e magie di controllo mentale.',
        priority: ['CHA', 'DEX', 'CON', 'WIS', 'INT', 'STR'],
        gear: ['Armatura di Cuoio Borchiato', 'Strumento Musicale (Focus)', 'Stocco'],
        spells: [
          { name: 'Parola Guaritrice', lvl: 1, why: 'Cura istantanea a distanza con Azione Bonus.' },
          { name: 'Trama Ipnotica', lvl: 3, why: 'Vince gli scontri neutralizzando gruppi interi di avversari.' },
          { name: 'Invisibilità', lvl: 2, why: 'Perfetta per infiltrazioni o salvare un alleato in fin di vita.' }
        ]
      }
    }
  },
  ranger: {
    name: 'Ranger', hitDie: 10, casterType: 'half', spellStat: 'WIS', saves: ['STR', 'DEX'],
    playstyles: {
      archer: {
        label: 'Arciere Esploratore',
        desc: 'Danni costanti dalla distanza con Marchio del Cacciatore e grande utilità fuori dal combattimento.',
        priority: ['DEX', 'WIS', 'CON', 'STR', 'INT', 'CHA'],
        gear: ['Arco Lungo (1d8) + 20 Frecce', 'Armatura Media (Corazza a Scaglie o Cuoio Borchiato)', '2 Spade Corte'],
        spells: [
          { name: 'Marchio del Cacciatore', lvl: 1, why: '+1d6 danni su ogni freccia che colpisce il bersaglio.' },
          { name: 'Passare Senza Tracce', lvl: 2, why: '+10 a Furtività per TUTTO il gruppo: imboscate garantite.' },
          { name: 'Bacca Benefica', lvl: 1, why: '10 bacche curative da 1 PF per rialzare alleati o curare tra uno scontro e l\'altro.' }
        ]
      }
    }
  }
};

// Tabelle Slot Incantesimo per livello (1-20)
const FULL_CASTER_SLOTS = {
  1:[2], 2:[3], 3:[4,2], 4:[4,3], 5:[4,3,2], 6:[4,3,3], 7:[4,3,3,1], 8:[4,3,3,2], 9:[4,3,3,3,1], 10:[4,3,3,3,2],
  11:[4,3,3,3,2,1], 12:[4,3,3,3,2,1], 13:[4,3,3,3,2,1,1], 14:[4,3,3,3,2,1,1], 15:[4,3,3,3,2,1,1,1],
  16:[4,3,3,3,2,1,1,1], 17:[4,3,3,3,2,1,1,1,1], 18:[4,3,3,3,3,1,1,1,1], 19:[4,3,3,3,3,2,1,1,1], 20:[4,3,3,3,3,2,2,1,1]
};

const CONDITIONS = [
  { id: 'prone', name: 'Prono', tip: 'Svantaggio ai tuoi attacchi; chi ti attacca in mischia ha Vantaggio.' },
  { id: 'poisoned', name: 'Avvelenato', tip: 'Svantaggio ai tiri per colpire e alle prove di caratteristica.' },
  { id: 'frightened', name: 'Spaventato', tip: 'Svantaggio a prove e attacchi finché vedi la fonte della paura.' },
  { id: 'restrained', name: 'Trattenuto', tip: 'Velocità 0, Svantaggio ai tuoi attacchi e TS DES; nemici hanno Vantaggio su di te.' },
  { id: 'stunned', name: 'Stordito', tip: 'Incapacitato, fallisci automaticamente TS FOR e DES.' },
  { id: 'invisible', name: 'Invisibile', tip: 'Vantaggio ai tuoi attacchi; chi ti attacca ha Svantaggio.' }
];

const INFO_GUIDES = {
  editions: {
    title: 'Differenze tra Edizioni D&D',
    html: `
      <p>Scegliere l'edizione cambia le regole matematiche usate dall'app:</p>
      <ul>
        <li><strong>D&D 5.5e (2024):</strong> Point Buy da 27 punti, bonus +2/+1 dal Background, Maestrie d'Arma e nuovi incantesimi bilanciati.</li>
        <li><strong>D&D 5e (2014):</strong> Regolamento classico da 27 punti con bonus legati alla Razza.</li>
        <li><strong>D&D 3.5e:</strong> Sistema più simulativo con Bonus Attacco Base (BAB) e 3 Tiri Salvezza (Tempra, Riflessi, Volontà).</li>
        <li><strong>D&D 4e:</strong> Sistema tattico su griglia con 22 punti base, Difese e bonus ½ livello.</li>
      </ul>`
  },
  creation: {
    title: 'Partire dal Livello 6 (o superiore)',
    html: `
      <p>Quando inizi una campagna oltre il livello 1, il budget di <strong>Point Buy (27 punti)</strong> non cambia, ma ottieni automaticamente:</p>
      <ul>
        <li><strong>ASI / Talenti:</strong> +2 punti caratteristica ogni volta che raggiungi i livelli 4, 8, 12, 16, 19.</li>
        <li><strong>Punti Ferita:</strong> Al livello 1 prendi il massimo del Dado Vita + COS; ai livelli successivi la media arrotondata per eccesso + COS.</li>
        <li><strong>Bonus Competenza:</strong> Sale da +2 (liv 1–4) a <strong>+3 (liv 5–8)</strong>, fino a +6 (liv 17–20).</li>
      </ul>`
  },
  presets: {
    title: 'Come funzionano le 3 Strategie',
    html: `
      <ul>
        <li><strong>🔥 Aggressiva (Min-Max):</strong> Spinge al massimo la statistica primaria (15 base + bonus + ASI) per massimizzare danni o CD delle magie, sacrificando le statistiche secondarie (8).</li>
        <li><strong>⚖️ Equilibrata (Consigliata):</strong> Statistica primaria alta senza punti deboli disastrosi nei tiri salvezza importanti.</li>
        <li><strong>🛡️ Contenitiva (Sopravvivenza):</strong> Prioritizza Costituzione e Destrezza per avere più PF, CA migliore e non perdere mai la Concentrazione.</li>
      </ul>`
  },
  pointbuy: {
    title: 'Regole del Point Buy (27 Punti)',
    html: `
      <p>Tutte le statistiche partono da <strong>8</strong> (costo 0) e possono arrivare fino a <strong>15</strong> prima dei bonus razziali/livello:</p>
      <ul>
        <li>Da 8 a 13: ogni +1 costa <strong>1 punto</strong>.</li>
        <li>Da 13 a 14: costa <strong>2 punti</strong> (totale 7).</li>
        <li>Da 14 a 15: costa <strong>2 punti</strong> (totale 9).</li>
      </ul>
      <p>I modificatori si calcolano sempre con la formula: <code>floor((Statistica - 10) / 2)</code>. Punta sempre a <strong>numeri pari</strong> (14, 16, 18, 20) perché i dispari non aumentano il modificatore!</p>`
  },
  spells: {
    title: 'Quante magie posso usare al giorno?',
    html: `
      <p>Ogni volta che lanci un incantesimo di livello 1 o superiore spendi uno <strong>Slot Incantesimo</strong> di quel livello (o superiore per potenziarlo).</p>
      <ul>
        <li><strong>Trucchetti (Livello 0):</strong> Sono infiniti, puoi lanciarli quante volte vuoi senza spendere slot.</li>
        <li><strong>Recupero:</strong> Quasi tutte le classi recuperano gli slot dopo un <strong>Riposo Lungo (8 ore)</strong>. Il <strong>Warlock</strong> li recupera già con un <strong>Riposo Breve (1 ora)</strong>!</li>
      </ul>`
  },
  castingRules: {
    title: 'Posso lanciare più di una magia in un turno?',
    html: `
      <p><strong>In D&D 5.5e (2024):</strong> Puoi spendere al massimo <strong>uno Slot Incantesimo per turno</strong>. Quindi puoi lanciare una magia con slot (es. <em>Parola Guaritrice</em> come Azione Bonus) + un <strong>Trucchetto</strong> (es. <em>Fiamma Sacra</em> come Azione), oppure un incantesimo da un oggetto magico che non usa slot.</p>
      <p><strong>Concentrazione:</strong> Puoi mantenere attivo <strong>un solo incantesimo a Concentrazione</strong> alla volta. Se subisci danni, fai un TS su Costituzione (CD 10 o metà danno subito, il maggiore).</p>`
  },
  equipment: {
    title: 'Come funziona la Classe Armatura (CA)',
    html: `
      <ul>
        <li><strong>Armatura Leggera:</strong> CA base + tutto il mod. Destrezza.</li>
        <li><strong>Armatura Media:</strong> CA base + mod. Destrezza (massimo +2).</li>
        <li><strong>Armatura Pesante:</strong> CA fissa alta (es. 18 per Piastre), ignora la Destrezza ma richiede Forza adeguata.</li>
        <li><strong>Scudo:</strong> aggiunge sempre <strong>+2 alla CA</strong>.</li>
      </ul>`
  },
  rests: {
    title: 'Riposo Breve vs Riposo Lungo',
    html: `
      <p><strong>Riposo Breve (1 ora):</strong> Puoi spendere Dadi Vita per curarti. Il Warlock recupera gli slot; il Guerriero recupera Azione Impetuosa e Recuperare Energie.</p>
      <p><strong>Riposo Lungo (8 ore):</strong> Recuperi <strong>tutti i PF</strong> e <strong>tutti gli Slot Incantesimo</strong>.</p>`
  },
  saves: {
    title: 'Tiri Salvezza e Modificatori',
    html: `
      <p>Quando un nemico o una trappola ti costringe a un Tiro Salvezza, tiri <code>1d20 + Modificatore della caratteristica</code>. Se la tua classe è <strong>competente</strong> in quel tiro salvezza (segnato con ★), sommi anche il <strong>Bonus di Competenza</strong>.</p>`
  },
  combat: {
    title: 'Gestione Combattimento',
    html: `
      <p>Usa i pulsanti delle Condizioni per ricordare subito eventuali Svantaggi. Ricorda che Vantaggio e Svantaggio non si sommano ma si annullano a vicenda.</p>`
  },
  calculator: {
    title: 'Calcolatore Verifica Tiro',
    html: `
      <p>Utile quando vuoi verificare subito la matematica dietro un tiro in sessione. Inserisci il numero uscito sul tuo dado d20, scegli la caratteristica e la competenza: l'app applica automaticamente i modificatori reali della tua scheda attuale.</p>`
  }
};
