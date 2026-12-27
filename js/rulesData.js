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
    name: 'D&D 5.5e (2024)', pointBuyBudget: 27,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: 'Bonus Competenza', profByLevel: lvl => Math.ceil(lvl / 4) + 1,
    asiLevels: [4, 8, 12, 16, 19], savesMode: 'six',
    note: 'Bonus dal Background (+2/+1), Maestrie d\'arma e sottoclassi al livello 3.'
  },
  '5e': {
    name: 'D&D 5e (2014)', pointBuyBudget: 27,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: 'Bonus Competenza', profByLevel: lvl => Math.ceil(lvl / 4) + 1,
    asiLevels: [4, 8, 12, 16, 19], savesMode: 'six',
    note: 'Edizione classica 2014 con bonus razziali fissi e sistema Vantaggio/Svantaggio.'
  },
  '3.5e': {
    name: 'D&D 3.5e', pointBuyBudget: 28,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:6, 15:8 },
    profLabel: 'BAB Stimato', profByLevel: lvl => Math.floor(lvl * 0.75),
    asiLevels: [4, 8, 12, 16, 20], savesMode: 'three',
    note: 'Usa Bonus di Attacco Base (BAB) e 3 Tiri Salvezza (Tempra, Riflessi, Volontà).'
  },
  '4e': {
    name: 'D&D 4e', pointBuyBudget: 22,
    pointBuyCost: { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 },
    profLabel: '½ Livello', profByLevel: lvl => Math.floor(lvl / 2),
    asiLevels: [4, 8, 14, 18], savesMode: 'defenses',
    note: 'Poteri A Volontà, Incontro e Giornalieri. Aggiunge ½ livello a tiri e Difese.'
  }
};

const RACES = [
  { id: 'human', name: 'Umano', speed: 9, bonuses: { STR: 1, CON: 1, DEX: 1 }, traits: 'Versatile, Talento Origine extra (5.5e), Ispirazione Eroica dopo Riposo Lungo.' },
  { id: 'elf', name: 'Elfo (Alto / Silvano / Drow)', speed: 9, bonuses: { DEX: 2, INT: 1 }, traits: 'Scurovisione 18m, Retaggio Fatato (Vantaggio vs Charme), Trance 4 ore.' },
  { id: 'dwarf', name: 'Nano', speed: 9, bonuses: { CON: 2, WIS: 1 }, traits: 'Scurovisione 36m, Resistenza al Veleno, +1 PF extra per livello (Robustezza Nanica).' },
  { id: 'dragonborn', name: 'Dragonide', speed: 9, bonuses: { STR: 2, CHA: 1 }, traits: 'Arma a Soffio elementale, Resistenza al danno del proprio lignaggio, Volo draconico (liv. 5 in 5.5e).' },
  { id: 'tiefling', name: 'Tiefling', speed: 9, bonuses: { CHA: 2, INT: 1 }, traits: 'Scurovisione 18m, Eredità Planare (incantesimi innati), Resistenza elementale.' },
  { id: 'halfling', name: 'Halfling', speed: 9, bonuses: { DEX: 2, CHA: 1 }, traits: 'Fortunato (ritiri gli 1 naturali sul d20), Coraggioso, Agilità Halfling.' },
  { id: 'gnome', name: 'Gnomo', speed: 9, bonuses: { INT: 2, CON: 1 }, traits: 'Scurovisione 18m, Astuzia Gnomesca (Vantaggio ai TS su INT, SAG e CAR).' },
  { id: 'orc', name: 'Orco', speed: 9, bonuses: { STR: 2, CON: 1 }, traits: 'Scatto Adrenalinico (Azione Bonus), Tenacia Implacabile (resti a 1 PF), Scurovisione 36m.' },
  { id: 'goliath', name: 'Goliath', speed: 10.5, bonuses: { STR: 2, CON: 1 }, traits: 'Discendenza Gigante (potere elementale), Forma Grande (liv. 5), Corporatura Possente.' },
  { id: 'aasimar', name: 'Aasimar', speed: 9, bonuses: { CHA: 2, WIS: 1 }, traits: 'Resistenza Radioso e Necrotico, Mani Guaritrici, Rivelazione Celestiale (ali/aura).' },
  { id: 'halfelf', name: 'Mezzelfo (5e / Legacy)', speed: 9, bonuses: { CHA: 2, DEX: 1 }, traits: 'Scurovisione 18m, Retaggio Fatato, 2 competenze extra nelle abilità.' },
  { id: 'halforc', name: 'Mezzorco (5e / Legacy)', speed: 9, bonuses: { STR: 2, CON: 1 }, traits: 'Scurovisione 18m, Tenacia Implacabile, Attacchi Selvaggi (dado extra sui critici).' }
];

