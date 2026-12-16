// Enemy bestiary: 18 regular/elite creatures + 3 act bosses.
// Move vocabulary: atk (n dmg), multi (n x hits), block, buff (+str), debuff (weak/vuln/venom), heal.
const e=(id,name,icon,act,hp,moves,elite)=>({id,name,icon,act,hp,moves,elite:!!elite});
export const ENEMIES=[
 e('crab','Lantern Crab','🦀',1,[34,42],[['atk',7],['block',8],['atk',10]]),
 e('jelly','Drift Jelly','🪼',1,[28,36],[['venom',3],['atk',6],['weak',1]]),
 e('eel','Copper Eel','🐍',1,[38,46],[['atk',8],['multi',4,2],['buff',1]]),
 e('angler','Pale Angler','🐟',1,[44,52],[['atk',11],['vuln',1],['atk',8]]),
 e('urchin','Spine Urchin','🦔',1,[30,38],[['block',10],['atk',7],['block',6]]),
 e('shrimp','Mantis Shrimp','🦐',1,[36,44],[['multi',5,2],['atk',9],['buff',1]]),
 e('squid','Glass Squid','🦑',2,[52,62],[['atk',12],['ink',2],['multi',6,2]]),
 e('turtle','Reefback Turtle','🐢',2,[72,84],[['block',14],['atk',12],['heal',8]]),
 e('shark','Lantern Shark','🦈',2,[64,76],[['atk',16],['atk',12],['vuln',2]]),
 e('octo','Mirror Octopus','🐙',2,[58,68],[['multi',5,3],['weak',2],['block',12]]),
 e('ray','Void Ray','🦇',2,[56,66],[['venom',5],['atk',13],['atk',10]]),
 e('snail','Cathedral Snail','🐌',2,[80,92],[['block',16],['atk',14],['buff',2]]),
 e('mantis','Abyss Mantis','🦗',3,[78,90],[['multi',7,3],['atk',18],['buff',2]]),
 e('whale','Ghost Whale','🐋',3,[110,128],[['atk',20],['block',18],['heal',12]]),
 e('serpent','Pressure Serpent','🐉',3,[92,106],[['atk',17],['venom',6],['multi',8,2]]),
 e('angelfish','Drowned Angel','👼',3,[84,96],[['vuln',2],['atk',19],['weak',2]]),
 // Elites (tougher, drop relics)
 e('krakenling','Kraken Matriarch','🐙',1,[92,104],[['multi',6,3],['atk',15],['block',12]],1),
 e('warden','Sunken Warden','🤖',2,[128,142],[['atk',18],['block',20],['buff',2]],1),
 e('leviathan','Pale Leviathan','🦖',3,[168,186],[['atk',24],['multi',9,3],['vuln',2]],1),
];
export const BOSSES=[
 e('boss1','THE TIDEWARDEN','🗼',1,[120,120],[['atk',14],['multi',7,2],['block',16],['buff',1]],1),
 e('boss2','MOTHER OF PEARLS','🦪',2,[162,162],[['venom',6],['atk',19],['heal',14],['multi',8,3]],1),
 e('boss3','THE DROWNED LIGHT','👁️',3,[212,212],[['atk',24],['vuln',2],['multi',10,3],['block',22],['buff',2]],1),
];
export const ACT_NAMES=['I · THE SHALLOWS','II · THE LANTERN REEF','III · THE ABYSSAL STAIR'];
export const ACT_SUB=['Sunlight still remembers this place','Bioluminescent gardens, drowned bells','Pressure that thinks. The light is below.'];
