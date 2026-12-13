// SALT & CINDER — The Drowned Clock. A complete original roguelike deckbuilder:
// 3 heroes · 56 cards · 18 foes / 3 bosses · 18 relics · 8 potions · 10 events · 3-act branching map ·
// signature ASH meter that DETONATES at 10 · Ebb/Flow tide turns · seeded runs · save/continue · codex ·
// synthesized sound · procedural canvas art. Static files only, no network. Keyboard + mouse.
import {HEROES,CARDS,CARD_BY_ID,ENEMIES,RELICS,POTIONS,EVENTS,ACTS} from './data.js';
import {paintBackground,paintFighter} from './art.js';
import {sfx,startAmbient,setMuted,isMuted} from './audio.js';

const $=s=>document.querySelector(s), ui=$('#ui'), bg=$('#bg');
const params=new URLSearchParams(location.search);
let rngState=(parseInt(params.get('seed'))||Math.floor(Math.random()*1e9))>>>0;
function rnd(){rngState=(rngState+0x6D2B79F5)>>>0;let t=rngState;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)), pick=a=>a[Math.floor(rnd()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let G=null;      // run state
let C=null;      // combat state
let screen='title', modal=null, bannerText='', shopStock=null, reward=null, eventState=null, restDone=false;
let lifetime=JSON.parse(localStorage.getItem('saltcinder-stats')||'{"runs":0,"wins":0,"kills":0,"bestAct":0}');

function saveStats(){localStorage.setItem('saltcinder-stats',JSON.stringify(lifetime))}
function saveRun(){if(G&&screen==='map')localStorage.setItem('saltcinder-save',JSON.stringify({G,rngState}))}
function hasRelic(id){return G&&G.relics.includes(id)}
function cardDef(inst){const d=CARD_BY_ID[inst.id];return inst.up?{...d,text:d.upText,fx:{...d.fx,...d.upFx}}:d}
function cardHTML(inst,cls=''){const d=cardDef(inst);
 return `<div class="card ${d.rarity} ${d.type} ${inst.up?'upgraded':''} ${cls}" data-card="${inst.uid}">
 <div class="cost">${d.cost>9?'—':d.cost}</div><div class="cname">${esc(d.name)}${inst.up?' +':''}</div>
 <div class="cart" style="background:linear-gradient(150deg,hsl(${d.hue},68%,46%),hsl(${(d.hue+50)%360},72%,26%))">${d.icon}</div>
 <div class="ctype">${d.type.toUpperCase()} · ${d.rarity.toUpperCase()}</div><div class="ctext">${esc(d.text)}</div></div>`}
let uidSeq=1; const inst=id=>({id,up:false,uid:uidSeq++});

function topbar(){if(!G)return'';
 const relics=G.relics.map(id=>{const r=RELICS.find(x=>x.id===id);return `<div class="relic" title="${esc(r.name)} — ${esc(r.desc)}">${r.icon}</div>`}).join('');
 return `<div class="topbar"><div class="logo">SALT <b>&amp;</b> CINDER</div>
 <span class="pill">♟ ${esc(G.hero.name)}</span>
 <span class="pill">♥ <span class="hpbar"><i style="width:${Math.max(0,G.hp/G.maxhp*100)}%"></i></span> ${G.hp}/${G.maxhp}</span>
 <span class="pill">⬤ ${G.gold} gold</span><span class="pill">${ACTS[G.act-1].name.split('—')[0]}· Floor ${G.floor}</span>
 <span class="pill">▤ Deck ${G.deck.length}</span><span class="pill">⚗ ${G.potions.length}/3</span>
 <button class="pill" id="btn-deck" style="color:#f3e9d2;cursor:pointer">View Deck (D)</button>
 <button class="pill" id="btn-mute" style="color:#f3e9d2;cursor:pointer">${isMuted()?'🔇 Sound Off':'♪ Sound On'}</button>
 <div class="relics">${relics}</div></div>`}
function wireTop(){const d=$('#btn-deck');if(d)d.onclick=()=>showPile('Your Deck',G.deck);
 const m=$('#btn-mute');if(m)m.onclick=()=>{setMuted(!isMuted());render()}}
function showPile(title,cards){modal={kind:'pile',title,cards};render()}
function paintBG(){paintBackground(bg,ACTS[(G?G.act:1)-1],performance.now())}
window.addEventListener('resize',()=>{paintBG();if(screen==='map')render()});
setInterval(()=>{if(screen==='title'||screen==='heroes')paintBG()},4000);

// ---------- run / map generation ----------
function genMap(act){
 const rows=8,nodes=[];let id=0;
 for(let r=0;r<rows;r++){const n=r===0?3:ri(3,4);
  for(let i=0;i<n;i++){let type='battle';
   if(r>0){const roll=rnd();
    if(r===rows-1)type=roll<.55?'rest':roll<.8?'shop':'elite';
    else if(roll<.42)type='battle';else if(roll<.58)type='event';else if(roll<.72)type='elite';
    else if(roll<.84)type='shop';else if(roll<.94)type='rest';else type='treasure';}
   nodes.push({id:id++,row:r,x:(i+1)/(n+1)+(rnd()-.5)*.07,type,done:false,edges:[]});}}
 nodes.push({id:id++,row:rows,x:.5,type:'boss',done:false,edges:[]});
 for(const nd of nodes){if(nd.row>=rows)continue;
  const next=nodes.filter(m=>m.row===nd.row+1).sort((a,b)=>Math.abs(a.x-nd.x)-Math.abs(b.x-nd.x));
  nd.edges=[next[0].id];if(next[1]&&rnd()<.65)nd.edges.push(next[1].id);
  if(nd.row===rows-1)nd.edges=[nodes[nodes.length-1].id];}
 // guarantee every node reachable-ish: link orphans from nearest below
 for(const nd of nodes){if(nd.row===0)continue;
  if(!nodes.some(m=>m.edges.includes(nd.id))){
   const below=nodes.filter(m=>m.row===nd.row-1).sort((a,b)=>Math.abs(a.x-nd.x)-Math.abs(b.x-nd.x))[0];
   if(below&&!below.edges.includes(nd.id))below.edges.push(nd.id);}}
 return nodes;
}
function newRun(heroId,seed,asc){
 if(seed)rngState=seed>>>0;
 const hero=HEROES.find(h=>h.id===heroId);
 G={hero,hp:hero.hp,maxhp:hero.hp,gold:hero.gold,deck:hero.deck.map(inst),relics:[hero.relic],
  potions:[pick(POTIONS).id],act:1,floor:0,map:genMap(1),cur:null,asc:asc||0,seed:rngState,
  stats:{kills:0,cardsPlayed:0,detonations:0,goldEarned:0,elites:0}};
 lifetime.runs++;saveStats();screen='map';sfx.bell();startAmbient();render();
}
function availNodes(){if(!G.cur&&G.cur!==0)return G.map.filter(n=>n.row===0);
 const cur=G.map.find(n=>n.id===G.cur);return G.map.filter(n=>cur.edges.includes(n.id)&&!n.done)}
function enterNode(nd){
 nd.done=true;G.cur=nd.id;G.floor=nd.row+1+(G.act-1)*9;sfx.click();
 if(nd.type==='battle'||nd.type==='elite'||nd.type==='boss')startCombat(nd.type);
 else if(nd.type==='shop'){genShop();screen='shop';render()}
 else if(nd.type==='rest'){restDone=false;screen='rest';render()}
 else if(nd.type==='treasure'){const r=gainRelic();eventState={icon:'⬤',name:'Sunken Treasure',text:r?`Inside a barnacled coffer: the ${r.name}. ${r.desc}`:'The coffer holds 80 gold.',choices:[{label:'Take it and climb on',fx:r?{}:{gold:80}}]};screen='event';render()}
 else{eventState=pick(EVENTS);screen='event';render()}
 saveRun();
}
function gainRelic(){const pool=RELICS.filter(r=>!G.relics.includes(r.id));if(!pool.length)return null;
 const r=pick(pool);G.relics.push(r.id);if(r.id==='moonpearl'){G.maxhp+=12;G.hp+=12}return r}
function randomCards(n,rarityBoost=0){const pool=CARDS.filter(c=>c.rarity!=='curse');const out=[];
 for(let i=0;i<n;i++){const roll=rnd()+rarityBoost;
  const rar=roll>.93?'rare':roll>.62?'uncommon':'common';
  out.push(inst(pick(pool.filter(c=>c.rarity===rar)).id))}return out}

// ---------- combat ----------
function foeFrom(def,hpScale=1){const hp=Math.round(def.hp*hpScale*(0.92+rnd()*0.16)*(1+G.asc*0.08));
 return {...def,hp,maxhp:hp,block:0,status:{},moveIdx:ri(0,def.moves.length-1),intent:null,uid:uidSeq++}}
function startCombat(kind){
 const pool=ENEMIES.filter(e=>e.act===G.act);
 let foes=[];
 if(kind==='boss')foes=[foeFrom(pool.find(e=>e.tier==='boss'))];
 else if(kind==='elite')foes=[foeFrom(pick(pool.filter(e=>e.tier==='elite')))];
 else{const normals=pool.filter(e=>e.tier==='normal');const n=G.act===1?ri(1,2):ri(2,3);
  for(let i=0;i<n;i++)foes.push(foeFrom(pick(normals),n===3?.82:1));}
 C={kind,enemies:foes,hand:[],draw:shuffle(G.deck.map(c=>({...c}))),discard:[],exhaust:[],
  energy:3,ash:hasRelic('brassheart')?2:0,turn:0,pBlock:hasRelic('foundrybell')?8:0,
  pStatus:hasRelic('widowsveil')?{thorns:2}:{},powers:{},log:[],sel:null,busy:false,over:false};
 if(hasRelic('anchorchain'))foes.forEach(f=>addStatus(f,'weak',1));
 if(hasRelic('stormjar'))foes.forEach(f=>damageFoe(f,3,true));
 screen='combat';log(`⚔ ${foes.map(f=>f.name).join(' + ')} — ${foes[0].desc}`);
 foes.forEach(chooseIntent);startPlayerTurn(true);sfx.bell();render();
}
function log(m){if(C){C.log.push(m);if(C.log.length>7)C.log.shift()}}
function addStatus(t,k,v){t.status[k]=(t.status[k]||0)+v}
function chooseIntent(f){f.intent=f.moves[f.moveIdx%f.moves.length];f.moveIdx++}
function intentText(f){const m=f.intent;if(!m)return'';
 const atk=v=>Math.max(0,Math.floor((v+(f.status.str||0))*(f.status.weak?.75:1)));
 if(m.k==='atk')return{t:`⚔ Attack ${atk(m.v)}${m.hits?'×'+m.hits:''}`,c:''};
 if(m.k==='atkdeb')return{t:`⚔ ${atk(m.v)} + ${m.burn?'Burn '+m.burn:m.poison?'Poison '+m.poison:'Weak'}`,c:''};
 if(m.k==='atkdef')return{t:`⚔ ${atk(m.v)} · ⛨ ${m.def}`,c:''};
 if(m.k==='def')return{t:`⛨ Defend ${m.v}`,c:'def'};
 if(m.k==='buf')return{t:`▲ Empower +${m.str} Str`,c:'buf'};
 if(m.k==='deb')return{t:`☣ ${m.weak?'Weak '+m.weak:''}${m.vuln?' Vuln '+m.vuln:''}`,c:'deb'};
 if(m.k==='summon')return{t:'✚ Summon minion',c:'buf'};
 if(m.k==='heal')return{t:`✚ Heal ${m.v}`,c:'buf'};return{t:m.k,c:''}}
function drawCards(n){for(let i=0;i<n;i++){if(!C.draw.length){C.draw=shuffle(C.discard);C.discard=[]}
 if(!C.draw.length)break;if(C.hand.length<10)C.hand.push(C.draw.pop());else C.discard.push(C.draw.pop())}sfx.draw()}
function gainAsh(n){if(!n)return;C.ash+=n;log(`♨ Ash ${C.ash}/10`);
 if(C.ash>=10){C.ash-=10;G.stats.detonations++;banner('✹ ASH DETONATION ✹');sfx.detonate();
  const dmg=12+(hasRelic('emberlens')?6:0);
  [...C.enemies].forEach(f=>{damageFoe(f,dmg);addStatus(f,'burn',3)});
  if(C.powers.phoenix){const p=C.powers.phoenix;healPlayer(p===2?12:8);drawCards(p===2?3:2)}
  log(`✹ The clock detonates: ${dmg} damage + 3 Burn to ALL foes!`)}}
function banner(t){bannerText=t;setTimeout(()=>{bannerText='';if(screen==='combat')render()},1400)}
function healPlayer(n){G.hp=Math.min(G.maxhp,G.hp+n);floatNum('hero','+'+n,'heal');sfx.heal()}
function floatNum(who,text,cls=''){const el=document.querySelector(`[data-fighter="${who}"]`);if(!el)return;
 const d=document.createElement('div');d.className='dmgnum '+cls;d.textContent=text;
 d.style.left=(40+Math.random()*40)+'%';d.style.top='18%';el.appendChild(d);setTimeout(()=>d.remove(),1000)}
function damageFoe(f,amount,ignoreStatus=false){if(f.hp<=0)return 0;
 let dmg=amount;if(!ignoreStatus&&f.status.vuln)dmg=Math.floor(dmg*1.5);
 const blocked=Math.min(f.block,dmg);f.block-=blocked;dmg-=blocked;f.hp-=dmg;
 floatNum(f.uid,dmg>0?'-'+dmg:'⛨',blocked&&!dmg?'block':'');
 const el=document.querySelector(`[data-fighter="${f.uid}"]`);if(el){el.classList.add('shaking','flash')}
 if(dmg>0)sfx.hit();else sfx.block();
 if(f.hp<=0){log(`☠ ${f.name} is destroyed!`);G.stats.kills++;lifetime.kills++;saveStats()}
 return dmg}
function damagePlayer(amount){let dmg=amount;if(C.pStatus.vuln)dmg=Math.floor(dmg*1.5);
 const blocked=Math.min(C.pBlock,dmg);C.pBlock-=blocked;dmg-=blocked;G.hp-=dmg;
 floatNum('hero',dmg>0?'-'+dmg:'⛨',blocked&&!dmg?'block':'');
 const el=document.querySelector('[data-fighter="hero"]');if(el)el.classList.add('shaking','flash');
 if(dmg>0){sfx.hurt();if(hasRelic('furnacegrate'))gainAsh(1)}else sfx.block();
 if(G.hp<=0){G.hp=0;combatEnd(false)}return dmg}
function applyFx(fx,target,cardName){
 const foes=target==='all'?[...C.enemies].filter(f=>f.hp>0):target?[target]:[];
 if(fx.dmg!==undefined||fx.dmgPerBlock||fx.dmgPerAsh){
  let base=(fx.dmg||0)+(fx.dmgPerBlock?C.pBlock:0)+(fx.dmgPerAsh?fx.dmgPerAsh*C.ash:0);
  if(C.pStatus.str)base+=C.pStatus.str;if(C.pStatus.weak)base=Math.floor(base*.75);
  const hits=fx.hits||1;
  for(const f of foes)for(let h=0;h<hits;h++)damageFoe(f,base);
  if(base>=14)sfx.heavy();}
 if(fx.doublePoison&&target&&target.status.poison)addStatus(target,'poison',target.status.poison);
 if(fx.siphon&&target)healPlayer(Math.min(fx.siphon,target.status.poison||0));
 for(const f of foes){if(fx.vuln)addStatus(f,'vuln',fx.vuln);if(fx.weak)addStatus(f,'weak',fx.weak);
  if(fx.burn){addStatus(f,'burn',fx.burn);sfx.burn()}if(fx.poison){addStatus(f,'poison',fx.poison);sfx.poison()}}
 if(fx.block){const b=fx.block+(fx.blockPerAsh?fx.blockPerAsh*C.ash:0)+(C.pStatus.dex||0);
  C.pBlock+=b;floatNum('hero','⛨ '+b,'block');sfx.block()}
 if(fx.cleanse){delete C.pStatus.weak;delete C.pStatus.vuln}
 if(fx.str)addStatus({status:C.pStatus},'str',fx.str);
 if(fx.dex)addStatus({status:C.pStatus},'dex',fx.dex);
 if(fx.thorns)addStatus({status:C.pStatus},'thorns',fx.thorns);
 if(fx.regen)addStatus({status:C.pStatus},'regen',fx.regen);
 if(fx.heal)healPlayer(fx.heal);
 if(fx.energy)C.energy+=fx.energy;
 if(fx.draw)drawCards(fx.draw);
 if(fx.discardRandom&&C.hand.length){const i=ri(0,C.hand.length-1);C.discard.push(C.hand.splice(i,1)[0])}
 if(fx.powerAsh)C.powers.ash=fx.powerAsh;
 if(fx.powerPhoenix)C.powers.phoenix=fx.powerPhoenix;
 if(fx.powerTide)C.powers.tide=fx.powerTide;
 if(fx.vent){const per=fx.vent===2?2:3,perDraw=fx.vent===2?3:4;
  C.energy+=Math.floor(C.ash/per);drawCards(Math.floor(C.ash/perDraw));
  log(`♒ Vented ${C.ash} Ash into energy and cards.`);C.ash=0;if(hasRelic('cinderkettle'))healPlayer(3)}
 if(fx.ventAll){log(`♒ Vented all ${C.ash} Ash.`);C.ash=0;if(hasRelic('cinderkettle'))healPlayer(3)}
 if(fx.ash)gainAsh(fx.ash);
 if(fx.selfDmg)damagePlayer(fx.selfDmg);
}
function playCard(handIdx,target){
 const card=C.hand[handIdx],d=cardDef(card);
 if(d.cost>9||C.energy<d.cost||C.busy||C.over)return;
 if(d.target==='single'&&!target){C.sel=handIdx;render();return}
 C.energy-=d.cost;C.hand.splice(handIdx,1);C.sel=null;G.stats.cardsPlayed++;sfx.card();
 const heroEl=document.querySelector('[data-fighter="hero"]');if(heroEl&&d.type==='attack')heroEl.classList.add('lunging');
 log(`▸ ${G.hero.name.split(' ')[0]} plays ${d.name}.`);
 applyFx(d.fx,d.target==='all'?'all':d.target==='single'?target:null,d.name);
 if(d.type==='attack'&&C.turn%2===1)gainAsh(1);            // Flow tide
 if(d.type==='skill'&&C.turn%2===0){C.pBlock+=2}            // Ebb tide
 (d.fx.exhaust||d.type==='power'?C.exhaust:C.discard).push(card);
 checkCombatWin();render();
}
function checkCombatWin(){if(C&&!C.over&&C.enemies.every(f=>f.hp<=0))combatEnd(true)}
function tickStatuses(t,isPlayer){
 if(t.status.poison){const d=t.status.poison;t.status.poison--;
  if(isPlayer){G.hp-=d;floatNum('hero','☣-'+d,'poison')}else{damageFoe(t,d,true);floatNum(t.uid,'☣-'+d,'poison')}
  if(t.status.poison<=0)delete t.status.poison}
 if(t.status.burn){const d=t.status.burn;t.status.burn--;
  if(isPlayer){G.hp-=d;floatNum('hero','♨-'+d,'')}else damageFoe(t,d,true);
  if(t.status.burn<=0)delete t.status.burn}
 for(const k of['vuln','weak']){if(t.status[k]){t.status[k]--;if(t.status[k]<=0)delete t.status[k]}}
}
function startPlayerTurn(first=false){
 C.turn++;C.energy=3+(first&&hasRelic('gearboots')?1:0)+(C.turn%3===0&&hasRelic('hourglass')?1:0);
 if(!first)C.pBlock=0;
 if(C.pStatus.regen)healPlayer(C.pStatus.regen);
 if(C.powers.ash)gainAsh(C.powers.ash);
 if(C.powers.tide){C.pBlock+=C.powers.tide===2?9:6;drawCards(1)}
 drawCards(5+(first&&hasRelic('inklung')?1:0));
 log(`— Turn ${C.turn} · ${C.turn%2===1?'🌊 FLOW tide: attacks +1 Ash':'🌙 EBB tide: skills +2 Block'} —`);
}
function endTurn(){if(C.busy||C.over)return;C.busy=true;C.sel=null;
 // curse damage, discard hand
 for(const card of C.hand){const d=cardDef(card);if(d.fx.curseDmg){G.hp-=d.fx.curseDmg;log(`✿ ${d.name} bites for ${d.fx.curseDmg}.`)}}
 C.discard.push(...C.hand);C.hand=[];render();
 setTimeout(()=>{enemyPhase()},420);}
function enemyPhase(){
 for(const f of C.enemies){if(f.hp<=0)continue;f.block=0;
  tickStatuses(f,false);if(f.hp<=0)continue;
  const m=f.intent;
  const atkDmg=v=>Math.max(0,Math.floor((v+(f.status.str||0))*(f.status.weak?.75:1)));
  if(m.k==='atk'||m.k==='atkdeb'||m.k==='atkdef'){
   const hits=m.hits||1;for(let h=0;h<hits;h++){const dealt=damagePlayer(atkDmg(m.v));
    if(C.pStatus.thorns&&dealt>=0)damageFoe(f,C.pStatus.thorns,true);if(G.hp<=0)return}
   log(`⚔ ${f.name} hits for ${atkDmg(m.v)}${hits>1?'×'+hits:''}.`);
   if(m.burn)addStatus({status:C.pStatus},'burn',m.burn);
   if(m.poison)addStatus({status:C.pStatus},'poison',m.poison);
   if(m.vuln)addStatus({status:C.pStatus},'vuln',m.vuln);
   if(m.weak)addStatus({status:C.pStatus},'weak',m.weak);
   if(m.def)f.block+=m.def;}
  else if(m.k==='def'){f.block+=m.v;log(`⛨ ${f.name} defends (${m.v} Block).`)}
  else if(m.k==='buf'){addStatus(f,'str',m.str);log(`▲ ${f.name} empowers (+${m.str} Strength).`)}
  else if(m.k==='deb'){if(m.weak)addStatus({status:C.pStatus},'weak',m.weak);
   if(m.vuln)addStatus({status:C.pStatus},'vuln',m.vuln);log(`☣ ${f.name} curses you.`)}
  else if(m.k==='heal'){f.hp=Math.min(f.maxhp,f.hp+m.v);log(`✚ ${f.name} heals ${m.v}.`)}
  else if(m.k==='summon'){if(C.enemies.filter(x=>x.hp>0).length<4){
   const minion=foeFrom(ENEMIES.find(e=>e.id==='pearlgolem'));chooseIntent(minion);
   C.enemies.push(minion);log(`✚ ${f.name} summons a Pearl Golem!`)}}
  chooseIntent(f);
 }
 C.enemies=C.enemies.filter(f=>f.hp>0||f.tier==='boss');
 if(checkCombatWin())return;
 if(G.hp<=0){combatEnd(false);return}
 tickStatuses({status:C.pStatus},true);
 if(G.hp<=0){G.hp=0;combatEnd(false);return}
 C.busy=false;startPlayerTurn();render();
}
function combatEnd(won){if(C.over)return;C.over=true;
 if(!won){screen='defeat';lifetime.bestAct=Math.max(lifetime.bestAct,G.act);saveStats();
  localStorage.removeItem('saltcinder-save');sfx.defeat();render();return}
 sfx.victory();
 if(hasRelic('saltamulet'))G.hp=Math.min(G.maxhp,G.hp+4);
 const isBoss=C.kind==='boss',isElite=C.kind==='elite';
 if(isElite)G.stats.elites++;
 let gold=ri(isBoss?90:isElite?55:18,isBoss?130:isElite?85:38);
 if(hasRelic('tidecompass'))gold=Math.round(gold*1.25);
 G.gold+=gold;G.stats.goldEarned+=gold;sfx.coin();
 reward={gold,cards:randomCards(hasRelic('captainslog')?4:3,isElite?.18:isBoss?.3:0),
  relic:(isElite||isBoss)?gainRelic():null,
  potion:rnd()<.45&&G.potions.length<3?pick(POTIONS).id:null,isBoss};
 if(reward.potion)G.potions.push(reward.potion);
 screen='reward';render();
}
function afterReward(){reward=null;
 if(C&&C.kind==='boss'){if(G.act>=3){screen='victory';lifetime.wins++;lifetime.bestAct=3;saveStats();
   localStorage.removeItem('saltcinder-save');render();return}
  G.act++;G.hp=Math.min(G.maxhp,G.hp+Math.round(G.maxhp*.3));G.map=genMap(G.act);G.cur=null;
  banner('');screen='map';saveRun();render();return}
 screen='map';saveRun();render();}
function usePotion(i){const id=G.potions[i];if(!id||!C||C.over)return;const p=POTIONS.find(x=>x.id===id);
 G.potions.splice(i,1);sfx.potion();const mult=hasRelic('gildedlung')?1.5:1,fx=p.fx;
 log(`⚗ Used ${p.name}.`);
 if(fx.ash)gainAsh(Math.round(fx.ash*mult));
 if(fx.block)C.pBlock+=Math.round(fx.block*mult);
 if(fx.poisonAll)C.enemies.forEach(f=>addStatus(f,'poison',Math.round(fx.poisonAll*mult)));
 if(fx.str)addStatus({status:C.pStatus},'str',fx.str);
 if(fx.energy)C.energy+=fx.energy;if(fx.draw)drawCards(fx.draw);
 if(fx.dmgAll)C.enemies.forEach(f=>damageFoe(f,Math.round(fx.dmgAll*mult)));
 if(fx.heal)healPlayer(Math.round(fx.heal*mult));
 if(fx.weakAll)C.enemies.forEach(f=>{addStatus(f,'weak',fx.weakAll);addStatus(f,'vuln',fx.vulnAll)});
 checkCombatWin();render()}

// ---------- shop / event / rest ----------
function price(base){return Math.round(base*(hasRelic('rustkey')?.8:1))}
function genShop(){shopStock={cards:randomCards(5,.12).map(c=>({card:c,cost:price(CARD_BY_ID[c.id].rarity==='rare'?150:CARD_BY_ID[c.id].rarity==='uncommon'?95:55)})),
 relics:RELICS.filter(r=>!G.relics.includes(r.id)).sort(()=>rnd()-.5).slice(0,2).map(r=>({relic:r,cost:price(160)})),
 potions:[pick(POTIONS),pick(POTIONS)].map(p=>({potion:p,cost:price(50)})),removeCost:price(75),removed:false}}
function applyEventFx(fx){let msg=[];
 if(fx.gold){G.gold=Math.max(0,G.gold+fx.gold);msg.push(`${fx.gold>0?'+':''}${fx.gold} gold`)}
 if(fx.hp){G.hp+=fx.hp;msg.push(`${fx.hp>0?'+':''}${fx.hp} HP`)}
 if(fx.heal){G.hp=Math.min(G.maxhp,G.hp+fx.heal);msg.push(`healed ${fx.heal}`)}
 if(fx.maxhp){G.maxhp+=fx.maxhp;G.hp+=fx.maxhp;msg.push(`+${fx.maxhp} Max HP`)}
 if(fx.curse){G.deck.push(inst(pick(['soggy','barnaclecurse'])));msg.push('a curse joins your deck')}
 if(fx.relic){const r=gainRelic();msg.push(r?`gained relic ${r.name}`:'+80 gold');if(!r)G.gold+=80}
 if(fx.potion&&G.potions.length<3){const p=pick(POTIONS);G.potions.push(p.id);msg.push(`gained ${p.name}`)}
 if(fx.rareCard){const c=inst(pick(CARDS.filter(x=>x.rarity==='rare')).id);G.deck.push(c);msg.push(`added ${CARD_BY_ID[c.id].name}`)}
 if(fx.uncommonCard){const c=inst(pick(CARDS.filter(x=>x.rarity==='uncommon')).id);G.deck.push(c);msg.push(`added ${CARD_BY_ID[c.id].name}`)}
 if(fx.removeRandom&&G.deck.length>5){const i=ri(0,G.deck.length-1);msg.push(`lost ${CARD_BY_ID[G.deck[i].id].name}`);G.deck.splice(i,1)}
 if(fx.upgradeRandom){const pool=G.deck.filter(c=>!c.up);if(pool.length){const c=pick(pool);c.up=true;msg.push(`upgraded ${CARD_BY_ID[c.id].name}`)}}
 if(fx.duplicateRandom){const c=pick(G.deck);G.deck.push({...c,uid:uidSeq++});msg.push(`duplicated ${CARD_BY_ID[c.id].name}`)}
 if(fx.gamble){if(rnd()<.5){G.gold+=110;msg.push('you WIN 110 gold!')}else msg.push('the dice take your stake')}
 if(fx.gambleCard){if(rnd()<.5){for(let i=0;i<2;i++){const pool=G.deck.filter(c=>!c.up);if(pool.length)pick(pool).up=true}msg.push('two cards upgraded!')}else msg.push('the dice laugh')}
 if(fx.gambleRelic){if(rnd()<.5){const r=gainRelic();msg.push(r?`gained ${r.name}!`:'+80 gold');if(!r)G.gold+=80}
  else{G.deck.push(inst('barnaclecurse'));msg.push('a curse springs the trap')}}
 if(G.hp<=0){G.hp=0;screen='defeat';sfx.defeat();return msg.join(' · ')}
 return msg.join(' · ')||'Nothing happens.'}

// ---------- rendering ----------
const STATUS_ICON={vuln:'◎ Vulnerable',weak:'▽ Weak',burn:'♨ Burn',poison:'☣ Poison',str:'▲ Strength',dex:'➤ Dexterity',thorns:'♣ Thorns',regen:'✚ Regen'};
function statusHTML(st){return Object.entries(st).filter(([,v])=>v>0)
 .map(([k,v])=>`<span class="st">${STATUS_ICON[k]||k} ${v}</span>`).join('')}
function fighterHTML(f,x,y,size,isHero=false){
 const hp=isHero?G.hp:f.hp,maxhp=isHero?G.maxhp:f.maxhp,block=isHero?C.pBlock:f.block;
 const st=isHero?C.pStatus:f.status;
 return `<div class="fighter ${!isHero&&C.sel!==null?'targetable':''}" data-fighter="${isHero?'hero':f.uid}"
  style="left:${x}%;top:${y}%;transform:translateX(-50%)" ${!isHero?`data-enemy="${f.uid}"`:''}>
  ${!isHero?`<div><span class="intent ${intentText(f).c}">${intentText(f).t}</span></div>`:''}
  <canvas data-shape="${isHero?G.hero.shape:f.shape}" data-hue="${isHero?G.hero.hue:f.hue}" data-big="${size>240?1:0}" style="width:${size}px;height:${size}px"></canvas>
  <div class="nm">${esc(isHero?G.hero.name:f.name)}${block?` <span style="color:#9fd0ff">⛨ ${block}</span>`:''}</div>
  <div class="hpwrap"><span class="hpbar"><i style="width:${Math.max(0,hp/maxhp*100)}%"></i></span>
  <div class="hptext">♥ ${Math.max(0,hp)}/${maxhp}</div></div>
  <div class="statuses">${statusHTML(st)}</div></div>`}
function render(){paintBG();let h='';
 if(screen==='title'){
  const save=localStorage.getItem('saltcinder-save');
  h=`<div class="screen"><div style="font-size:15px;letter-spacing:5px;color:#bfe3e0">THE DROWNED CLOCK · AN ORIGINAL ROGUELIKE DECKBUILDER</div>
  <h1 class="title">SALT <b>&amp;</b> CINDER</h1>
  <div class="subtitle">56 cards · 18 foes · 3 bosses · 18 relics · 10 events · 3 acts<br>
  Build <b style="color:#ffb59d">ASH</b> — at 10, the clock <b style="color:#ffd23c">DETONATES</b>. Ring the First Bell, or drown trying.</div>
  <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center">
   <button class="btn big" id="b-new">⚔ New Run</button>
   ${save?'<button class="btn big" id="b-continue">↺ Continue Run</button>':''}
   <button class="btn big ghost" id="b-codex">▤ Codex</button>
   <button class="btn big ghost" id="b-how">? How to Play</button></div>
  <div class="panel small" style="text-align:center">Lifetime: ${lifetime.runs} runs · ${lifetime.wins} victories · ${lifetime.kills} foes destroyed · best Act ${lifetime.bestAct||'—'}
  &nbsp;·&nbsp; <span class="kbd">1–9</span> play card &nbsp;<span class="kbd">E</span> end turn &nbsp;<span class="kbd">D</span> deck &nbsp;<span class="kbd">M</span> mute</div></div>`;
 }else if(screen==='heroes'){
  h=`<div class="screen"><h2 style="font-size:30px">Choose your bell-ringer</h2><div class="heroes">
  ${HEROES.map(hr=>`<div class="hero" data-hero="${hr.id}"><canvas data-shape="${hr.shape}" data-hue="${hr.hue}" data-big="1"></canvas>
   <h3>${hr.name}</h3><div style="color:#bfe3e0;font-size:13px">${hr.title}</div><p>${hr.desc}</p>
   <p>♥ ${hr.hp} HP · ⬤ ${hr.gold} gold · Relic: <b style="color:#ffd98a">${RELICS.find(r=>r.id===hr.relic).name}</b></p></div>`).join('')}
  </div><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center">
   <label class="small">Seed <input class="seed" id="seed-in" placeholder="random"></label>
   <label class="small">Ascension <select id="asc-in"><option value="0">0 — Calm Tide</option><option value="1">1 — Rising Water (+8% foe HP)</option><option value="2">2 — Storm Surge (+16%)</option></select></label>
   <button class="btn ghost" id="b-back">← Back</button></div></div>`;
 }else if(screen==='map'){
  const avail=availNodes().map(n=>n.id);
  const W=innerWidth,H=innerHeight-120,pos=n=>({x:n.x*W,y:H*0.055+(1-(n.row+0.5)/9.2)*H*0.88});
  const icons={battle:'⚔',elite:'☠',boss:'♩',shop:'⬤',rest:'♨',event:'?',treasure:'✦'};
  const labels={battle:'Battle',elite:'ELITE',boss:'BOSS',shop:'Shop',rest:'Rest',event:'Event',treasure:'Treasure'};
  let lines='';
  for(const n of G.map)for(const e of n.edges){const m=G.map.find(x=>x.id===e),a=pos(n),b=pos(m);
   lines+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${n.done?'rgba(255,210,60,.45)':'rgba(190,210,235,.4)'}" stroke-width="2" stroke-dasharray="7 6"/>`}
  h=topbar()+`<div style="text-align:center;z-index:2"><span class="pill" style="font-size:16px">${ACTS[G.act-1].name} — ${ACTS[G.act-1].desc}</span></div>
  <div id="mapwrap"><svg style="position:absolute;inset:0;width:100%;height:100%">${lines}</svg>
  ${G.map.map(n=>{const p=pos(n);return `<div class="node ${n.type} ${n.done?'done':''} ${avail.includes(n.id)?'avail':''}"
   style="left:${p.x}px;top:${p.y}px" data-node="${n.id}" title="${labels[n.type]}">${icons[n.type]}
   <div style="position:absolute;top:100%;left:50%;transform:translateX(-50%);font-size:11.5px;color:#e8dcbb;text-shadow:0 1px 3px #000;white-space:nowrap">${labels[n.type]}</div></div>`}).join('')}
  </div><div style="text-align:center;padding:6px;z-index:2" class="small">Click a glowing room to enter. Every path ends at the boss bell. ⚔ battle · ☠ elite (relic!) · ? event · ⬤ shop · ♨ rest · ✦ treasure</div>`;
 }else if(screen==='combat'){
  const foes=C.enemies.filter(f=>f.hp>0);
  const spots=foes.length===1?[[70,4,300]]:foes.length===2?[[60,6,248],[84,10,248]]:[[52,8,212],[71,2,212],[89,10,212]];
  h=topbar()+`<div id="arena">
   ${fighterHTML(null,24,2,262,true)}
   ${foes.map((f,i)=>fighterHTML(f,spots[i][0],spots[i][1],spots[i][2])).join('')}
   <div id="log">${C.log.map(l=>`<div>${esc(l)}</div>`).join('')}</div>
   ${bannerText?`<div class="banner">${bannerText}</div>`:''}
   ${C.sel!==null?'<div class="banner" style="font-size:26px;top:8%">Choose a target →</div>':''}
  </div>
  <div id="handbar">
   <div class="energyorb"><b>${C.energy}/3</b><span>ENERGY</span></div>
   <div class="ashwrap"><div class="lab">♨ ASH ${C.ash}/10</div><div class="ashbar"><i style="width:${C.ash*10}%"></i></div>
    <div class="lab" style="color:#bfe3e0">${C.turn%2===1?'🌊 FLOW':'🌙 EBB'} · Turn ${C.turn}</div></div>
   <div id="hand">${C.hand.map((card,i)=>{const d=cardDef(card);
     return cardHTML(card,(C.sel===i?'sel ':'')+(d.cost>C.energy||d.cost>9?'unplayable':''))}).join('')||'<div class="small">No cards in hand.</div>'}</div>
   <div class="piles">
    <div class="potions">${[0,1,2].map(i=>{const p=G.potions[i]?POTIONS.find(x=>x.id===G.potions[i]):null;
      return `<button class="potion" data-potion="${i}" ${p?'':'disabled'} title="${p?esc(p.name+' — '+p.desc):'Empty potion slot'}">${p?p.icon:'·'}</button>`}).join('')}</div>
    <button class="pile" id="p-draw">▤ Draw pile: ${C.draw.length}</button>
    <button class="pile" id="p-discard">♻ Discard: ${C.discard.length}</button>
    <button class="pile" id="p-exhaust">✹ Exhaust: ${C.exhaust.length}</button>
    <button class="btn" id="b-end" ${C.busy?'disabled':''}>End Turn (E) ➤</button>
   </div></div>`;
 }else if(screen==='reward'){
  h=topbar()+`<div class="screen"><div class="panel" style="text-align:center">
   <h2 style="font-size:32px">⚔ Victory!</h2>
   <p class="small" style="font-size:16px">Spoils: <b style="color:#ffd23c">⬤ ${reward.gold} gold</b>
   ${reward.relic?` · Relic: <b style="color:#ffd98a">${reward.relic.icon} ${reward.relic.name}</b> (${reward.relic.desc})`:''}
   ${reward.potion?` · Potion: <b>${POTIONS.find(p=>p.id===reward.potion).name}</b>`:''}</p>
   <p>Choose a card for your deck — or skip to keep it lean:</p>
   <div class="choices">${reward.cards.map((c,i)=>`<div data-reward="${i}">${cardHTML(c)}</div>`).join('')}</div>
   <button class="btn ghost" id="b-skip">Skip card ➤</button></div></div>`;
 }else if(screen==='shop'){
  h=topbar()+`<div class="screen"><div class="panel" style="width:min(1120px,96vw)">
   <h2 style="font-size:28px">⬤ The Drowned Market Stall</h2>
   <p class="small" style="text-align:center">“Everything must go — the tide insists.” You have <b style="color:#ffd23c">⬤ ${G.gold}</b></p>
   <div class="shopgrid">${shopStock.cards.map((s,i)=>`<div>${cardHTML(s.card)}<div class="price">⬤ ${s.cost}</div>
     <div style="text-align:center"><button class="btn" data-buy-card="${i}" ${G.gold<s.cost?'disabled':''}>Buy</button></div></div>`).join('')}</div>
   <div class="choices">${shopStock.relics.map((s,i)=>`<div class="panel" style="padding:12px;text-align:center;width:220px">
     <div style="font-size:36px">${s.relic.icon}</div><b style="color:#ffd98a">${s.relic.name}</b><p class="small">${s.relic.desc}</p>
     <button class="btn" data-buy-relic="${i}" ${G.gold<s.cost?'disabled':''}>⬤ ${s.cost}</button></div>`).join('')}
    ${shopStock.potions.map((s,i)=>`<div class="panel" style="padding:12px;text-align:center;width:180px">
     <div style="font-size:36px">${s.potion.icon}</div><b style="color:#ffd98a">${s.potion.name}</b><p class="small">${s.potion.desc}</p>
     <button class="btn" data-buy-potion="${i}" ${G.gold<s.cost||G.potions.length>=3?'disabled':''}>⬤ ${s.cost}</button></div>`).join('')}
   </div>
   <div style="text-align:center;display:flex;gap:12px;justify-content:center">
    <button class="btn ghost" id="b-remove" ${G.gold<shopStock.removeCost||shopStock.removed?'disabled':''}>✂ Remove a card (⬤ ${shopStock.removeCost})</button>
    <button class="btn" id="b-leave">Leave ➤</button></div></div></div>`;
 }else if(screen==='rest'){
  const healAmt=Math.round(G.maxhp*.3*(hasRelic('pearlcomb')?1.5:1));
  h=topbar()+`<div class="screen"><div class="panel" style="text-align:center;width:min(760px,94vw)">
   <div class="eventart">♨</div><h2 style="font-size:28px">A Dry Alcove Above the Tide</h2>
   <p class="small">Someone left a kettle, a whetstone, and a note: “Rest. The bell can wait one hour.”</p>
   ${restDone?'<p style="color:#7dff8a">Done. The tide is rising…</p>':`<div class="choices">
    <button class="btn big" id="b-heal">✚ Rest — heal ${healAmt} HP</button>
    <button class="btn big" id="b-smith">⚒ Smith — upgrade a card</button></div>`}
   <button class="btn" id="b-leave">Climb on ➤</button></div></div>`;
 }else if(screen==='event'){
  const ev=eventState;
  h=topbar()+`<div class="screen"><div class="panel" style="text-align:center;width:min(780px,94vw)">
   <div class="eventart">${ev.icon}</div><h2 style="font-size:28px">${esc(ev.name)}</h2>
   <p style="font-size:16.5px;line-height:1.55">${esc(ev.text)}</p>
   ${ev.result?`<p style="color:#7dff8a;font-size:17px">${esc(ev.result)}</p><button class="btn big" id="b-leave">Climb on ➤</button>`
    :`<div style="display:flex;flex-direction:column;gap:10px;align-items:center">
      ${ev.choices.map((ch,i)=>`<button class="btn" data-choice="${i}" style="min-width:420px">${esc(ch.label)}</button>`).join('')}</div>`}
   </div></div>`;
 }else if(screen==='victory'||screen==='defeat'){
  const win=screen==='victory';
  h=`<div class="screen"><div style="font-size:80px">${win?'♩':'☠'}</div>
   <h1 class="title" style="font-size:48px">${win?'THE CITY WAKES':'THE TIDE TAKES YOU'}</h1>
   <div class="subtitle">${win?`${G.hero.name} rings the First Bell backwards. The water falls, the clocks breathe, and Salt & Cinder is a city again.`
    :`${G.hero.name} joins the drowned choir in ${ACTS[G.act-1].name}. The bell tolls on without you.`}</div>
   <div class="panel small" style="text-align:center;font-size:15.5px">
    Act reached ${G.act} · Foes destroyed ${G.stats.kills} · Cards played ${G.stats.cardsPlayed} ·
    Ash detonations ${G.stats.detonations} · Elites slain ${G.stats.elites} · Gold earned ${G.stats.goldEarned} ·
    Deck of ${G.deck.length} · ${G.relics.length} relics<br>
    Lifetime: ${lifetime.runs} runs · ${lifetime.wins} victories</div>
   <div style="display:flex;gap:14px"><button class="btn big" id="b-again">⚔ New Run</button>
   <button class="btn big ghost" id="b-title">Title</button></div></div>`;
 }
 if(modal){
  if(modal.kind==='pile')h+=`<div class="modal"><div class="panel" style="width:min(1120px,96vw)">
   <h2>${esc(modal.title)} (${modal.cards.length})</h2>
   <div class="gridcards">${modal.cards.map(c=>cardHTML(c)).join('')||'<p class="small">Empty.</p>'}</div>
   <div style="text-align:center;margin-top:12px"><button class="btn" id="b-close-modal">Close (Esc)</button></div></div></div>`;
  else if(modal.kind==='pick')h+=`<div class="modal"><div class="panel" style="width:min(1120px,96vw)">
   <h2>${esc(modal.title)}</h2><div class="gridcards">
   ${modal.cards.map((c,i)=>`<div data-pick="${i}" style="cursor:pointer">${cardHTML(c)}</div>`).join('')}</div>
   <div style="text-align:center;margin-top:12px"><button class="btn ghost" id="b-close-modal">Cancel</button></div></div></div>`;
  else if(modal.kind==='how')h+=`<div class="modal"><div class="panel" style="width:min(820px,94vw)">
   <h2>How to Play</h2><div class="small" style="font-size:15px">
   <p><b>Goal:</b> climb 3 acts of branching rooms, slay each act’s boss, and ring <b>THE FIRST BELL</b>.</p>
   <p><b>Combat:</b> you have <b>3 Energy</b> and draw 5 cards each turn. Click a card (or press <span class="kbd">1–9</span>);
   targeted cards then ask for a foe. Enemy <b>intents</b> above their heads show exactly what they will do — block, kill, or debuff accordingly.
   <b>Block</b> absorbs damage and resets each turn. <span class="kbd">E</span> ends your turn.</p>
   <p><b>♨ ASH (signature):</b> ember cards build Ash. At <b>10 Ash</b> the Drowned Clock <b>DETONATES</b> — heavy damage + Burn to ALL foes.
   Vent cards convert Ash into energy and cards instead. <b>Tide:</b> odd turns are 🌊 FLOW (attacks +1 Ash), even turns 🌙 EBB (skills +2 Block).</p>
   <p><b>Status:</b> ◎ Vulnerable (+50% damage taken) · ▽ Weak (−25% dealt) · ☣ Poison (ticks down) · ♨ Burn (ticks down) ·
   ▲ Strength · ♣ Thorns (reflects) · ✚ Regen.</p>
   <p><b>Deckbuilding:</b> after fights pick 1 of 3 cards (or skip). Elites and bosses drop <b>relics</b>. Shops sell cards/relics/potions and card removal;
   rest sites heal or upgrade (Smith); events gamble. Potions: click to use. Runs are seeded and auto-saved on the map.</p></div>
   <div style="text-align:center"><button class="btn" id="b-close-modal">Close</button></div></div></div>`;
  else if(modal.kind==='codex'){const tab=modal.tab||'cards';
   h+=`<div class="modal"><div class="panel" style="width:min(1140px,97vw)"><h2>▤ Codex of the Drowned Clock</h2>
   <div class="tabs">${['cards','foes','relics'].map(t=>`<button class="btn ${tab===t?'':'ghost'}" data-tab="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>
   ${tab==='cards'?`<div class="gridcards">${CARDS.map(c=>cardHTML({id:c.id,up:false,uid:0})).join('')}</div>`:''}
   ${tab==='foes'?`<div class="gridcards">${ENEMIES.map(e=>`<div class="panel" style="width:230px;padding:10px;text-align:center">
     <canvas data-shape="${e.shape}" data-hue="${e.hue}" style="width:110px;height:110px"></canvas>
     <div><b style="color:#ffd98a">${e.name}</b></div><div class="small">Act ${e.act} · ${e.tier} · ♥ ${e.hp}</div>
     <p class="small">${e.desc}</p></div>`).join('')}</div>`:''}
   ${tab==='relics'?`<div class="gridcards">${RELICS.map(r=>`<div class="panel" style="width:220px;padding:12px;text-align:center">
     <div style="font-size:38px">${r.icon}</div><b style="color:#ffd98a">${r.name}</b><p class="small">${r.desc}</p></div>`).join('')}
     ${POTIONS.map(p=>`<div class="panel" style="width:220px;padding:12px;text-align:center">
     <div style="font-size:38px">${p.icon}</div><b style="color:#c99bff">${p.name}</b><p class="small">${p.desc}</p></div>`).join('')}</div>`:''}
   <div style="text-align:center;margin-top:12px"><button class="btn" id="b-close-modal">Close (Esc)</button></div></div></div>`}
 }
 ui.innerHTML=h;
 document.querySelectorAll('canvas[data-shape]').forEach(cv=>paintFighter(cv,cv.dataset.shape,+cv.dataset.hue,cv.dataset.big==='1'));
 wire();
}
function wire(){wireTop();
 const on=(sel,fn)=>{const el=$(sel);if(el)el.onclick=fn};
 on('#b-new',()=>{screen='heroes';sfx.click();render()});
 on('#b-back',()=>{screen='title';render()});
 on('#b-title',()=>{screen='title';G=null;render()});
 on('#b-again',()=>{screen='heroes';render()});
 on('#b-how',()=>{modal={kind:'how'};render()});
 on('#b-codex',()=>{modal={kind:'codex',tab:'cards'};render()});
 on('#b-close-modal',()=>{modal=null;render()});
 on('#b-continue',()=>{try{const s=JSON.parse(localStorage.getItem('saltcinder-save'));
   G=s.G;rngState=s.rngState;screen='map';startAmbient();render()}catch{screen='heroes';render()}});
 document.querySelectorAll('[data-hero]').forEach(el=>el.onclick=()=>{
  const seed=parseInt(($('#seed-in')||{}).value)||0,asc=parseInt(($('#asc-in')||{}).value)||0;
  newRun(el.dataset.hero,seed,asc)});
 document.querySelectorAll('[data-node]').forEach(el=>el.onclick=()=>{
  const nd=G.map.find(n=>n.id===+el.dataset.node);
  if(availNodes().some(n=>n.id===nd.id))enterNode(nd)});
 document.querySelectorAll('#hand .card').forEach((el,i)=>el.onclick=()=>playCard(i,null));
 document.querySelectorAll('[data-enemy]').forEach(el=>el.onclick=()=>{
  if(C.sel!==null){const f=C.enemies.find(x=>x.uid===+el.dataset.enemy);if(f)playCard(C.sel,f)}});
 on('#b-end',endTurn);
 document.querySelectorAll('[data-potion]').forEach(el=>el.onclick=()=>usePotion(+el.dataset.potion));
 on('#p-draw',()=>showPile('Draw Pile (shuffled view)',shuffle([...C.draw])));
 on('#p-discard',()=>showPile('Discard Pile',C.discard));
 on('#p-exhaust',()=>showPile('Exhaust Pile',C.exhaust));
 document.querySelectorAll('[data-reward]').forEach(el=>el.onclick=()=>{
  G.deck.push(reward.cards[+el.dataset.reward]);sfx.card();afterReward()});
 on('#b-skip',afterReward);
 document.querySelectorAll('[data-buy-card]').forEach(el=>el.onclick=()=>{const s=shopStock.cards[+el.dataset.buyCard];
  if(G.gold>=s.cost){G.gold-=s.cost;G.deck.push(s.card);shopStock.cards.splice(+el.dataset.buyCard,1);sfx.coin();render()}});
 document.querySelectorAll('[data-buy-relic]').forEach(el=>el.onclick=()=>{const s=shopStock.relics[+el.dataset.buyRelic];
  if(G.gold>=s.cost){G.gold-=s.cost;G.relics.push(s.relic.id);if(s.relic.id==='moonpearl'){G.maxhp+=12;G.hp+=12}
   shopStock.relics.splice(+el.dataset.buyRelic,1);sfx.coin();render()}});
 document.querySelectorAll('[data-buy-potion]').forEach(el=>el.onclick=()=>{const s=shopStock.potions[+el.dataset.buyPotion];
  if(G.gold>=s.cost&&G.potions.length<3){G.gold-=s.cost;G.potions.push(s.potion.id);
   shopStock.potions.splice(+el.dataset.buyPotion,1);sfx.coin();render()}});
 on('#b-remove',()=>{modal={kind:'pick',title:'Remove which card?',cards:G.deck,onPick:i=>{
   G.deck.splice(i,1);G.gold-=shopStock.removeCost;shopStock.removed=true;modal=null;render()}};render()});
 on('#b-heal',()=>{const amt=Math.round(G.maxhp*.3*(hasRelic('pearlcomb')?1.5:1));
  G.hp=Math.min(G.maxhp,G.hp+amt);restDone=true;sfx.heal();render()});
 on('#b-smith',()=>{modal={kind:'pick',title:'Upgrade which card?',cards:G.deck.filter(c=>!c.up),onPick:(i,cards)=>{
   cards[i].up=true;restDone=true;modal=null;sfx.bell();render()}};render()});
 on('#b-leave',()=>{screen='map';saveRun();render()});
 document.querySelectorAll('[data-choice]').forEach(el=>el.onclick=()=>{
  const ch=eventState.choices[+el.dataset.choice];
  eventState={...eventState,result:applyEventFx(ch.fx)};sfx.coin();if(screen!=='defeat')render();else render()});
 document.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>modal.onPick(+el.dataset.pick,modal.cards));
 document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{modal.tab=el.dataset.tab;render()});
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){modal=null;if(C)C.sel=null;render();return}
 if(modal)return;
 if(screen==='combat'&&C&&!C.busy){
  if(e.key>='1'&&e.key<='9'){const i=+e.key-1;if(C.hand[i])playCard(i,null)}
  else if(e.key==='e'||e.key==='E'||e.key===' '){e.preventDefault();endTurn()}}
 if((e.key==='d'||e.key==='D')&&G)showPile('Your Deck',G.deck);
 if(e.key==='m'||e.key==='M'){setMuted(!isMuted());render()}
});

// ---------- screenshot staging (?shot=…) — real renders of real game states ----------
function stageShot(kind){
 rngState=20261213;newRun('wren',20261213,0);
 G.deck=['detonate','pyrechain','emberrain','ventsteam','harpoon','mistveil','clockworkcombo','phoenixledger','tidehook','cinderarc','kindle','grandrewind'].map(inst);
 G.deck[1].up=true;G.deck[4].up=true;G.relics=['brassheart','emberlens','stormjar','tidecompass','saltamulet'];
 G.potions=['embertonic','phoenixash','swiftwater'];G.gold=214;G.hp=58;
 if(kind==='map'){G.act=2;G.map=genMap(2);G.map.forEach(n=>{if(n.row<4)n.done=true});
  G.cur=G.map.filter(n=>n.row===3)[1].id;G.floor=13;screen='map';render();return}
 if(kind==='shop'){G.act=1;G.floor=5;genShop();screen='shop';render();return}
 if(kind==='boss'){G.act=3;G.floor=27;startCombat('boss');
  C.enemies[0].hp=231;addStatus(C.enemies[0],'burn',4);addStatus(C.enemies[0],'vuln',2);
  const minion=foeFrom(ENEMIES.find(e=>e.id==='pearlgolem'));chooseIntent(minion);C.enemies.push(minion);
  C.hand=['detonate','leviathan','phoenixledger','ventsteam','pyrechain','mistveil'].map(inst);
  C.ash=8;C.energy=3;C.pBlock=14;addStatus({status:C.pStatus},'str',2);
  log('♩ THE FIRST BELL tolls — the harbour shakes.');log('♨ Ash 8/10 — one ember from detonation!');
  render();return}
 // default: mid-combat vs three foes
 G.act=2;G.floor=12;startCombat('battle');
 C.enemies=[foeFrom(ENEMIES.find(e=>e.id==='inkarchivist')),foeFrom(ENEMIES.find(e=>e.id==='boilerimp')),foeFrom(ENEMIES.find(e=>e.id==='gearspider'))];
 C.enemies.forEach(f=>{chooseIntent(f)});C.enemies[0].hp=34;C.enemies[1].hp=29;
 addStatus(C.enemies[0],'poison',6);addStatus(C.enemies[1],'burn',3);addStatus(C.enemies[1],'vuln',2);C.enemies[2].block=10;
 C.hand=['detonate','pyrechain','emberrain','ventsteam','harpoon','mistveil'].map(inst);C.hand[1].up=true;
 C.ash=7;C.energy=3;C.pBlock=11;addStatus({status:C.pStatus},'thorns',3);
 log('🌊 FLOW tide — attacks build Ash.');log('♨ Ash 7/10 — DETONATE is in hand!');
 render();
}
const shot=params.get('shot');
if(shot)stageShot(shot);else{screen='title';render()}
window.__saltcinder={get G(){return G},get C(){return C},newRun,startCombat,playCard,endTurn,enterNode,availNodes,stageShot};