const CLASSES = {
  barbarian: {
    name: 'Barbaro', hitDie: 12, casterType: 'none', spellStat: null, saves: ['STR', 'CON'],
    subclasses: ['Cammino del Berserker', 'Cammino del Cuore Selvaggio (Totem)', 'Cammino dell\'Albero del Mondo', 'Cammino dello Zelota'],
    playstyles: {
      berserker: {
        label: 'Ira Inarrestabile (Tank / Danni)',
        desc: 'Dimezza i danni fisici in Ira e attacca con Vantaggio grazie ad Attacco Irruento.',
        priority: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'],
        gear: ['Ascia Bipenne (1d12) o Spadone', 'Difesa Senza Armatura o Mezza Armatura', 'Asce da Lancio'],
        spells: [{ name: 'Nessuna magia (Ira)', lvl: 0, why: 'In Ira non puoi lanciare o mantenere concentrazione su magie.' }]
      }
    }
  },
  bard: {
    name: 'Bardo', hitDie: 8, casterType: 'full', spellStat: 'CHA', saves: ['DEX', 'CHA'],
    subclasses: ['Collegio della Sapienza', 'Collegio del Valore', 'Collegio dell\'Incanto', 'Collegio della Danza'],
    playstyles: {
      support: {
        label: 'Supporto, Face & Controllo',
        desc: 'Ispirazione Bardica per salvare i tiri del party e magie di controllo mentale.',
        priority: ['CHA', 'DEX', 'CON', 'WIS', 'INT', 'STR'],
        gear: ['Armatura di Cuoio Borchiato', 'Strumento Musicale (Focus)', 'Stocco'],
        spells: [
          { name: 'Parola Guaritrice', lvl: 1, why: 'Cura istantanea a distanza con Azione Bonus.' },
          { name: 'Trama Ipnotica', lvl: 3, why: 'Neutralizza gruppi interi di nemici con un solo TS.' },
          { name: 'Invisibilità', lvl: 2, why: 'Perfetta per infiltrazioni o salvare un alleato.' }
        ]
      }
    }
  },
  cleric: {
    name: 'Chierico', hitDie: 8, casterType: 'full', spellStat: 'WIS', saves: ['WIS', 'CHA'],
    subclasses: ['Dominio della Vita', 'Dominio della Luce', 'Dominio della Guerra', 'Dominio dell\'Inganno'],
    playstyles: {
      healer: {
        label: 'Curatore Puro & Supporto',
        desc: 'Massimizza cure, rimozione condizioni e sopravvivenza del party mantenendo alta la Concentrazione.',
        priority: ['WIS', 'CON', 'DEX', 'STR', 'CHA', 'INT'],
        gear: ['Mezza Armatura + Scudo (CA ~19)', 'Simbolo Sacro sullo scudo', 'Mazza'],
        spells: [
          { name: 'Parola Guaritrice', lvl: 1, why: 'Rialza un alleato a terra con Azione Bonus.' },
          { name: 'Benedizione', lvl: 1, why: '+1d4 a tutti i tiri per colpire e TS di 3 alleati.' },
          { name: 'Aiuto', lvl: 2, why: 'Aumenta i PF massimi di 3 alleati senza Concentrazione.' },
          { name: 'Rianimare Morti / Revivify', lvl: 3, why: 'Salva un compagno morto entro 1 minuto.' }
        ]
      },
      frontline: {
        label: 'Prima Linea (Tank / Danni)',
        desc: 'Armatura pesante e Guardiani Spirituali nel mezzo della mischia.',
        priority: ['WIS', 'CON', 'STR', 'DEX', 'CHA', 'INT'],
        gear: ['Armatura Pesante + Scudo', 'Martello da Guerra', 'Simbolo Sacro'],
        spells: [
          { name: 'Guardiani Spirituali', lvl: 3, why: '3d8 danni radiosi ad area e rallenta i nemici.' },
          { name: 'Arma Spirituale', lvl: 2, why: 'Attacco extra con Azione Bonus che scala su SAG.' }
        ]
      }
    }
  },
  druid: {
    name: 'Druido', hitDie: 8, casterType: 'full', spellStat: 'WIS', saves: ['INT', 'WIS'],
    subclasses: ['Circolo della Luna', 'Circolo della Terra', 'Circolo delle Stelle', 'Circolo del Mare'],
    playstyles: {
      wildshape: {
        label: 'Forma Selvatica & Controllo',
        desc: 'Lancia una magia a Concentrazione e poi trasformati in bestia per combattere in prima linea.',
        priority: ['WIS', 'CON', 'DEX', 'INT', 'CHA', 'STR'],
        gear: ['Armatura di Cuoio Borchiato + Scudo di legno', 'Focus Druidico', 'Randello (Shillelagh)'],
        spells: [
          { name: 'Intralciare', lvl: 1, why: 'Trattiene i nemici in area dando Vantaggio a tutto il party.' },
          { name: 'Passare Senza Tracce', lvl: 2, why: '+10 a Furtività per tutto il gruppo.' },
          { name: 'Evoca Animali', lvl: 3, why: 'Danni costanti e controllo tattico della mappa.' }
        ]
      }
    }
  },
  fighter: {
    name: 'Guerriero', hitDie: 10, casterType: 'none', spellStat: null, saves: ['STR', 'CON'],
    subclasses: ['Maestro di Battaglia', 'Campione', 'Cavaliere Mistico', 'Guerriero Psionico'],
    playstyles: {
      dps: {
        label: 'Danni Esplosivi (Arma a Due Mani)',
        desc: 'Massimizza Forza, Attacco Extra e Azione Impetuosa per eliminare i boss.',
        priority: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'],
        gear: ['Spadone (2d6) o Alabarda', 'Armatura Pesante (Piastre)', 'Giavellotti'],
        spells: [{ name: 'Nessuna magia (Marziale)', lvl: 0, why: 'Sfrutta Azione Impetuosa, Recuperare Energie e Maestrie d\'Arma.' }]
      },
      tank: {
        label: 'Bastione Difensivo (Spada e Scudo)',
        desc: 'CA altissima e tanti PF per proteggere gli incantatori.',
        priority: ['STR', 'CON', 'WIS', 'DEX', 'CHA', 'INT'],
        gear: ['Spada Lunga + Scudo (+2 CA)', 'Armatura Pesante', 'Stile Difesa (+1 CA)'],
        spells: [{ name: 'Nessuna magia (Marziale)', lvl: 0, why: 'Controlla la prima linea con Attacchi di Opportunità.' }]
      }
    }
  },
  monk: {
    name: 'Monaco', hitDie: 8, casterType: 'none', spellStat: null, saves: ['STR', 'DEX'],
    subclasses: ['Guerriero della Mano Aperta', 'Guerriero dell\'Ombra', 'Guerriero degli Elementi', 'Guerriero della Misericordia'],
    playstyles: {
      striker: {
        label: 'Arti Marziali & Colpo Stordente',
        desc: 'Velocità estrema, raffica di colpi e Colpo Stordente per bloccare i nemici chiave.',
        priority: ['DEX', 'WIS', 'CON', 'STR', 'INT', 'CHA'],
        gear: ['Difesa Senza Armatura (10 + DES + SAG)', 'Spada Corta / Lancia', 'Dardi'],
        spells: [{ name: 'Punti Concentrazione / Ki', lvl: 0, why: 'Usa Raffica di Colpi e Colpo Stordente; recuperi tutto con Riposo Breve.' }]
      }
    }
  },
  paladin: {
    name: 'Paladino', hitDie: 10, casterType: 'half', spellStat: 'CHA', saves: ['WIS', 'CHA'],
    subclasses: ['Giuramento di Devozione', 'Giuramento di Vendetta', 'Giuramento degli Antichi', 'Giuramento di Gloria'],
    playstyles: {
      smite: {
        label: 'Punizione Divina & Aura (Liv. 6 Top!)',
        desc: 'Dal livello 6 ottieni Aura di Protezione: sommi Carisma a TUTTI i TS tuoi e degli alleati vicini.',
        priority: ['STR', 'CHA', 'CON', 'WIS', 'DEX', 'INT'],
        gear: ['Armatura Pesante + Scudo (o Spadone)', 'Simbolo Sacro', 'Spada Lunga'],
        spells: [
          { name: 'Punizione Divina', lvl: 1, why: 'Danni radiosi extra devastanti sui critici.' },
          { name: 'Benedizione', lvl: 1, why: 'Sommato all\'Aura di liv. 6 rende il party quasi invulnerabile ai TS.' },
          { name: 'Trova Destriero', lvl: 2, why: 'Cavalcatura evocabile sempre pronta.' }
        ]
      }
    }
  },
  ranger: {
    name: 'Ranger', hitDie: 10, casterType: 'half', spellStat: 'WIS', saves: ['STR', 'DEX'],
    subclasses: ['Cacciatore', 'Signore delle Bestie', 'Cacciatore delle Tenebre (Gloom Stalker)', 'Viandante Fatato'],
    playstyles: {
      archer: {
        label: 'Arciere Esploratore',
        desc: 'Danni costanti dalla distanza con Marchio del Cacciatore e utilità in esplorazione.',
        priority: ['DEX', 'WIS', 'CON', 'STR', 'INT', 'CHA'],
        gear: ['Arco Lungo (1d8)', 'Armatura Media o Cuoio Borchiato', '2 Spade Corte'],
        spells: [
          { name: 'Marchio del Cacciatore', lvl: 1, why: '+1d6 danni su ogni freccia che colpisce.' },
          { name: 'Passare Senza Tracce', lvl: 2, why: '+10 a Furtività per tutto il party.' }
        ]
      }
    }
  },
  rogue: {
    name: 'Ladro', hitDie: 8, casterType: 'none', spellStat: null, saves: ['DEX', 'INT'],
    subclasses: ['Assassino', 'Furfante', 'Mistificatore Arcano', 'Lama dell\'Anima'],
    playstyles: {
      assassin: {
        label: 'Attacco Furtivo & Mobilità',
        desc: 'Destrezza massima, d6 bonus con Furtivo e Azione Scaltra per colpire e sparire.',
        priority: ['DEX', 'CON', 'WIS', 'INT', 'CHA', 'STR'],
        gear: ['Stocco (1d8) o 2 Spade Corte', 'Arco Corto', 'Cuoio Borchiato', 'Arnesi da Scasso'],
        spells: [{ name: 'Nessuna magia (Esperto)', lvl: 0, why: 'Schivata Prodigiosa dimezza il danno di un attacco come Reazione.' }]
      }
    }
  },
  sorcerer: {
    name: 'Stregone', hitDie: 6, casterType: 'full', spellStat: 'CHA', saves: ['CON', 'CHA'],
    subclasses: ['Stirpe Draconica', 'Magia Selvaggia', 'Anima Meccanica', 'Mente Aberrante'],
    playstyles: {
      metamagic: {
        label: 'Metamagia & Danni Rapidi',
        desc: 'Modifica le magie con Incantesimo Rapido/Raddoppiato e ha competenza nativa nei TS su Costituzione.',
        priority: ['CHA', 'CON', 'DEX', 'WIS', 'INT', 'STR'],
        gear: ['Focus Arcano', 'Armatura Magica (o Scaglie Draconiche)', 'Pugnale'],
        spells: [
          { name: 'Palla di Fuoco', lvl: 3, why: '8d6 ad area, potenziabile con Metamagia.' },
          { name: 'Scudo', lvl: 1, why: '+5 alla CA come Reazione.' },
          { name: 'Velocità (Haste)', lvl: 3, why: 'Raddoppia velocità, +2 CA e 1 azione extra a un alleato.' }
        ]
      }
    }
  },
  warlock: {
    name: 'Warlock', hitDie: 8, casterType: 'pact', spellStat: 'CHA', saves: ['WIS', 'CHA'],
    subclasses: ['Patrono Immondo', 'Patrono Fatato', 'Grande Antico', 'Patrono Celestiale'],
    playstyles: {
      eldritch: {
        label: 'Deflagrazione Occulta (DPS Costante)',
        desc: 'Recupera tutti gli slot con Riposo Breve e spara raggi potenziati dalle Suppliche.',
        priority: ['CHA', 'CON', 'DEX', 'WIS', 'INT', 'STR'],
        gear: ['Cuoio Borchiato', 'Focus Arcano', 'Pugnale'],
        spells: [
          { name: 'Deflagrazione Occulta', lvl: 0, why: 'Al liv. 6 spari 2 raggi da 1d10 + CAR ciascuno.' },
          { name: 'Sortilegio (Hex)', lvl: 1, why: '+1d6 necrotico su ogni raggio.' },
          { name: 'Fame di Hadar', lvl: 3, why: 'Acceca e danneggia automaticamente i nemici in area.' }
        ]
      }
    }
  },
  wizard: {
    name: 'Mago', hitDie: 6, casterType: 'full', spellStat: 'INT', saves: ['INT', 'WIS'],
    subclasses: ['Evocatore', 'Abiuratore', 'Divinatore', 'Illusionista'],
    playstyles: {
      blaster: {
        label: 'Blaster / Danni ad Area',
        desc: 'Punta tutto su CD altissima per spazzare via gruppi di nemici.',
        priority: ['INT', 'DEX', 'CON', 'WIS', 'CHA', 'STR'],
        gear: ['Armatura Magica (13 + DES)', 'Bastone Arcano', 'Libro degli Incantesimi'],
        spells: [
          { name: 'Palla di Fuoco', lvl: 3, why: '8d6 danni ad area in 6m di raggio.' },
          { name: 'Scudo', lvl: 1, why: '+5 alla CA come Reazione.' },
          { name: 'Passo Velato', lvl: 2, why: 'Teletrasporto 9m con Azione Bonus.' }
        ]
      },
      control: {
        label: 'Controllore del Campo',
        desc: 'Neutralizza i nemici manipolando terreno e magie avversarie.',
        priority: ['INT', 'CON', 'DEX', 'WIS', 'CHA', 'STR'],
        gear: ['Focus Arcano', 'Libro degli Incantesimi', 'Componenti rituali'],
        spells: [
          { name: 'Trama Ipnotica', lvl: 3, why: 'Disattiva interi gruppi di nemici.' },
          { name: 'Controincantesimo', lvl: 3, why: 'Annulla le magie nemiche come Reazione.' },
          { name: 'Ragnatela', lvl: 2, why: 'Blocca i nemici dando Vantaggio al party.' }
        ]
      }
    }
  },
  artificer: {
    name: 'Artificiere', hitDie: 8, casterType: 'half', spellStat: 'INT', saves: ['CON', 'INT'],
    subclasses: ['Fabbro da Battaglia', 'Artigliere', 'Armaiolo', 'Alchimista'],
    playstyles: {
      inventor: {
        label: 'Infusioni & Supporto Tecnico',
        desc: 'Crea oggetti magici (+1 a CA o armi) e attacca usando Intelligenza.',
        priority: ['INT', 'CON', 'DEX', 'WIS', 'CHA', 'STR'],
        gear: ['Armatura Media + Scudo', 'Arnesi da Inventore', 'Balestra / Arma Infusa'],
        spells: [
          { name: 'Cura Ferite', lvl: 1, why: 'Supporto curativo basato su Intelligenza.' },
          { name: 'Ragnatela', lvl: 2, why: 'Ottimo controllo del campo di battaglia.' }
        ]
      }
    }
  }
};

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
  editions: { title: 'Differenze tra Edizioni D&D', html: `<p>Scegliere l'edizione cambia le regole matematiche usate dall'app (Point Buy, Bonus Competenza/BAB e Tiri Salvezza).</p>` },
  creation: { title: 'Partire dal Livello 6', html: `<p>Il budget Point Buy resta <strong>27 punti</strong>, ma ottieni automaticamente gli <strong>ASI del livello 4 (+2)</strong>, PF di 6 livelli, Bonus Competenza +3 e la Sottoclasse.</p>` },
  presets: { title: 'Come funzionano le 3 Strategie', html: `<p><strong>Aggressiva:</strong> massimizza la statistica primaria. <strong>Equilibrata:</strong> zero punti deboli. <strong>Contenitiva:</strong> priorità a PF, CA e Concentrazione.</p>` },
  pointbuy: { title: 'Regole Point Buy', html: `<p>Parti da 8 (costo 0) fino a 15 (costo 9). Punta sempre a numeri finali <strong>pari</strong> (14, 16, 18, 20) per aumentare il modificatore.</p>` },
  spells: { title: 'Quante magie posso usare al giorno?', html: `<p>I Trucchetti (liv. 0) sono infiniti. Le magie di liv. 1+ consumano uno Slot Incantesimo. Gli slot tornano col Riposo Lungo (Breve per il Warlock).</p>` },
  castingRules: { title: 'Più magie in un turno?', html: `<p>In 5.5e puoi spendere al massimo <strong>uno Slot Incantesimo per turno</strong> (quindi 1 magia con slot + 1 Trucchetto è permesso). Puoi mantenere solo 1 Concentrazione alla volta.</p>` },
  equipment: { title: 'Classe Armatura (CA)', html: `<p>Leggera: base + DES. Media: base + DES (max +2). Pesante: fissa alta. Scudo: sempre +2 CA.</p>` },
  rests: { title: 'Riposo Breve vs Lungo', html: `<p><strong>Breve (1h):</strong> Dadi Vita e slot Warlock. <strong>Lungo (8h):</strong> ripristina tutti i PF e tutti gli Slot.</p>` },
  saves: { title: 'Tiri Salvezza', html: `<p>Tiri 1d20 + Modificatore (+ Bonus Competenza se segnato con ★).</p>` },
  combat: { title: 'Gestione Combattimento', html: `<p>Attiva le Condizioni per ricordare subito eventuali Svantaggi al tavolo.</p>` },
  calculator: { title: 'Verifica Tiro', html: `<p>Inserisci il numero del dado fisico: l'app somma i modificatori reali della tua scheda per verificare il totale esatto.</p>` }
};

