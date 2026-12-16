// Relics (15 passive treasures), potions (consumables) and narrative events.
export const RELICS=[
 {id:'brasslamp',name:'Brass Lamp',icon:'🏮',desc:'Start each combat with 6 Block.'},
 {id:'venomvial',name:'Venom Vial',icon:'🧪',desc:'Enemies start combat with 3 Venom.'},
 {id:'ironlung',name:'Iron Lung',icon:'🫁',desc:'+3 max Oxygen. Gain 1 Oxygen each turn.'},
 {id:'pearl',name:'Moon Pearl',icon:'🦪',desc:'Gain 1 extra Energy on turn 1.'},
 {id:'compass',name:'Drowned Compass',icon:'🧭',desc:'Draw 1 extra card on turn 1.'},
 {id:'anchorchain',name:'Anchor Chain',icon:'⚓',desc:'+1 Strength in every combat.'},
 {id:'coralcrown',name:'Coral Crown',icon:'👑',desc:'Heal 4 HP after each combat.'},
 {id:'glassheart',name:'Glass Heart',icon:'💎',desc:'+12 Max HP.'},
 {id:'tidebell',name:'Tide Bell',icon:'🔔',desc:'Tide starts at maximum.'},
 {id:'sharktooth',name:'Shark Tooth',icon:'🦷',desc:'Attacks deal +1 damage.'},
 {id:'kelpcloak',name:'Kelp Cloak',icon:'🌿',desc:'Start each combat with 2 Regen.'},
 {id:'goldenhook',name:'Golden Hook',icon:'🪝',desc:'Gain 25% more gold.'},
 {id:'pressuregauge',name:'Pressure Gauge',icon:'🧭',desc:'Block cards gain +2 Block.'},
 {id:'sirenearring',name:'Siren Earring',icon:'🐚',desc:'Shop prices are 20% lower.'},
 {id:'abyssaleye',name:'Abyssal Eye',icon:'👁️',desc:'At high Tide, attacks deal +3 damage.'},
];
export const RELIC_BY_ID=Object.fromEntries(RELICS.map(r=>[r.id,r]));
export const POTIONS=[
 {id:'o2tank',name:'Oxygen Tank',icon:'🫙',desc:'Gain 5 Oxygen.',fx:{o2:5}},
 {id:'elixir',name:'Coral Elixir',icon:'🍶',desc:'Heal 14 HP.',fx:{heal:14}},
 {id:'bomb',name:'Depth Charge',icon:'💣',desc:'Deal 18 damage to ALL.',fx:{dmg:18,aoe:1}},
 {id:'adrenalpot',name:'Adrenal Shot',icon:'💉',desc:'Gain 2 Energy.',fx:{energy:2}},
 {id:'stoneskin',name:'Stoneskin Draught',icon:'🧴',desc:'Gain 16 Block.',fx:{block:16}},
];
export const EVENTS=[
 {id:'shrine',icon:'🗿',title:'The Listening Shrine',text:'A stone ear, barnacled and patient. It trades in breath and memory.',
  choices:[{label:'Offer 8 HP — gain a random relic',fx:{hp:-8,relic:1}},{label:'Offer 40 gold — upgrade a random card',fx:{gold:-40,upgrade:1}},{label:'Walk away',fx:{}}]},
 {id:'wreck',icon:'🚢',title:'The Gilded Wreck',text:'A pay-chest glints inside a hull that groans like a throat. Something nests in the dark.',
  choices:[{label:'Pry it open — gain 90 gold, take 6 damage',fx:{gold:90,hp:-6}},{label:'Salvage carefully — gain 40 gold',fx:{gold:40}},{label:'Leave it',fx:{}}]},
 {id:'whale',icon:'🐋',title:'The Ghost Whale',text:'It sings a note your ribs remember. Your lamp flares in answer.',
  choices:[{label:'Sing back — heal 16 HP',fx:{heal:16}},{label:'Ride the current — gain a potion & 3 Oxygen',fx:{potion:1,o2:3}},{label:'Watch in silence',fx:{}}]},
 {id:'garden',icon:'🪸',title:'Lantern Garden',text:'Flowers of light open as you pass. Their pollen tastes like childhood summers.',
  choices:[{label:'Harvest — add a rare card',fx:{rareCard:1}},{label:'Rest among them — heal 10, +2 Oxygen',fx:{heal:10,o2:2}},{label:'Move on',fx:{}}]},
 {id:'diver',icon:'🤿',title:'The Other Diver',text:'Another suit. Another lamp. They point down, then at your deck, then shrug.',
  choices:[{label:'Trade — remove a random card, gain 60 gold',fx:{remove:1,gold:60}},{label:'Share air — lose 2 Oxygen, gain a relic',fx:{o2:-2,relic:1}},{label:'Wave and descend',fx:{}}]},
 {id:'bell',icon:'🔔',title:'The Drowned Bell',text:'It tolls once, underwater, for no one. The sound rearranges something in you.',
  choices:[{label:'Listen — upgrade 2 random cards, lose 5 HP',fx:{upgrade:2,hp:-5}},{label:'Muffle it — gain 50 gold',fx:{gold:50}},{label:'Swim away',fx:{}}]},
 {id:'pearlbed',icon:'🦪',title:'Mother-of-Pearl Bed',text:'A thousand oysters, each holding a small, patient moon.',
  choices:[{label:'Take one moon — gain a relic',fx:{relic:1}},{label:'Take the small ones — gain 75 gold',fx:{gold:75}},{label:'Leave the moons',fx:{}}]},
 {id:'current',icon:'🌀',title:'The Warm Current',text:'Impossibly warm water spirals upward, carrying the smell of rain.',
  choices:[{label:'Follow it up — heal 20 HP',fx:{heal:20}},{label:'Fight it down — gain a rare card, lose 4 Oxygen',fx:{rareCard:1,o2:-4}},{label:'Drift',fx:{o2:2}}]},
];
