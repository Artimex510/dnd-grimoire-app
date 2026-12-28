// === CATALOGO INCANTESIMI PER CLASSE (5e / 5.5e / 3.5e) ===
const SPELL_CATALOG = [
  // LIVELLO 0 (TRUCCHETTI)
  { lvl: 0, name: 'Dardo di Fuoco', note: '1d10 fuoco (scala), 36m, attacco magico', classes: ['wizard', 'sorcerer'] },
  { lvl: 0, name: 'Raggio di Gelo', note: '1d8 freddo, -3m velocità, 18m', classes: ['wizard', 'sorcerer'] },
  { lvl: 0, name: 'Mano Magica', note: 'Mano spettrale fino a 9m (max 4,5 kg)', classes: ['wizard', 'sorcerer', 'bard', 'warlock'] },
  { lvl: 0, name: 'Prestidigitazione', note: 'Piccoli trucchi sensoriali, pulire, accendere', classes: ['wizard', 'sorcerer', 'bard', 'warlock'] },
  { lvl: 0, name: 'Luce', note: 'Un oggetto illumina 6m luce intensa + 6m fioca', classes: ['wizard', 'sorcerer', 'cleric', 'bard'] },
  { lvl: 0, name: 'Fiamma Sacra', note: '1d8 radioso, TS DES nega, ignora copertura', classes: ['cleric'] },
  { lvl: 0, name: 'Guida', note: '+1d4 a una prova di caratteristica (Conc. 1 min)', classes: ['cleric', 'druid'] },
  { lvl: 0, name: 'Taumaturgia', note: 'Voce rimbombante, tremore, porte che si aprono', classes: ['cleric'] },
  { lvl: 0, name: 'Randello Incantato (Shillelagh)', note: 'Bastone/randello usa SAG e fa 1d8 magico', classes: ['druid'] },
  { lvl: 0, name: 'Produrre Fiamma', note: 'Luce in mano o lancio 1d8 fuoco (9m)', classes: ['druid'] },
  { lvl: 0, name: 'Deflagrazione Occulta', note: '1d10 forza (raggi extra al 5/11/17), 36m', classes: ['warlock'] },
  { lvl: 0, name: 'Beffa Crudele', note: '1d4 psichico + svantaggio al prossimo attacco (TS SAG)', classes: ['bard'] },

  // LIVELLO 1
  { lvl: 1, name: 'Dardo Incantato', note: '3 dardi da 1d4+1 forza ciascuno, colpisce sempre', classes: ['wizard', 'sorcerer'] },
  { lvl: 1, name: 'Scudo', note: 'Reazione: +5 alla CA fino al tuo prossimo turno', classes: ['wizard', 'sorcerer'] },
  { lvl: 1, name: 'Armatura Magica', note: 'CA base diventa 13 + DES per 8 ore', classes: ['wizard', 'sorcerer'] },
  { lvl: 1, name: 'Mani Brucianti', note: 'Cono 4,5m, 3d6 fuoco (TS DES dimezza)', classes: ['wizard', 'sorcerer'] },
  { lvl: 1, name: 'Individuazione del Magico', note: 'Rituale, percepisci auree magiche entro 9m', classes: ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'paladin', 'ranger'] },
  { lvl: 1, name: 'Cura Ferite', note: 'Tocco: cura 1d8 + mod incantatore (2d8 in 5.5e)', classes: ['cleric', 'druid', 'bard', 'paladin', 'ranger'] },
  { lvl: 1, name: 'Parola Guaritrice', note: 'Azione bonus, 18m: cura 1d4 + mod incantatore', classes: ['cleric', 'druid', 'bard'] },
  { lvl: 1, name: 'Benedizione', note: '3 alleati aggiungono +1d4 a tiri per colpire e TS (Conc.)', classes: ['cleric', 'paladin'] },
  { lvl: 1, name: 'Dardo Tracciante', note: '4d6 radioso, il prossimo attacco ha Vantaggio', classes: ['cleric'] },
  { lvl: 1, name: 'Intralciare', note: 'Quadrato 6m: terreno difficile e Trattenuto (TS FOR)', classes: ['druid', 'ranger'] },
  { lvl: 1, name: 'Bacche Benefiche', note: 'Crea 10 bacche: ciascuna cura 1 PF e nutre 1 giorno', classes: ['druid', 'ranger'] },
  { lvl: 1, name: 'Parlare con gli Animali', note: 'Rituale, comunichi con bestie per 10 minuti', classes: ['druid', 'ranger', 'bard'] },
  { lvl: 1, name: 'Marchio del Cacciatore', note: 'Azione bonus: +1d6 danni extra sul bersaglio (Conc.)', classes: ['ranger'] },
  { lvl: 1, name: 'Sortilegio (Hex)', note: 'Azione bonus: +1d6 necrotico + svantaggio a una stat', classes: ['warlock'] },
  { lvl: 1, name: 'Scudo della Fede', note: 'Azione bonus: +2 CA a una creatura (Conc. 10 min)', classes: ['cleric', 'paladin'] },

  // LIVELLO 2
  { lvl: 2, name: 'Passo Velato', note: 'Azione bonus: teletrasporto fino a 9m in punto visibile', classes: ['wizard', 'sorcerer', 'warlock'] },
  { lvl: 2, name: 'Invisibilità', note: '1 creatura diventa invisibile fino a 1 ora (Conc.)', classes: ['wizard', 'sorcerer', 'bard', 'warlock'] },
  { lvl: 2, name: 'Raggio Rovente', note: '3 raggi da 2d6 fuoco ciascuno, 36m', classes: ['wizard', 'sorcerer'] },
  { lvl: 2, name: 'Blocca Persone', note: 'Umanoide Paralizzato (TS SAG ogni turno, Conc.)', classes: ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock'] },
  { lvl: 2, name: 'Arma Spirituale', note: 'Azione bonus: arma fluttuante 1d8 + mod forza', classes: ['cleric'] },
  { lvl: 2, name: 'Passo Senza Tracce', note: '+10 a Furtività per tutto il gruppo (Conc. 1 ora)', classes: ['druid', 'ranger'] },
  { lvl: 2, name: 'Raggio di Luna', note: 'Cilindro 1,5m: 2d10 radioso (TS COS dimezza, Conc.)', classes: ['druid'] },
  { lvl: 2, name: 'Frantumare', note: 'Sfera 3m: 3d8 tuono (TS COS dimezza)', classes: ['wizard', 'sorcerer', 'bard', 'warlock'] },

  // LIVELLO 3
  { lvl: 3, name: 'Palla di Fuoco', note: 'Sfera 6m, 45m: 8d6 fuoco (TS DES dimezza)', classes: ['wizard', 'sorcerer'] },
  { lvl: 3, name: 'Controincantesimo', note: 'Reazione (18m): annulla un incantesimo nemico', classes: ['wizard', 'sorcerer', 'warlock'] },
  { lvl: 3, name: 'Volare', note: 'Velocità di volo 18m per 10 minuti (Conc.)', classes: ['wizard', 'sorcerer', 'warlock'] },
  { lvl: 3, name: 'Velocità (Haste)', note: 'Velocità x2, +2 CA, 1 azione extra per turno (Conc.)', classes: ['wizard', 'sorcerer'] },
  { lvl: 3, name: 'Guardiani Spirituali', note: 'Aura 4,5m: 3d8 radioso/necrotico, velocità dimezzata', classes: ['cleric'] },
  { lvl: 3, name: 'Rinascita (Revivify)', note: 'Riporta in vita una creatura morta entro 1 minuto (300 mo)', classes: ['cleric', 'paladin', 'druid'] },
  { lvl: 3, name: 'Invocare il Fulmine', note: 'Ogni turno fulmine 3d10 elettricità (TS DES dimezza, Conc.)', classes: ['druid'] },
  { lvl: 3, name: 'Evoca Animali', note: 'Evoca spiriti bestiali in aiuto (Conc. 1 ora)', classes: ['druid', 'ranger'] },
  { lvl: 3, name: 'Dissolvi Magie', note: 'Termina incantesimi di 3° livello o inferiore sul bersaglio', classes: ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'paladin', 'warlock'] },

  // LIVELLO 4-5
  { lvl: 4, name: 'Metamorfosi (Polymorph)', note: 'Trasforma una creatura in una bestia (Conc. 1 ora)', classes: ['wizard', 'sorcerer', 'druid', 'bard'] },
  { lvl: 4, name: 'Porta Dimensionale', note: 'Teletrasporto fino a 150m (anche con 1 alleato)', classes: ['wizard', 'sorcerer', 'bard', 'warlock'] },
  { lvl: 4, name: 'Invisibilità Superiore', note: 'Resti invisibile anche attaccando o lanciando magie (Conc.)', classes: ['wizard', 'sorcerer', 'bard'] },
  { lvl: 5, name: 'Muro di Forza', note: 'Barriera invisibile indistruttibile (Conc. 10 min)', classes: ['wizard'] },
  { lvl: 5, name: 'Cura Ferite di Massa', note: 'Fino a 6 creature recuperano 3d8 + mod incantatore', classes: ['cleric', 'druid', 'bard'] },
  { lvl: 5, name: 'Cono di Freddo', note: 'Cono 18m: 8d8 freddo (TS COS dimezza)', classes: ['wizard', 'sorcerer'] }
];