// === ABILITÀ (SKILLS) 5e / 5.5e / 4e ===
const SKILLS_5E = [
  { id: 'acrobatics', name: 'Acrobazia', stat: 'DEX' },
  { id: 'animal', name: 'Addestrare Animali', stat: 'WIS' },
  { id: 'arcana', name: 'Arcano', stat: 'INT' },
  { id: 'athletics', name: 'Atletica', stat: 'STR' },
  { id: 'stealth', name: 'Furtività', stat: 'DEX' },
  { id: 'investigation', name: 'Indagare', stat: 'INT' },
  { id: 'deception', name: 'Inganno', stat: 'CHA' },
  { id: 'intimidation', name: 'Intimidire', stat: 'CHA' },
  { id: 'performance', name: 'Intrattenere', stat: 'CHA' },
  { id: 'insight', name: 'Intuizione', stat: 'WIS' },
  { id: 'medicine', name: 'Medicina', stat: 'WIS' },
  { id: 'nature', name: 'Natura', stat: 'INT' },
  { id: 'perception', name: 'Percezione', stat: 'WIS' },
  { id: 'persuasion', name: 'Persuasione', stat: 'CHA' },
  { id: 'sleight', name: 'Rapidità di Mano', stat: 'DEX' },
  { id: 'religion', name: 'Religione', stat: 'INT' },
  { id: 'survival', name: 'Sopravvivenza', stat: 'WIS' },
  { id: 'history', name: 'Storia', stat: 'INT' }
];

