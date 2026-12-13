// SALT & CINDER — content data: 3 heroes, 56 cards, 18 foes (3 bosses), 18 relics, 8 potions, 10 events.
// Original names/art direction: a drowned clockwork city where tide-witches burn ash to rewind time.
export const HEROES=[
 {id:'wren',name:'Wren Halloway',title:'Tide-Witch of the Drowned Clock',hp:72,gold:99,hue:22,shape:'witch',
  desc:'Builds <b>Ash</b> with every ember card. At 10 Ash the clock <b>DETONATES</b>: all foes burn. Vent Ash for energy and cards.',
  deck:['emberdart','emberdart','emberdart','emberdart','tideguard','tideguard','tideguard','tideguard','kindle','saltlash'],
  relic:'brassheart'},
 {id:'bram',name:'Bram Okonkwo',title:'Bellfoundry Knight',hp:84,gold:99,hue:205,shape:'knight',
  desc:'A wall of bronze and bells. Gains <b>Block</b> that bites back with <b>Thorns</b>, then rings foes down with shield slams.',
  deck:['bellstrike','bellstrike','bellstrike','bellstrike','bulwark','bulwark','bulwark','bulwark','thornmantle','shieldslam'],
  relic:'foundrybell'},
 {id:'sable',name:'Sable Vey',title:'Ink-Diver of the Sunken Stacks',hp:66,gold:120,hue:275,shape:'diver',
  desc:'Dives for drowned books. Floods foes with <b>Poison</b>, draws deep, and discards for power. Fragile, lethal.',
  deck:['inkneedle','inkneedle','inkneedle','inkneedle','pageshield','pageshield','pageshield','pageshield','venomvial','deepdive'],
  relic:'inklung'},
];
// fx keys: dmg,hits,block,draw,energy,ash,vent(per ash),vuln,weak,burn,poison,str,dex,thorns,regen,heal,
// selfDmg,exhaust,retain,aoe(via target all),addAshAll,blockPerAsh,dmgPerAsh,dmgPerBlock,drawPerExhaust,power flags
const C=(id,name,cost,type,rarity,target,icon,hue,text,fx,upText,upFx)=>({id,name,cost,type,rarity,target,icon,hue,text,fx,upText,upFx});
export const CARDS=[
 // starter / common attacks
 C('emberdart','Ember Dart',1,'attack','common','single','➶',18,'Deal 6 damage. Gain 1 Ash.',{dmg:6,ash:1},'Deal 9 damage. Gain 1 Ash.',{dmg:9}),
 C('saltlash','Salt Lash',1,'attack','common','single','〰',190,'Deal 8 damage. Apply 1 Weak.',{dmg:8,weak:1},'Deal 11 damage. Apply 1 Weak.',{dmg:11}),
 C('bellstrike','Bell Strike',1,'attack','common','single','♩',210,'Deal 7 damage.',{dmg:7},'Deal 10 damage.',{dmg:10}),
 C('inkneedle','Ink Needle',1,'attack','common','single','✒',275,'Deal 5 damage. Apply 2 Poison.',{dmg:5,poison:2},'Deal 7 damage. Apply 3 Poison.',{dmg:7,poison:3}),
 C('cinderarc','Cinder Arc',1,'attack','common','all','☄',14,'Deal 5 damage to ALL foes. Gain 1 Ash.',{dmg:5,ash:1},'Deal 8 damage to ALL foes. Gain 1 Ash.',{dmg:8}),
 C('rustsaw','Rust Saw',1,'attack','common','single','⚙',32,'Deal 4 damage 2 times.',{dmg:4,hits:2},'Deal 5 damage 2 times.',{dmg:5}),
 C('tidehook','Tide Hook',1,'attack','common','single','⚓',195,'Deal 7 damage. Apply 1 Vulnerable.',{dmg:7,vuln:1},'Deal 9 damage. Apply 2 Vulnerable.',{dmg:9,vuln:2}),
 C('glassshard','Glass Shard',0,'attack','common','single','◆',170,'Deal 4 damage. Exhaust.',{dmg:4,exhaust:1},'Deal 7 damage. Exhaust.',{dmg:7}),
 C('boilerpunch','Boiler Punch',2,'attack','common','single','✊',8,'Deal 14 damage. Gain 2 Ash.',{dmg:14,ash:2},'Deal 19 damage. Gain 2 Ash.',{dmg:19}),
 C('drownbell','Drown Bell',2,'attack','common','all','♫',220,'Deal 9 damage to ALL foes. Apply 1 Weak to all.',{dmg:9,weak:1},'Deal 12 damage to ALL foes. Apply 1 Weak to all.',{dmg:12}),
 C('venomvial','Venom Vial',1,'skill','common','single','⚗',120,'Apply 5 Poison.',{poison:5},'Apply 8 Poison.',{poison:8}),
 C('shieldslam','Shield Slam',1,'attack','common','single','⛨',205,'Deal damage equal to your Block.',{dmgPerBlock:1},'Deal damage equal to your Block + 4.',{dmgPerBlock:1,dmg:4}),
 C('ashbite','Ash Bite',1,'attack','common','single','♨',24,'Deal 5 damage. +2 per Ash you hold.',{dmg:5,dmgPerAsh:2},'Deal 7 damage. +2 per Ash you hold.',{dmg:7}),
 // common skills
 C('tideguard','Tide Guard',1,'skill','common','self','≈',195,'Gain 6 Block.',{block:6},'Gain 9 Block.',{block:9}),
 C('bulwark','Bulwark',1,'skill','common','self','▦',210,'Gain 7 Block.',{block:7},'Gain 10 Block.',{block:10}),
 C('pageshield','Page Shield',1,'skill','common','self','▤',265,'Gain 5 Block. Draw 1 card.',{block:5,draw:1},'Gain 8 Block. Draw 1 card.',{block:8}),
 C('kindle','Kindle',1,'skill','common','self','♨',20,'Gain 3 Ash. Draw 1 card.',{ash:3,draw:1},'Gain 4 Ash. Draw 1 card.',{ash:4}),
 C('thornmantle','Thorn Mantle',1,'skill','common','self','♣',130,'Gain 5 Block and 3 Thorns.',{block:5,thorns:3},'Gain 8 Block and 4 Thorns.',{block:8,thorns:4}),
 C('deepdive','Deep Dive',1,'skill','common','self','≋',255,'Draw 3 cards. Exhaust.',{draw:3,exhaust:1},'Draw 4 cards. Exhaust.',{draw:4}),
 C('secondwind','Second Wind',1,'skill','common','self','❋',150,'Heal 4 HP. Gain 4 Block.',{heal:4,block:4},'Heal 7 HP. Gain 6 Block.',{heal:7,block:6}),
 C('saltward','Salt Ward',1,'skill','common','self','✚',185,'Gain 4 Block. Remove 1 Weak & Vulnerable from you.',{block:4,cleanse:1},'Gain 7 Block. Cleanse. Draw 1.',{block:7,draw:1}),
 C('floodstep','Flood Step',0,'skill','common','self','➤',200,'Gain 3 Block. Gain 1 Ash.',{block:3,ash:1},'Gain 5 Block. Gain 1 Ash.',{block:5}),
 C('inkblot','Ink Blot',1,'skill','common','single','●',275,'Apply 2 Weak and 2 Vulnerable.',{weak:2,vuln:2},'Apply 3 Weak and 3 Vulnerable.',{weak:3,vuln:3}),
 C('stoke','Stoke the Furnace',0,'skill','common','self','▲',16,'Gain 2 Ash. Lose 2 HP.',{ash:2,selfDmg:2},'Gain 3 Ash. Lose 2 HP.',{ash:3}),
 // uncommon
 C('pyrechain','Pyre Chain',2,'attack','uncommon','single','⛓',12,'Deal 10 damage. Apply 4 Burn. Gain 2 Ash.',{dmg:10,burn:4,ash:2},'Deal 14 damage. Apply 5 Burn. Gain 2 Ash.',{dmg:14,burn:5}),
 C('ventsteam','Vent Steam',1,'skill','uncommon','self','♒',190,'Vent ALL Ash: gain 1 Energy per 3 Ash, draw 1 per 4 Ash.',{vent:1},'Vent ALL Ash: gain 1 Energy per 2 Ash, draw 1 per 3 Ash.',{vent:2}),
 C('clockworkcombo','Clockwork Combo',1,'attack','uncommon','single','⚙',40,'Deal 3 damage 3 times. Gain 1 Ash.',{dmg:3,hits:3,ash:1},'Deal 4 damage 3 times. Gain 1 Ash.',{dmg:4}),
 C('harpoon','Whalebone Harpoon',2,'attack','uncommon','single','†',200,'Deal 16 damage. Apply 2 Vulnerable.',{dmg:16,vuln:2},'Deal 22 damage. Apply 2 Vulnerable.',{dmg:22}),
 C('mistveil','Mist Veil',1,'skill','uncommon','self','☁',210,'Gain 8 Block. Gain 1 Dexterity.',{block:8,dex:1},'Gain 11 Block. Gain 1 Dexterity.',{block:11}),
 C('brassknuckles','Brass Knuckles',1,'power','uncommon','self','✦',42,'Gain 2 Strength.',{str:2},'Gain 3 Strength.',{str:3}),
 C('tidepool','Tide Pool',1,'power','uncommon','self','◎',195,'Gain 2 Regeneration.',{regen:2},'Gain 3 Regeneration.',{regen:3}),
 C('corrosion','Corrosion',1,'skill','uncommon','all','☣',110,'Apply 4 Poison to ALL foes.',{poison:4},'Apply 6 Poison to ALL foes.',{poison:6}),
 C('emberrain','Ember Rain',2,'attack','uncommon','all','☂',16,'Deal 8 damage to ALL. Apply 2 Burn to all. Gain 2 Ash.',{dmg:8,burn:2,ash:2},'Deal 11 damage to ALL. Apply 3 Burn to all. Gain 2 Ash.',{dmg:11,burn:3}),
 C('ironlung','Iron Lung',1,'skill','uncommon','self','♥',350,'Gain 10 Block. Exhaust.',{block:10,exhaust:1},'Gain 15 Block. Exhaust.',{block:15}),
 C('quicksilver','Quicksilver',0,'skill','uncommon','self','✧',230,'Gain 1 Energy. Draw 1. Exhaust.',{energy:1,draw:1,exhaust:1},'Gain 1 Energy. Draw 2. Exhaust.',{draw:2}),
 C('dredge','Dredge the Deep',2,'skill','uncommon','self','⚓',240,'Draw 3 cards. Gain 8 Block.',{draw:3,block:8},'Draw 4 cards. Gain 10 Block.',{draw:4,block:10}),
 C('siphon','Siphon Ink',1,'attack','uncommon','single','♠',280,'Deal 8 damage. Heal HP equal to Poison on target (max 6).',{dmg:8,siphon:6},'Deal 11 damage. Heal up to 9.',{dmg:11,siphon:9}),
 C('ashenarmor','Ashen Armor',1,'skill','uncommon','self','⛨',26,'Gain 4 Block, +1 per Ash you hold.',{block:4,blockPerAsh:1},'Gain 6 Block, +1 per Ash you hold.',{block:6}),
 C('reckless','Reckless Bellring',1,'attack','uncommon','single','♬',45,'Deal 12 damage. Take 3 damage.',{dmg:12,selfDmg:3},'Deal 17 damage. Take 3 damage.',{dmg:17}),
 C('undertow','Undertow',1,'skill','uncommon','all','≋',205,'Apply 2 Weak to ALL foes. Gain 5 Block.',{weak:2,block:5},'Apply 3 Weak to ALL foes. Gain 7 Block.',{weak:3,block:7}),
 C('furnaceheart','Furnace Heart',2,'power','uncommon','self','♥',10,'At turn start gain 2 Ash. (Power)',{powerAsh:2},'At turn start gain 3 Ash. (Power)',{powerAsh:3}),
 C('barnacle','Barnacle Skin',1,'power','uncommon','self','✿',160,'Gain 4 Thorns for the fight.',{thorns:4},'Gain 6 Thorns for the fight.',{thorns:6}),
 C('marginalia','Marginalia',0,'skill','uncommon','self','✎',270,'Draw 2 cards. Discard a random card.',{draw:2,discardRandom:1},'Draw 3 cards. Discard a random card.',{draw:3}),
 // rare
 C('detonate','DETONATE THE CLOCK',2,'attack','rare','all','✹',8,'Deal 6 damage to ALL, +3 per Ash. Vent all Ash. Apply 3 Burn to all.',{dmg:6,dmgPerAsh:3,burn:3,ventAll:1},'Deal 9 damage to ALL, +3 per Ash. Vent all. 4 Burn.',{dmg:9,burn:4}),
 C('hourthief','Hour Thief',2,'attack','rare','single','⌛',45,'Deal 18 damage. Gain 1 Energy. Draw 2.',{dmg:18,energy:1,draw:2},'Deal 24 damage. Gain 1 Energy. Draw 2.',{dmg:24}),
 C('leviathan','Leviathan Wake',3,'attack','rare','all','♆',215,'Deal 22 damage to ALL foes. Apply 2 Vulnerable to all.',{dmg:22,vuln:2},'Deal 30 damage to ALL foes. Apply 2 Vulnerable to all.',{dmg:30}),
 C('phoenixledger','Phoenix Ledger',2,'power','rare','self','♜',18,'When Ash detonates, heal 8 and draw 2. Gain 4 Ash now.',{powerPhoenix:1,ash:4},'Detonation heals 12, draws 3. Gain 5 Ash now.',{powerPhoenix:2,ash:5}),
 C('cathedral','Cathedral of Salt',3,'skill','rare','self','♰',190,'Gain 24 Block. Gain 2 Dexterity. Exhaust.',{block:24,dex:2,exhaust:1},'Gain 32 Block. Gain 2 Dexterity. Exhaust.',{block:32}),
 C('plaguechoir','Plague Choir',2,'skill','rare','all','♫',120,'Apply 8 Poison and 2 Weak to ALL foes.',{poison:8,weak:2},'Apply 12 Poison and 2 Weak to ALL foes.',{poison:12}),
 C('grandrewind','Grand Rewind',1,'skill','rare','self','↺',260,'Gain 2 Energy. Draw 3. Exhaust.',{energy:2,draw:3,exhaust:1},'Gain 2 Energy. Draw 4. Exhaust.',{draw:4}),
 C('krakensgrip','Kraken’s Grip',2,'attack','rare','single','✋',230,'Deal 9 damage 3 times. Apply 2 Weak.',{dmg:9,hits:3,weak:2},'Deal 12 damage 3 times. Apply 2 Weak.',{dmg:12}),
 C('saintofcinders','Saint of Cinders',2,'power','rare','self','✚',24,'Gain 3 Strength and 2 Regeneration.',{str:3,regen:2},'Gain 4 Strength and 3 Regeneration.',{str:4,regen:3}),
 C('voidtide','Void Tide',1,'attack','rare','single','☾',285,'Deal 10 damage. If target has Poison, double it.',{dmg:10,doublePoison:1},'Deal 14 damage. If target has Poison, double it.',{dmg:14}),
 C('bellofdoom','Bell of Doom',2,'attack','rare','all','♩',0,'Deal 14 damage to ALL. Gain 4 Ash. Take 4 damage.',{dmg:14,ash:4,selfDmg:4},'Deal 19 damage to ALL. Gain 4 Ash. Take 4 damage.',{dmg:19}),
 C('eternaltide','Eternal Tide',2,'power','rare','self','∞',200,'At turn start: gain 6 Block and draw 1. (Power)',{powerTide:1},'At turn start: gain 9 Block and draw 1. (Power)',{powerTide:2}),
 // curses/status (unplayable, clog deck)
 C('soggy','Soggy Page',99,'curse','curse','none','▤',240,'Unplayable. A drowned, useless page.',{},'Unplayable.',{}),
 C('barnaclecurse','Barnacle Curse',99,'curse','curse','none','✿',160,'Unplayable. At turn end take 2 damage.',{curseDmg:2},'Unplayable.',{}),
];
export const CARD_BY_ID=Object.fromEntries(CARDS.map(c=>[c.id,c]));
// Enemy patterns: moves cycled/shuffled; kinds atk/def/buf/deb/atkdeb/atkdef/summon/heal
const E=(id,name,hp,act,tier,shape,hue,moves,desc)=>({id,name,hp,act,tier,shape,hue,moves,desc});
export const ENEMIES=[
 E('barnaclehound','Barnacle Hound',34,1,'normal','hound',160,[{k:'atk',v:7},{k:'atk',v:9},{k:'def',v:6}],'A drowned dog, crusted and loyal to no one.'),
 E('rustgull','Rust Gull',26,1,'normal','gull',35,[{k:'atk',v:6,hits:2},{k:'deb',weak:1},{k:'atk',v:8}],'It nests in the clock gears and steals minutes.'),
 E('tidecultist','Tide Cultist',40,1,'normal','cultist',200,[{k:'buf',str:2},{k:'atk',v:8},{k:'atk',v:10}],'Chants the water higher, one verse at a time.'),
 E('siltcrab','Silt Crab',48,1,'normal','crab',18,[{k:'def',v:10},{k:'atk',v:11},{k:'atkdef',v:7,def:7}],'Its shell is a drowned toll-booth.'),
 E('lanternwraith','Lantern Wraith',38,1,'elite','wraith',48,[{k:'atkdeb',v:9,burn:2},{k:'atk',v:13},{k:'deb',vuln:2}],'ELITE. It lights the way down, never up.'),
 E('brasssentinel','Brass Sentinel',78,1,'elite','sentinel',42,[{k:'def',v:14},{k:'atk',v:14},{k:'buf',str:2},{k:'atk',v:11,hits:2}],'ELITE. Still guarding a door the sea took.'),
 E('motherofpearl','Mother of Pearl',132,1,'boss','oyster',320,[{k:'summon'},{k:'atk',v:13},{k:'def',v:16},{k:'atk',v:9,hits:3},{k:'buf',str:2}],'BOSS of Act I. She births pearl-golems and grudges.'),
 E('pearlgolem','Pearl Golem',30,1,'normal','golem',320,[{k:'atk',v:8},{k:'def',v:8}],'A beautiful, mindless fist.'),
 E('inkarchivist','Ink Archivist',52,2,'normal','archivist',270,[{k:'deb',weak:2},{k:'atk',v:12},{k:'atkdeb',v:9,vuln:1}],'It files your name under “drowned”.'),
 E('boilerimp','Boiler Imp',44,2,'normal','imp',10,[{k:'atk',v:7,hits:2},{k:'atkdeb',v:10,burn:2},{k:'buf',str:2}],'Lives in the furnace. Pays rent in burns.'),
 E('drownedchoir','Drowned Choir',58,2,'normal','choir',225,[{k:'atk',v:11},{k:'heal',v:8},{k:'atk',v:8,hits:2}],'Four voices, one lungful of sea.'),
 E('gearspider','Gear Spider',50,2,'normal','spider',40,[{k:'atkdeb',v:10,poison:3},{k:'atk',v:13},{k:'def',v:10}],'It weaves escapements and traps.'),
 E('saltknight','Salt Knight',92,2,'elite','knight',190,[{k:'atk',v:16},{k:'def',v:16},{k:'atk',v:9,hits:2},{k:'buf',str:3}],'ELITE. His oath outlived his kingdom.'),
 E('widowofhours','Widow of Hours',105,2,'elite','widow',285,[{k:'deb',vuln:2,weak:1},{k:'atk',v:18},{k:'atk',v:10,hits:2},{k:'heal',v:12}],'ELITE. She collects the hours you waste.'),
 E('admiral','The Sunken Admiral',190,2,'boss','admiral',215,[{k:'atk',v:15},{k:'summon'},{k:'atk',v:11,hits:3},{k:'def',v:20},{k:'buf',str:3},{k:'atkdeb',v:17,weak:2}],'BOSS of Act II. His fleet is the reef now.'),
 E('voidjelly','Void Jelly',64,3,'normal','jelly',300,[{k:'atkdeb',v:12,vuln:2},{k:'atk',v:15},{k:'deb',weak:2}],'It dreams in negative light.'),
 E('cinderbishop','Cinder Bishop',76,3,'normal','bishop',16,[{k:'atkdeb',v:13,burn:3},{k:'buf',str:3},{k:'atk',v:17}],'His sermons are mostly fire.'),
 E('clockworkleviathan','Clockwork Leviathan',120,3,'elite','leviathan',200,[{k:'atk',v:20},{k:'atk',v:12,hits:2},{k:'def',v:18},{k:'buf',str:3}],'ELITE. The harbour wall learned to swim.'),
 E('firstbell','THE FIRST BELL',272,3,'boss','bell',45,[{k:'atk',v:18},{k:'atkdeb',v:14,burn:3},{k:'summon'},{k:'atk',v:12,hits:3},{k:'def',v:24},{k:'buf',str:4},{k:'atk',v:26}],'FINAL BOSS. Ring it, and the city drowns again — or wakes.'),
];
export const RELICS=[
 {id:'brassheart',name:'Brass Heart',icon:'♥',desc:'Start each combat with 2 Ash.'},
 {id:'foundrybell',name:'Foundry Bell',icon:'♩',desc:'Start each combat with 8 Block.'},
 {id:'inklung',name:'Ink Lung',icon:'✒',desc:'Draw +1 card on turn 1.'},
 {id:'tidecompass',name:'Tide Compass',icon:'✦',desc:'Gain 25% more gold.'},
 {id:'emberlens',name:'Ember Lens',icon:'◎',desc:'Ash detonation deals +6 damage.'},
 {id:'saltamulet',name:'Salt Amulet',icon:'✚',desc:'Heal 4 HP after each combat.'},
 {id:'gearboots',name:'Gear Boots',icon:'⚙',desc:'+1 Energy on turn 1.'},
 {id:'pearlcomb',name:'Pearl Comb',icon:'♆',desc:'Rest sites heal +50%.'},
 {id:'rustkey',name:'Rust Key',icon:'⚷',desc:'Shop prices −20%.'},
 {id:'stormjar',name:'Storm Jar',icon:'⚡',desc:'Start combat: 3 damage to ALL foes.'},
 {id:'widowsveil',name:'Widow’s Veil',icon:'☾',desc:'Start combat with 2 Thorns.'},
 {id:'captainslog',name:'Captain’s Log',icon:'▤',desc:'Card rewards offer 4 choices.'},
 {id:'furnacegrate',name:'Furnace Grate',icon:'♨',desc:'Gain 1 Ash whenever you take damage.'},
 {id:'moonpearl',name:'Moon Pearl',icon:'●',desc:'+12 Max HP.'},
 {id:'anchorchain',name:'Anchor Chain',icon:'⚓',desc:'Enemies start with 1 Weak.'},
 {id:'gildedlung',name:'Gilded Lung',icon:'❋',desc:'Potions are 50% stronger.'},
 {id:'hourglass',name:'Cracked Hourglass',icon:'⌛',desc:'Every 3rd turn, gain 1 Energy.'},
 {id:'cinderkettle',name:'Cinder Kettle',icon:'♒',desc:'Vent effects also heal 3 HP.'},
];
export const POTIONS=[
 {id:'embertonic',name:'Ember Tonic',icon:'♨',desc:'Gain 5 Ash.',fx:{ash:5}},
 {id:'tideelixir',name:'Tide Elixir',icon:'≈',desc:'Gain 14 Block.',fx:{block:14}},
 {id:'venomflask',name:'Venom Flask',icon:'☣',desc:'Apply 8 Poison to ALL foes.',fx:{poisonAll:8}},
 {id:'strengthdraught',name:'Strength Draught',icon:'✊',desc:'Gain 2 Strength.',fx:{str:2}},
 {id:'swiftwater',name:'Swiftwater',icon:'➤',desc:'Gain 2 Energy. Draw 2.',fx:{energy:2,draw:2}},
 {id:'phoenixash',name:'Phoenix Ash',icon:'✹',desc:'Deal 16 damage to ALL foes.',fx:{dmgAll:16}},
 {id:'mendingtea',name:'Mending Tea',icon:'✚',desc:'Heal 16 HP.',fx:{heal:16}},
 {id:'frostsalts',name:'Frost Salts',icon:'❄',desc:'Apply 2 Weak + 2 Vulnerable to ALL.',fx:{weakAll:2,vulnAll:2}},
];
export const EVENTS=[
 {id:'shrine',icon:'♰',name:'Shrine of the Ninth Tide',text:'A shrine surfaces for exactly one minute each year. Its bowl is full of dry ash that smells of cinnamon.',choices:[
  {label:'Offer 30 gold — gain a random relic',fx:{gold:-30,relic:1}},{label:'Breathe the ash — heal 14, gain a curse',fx:{heal:14,curse:1}},{label:'Leave',fx:{}}]},
 {id:'ferryman',icon:'⚓',name:'The Ferryman’s Price',text:'“One card, one crossing,” says the ferryman, whose boat is a coffin with excellent posture.',choices:[
  {label:'Give up a random card — gain 90 gold',fx:{removeRandom:1,gold:90}},{label:'Pay 50 gold — upgrade a random card',fx:{gold:-50,upgradeRandom:1}},{label:'Swim (lose 8 HP)',fx:{hp:-8}}]},
 {id:'library',icon:'▤',name:'Sunken Stacks',text:'Drowned books whisper their endings first. One shelf is still dry, impossibly.',choices:[
  {label:'Read deeply — add a rare card, take 6 damage',fx:{rareCard:1,hp:-6}},{label:'Skim — add an uncommon card',fx:{uncommonCard:1}},{label:'Dry your socks — heal 10',fx:{heal:10}}]},
 {id:'furnace',icon:'♨',name:'The Patient Furnace',text:'The foundry furnace has burned for a century on nothing but old regrets. It offers you a coal.',choices:[
  {label:'Take the coal — +8 Max HP, gain a curse',fx:{maxhp:8,curse:1}},{label:'Stoke it with a card — remove a card, heal 12',fx:{removeRandom:1,heal:12}},{label:'Warm your hands — heal 8',fx:{heal:8}}]},
 {id:'mirror',icon:'◎',name:'Mirror of Earlier You',text:'The mirror shows you, younger and better rested. She mouths: “trade?”',choices:[
  {label:'Trade — duplicate a random card',fx:{duplicateRandom:1}},{label:'Shatter it — gain 70 gold, lose 6 HP',fx:{gold:70,hp:-6}},{label:'Walk on',fx:{}}]},
 {id:'whale',icon:'♆',name:'Beached Clockwhale',text:'A clockwhale ticks slowly on the sand. Its blowhole vents warm, golden steam.',choices:[
  {label:'Wind its key — gain a potion and 40 gold',fx:{potion:1,gold:40}},{label:'Rest in its shade — heal 18',fx:{heal:18}},{label:'Harvest a gear — gain a relic, lose 10 HP',fx:{relic:1,hp:-10}}]},
 {id:'gambler',icon:'⚄',name:'Dice With the Drowned',text:'A drowned gambler rolls bone dice that always land on the number you fear.',choices:[
  {label:'Bet 40 gold — 50%: win 110 gold',fx:{gamble:40}},{label:'Bet a card — 50%: upgrade two cards',fx:{gambleCard:1}},{label:'Fold',fx:{}}]},
 {id:'garden',icon:'✿',name:'Salt Garden',text:'White flowers grow from a ship’s ribs. Each bloom holds a drop of sweet water.',choices:[
  {label:'Drink — heal 12, gain a potion',fx:{heal:12,potion:1}},{label:'Pick a bouquet — sell for 60 gold',fx:{gold:60}},{label:'Plant a card — remove a card',fx:{removeRandom:1}}]},
 {id:'bell',icon:'♩',name:'The Bell That Rings Backwards',text:'Its toll un-happens small things: a scar, a debt, yesterday’s mistake.',choices:[
  {label:'Ring it — remove a curse or random card, heal 6',fx:{removeRandom:1,heal:6}},{label:'Ring it twice — upgrade a random card, lose 5 HP',fx:{upgradeRandom:1,hp:-5}},{label:'Cover your ears',fx:{}}]},
 {id:'vault',icon:'⚷',name:'Tide-Locked Vault',text:'The vault opens only at low tide, or to someone willing to hold their breath and bleed a little.',choices:[
  {label:'Force it — lose 9 HP, gain 130 gold',fx:{hp:-9,gold:130}},{label:'Pick the lock — 50%: relic, else curse',fx:{gambleRelic:1}},{label:'Leave it to the tide',fx:{}}]},
];
export const ACTS=[
 {name:'Act I — The Drowned Market',sky:['#0b1e33','#14506b','#e88a4c'],desc:'Stalls of pearl and rust. The tide is coming in.'},
 {name:'Act II — The Sunken Stacks',sky:['#120e2e','#3a2a6b','#c95c8a'],desc:'Libraries below the waterline. Ink in the lungs.'},
 {name:'Act III — The Clock’s Heart',sky:['#1e0a0a','#6b1e14','#ffb03c'],desc:'Gears the size of cathedrals. The First Bell waits.'},
];
