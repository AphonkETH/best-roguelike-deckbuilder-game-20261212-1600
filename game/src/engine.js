// Core run/combat engine — pure state transitions, no DOM. UI (ui.js/main.js) renders this state.
// Signature systems: TIDE (rises each turn 0→3, empowers Tide cards) and OXYGEN
// (a second life-bar: drains 1/turn in combat; at 0 you suffocate for 4 HP/turn).
import {CARD_BY_ID,CARDS} from './data-cards.js';
import {ENEMIES,BOSSES} from './data-enemies.js';
import {RELICS,POTIONS} from './data-relics.js';

export function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const ri=(rng,lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
export function shuffle(rng,arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const pick=(rng,arr)=>arr[Math.floor(rng()*arr.length)];
let uid=1;
export const inst=(id,up=false)=>({uid:uid++,id,up});
export const cardDef=c=>CARD_BY_ID[c.id];
export function cardFx(c){const d=cardDef(c);return c.up?{...d.fx,...d.up}:d.fx}
export function cardCost(c){const f=cardFx(c);return f.cost!==undefined?f.cost:cardDef(c).cost}
export function cardText(c){const d=cardDef(c);if(!c.up)return d.text;const f=cardFx(c);
  return d.text.replace(/\d+/g,m=>{return m})+' (Upgraded)';}

export function newRun(hero,seed){
  const rng=mulberry(seed);
  return {seed,rng,hero,hp:hero.hp,maxHp:hero.hp,o2:hero.o2,maxO2:hero.o2,gold:hero.gold,
    deck:hero.deck.map(id=>inst(id)),relics:[hero.relic],potions:[POTIONS[0].id],
    act:1,row:-1,nodeId:null,map:null,stats:{kills:0,cards:0,turns:0,goldEarned:0,elites:0},
    screen:'map',combat:null,reward:null,shop:null,event:null,log:[]};
}
export const hasRelic=(run,id)=>run.relics.includes(id);
export function gainRelic(run,rng){
  const pool=RELICS.filter(r=>!run.relics.includes(r.id));
  if(!pool.length){run.gold+=75;return null}
  const r=pick(rng,pool);run.relics.push(r.id);
  if(r.id==='glassheart'){run.maxHp+=12;run.hp+=12}
  if(r.id==='ironlung'){run.maxO2+=3;run.o2+=3}
  return r;
}
export function rewardCards(rng,n=3){
  const out=[];const seen=new Set();
  while(out.length<n){const roll=rng();const rarity=roll<0.45?'Common':roll<0.85?'Uncommon':'Rare';
    const pool=CARDS.filter(c=>c.rarity===rarity&&!seen.has(c.id));
    if(!pool.length)continue;const c=pick(rng,pool);seen.add(c.id);out.push(inst(c.id,rng()<0.12));}
  return out;
}
// ---- Combat ----
function makeEnemy(def,rng,actScale){
  const hp=Math.round(ri(rng,def.hp[0],def.hp[1])*0.9*(1+(actScale-1)*0.05));
  return {def,name:def.name,icon:def.icon,hp,maxHp:hp,block:0,str:0,venom:0,vuln:0,weak:0,
    moveIdx:ri(rng,0,def.moves.length-1),intent:null,elite:def.elite,flash:0};
}
export function startCombat(run,kind){ // kind: combat|elite|boss
  const rng=run.rng;let defs=[];
  if(kind==='boss')defs=[BOSSES[run.act-1]];
  else if(kind==='elite')defs=[pick(rng,ENEMIES.filter(e=>e.elite&&e.act===run.act))];
  else{const pool=ENEMIES.filter(e=>!e.elite&&e.act<=run.act);
    const count=run.act===1?(rng()<0.45?1:2):2;
    for(let i=0;i<count;i++)defs.push(pick(rng,pool));}
  const enemies=defs.map(d=>makeEnemy(d,rng,run.act));
  if(hasRelic(run,'venomvial'))enemies.forEach(e=>e.venom+=3);
  const cb={kind,enemies,turn:1,tide:hasRelic(run,'tidebell')?3:0,energy:3,maxEnergy:3,
    hand:[],draw:shuffle(rng,run.deck),discard:[],exhaust:[],block:hasRelic(run,'brasslamp')?6:0,
    str:hasRelic(run,'anchorchain')?1:0,regen:hasRelic(run,'kelpcloak')?2:0,thorns:0,
    retainBlock:false,maxTide:false,extraDraw:0,selected:null,floaters:[],shake:0,over:false};
  if(hasRelic(run,'pearl'))cb.energy+=1;
  run.combat=cb;run.screen='combat';
  drawCards(run,5+(hasRelic(run,'compass')?1:0));
  enemies.forEach(e=>rollIntent(run,e));
  return cb;
}
export function rollIntent(run,e){
  const m=e.def.moves[e.moveIdx%e.def.moves.length];e.moveIdx++;
  e.intent={type:m[0],n:m[1],hits:m[2]||1};
}
export function intentLabel(e){
  const i=e.intent;if(!i)return'';
  const base=Math.round(i.n*0.78)+e.str;const dmg=e.weak>0?Math.floor(base*0.75):base;
  return {atk:`⚔ ${dmg}`,multi:`⚔ ${dmg}×${i.hits}`,block:`🛡 ${i.n}`,buff:`▲ STR`,debuff:`▼`,weak:`▼ Weak`,vuln:`◎ Vuln`,venom:`☠ ${i.n}`,ink:`▼ Weak`,heal:`✚ ${i.n}`}[i.type]||i.type;
}
export function drawCards(run,n){
  const cb=run.combat;
  for(let i=0;i<n;i++){
    if(!cb.draw.length){if(!cb.discard.length)break;cb.draw=shuffle(run.rng,cb.discard);cb.discard=[]}
    if(cb.hand.length<10)cb.hand.push(cb.draw.pop());
  }
}
function damageEnemy(run,e,amount,fx){
  let dmg=amount;
  if(e.vuln>0)dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(e.block,dmg);e.block-=blocked;dmg-=blocked;
  e.hp-=dmg;e.flash=1;
  fx.push({target:e,text:blocked&&!dmg?`Blocked`:`-${dmg}`,cls:dmg>14?'crit':'dmg'});
  if(e.hp<=0&&!e.dead){e.dead=true;run.stats.kills++}
  return dmg;
}
export function damagePlayer(run,amount,fx){
  const cb=run.combat;const blocked=Math.min(cb.block,amount);cb.block-=blocked;
  const dmg=amount-blocked;run.hp-=dmg;cb.shake=dmg>8?2:dmg>0?1:0;
  fx.push({target:'player',text:dmg>0?`-${dmg}`:'Blocked',cls:'hurt'});
  return dmg;
}
// Play hand[index] at enemies[targetIdx] (ignored for AoE/self). Returns floater list.
export function playCard(run,index,targetIdx=0){
  const cb=run.combat,card=cb.hand[index];if(!card)return[];
  const cost=cardCost(card);if(cost>cb.energy)return null;
  const f=cardFx(card),fx=[];cb.energy-=cost;run.stats.cards++;
  const alive=cb.enemies.filter(e=>!e.dead);
  const targets=f.aoe?alive:[alive[Math.min(targetIdx,alive.length-1)]].filter(Boolean);
  if(f.dmg){let per=f.dmg+cb.str+(hasRelic(run,'sharktooth')?1:0)+(cb.tide>=3&&hasRelic(run,'abyssaleye')?3:0)+(f.tide?f.tide*cb.tide:0);
    for(const t of targets)for(let h=0;h<(f.hits||1);h++)damageEnemy(run,t,per,fx);}
  for(const t of targets){
    if(f.venom)t.venom+=f.venom; if(f.vuln)t.vuln+=f.vuln; if(f.weak)t.weak+=f.weak;
  }
  if(f.block)cb.block+=f.block+(f.tideBlock?f.tideBlock*cb.tide:0)+(hasRelic(run,'pressuregauge')?2:0);
  if(f.draw)drawCards(run,f.draw);
  if(f.energy)cb.energy+=f.energy;
  if(f.tideEnergy&&cb.tide>=2)cb.energy+=f.tideEnergy;
  if(f.str)cb.str+=f.str; if(f.regen)cb.regen+=f.regen; if(f.thorns)cb.thorns+=f.thorns;
  if(f.heal)run.hp=Math.min(run.maxHp,run.hp+f.heal);
  if(f.o2)run.o2=Math.max(0,Math.min(run.maxO2,run.o2+f.o2));
  if(f.self)run.hp-=f.self;
  if(f.retainBlock)cb.retainBlock=true;
  if(f.maxTide){cb.maxTide=true;cb.tide=3}
  if(f.extraDraw)cb.extraDraw+=f.extraDraw;
  cb.hand.splice(index,1);
  (f.exhaust||cardDef(card).type==='Power'?cb.exhaust:cb.discard).push(card);
  cb.floaters.push(...fx);
  checkCombatEnd(run);
  return fx;
}
export function checkCombatEnd(run){
  const cb=run.combat;if(!cb||cb.over)return;
  if(run.hp<=0){cb.over=true;run.screen='gameover';return}
  if(cb.enemies.every(e=>e.dead)){
    cb.over=true;
    const base=cb.kind==='boss'?120:cb.kind==='elite'?65:ri(run.rng,18,34)+run.act*6;
    const gold=Math.round(base*(hasRelic(run,'goldenhook')?1.25:1));
    run.gold+=gold;run.stats.goldEarned+=gold;
    if(cb.kind==='elite')run.stats.elites++;
    run.hp=Math.min(run.maxHp,run.hp+5); // catch your breath after a fight
    if(hasRelic(run,'coralcrown'))run.hp=Math.min(run.maxHp,run.hp+4);
    run.o2=Math.min(run.maxO2,run.o2+3);
    const relic=(cb.kind==='elite'||cb.kind==='boss')?gainRelic(run,run.rng):null;
    const potion=run.rng()<0.35&&run.potions.length<3?pick(run.rng,POTIONS).id:null;
    if(potion)run.potions.push(potion);
    run.reward={gold,cards:rewardCards(run.rng),relic,potion,boss:cb.kind==='boss'};
    run.screen='reward';
  }
}
export function endTurn(run){
  const cb=run.combat;if(!cb||cb.over)return[];
  const fx=[];run.stats.turns++;
  cb.discard.push(...cb.hand);cb.hand=[];
  // Enemy phase: venom ticks, then intent resolves.
  for(const e of cb.enemies){
    if(e.dead)continue;
    if(e.venom>0){e.hp-=e.venom;fx.push({target:e,text:`☠ -${e.venom}`,cls:'venom'});e.venom=Math.max(0,e.venom-1);
      if(e.hp<=0){e.dead=true;run.stats.kills++;continue}}
    e.block=0;
    const i=e.intent;let dmg=Math.max(0,Math.round(i.n*0.78)+e.str);if(e.weak>0)dmg=Math.floor(dmg*0.75);
    if(i.type==='atk')damagePlayer(run,dmg,fx);
    else if(i.type==='multi')for(let h=0;h<i.hits;h++){damagePlayer(run,dmg,fx);if(cb.thorns)damageEnemy(run,e,cb.thorns,fx)}
    else if(i.type==='block')e.block+=i.n;
    else if(i.type==='buff')e.str+=i.n;
    else if(i.type==='heal')e.hp=Math.min(e.maxHp,e.hp+i.n);
    else if(i.type==='venom'){run.hp-=0;cb.venomPlayer=(cb.venomPlayer||0)+i.n}
    else if(i.type==='weak')cb.weakPlayer=(cb.weakPlayer||0)+i.n;
    else if(i.type==='vuln'||i.type==='ink')cb.vulnPlayer=(cb.vulnPlayer||0)+i.n;
    if((i.type==='atk')&&cb.thorns)damageEnemy(run,e,cb.thorns,fx);
    if(e.vuln>0)e.vuln--; if(e.weak>0)e.weak--;
    rollIntent(run,e);
    if(run.hp<=0)break;
  }
  // Player upkeep: venom, regen, oxygen drain, tide rises.
  if(cb.venomPlayer>0){run.hp-=cb.venomPlayer;fx.push({target:'player',text:`☠ -${cb.venomPlayer}`,cls:'venom'});cb.venomPlayer--}
  if(cb.regen>0)run.hp=Math.min(run.maxHp,run.hp+cb.regen);
  run.o2-=hasRelic(run,'ironlung')?0:1;
  if(run.o2<0){run.o2=0;run.hp-=4;fx.push({target:'player',text:'🫧 -4 SUFFOCATING',cls:'hurt'})}
  cb.tide=cb.maxTide?3:(cb.tide+1)%4;
  cb.turn++;cb.energy=cb.maxEnergy;
  if(!cb.retainBlock)cb.block=0;
  drawCards(run,5+cb.extraDraw);
  cb.floaters.push(...fx);
  checkCombatEnd(run);
  return fx;
}
export function usePotion(run,index){
  const id=run.potions[index];if(!id||!run.combat)return;
  const p=POTIONS.find(x=>x.id===id),f=p.fx,cb=run.combat,fx=[];
  if(f.dmg)cb.enemies.filter(e=>!e.dead).forEach(e=>damageEnemy(run,e,f.dmg,fx));
  if(f.heal)run.hp=Math.min(run.maxHp,run.hp+f.heal);
  if(f.o2)run.o2=Math.min(run.maxO2,run.o2+f.o2);
  if(f.energy)cb.energy+=f.energy;
  if(f.block)cb.block+=f.block;
  run.potions.splice(index,1);cb.floaters.push(...fx);checkCombatEnd(run);
}