// === ABILITÀ (SKILLS) 3.5e (con Gradi) ===
const SKILLS_35E = [
  { id: 'appraise', name: 'Valutare', stat: 'INT' },
  { id: 'balance', name: 'Equilibrio', stat: 'DEX' },
  { id: 'bluff', name: 'Raggirare', stat: 'CHA' },
  { id: 'climb', name: 'Scalare', stat: 'STR' },
  { id: 'concentration', name: 'Concentrazione', stat: 'CON' },
  { id: 'diplomacy', name: 'Diplomazia', stat: 'CHA' },
  { id: 'disable', name: 'Disattivare Congegni', stat: 'INT' },
  { id: 'escape', name: 'Artista della Fuga', stat: 'DEX' },
  { id: 'gather', name: 'Raccogliere Informazioni', stat: 'CHA' },
  { id: 'handle', name: 'Addestrare Animali', stat: 'CHA' },
  { id: 'heal', name: 'Guarire', stat: 'WIS' },
  { id: 'hide', name: 'Nascondersi', stat: 'DEX' },
  { id: 'intimidate', name: 'Intimidire', stat: 'CHA' },
  { id: 'jump', name: 'Saltare', stat: 'STR' },
  { id: 'knowledge', name: 'Conoscenze (Arcane/Natura)', stat: 'INT' },
  { id: 'listen', name: 'Ascoltare', stat: 'WIS' },
  { id: 'movesilent', name: 'Muoversi Silenziosamente', stat: 'DEX' },
  { id: 'openlock', name: 'Scassinare Serrature', stat: 'DEX' },
  { id: 'ride', name: 'Cavalcare', stat: 'DEX' },
  { id: 'search', name: 'Cercare', stat: 'INT' },
  { id: 'sensemotive', name: 'Percepire Intenzioni', stat: 'WIS' },
  { id: 'spellcraft', name: 'Sapienza Magica', stat: 'INT' },
  { id: 'spot', name: 'Osservare', stat: 'WIS' },
  { id: 'survival35', name: 'Sopravvivenza', stat: 'WIS' },
  { id: 'tumble', name: 'Acrobazia', stat: 'DEX' }
];