// === CATALOGO EQUIPAGGIAMENTO, ARMI, ARMATURE & POZIONI ===
const GEAR_CATALOG = [
  { name: 'Pozione di Guarigione', weight: 0.2, note: 'Recupera 2d4+2 PF' },
  { name: 'Pozione di Guarigione Superiore', weight: 0.2, note: 'Recupera 4d4+4 PF' },
  { name: 'Spada Lunga', weight: 1.5, note: '1d8 tagliente (Versatile 1d10)' },
  { name: 'Spadone', weight: 3.0, note: '2d6 tagliente (Pesante, Due Mani)' },
  { name: 'Stocco', weight: 1.0, note: '1d8 perforante (Accurata)' },
  { name: 'Pugnale', weight: 0.5, note: '1d4 perforante (Leggera, Accurata, Lancio 6/18m)' },
  { name: 'Bastone Ferrato', weight: 2.0, note: '1d6 contundente (Versatile 1d8)' },
  { name: 'Arco Lungo', weight: 1.0, note: '1d8 perforante (45/180m, Due Mani)' },
  { name: 'Balestra Leggera', weight: 2.5, note: '1d8 perforante (24/96m, Ricarica)' },
  { name: 'Scudo', weight: 3.0, note: '+2 alla Classe Armatura' },
  { name: 'Armatura di Cuoio Borchiato', weight: 6.0, note: 'CA 12 + DES (Leggera)' },
  { name: 'Corazza di Scaglie', weight: 20.0, note: 'CA 14 + DES (max 2), Svantaggio Furtività' },
  { name: 'Cotta di Maglia', weight: 25.0, note: 'CA 16 (Pesante, FOR 13, Svantaggio Furtività)' },
  { name: 'Armatura a Piastre', weight: 30.0, note: 'CA 18 (Pesante, FOR 15, Svantaggio Furtività)' },
  { name: 'Focus Arcano / Bastone', weight: 1.0, note: 'Sostituisce componenti materiali senza costo' },
  { name: 'Simbolo Sacro', weight: 0.5, note: 'Focus da incantatore per Chierico/Paladino' },
  { name: 'Libro degli Incantesimi', weight: 1.5, note: 'Grimorio personale del Mago' },
  { name: 'Attrezzi da Scasso', weight: 0.5, note: 'Per scassinare serrature e disattivare trappole' },
  { name: 'Kit da Guaritore', weight: 1.5, note: '10 usi: stabilizza una creatura a 0 PF senza prova' },
  { name: 'Corda di Canapa (15m)', weight: 5.0, note: 'Resistente, utile per scalare o legare' },
  { name: 'Torcia', weight: 0.5, note: 'Luce intensa 6m + fioca 6m per 1 ora' },
  { name: 'Razioni (1 giorno)', weight: 1.0, note: 'Cibo secco da viaggio' }
];