INFO_GUIDES.skills = {
  title: 'Come funzionano le Abilità (Skills)',
  html: `
    <p><strong>In D&D 5.5e / 5e / 4e:</strong> clicca sul cerchietto accanto all'abilità per passare da <em>Nessuna (○)</em> a <em>Competente (★ +Comp)</em> fino a <em>Maestria (★★ +2×Comp)</em>.</p>
    <p><strong>In D&D 3.5e:</strong> usa i tasti <code>-</code> e <code>+</code> per assegnare i <strong>Gradi</strong> accumulati salendo di livello (il totale somma automaticamente Gradi + Modificatore).</p>
    <p>Clicca su <strong>🎲</strong> accanto a qualsiasi abilità per tirare subito <code>1d20 + Totale</code>.</p>`
};

// === PRIVILEGI DI CLASSE PER LIVELLO ===
const CLASS_FEATURES = {
  fighter: [
    { lvl: 1, name: 'Stile di Combattimento & Recuperare Energie', desc: 'Azione bonus: recuperi 1d10 + livello PF.' },
    { lvl: 2, name: 'Azione Impetuosa (Action Surge)', desc: '1 azione extra nel tuo turno (1/riposo).' },
    { lvl: 3, name: 'Archetipo Marziale', desc: 'Sblocchi la tua sottoclasse da Guerriero.' },
    { lvl: 5, name: 'Attacco Extra', desc: 'Attacchi 2 volte con l\'azione di Attacco.' },
    { lvl: 9, name: 'Indomito', desc: 'Ritiri un Tiro Salvezza fallito.' },
    { lvl: 11, name: 'Attacco Extra (2)', desc: 'Attacchi 3 volte con l\'azione di Attacco.' }
  ],
  wizard: [
    { lvl: 1, name: 'Recupero Arcano', desc: '1/giorno dopo un riposo breve recuperi slot incantesimo.' },
    { lvl: 2, name: 'Tradizione Arcana', desc: 'Scegli la tua scuola di magia.' },
    { lvl: 5, name: 'Incantesimi di 3° Livello', desc: 'Accesso a Palla di Fuoco, Controincantesimo, Volare.' },
    { lvl: 10, name: 'Privilegio di Tradizione', desc: 'Potenziamento avanzato della tua scuola arcana.' },
    { lvl: 18, name: 'Maestria negli Incantesimi', desc: 'Lanci a volontà un incantesimo di 1° e uno di 2° livello.' }
  ],
  druid: [
    { lvl: 1, name: 'Druidico & Senso della Natura', desc: 'Linguaggio segreto dei druidi e affinità con la natura.' },
    { lvl: 2, name: 'Forma Selvatica / Compagno Animale', desc: 'Ti trasformi in bestia (5e) o ottieni un compagno animale (3.5e).' },
    { lvl: 3, name: 'Passo Senza Tracce / Circolo Druidico', desc: 'Non lasci tracce naturali e sblocchi il tuo Circolo.' },
    { lvl: 5, name: 'Incantesimi di 3° Livello', desc: 'Accesso a Evoca Animali, Invocare il Fulmine.' },
    { lvl: 18, name: 'Corpo Senza Tempo & Incantesimi Bestiali', desc: 'Lanci incantesimi anche in Forma Selvatica.' }
  ],
  cleric: [
    { lvl: 1, name: 'Dominio Divino', desc: 'Incantesimi di dominio sempre preparati e privilegi sacri.' },
    { lvl: 2, name: 'Incanalare Divinità', desc: 'Scacciare Non Morti o potere del tuo Dominio.' },
    { lvl: 5, name: 'Distruggere Non Morti', desc: 'I non morti di basso GS vengono distrutti all\'istante.' },
    { lvl: 10, name: 'Intervento Divino', desc: 'Invochi l\'aiuto diretto della tua divinità.' }
  ],
  rogue: [
    { lvl: 1, name: 'Attacco Furtivo & Maestria', desc: 'Danni extra (+1d6 ogni 2 livelli) con vantaggio o alleato vicino.' },
    { lvl: 2, name: 'Azione Scaltra', desc: 'Azione bonus: Scattare, Disimpegnarsi o Nascondersi.' },
    { lvl: 5, name: 'Schivata Prodigiosa', desc: 'Reazione: dimezzi i danni di un attacco che ti colpisce.' },
    { lvl: 7, name: 'Elusione', desc: 'Subisci 0 danni (o metà) sui TS su Destrezza ad area.' }
  ],
  barbarian: [
    { lvl: 1, name: 'Ira & Difesa Senza Armatura', desc: 'Resistenza ai danni fisici e bonus ai danni in mischia.' },
    { lvl: 2, name: 'Attacco Irruento & Percezione del Pericolo', desc: 'Vantaggio agli attacchi in mischia e ai TS su DES.' },
    { lvl: 5, name: 'Attacco Extra & Movimento Veloce', desc: '2 attacchi per turno e +3m di velocità.' },
    { lvl: 9, name: 'Critico Brutale', desc: 'Dadi di danno extra quando metti a segno un colpo critico.' }
  ],
  paladin: [
    { lvl: 1, name: 'Percezione del Divino & Imposizione delle Mani', desc: 'Riserva di cure pari a 5 × livello PF.' },
    { lvl: 2, name: 'Punizione Divina (Smite)', desc: 'Spendi uno slot per aggiungere 2d8+ danni radiosi.' },
    { lvl: 5, name: 'Attacco Extra', desc: 'Attacchi 2 volte con l\'azione di Attacco.' },
    { lvl: 6, name: 'Aura di Protezione', desc: 'Tu e gli alleati entro 3m sommate il tuo mod CAR a tutti i TS.' }
  ],
  ranger: [
    { lvl: 1, name: 'Nemico Prescelto & Esploratore Nato', desc: 'Bonus a seguire tracce e muoverti in terreni naturali.' },
    { lvl: 2, name: 'Stile di Combattimento & Incantesimi', desc: 'Accesso a Marchio del Cacciatore e stile marziale.' },
    { lvl: 5, name: 'Attacco Extra', desc: 'Attacchi 2 volte con l\'azione di Attacco.' },
    { lvl: 8, name: 'Passo Lesto', desc: 'Il terreno difficile non magico non ti rallenta.' }
  ],
  bard: [
    { lvl: 1, name: 'Ispirazione Bardica', desc: 'Azione bonus: doni un dado bonus (d6→d12) a un alleato.' },
    { lvl: 2, name: 'Factotum & Canto di Riposo', desc: 'Metà competenza alle prove senza competenza.' },
    { lvl: 5, name: 'Fonte di Ispirazione', desc: 'Recuperi l\'Ispirazione Bardica anche con un riposo breve.' },
    { lvl: 10, name: 'Segreti Magici', desc: 'Impari 2 incantesimi da qualsiasi lista di classe.' }
  ],
  warlock: [
    { lvl: 1, name: 'Patrono Ultraterreno & Magia del Patto', desc: 'Slot incantesimo recuperati con riposo breve.' },
    { lvl: 2, name: 'Suppliche Occulte', desc: 'Potenziamenti permanenti (es. Deflagrazione Agonizzante).' },
    { lvl: 3, name: 'Dono del Patto', desc: 'Catena, Lama o Tomo.' },
    { lvl: 11, name: 'Arcanum Mistico', desc: 'Lanci 1/giorno un incantesimo di 6° livello senza slot.' }
  ],
  sorcerer: [
    { lvl: 1, name: 'Origine Stregonesca', desc: 'Poteri innati legati alla tua stirpe magica.' },
    { lvl: 2, name: 'Fonte di Magia', desc: 'Punti Stregoneria pari al tuo livello.' },
    { lvl: 3, name: 'Metamagia', desc: 'Modifichi gli incantesimi (Rapido, Raddoppiato, Celato).' }
  ],
  monk: [
    { lvl: 1, name: 'Arti Marziali & Difesa Senza Armatura', desc: 'Attacchi senz\'armi con DES e 1 attacco bonus.' },
    { lvl: 2, name: 'Ki & Movimento Senza Armatura', desc: 'Raffica di Colpi, Difesa Paziente, Passo del Vento.' },
    { lvl: 5, name: 'Attacco Extra & Colpo Stordente', desc: '2 attacchi e puoi stordire il nemico spendendo 1 Ki.' }
  ]
};

const COMMON_FEATS = [
  // === 5.5e ORIGINE (Livello 1) ===
  { name: 'Allerta (5.5e Origine)', desc: 'Aggiungi Bonus Competenza all\'Iniziativa e puoi scambiarla con un alleato.' },
  { name: 'Fortunato (5.5e Origine)', desc: 'Punti Fortuna pari alla Competenza per ottenere Vantaggio o imporre Svantaggio.' },
  { name: 'Iniziato alla Magia (5.5e Origine)', desc: '2 trucchetti e 1 incantesimo di 1° liv. gratis (Chierico, Druido o Mago).' },
  { name: 'Robusto / Tough (5.5e Origine)', desc: '+2 PF massimi per ogni livello del personaggio.' },
  { name: 'Artigiano (5.5e Origine)', desc: 'Competenza in 3 attrezzi da artigiano e sconto del 20% sugli oggetti non magici.' },
  { name: 'Guaritore (5.5e Origine)', desc: 'Usi il kit da guaritore per far spendere Dadi Vita e ritiri gli 1 sui dadi cura.' },
  { name: 'Lottatore da Taverna (5.5e Origine)', desc: 'Attacchi senz\'armi 1d4+FOR, spingi di 1,5m e ritiri gli 1 sui danni.' },
  { name: 'Musicista (5.5e Origine)', desc: 'Competenza in 3 strumenti; dopo un riposo dai Ispirazione Eroica agli alleati.' },

  // === 5e / 5.5e GENERALI ===
  { name: 'Incantatore da Guerra', desc: 'Vantaggio ai TS su COS per la Concentrazione e lanci magie come Attacco di Opportunità.' },
  { name: 'Maestro d\'Armi Pesanti', desc: 'Danni extra con armi pesanti e attacco bonus su critico o uccisione.' },
  { name: 'Tiratore Scelto', desc: 'Ignori copertura parziale/tre quarti, nessun svantaggio a gittata lunga o in mischia.' },
  { name: 'Sentinella', desc: 'Gli Attacchi di Opportunità azzerano la velocità del nemico e colpisci chi si disimpegna.' },
  { name: 'Maestro delle Armi su Asta', desc: 'Attacco bonus 1d4 con l\'estremità e Attacco di Opportunità quando un nemico entra in portata.' },
  { name: 'Resiliente', desc: '+1 a una caratteristica e ottieni Competenza nei suoi Tiri Salvezza.' },
  { name: 'Mobile / Rapido', desc: '+3m di velocità, ignori terreno difficile quando scatti e puoi evitare Attacchi di Opportunità.' },
  { name: 'Esperto di Balestre', desc: 'Ignori la proprietà Ricarica e puoi attaccare con l\'azione bonus usando una balestra leggera.' },
  { name: 'Tocco Fatato', desc: '+1 INT/SAG/CAR, impari Passo Velato e 1 incantesimo di 1° liv. (Divinazione/Ammaliamento).' },
  { name: 'Telecinetico', desc: '+1 INT/SAG/CAR, Mano Magica invisibile e spingi/tiri un bersaglio di 1,5m come azione bonus.' },
  { name: 'Adepto Elementale', desc: 'Ignori la Resistenza a un elemento scelto e gli 1 sui dadi danno contano come 2.' },

  // === D&D 3.5e ===
  { name: 'Attacco Poderoso (3.5e)', desc: 'Riduci il tiro per colpire per aggiungere lo stesso bonus (o doppio a 2 mani) ai danni.' },
  { name: 'Incalzare (3.5e)', desc: 'Se abbatti un nemico in mischia, ottieni subito un attacco extra contro un bersaglio adiacente.' },
  { name: 'Iniziativa Migliorata (3.5e)', desc: '+4 permanente a tutti i tiri di Iniziativa.' },
  { name: 'Schivare (3.5e)', desc: '+1 di schivare alla CA contro un avversario designato.' },
  { name: 'Mobilità (3.5e)', desc: '+4 di schivare alla CA contro gli Attacchi di Opportunità causati dal movimento.' },
  { name: 'Riflessi in Combattimento (3.5e)', desc: 'Esegui Attacchi di Opportunità extra per round pari al tuo mod Destrezza.' },
  { name: 'Arma Accurata (3.5e)', desc: 'Usi Destrezza al posto di Forza al tiro per colpire con armi leggere.' },
  { name: 'Tiro Ravvicinato (3.5e)', desc: '+1 a colpire e ai danni a distanza entro 9m.' },
  { name: 'Tiro Rapido (3.5e)', desc: 'Un attacco a distanza extra per round (-2 a tutti gli attacchi del turno).' },
  { name: 'Incantesimi Focalizzati (3.5e)', desc: '+1 alla CD dei Tiri Salvezza per una scuola di magia scelta.' },
  { name: 'Incantesimi Rapidi (3.5e)', desc: 'Lanci un incantesimo come azione veloce usando uno slot di 4 livelli superiore.' }
];

INFO_GUIDES.feats = {
  title: 'Talenti (Feats) & Privilegi di Classe',
  html: `
    <p><strong>Privilegi di Classe:</strong> si sbloccano automaticamente in base alla Classe e al Livello scelti nella Tab 1.</p>
    <p><strong>Talenti Scelti:</strong> aggiungi qui i talenti ottenuti al 1° livello (es. Umano/Origine) o ai livelli 3, 4, 8, 12, 16, 19. Puoi scegliere dai suggerimenti o scriverne uno personalizzato.</p>`
};
