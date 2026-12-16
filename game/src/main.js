// TIDEBOUND — Salvage of the Drowned Lighthouse.
// A bioluminescent roguelike deckbuilder: descend 3 acts of a sunken lighthouse,
// draft 64 cards, collect 15 relics, read enemy intents, ride the rising Tide,
// and mind your Oxygen. Screen state machine + input; rules live in engine.js.
import {HEROES,CARDS} from './data-cards.js';
import {ACT_NAMES,ACT_SUB} from './data-enemies.js';
import {RELICS,RELIC_BY_ID,POTIONS,EVENTS} from './data-relics.js';
import {newRun,startCombat,playCard,endTurn,usePotion,rewardCards,gainRelic,inst,cardDef,cardCost,cardFx,pick,ri,shuffle,hasRelic} from './engine.js';
import {genMap,availableNodes,NODE_META} from './map.js';
import {cardHTML,bar,topbar,enemyHTML,tideHTML,esc} from './ui.js';
import {startFx} from './fx.js';
import {initAudio,sfx,toggleMute,isMuted} from './audio.js';

const app=document.getElementById('app');
const params=new URLSearchParams(location.search);
const seedParam=parseInt(params.get('seed')||'',10);
let run=null,overlay=null,restMode=null,shopRemove=false,message='';
startFx(document.getElementById('sea'));

function freshRun(hero){
  const seed=Number.isFinite(seedParam)?seedParam:Math.floor(Math.random()*900000+100000);
  run=newRun(hero,seed);run.map=genMap(run.rng,1);overlay=null;restMode=null;message='';
  render();
}
function afterFloaters(){setTimeout(()=>{if(run&&run.combat){run.combat.floaters=[];run.combat.shake=0;render()}},1500)}
function burstAt(el,color){if(el&&window.__burst){const r=el.getBoundingClientRect();window.__burst(r.left+r.width/2,r.top+r.height/2,color)}}

// ---------- Screens ----------
function titleHTML(){
  const heroes=HEROES.map((h,i)=>`<div class="hero-card" data-act="hero" data-i="${i}" style="--hc:${h.color}">
      <div class="hero-face">${h.icon}</div><h3>${h.name}</h3><div class="hero-title">${h.title}</div>
      <p>${h.desc}</p>
      <div class="hero-stats">❤️ ${h.hp} &nbsp; 🫧 ${h.o2} &nbsp; 🪙 ${h.gold}</div>
      <div class="hero-relic">${RELIC_BY_ID[h.relic].icon} ${RELIC_BY_ID[h.relic].name}</div>
      <button class="btn primary">DIVE AS ${h.name.split(' ')[0]}</button></div>`).join('');
  return `<div class="screen title-screen">
    <div class="title-kicker">A ROGUELIKE DECKBUILDER · 64 CARDS · 15 RELICS · 3 ACTS</div>
    <h1 class="game-title">TIDE<span>BOUND</span></h1>
    <div class="subtitle">— Salvage of the Drowned Lighthouse —</div>
    <p class="title-lore">The lighthouse sank a hundred years ago. Its light still burns below.<br>
    Descend. Draft. Ride the rising <b>Tide</b>. Mind your <b>Oxygen</b>. Bring the light home.</p>
    <div class="hero-row">${heroes}</div>
    <div class="title-foot"><button class="btn ghost" data-act="help">📖 How to Play</button>
    <span>Keyboard + mouse · works offline · seed ${Number.isFinite(seedParam)?seedParam:'random'}</span></div>
  </div>`;
}
function mapHTML(){
  const avail=new Set(availableNodes(run).map(n=>n.id));
  let svg='';
  const pos=n=>({x:n.x*100,y:92-(n.row/7)*84});
  for(const n of run.map.flat)for(const nid of n.next){
    const t=run.map.flat.find(m=>m.id===nid),a=pos(n),b=pos(t);
    const hot=avail.has(nid)&&run.nodeId===n.id;
    svg+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge ${hot?'hot':''}"/>`;
  }
  const nodes=run.map.flat.map(n=>{const p=pos(n),meta=NODE_META[n.type];
    const state=n.done?'done':avail.has(n.id)?'avail':(run.row>=0&&n.row<=run.row?'past':'locked');
    return `<button class="map-node ${n.type} ${state}" style="left:${p.x}%;top:${p.y}%"
      data-act="node" data-id="${n.id}" title="${meta.label}">${meta.icon}<span>${meta.label}</span></button>`}).join('');
  return `<div class="screen map-screen">${topbar(run,isMuted())}
    <div class="map-layout">
      <div class="map-panel">
        <h2>${ACT_NAMES[run.act-1]}</h2><div class="act-sub">${ACT_SUB[run.act-1]}</div>
        <div class="map-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg>${nodes}
          <div class="depth-label" style="top:4%">−${run.act*300}m · BOSS</div>
          <div class="depth-label" style="bottom:2%;left:auto;right:14px">−${(run.act-1)*300+40}m</div>
        </div>
      </div>
      <aside class="side-panel">
        <h3>🧭 Descent Log</h3>
        <div class="log-row"><span>Depth</span><b>${run.row<0?'Surface':'Row '+(run.row+1)+' / 8'}</b></div>
        <div class="log-row"><span>Deck</span><b>${run.deck.length} cards</b></div>
        <div class="log-row"><span>Relics</span><b>${run.relics.length}</b></div>
        <div class="log-row"><span>Creatures slain</span><b>${run.stats.kills}</b></div>
        <div class="log-row"><span>Elites felled</span><b>${run.stats.elites}</b></div>
        <div class="log-row"><span>Gold salvaged</span><b>🪙 ${run.stats.goldEarned}</b></div>
        <p class="side-note">Choose a glowing node to descend. Elites 💀 drop relics.
        Rest 🔥 to heal or upgrade. The boss waits at the bottom of each act.</p>
        ${message?`<div class="message">${message}</div>`:''}
        <button class="btn ghost wide" data-act="deck">🃏 View Deck</button>
      </aside>
    </div></div>`;
}
function combatHTML(){
  const cb=run.combat;
  const n=cb.hand.length;
  const hand=cb.hand.map((card,i)=>{
    const mid=(n-1)/2,rot=(i-mid)*4.5,lift=Math.abs(i-mid)*7;
    return cardHTML(card,{energy:cb.energy,selected:cb.selected===i,
      attrs:`data-act="card" data-i="${i}"`,
      style:`transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i+1};margin-left:${i?-26:0}px`});
  }).join('');
  const playerFloats=cb.floaters.filter(f=>f.target==='player').map((f,i)=>
    `<div class="floater ${f.cls}" style="left:${30+i*16}%">${f.text}</div>`).join('');
  const statuses=[cb.block?`<span class="st block">🛡 ${cb.block} Block</span>`:'',
    cb.str?`<span class="st str">▲ ${cb.str} STR</span>`:'',
    cb.regen?`<span class="st regen">✚ ${cb.regen} Regen</span>`:'',
    cb.thorns?`<span class="st venom">🌵 ${cb.thorns} Thorns</span>`:'',
    cb.venomPlayer?`<span class="st venom">☠ ${cb.venomPlayer}</span>`:''].join('');
  return `<div class="screen combat-screen ${cb.shake?'shake':''}">${topbar(run,isMuted())}
    <div class="battlefield">
      <div class="player-side">
        ${playerFloats}
        <div class="player-art">${run.hero.icon}</div>
        <div class="enemy-name">${run.hero.name}</div>
        ${bar('HP',run.hp,run.maxHp,'hp','❤️')}
        ${bar('Oxygen',run.o2,run.maxO2,'o2','🫧')}
        <div class="statuses">${statuses}</div>
        ${tideHTML(cb)}
        <div class="turn-label">TURN ${cb.turn} · ${cb.kind.toUpperCase()}</div>
      </div>
      <div class="enemies">${cb.enemies.map((e,i)=>enemyHTML(e,cb,i)).join('')}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">🃏<b>${cb.draw.length}</b><span>DRAW</span></div>
      <div class="energy-orb" title="Energy"><b>${cb.energy}</b><span>/ ${cb.maxEnergy} ⚡</span></div>
      <div class="hand">${hand||'<div class="empty-hand">No cards — end your turn</div>'}</div>
      <div class="combat-actions">
        <button class="btn end-turn" data-act="endturn">END TURN ⏭</button>
        <div class="pile-row"><span title="Discard">♻️ ${cb.discard.length}</span>
        <span title="Exhaust">🔥 ${cb.exhaust.length}</span></div>
        <div class="hint">${cb.selected!==null?'🎯 Choose a target':'Click a card · keys 1–9 · Enter = end turn'}</div>
      </div>
    </div></div>`;
}
function rewardHTML(){
  const r=run.reward;
  return `<div class="screen panel-screen">${topbar(run,isMuted())}
    <div class="panel reward-panel">
      <h2>${r.boss?'🗼 ACT CLEARED!':'⚔️ VICTORY'}</h2>
      <div class="reward-loot"><span>🪙 +${r.gold} gold</span>
      ${r.relic?`<span>${r.relic.icon} ${r.relic.name} — ${r.relic.desc}</span>`:''}
      ${r.potion?`<span>${POTIONS.find(p=>p.id===r.potion).icon} ${POTIONS.find(p=>p.id===r.potion).name}</span>`:''}</div>
      <p>Choose a card for your deck:</p>
      <div class="reward-cards">${r.cards.map((c,i)=>cardHTML(c,{attrs:`data-act="reward-card" data-i="${i}"`})).join('')}</div>
      <button class="btn ghost" data-act="reward-skip">Skip card →</button>
    </div></div>`;
}
function shopHTML(){
  const s=run.shop,disc=hasRelic(run,'sirenearring')?0.8:1;
  const price=p=>Math.round(p*disc);
  return `<div class="screen panel-screen">${topbar(run,isMuted())}
    <div class="panel shop-panel"><h2>🛒 The Sunken Bazaar</h2>
    <p class="panel-sub">“Everything must go. Especially you, eventually.” — the shopkeeper, a hermit crab in a diving helmet.</p>
    <div class="shop-cards">${s.cards.map((item,i)=>item.sold?'<div class="sold">SOLD</div>':
      `<div class="shop-item">${cardHTML(item.card,{small:true})}
       <button class="btn ${run.gold>=price(item.price)?'primary':'disabled'}" data-act="buy-card" data-i="${i}">🪙 ${price(item.price)}</button></div>`).join('')}</div>
    <div class="shop-row">
      ${s.relics.map((item,i)=>item.sold?'<div class="sold">SOLD</div>':
        `<button class="shop-relic" data-act="buy-relic" data-i="${i}">${item.relic.icon}<b>${item.relic.name}</b>
         <small>${item.relic.desc}</small><span>🪙 ${price(item.price)}</span></button>`).join('')}
      <button class="shop-relic" data-act="buy-potion">${s.potion.icon}<b>${s.potion.name}</b><small>${s.potion.desc}</small><span>🪙 ${price(45)}</span></button>
      <button class="shop-relic danger" data-act="shop-remove">✂️<b>Card Removal</b><small>Remove a card from your deck</small><span>🪙 ${price(75)}</span></button>
    </div>
    ${shopRemove?`<p>Choose a card to remove:</p><div class="deck-grid">${run.deck.map((c,i)=>
      cardHTML(c,{small:true,attrs:`data-act="remove-card" data-i="${i}"`})).join('')}</div>`:''}
    <button class="btn primary big" data-act="leave">Leave Shop →</button></div></div>`;
}
function restHTML(){
  return `<div class="screen panel-screen">${topbar(run,isMuted())}
    <div class="panel"><div class="big-icon">🔥</div><h2>Rest Site — A Dry Pocket of Air</h2>
    <p class="panel-sub">A brazier of whale-oil burns in an air pocket. Your lamp steadies. Choose one:</p>
    ${restMode==='upgrade'
      ?`<p>Choose a card to upgrade (+):</p><div class="deck-grid">${run.deck.map((c,i)=>
          cardHTML(c,{small:true,attrs:c.up?'':`data-act="upgrade-card" data-i="${i}"`})).join('')}</div>`
      :`<div class="choice-row">
        <button class="choice" data-act="rest-heal">❤️<b>Rest</b><small>Heal ${Math.round(run.maxHp*0.3)} HP and restore 4 Oxygen</small></button>
        <button class="choice" data-act="rest-upgrade">⬆️<b>Sharpen</b><small>Upgrade a card in your deck</small></button>
       </div>`}
    </div></div>`;
}
function eventHTML(){
  const ev=run.event;
  return `<div class="screen panel-screen">${topbar(run,isMuted())}
    <div class="panel event-panel"><div class="big-icon">${ev.icon}</div><h2>${ev.title}</h2>
    <p class="event-text">${ev.text}</p>
    <div class="choice-col">${ev.choices.map((ch,i)=>
      `<button class="choice wide-choice" data-act="event-choice" data-i="${i}">${ch.label}</button>`).join('')}</div>
    </div></div>`;
}
function treasureHTML(){
  const t=run.treasure;
  return `<div class="screen panel-screen">${topbar(run,isMuted())}
    <div class="panel"><div class="big-icon">🧰</div><h2>Salvage Cache</h2>
    <p class="panel-sub">Inside: <b>🪙 ${t.gold} gold</b>${t.relic?` and <b>${t.relic.icon} ${t.relic.name}</b> — ${t.relic.desc}`:''}.</p>
    <button class="btn primary big" data-act="leave">Take it all →</button></div></div>`;
}
function endHTML(won){
  const s=run.stats;
  return `<div class="screen panel-screen"><div class="panel end-panel">
    <div class="big-icon">${won?'🌅':'💀'}</div>
    <h2 class="${won?'win-title':'lose-title'}">${won?'THE LIGHT BURNS AGAIN':'THE SEA KEEPS YOU'}</h2>
    <p class="panel-sub">${won?'You surface at dawn, the lighthouse heart blazing in your arms. Ships will find their way home tonight.':'Your lamp dims, then joins the constellation of lights below. The next diver will find your deck.'}</p>
    <div class="stats-grid">
      <div><b>${run.act}</b><span>Act reached</span></div><div><b>${s.kills}</b><span>Creatures slain</span></div>
      <div><b>${s.elites}</b><span>Elites felled</span></div><div><b>${s.cards}</b><span>Cards played</span></div>
      <div><b>${s.turns}</b><span>Turns taken</span></div><div><b>🪙 ${s.goldEarned}</b><span>Gold salvaged</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div><div><b>${run.relics.length}</b><span>Relics</span></div>
    </div>
    <div class="seed-line">Hero ${run.hero.name} · Seed ${run.seed}</div>
    <button class="btn primary big" data-act="again">↻ Dive Again</button></div></div>`;
}
function overlayHTML(){
  if(!overlay)return'';
  if(overlay==='deck'&&run)return `<div class="overlay"><div class="panel deck-panel">
    <h2>🃏 Your Deck (${run.deck.length})</h2>
    <div class="deck-grid">${[...run.deck].sort((a,b)=>cardDef(a).name.localeCompare(cardDef(b).name))
      .map(c=>cardHTML(c,{small:true})).join('')}</div>
    <button class="btn primary" data-act="close-overlay">Close</button></div></div>`;
  if(overlay==='help')return `<div class="overlay"><div class="panel help-panel"><h2>📖 How to Play</h2>
    <div class="help-cols">
    <div><h4>⚔️ Combat</h4><p>You have <b>3 ⚡ Energy</b> per turn and draw 5 cards. Click a card to play it; attacks ask for a target when several enemies live. <b>Block 🛡</b> absorbs damage and resets each turn. Enemy <b>intent badges</b> telegraph their next move — plan around them.</p>
    <h4>🌊 The Tide</h4><p>Tide rises 0→3 each turn, then ebbs. Tide cards deal/gain bonus per Tide level — time them for high water.</p></div>
    <div><h4>🫧 Oxygen</h4><p>Your second life-bar. It drains 1 per combat turn; at 0 you suffocate. Refill it with cards, potions, rest sites and victories.</p>
    <h4>🗺️ The Descent</h4><p>Pick a glowing map node: combat, elites (relics!), events, shops, rest, treasure — then the act boss. Clear 3 acts to relight the lighthouse. Statuses: <b>Venom ☠</b> ticks down, <b>Vulnerable ◎</b> +50% damage taken, <b>Weak ▼</b> −25% damage dealt.</p></div>
    </div><p class="hint">Keys: 1–9 play card · Enter end turn · D deck · M mute · Esc pause</p>
    <button class="btn primary" data-act="close-overlay">Got it</button></div></div>`;
  if(overlay==='pause')return `<div class="overlay"><div class="panel pause-panel"><h2>⏸ Paused</h2>
    <p class="panel-sub">The sea waits. It is good at that.</p>
    <button class="btn primary big" data-act="close-overlay">Resume</button>
    <button class="btn ghost big" data-act="help">📖 How to Play</button>
    <button class="btn ghost big" data-act="again">↻ Abandon Run</button></div></div>`;
  return'';
}
function render(){
  let html='';
  if(!run)html=titleHTML();
  else html={map:mapHTML,combat:combatHTML,reward:rewardHTML,shop:shopHTML,rest:restHTML,
    event:eventHTML,treasure:treasureHTML,gameover:()=>endHTML(false),victory:()=>endHTML(true)}[run.screen]();
  app.innerHTML=html+overlayHTML();
}
// ---------- Flow ----------
function enterNode(node){
  node.done=true;run.row=node.row;run.nodeId=node.id;message='';
  if(node.type==='combat'||node.type==='elite'||node.type==='boss'){startCombat(run,node.type);sfx.bubble()}
  else if(node.type==='shop'){
    run.shop={cards:rewardCards(run.rng,5).map(card=>({card,price:cardDef(card).rarity==='Rare'?150:cardDef(card).rarity==='Uncommon'?90:55,sold:false})),
      relics:shuffle(run.rng,RELICS.filter(r=>!run.relics.includes(r.id))).slice(0,2).map(relic=>({relic,price:160,sold:false})),
      potion:pick(run.rng,POTIONS)};
    shopRemove=false;run.screen='shop';
  }
  else if(node.type==='rest'){restMode=null;run.screen='rest'}
  else if(node.type==='event'){run.event=pick(run.rng,EVENTS);run.screen='event'}
  else if(node.type==='treasure'){
    const gold=ri(run.rng,50,90);run.gold+=gold;run.stats.goldEarned+=gold;
    run.treasure={gold,relic:gainRelic(run,run.rng)};run.screen='treasure';sfx.gold();
  }
  render();
}
function afterReward(){
  if(run.reward&&run.reward.boss){
    if(run.act>=3){run.screen='victory';sfx.win()}
    else{run.act++;run.row=-1;run.nodeId=null;run.map=genMap(run.rng,run.act);
      run.hp=Math.min(run.maxHp,run.hp+Math.round(run.maxHp*0.4));run.o2=run.maxO2;
      message=`🌊 You descend into ${ACT_NAMES[run.act-1]}. HP and Oxygen partly restored.`;
      run.screen='map'}
  }else run.screen='map';
  run.reward=null;render();
}
function applyEventFx(fx){
  const notes=[];
  if(fx.hp){run.hp+=fx.hp;notes.push(`${fx.hp>0?'+':''}${fx.hp} HP`)}
  if(fx.heal){run.hp=Math.min(run.maxHp,run.hp+fx.heal);notes.push(`+${fx.heal} HP`)}
  if(fx.gold){run.gold=Math.max(0,run.gold+fx.gold);if(fx.gold>0)run.stats.goldEarned+=fx.gold;notes.push(`${fx.gold>0?'+':''}${fx.gold} gold`)}
  if(fx.o2){run.o2=Math.max(0,Math.min(run.maxO2,run.o2+fx.o2));notes.push(`${fx.o2>0?'+':''}${fx.o2} Oxygen`)}
  if(fx.relic){const r=gainRelic(run,run.rng);if(r)notes.push(`${r.icon} ${r.name}`)}
  if(fx.potion&&run.potions.length<3){const p=pick(run.rng,POTIONS);run.potions.push(p.id);notes.push(`${p.icon} ${p.name}`)}
  if(fx.upgrade)for(let i=0;i<fx.upgrade;i++){const pool=run.deck.filter(c=>!c.up);
    if(pool.length){const c=pick(run.rng,pool);c.up=true;notes.push(`⬆ ${cardDef(c).name}+`)}}
  if(fx.remove&&run.deck.length>5){const i=ri(run.rng,0,run.deck.length-1);
    notes.push(`✂ removed ${cardDef(run.deck[i]).name}`);run.deck.splice(i,1)}
  if(fx.rareCard){const rares=CARDS.filter(c=>c.rarity==='Rare');const c=pick(run.rng,rares);
    run.deck.push(inst(c.id));notes.push(`🃏 ${c.name}`)}
  message=notes.length?'✨ '+notes.join(' · '):'The sea keeps its secrets.';
  if(run.hp<=0){run.screen='gameover';sfx.lose()}else run.screen='map';
}
// ---------- Input ----------
app.addEventListener('click',ev=>{
  initAudio();
  const el=ev.target.closest('[data-act]');if(!el)return;
  const act=el.dataset.act,i=parseInt(el.dataset.i||'0',10);
  if(act==='hero'){sfx.bubble();freshRun(HEROES[i]);return}
  if(act==='again'){run=null;overlay=null;render();return}
  if(act==='help'){overlay='help';render();return}
  if(act==='pause'){overlay='pause';render();return}
  if(act==='close-overlay'){overlay=null;render();return}
  if(act==='mute'){toggleMute();render();return}
  if(!run)return;
  if(act==='deck'){overlay='deck';render();return}
  if(act==='node'){
    const node=run.map.flat.find(n=>n.id===parseInt(el.dataset.id,10));
    if(node&&availableNodes(run).includes(node)){sfx.click();enterNode(node)}return;
  }
  if(act==='card'&&run.screen==='combat'){
    const cb=run.combat,card=cb.hand[i],f=cardFx(card);
    if(cardCost(card)>cb.energy){el.classList.add('deny');return}
    const alive=cb.enemies.filter(e=>!e.dead);
    if(f.dmg&&!f.aoe&&alive.length>1&&cb.selected!==i){cb.selected=i;sfx.click();render();return}
    cb.selected=null;const fx=playCard(run,i,0);
    if(fx){f.dmg?sfx.hit():f.block?sfx.block():sfx.card();burstAt(el,'#5ff2d0')}
    render();afterFloaters();return;
  }
  if(act==='enemy'&&run.screen==='combat'){
    const cb=run.combat;
    if(cb.selected!==null){const alive=cb.enemies.filter(e=>!e.dead);
      const targetIdx=alive.indexOf(cb.enemies[i]);const sel=cb.selected;cb.selected=null;
      playCard(run,sel,Math.max(0,targetIdx));sfx.hit();burstAt(el,'#ffd166');render();afterFloaters()}
    return;
  }
  if(act==='endturn'&&run.screen==='combat'){endTurn(run);sfx.hurt();render();afterFloaters();return}
  if(act==='potion'&&run.screen==='combat'){usePotion(run,i);sfx.bubble();render();afterFloaters();return}
  if(act==='reward-card'){run.deck.push(run.reward.cards[i]);sfx.gold();afterReward();return}
  if(act==='reward-skip'){afterReward();return}
  if(act==='leave'){run.screen='map';render();return}
  if(act==='buy-card'){const item=run.shop.cards[i],price=Math.round(item.price*(hasRelic(run,'sirenearring')?0.8:1));
    if(run.gold>=price&&!item.sold){run.gold-=price;run.deck.push(item.card);item.sold=true;sfx.gold();render()}return}
  if(act==='buy-relic'){const item=run.shop.relics[i],price=Math.round(item.price*(hasRelic(run,'sirenearring')?0.8:1));
    if(run.gold>=price&&!item.sold){run.gold-=price;run.relics.push(item.relic.id);
      if(item.relic.id==='glassheart'){run.maxHp+=12;run.hp+=12}
      if(item.relic.id==='ironlung'){run.maxO2+=3;run.o2+=3}
      item.sold=true;sfx.gold();render()}return}
  if(act==='buy-potion'){const price=Math.round(45*(hasRelic(run,'sirenearring')?0.8:1));
    if(run.gold>=price&&run.potions.length<3){run.gold-=price;run.potions.push(run.shop.potion.id);sfx.gold();render()}return}
  if(act==='shop-remove'){shopRemove=true;render();return}
  if(act==='remove-card'){const price=Math.round(75*(hasRelic(run,'sirenearring')?0.8:1));
    if(run.gold>=price){run.gold-=price;run.deck.splice(i,1);shopRemove=false;sfx.gold();render()}return}
  if(act==='rest-heal'){run.hp=Math.min(run.maxHp,run.hp+Math.round(run.maxHp*0.3));
    run.o2=Math.min(run.maxO2,run.o2+4);message='🔥 You rest. The brazier pops softly.';run.screen='map';render();return}
  if(act==='rest-upgrade'){restMode='upgrade';render();return}
  if(act==='upgrade-card'){run.deck[i].up=true;message=`⬆ ${cardDef(run.deck[i]).name} upgraded!`;run.screen='map';render();return}
  if(act==='event-choice'){applyEventFx(run.event.choices[i].fx);sfx.bubble();render();return}
});
addEventListener('keydown',ev=>{
  initAudio();
  if(ev.key==='Escape'){overlay=overlay?null:'pause';render();return}
  if(ev.key.toLowerCase()==='m'){toggleMute();render();return}
  if(!run)return;
  if(ev.key.toLowerCase()==='d'){overlay=overlay==='deck'?null:'deck';render();return}
  if(run.screen==='combat'&&!overlay){
    if(ev.key==='Enter'){endTurn(run);render();afterFloaters()}
    const n=parseInt(ev.key,10);
    if(n>=1&&n<=9){const el=app.querySelector(`[data-act="card"][data-i="${n-1}"]`);if(el)el.click()}
  }
});
// ---------- Screenshot staging (?shot=title|combat|map|boss&seed=1) ----------
function stage(shot){
  freshRun(HEROES[0]);
  if(shot==='title'){run=null;render();return}
  run.deck.push(inst('trident'),inst('tidewall',true),inst('venomtip'),inst('biolume'),inst('maelstrom'),inst('sonar'));
  run.relics.push('pearl','coralcrown','sharktooth','tidebell');run.gold=214;run.hp=64;run.o2=9;
  run.potions=['o2tank','bomb'];
  run.stats={kills:17,cards:84,turns:41,goldEarned:386,elites:2};
  if(shot==='map'){
    run.act=2;run.map=genMap(run.rng,2);
    let node=run.map.rows[0][1];node.done=true;run.row=0;run.nodeId=node.id;
    for(let r=1;r<=3;r++){node=run.map.flat.find(n=>n.id===node.next[0]);node.done=true;run.row=r;run.nodeId=node.id}
    run.screen='map';render();
    const panel=document.createElement('div');panel.className='shot-reward';
    panel.innerHTML=`<h3>⚔️ VICTORY — choose a card</h3><div class="reward-cards small-row">${
      [inst('kraken'),inst('tidewall',true),inst('blackpearl')].map(c=>cardHTML(c,{small:true})).join('')}</div>
      <div class="reward-loot"><span>🪙 +58 gold</span><span>👁️ Abyssal Eye relic</span></div>`;
    app.appendChild(panel);return;
  }
  if(shot==='boss'){run.act=3;startCombat(run,'boss')}
  else startCombat(run,'combat');
  const cb=run.combat;
  if(shot==='combat'){
    if(cb.enemies.length<3)cb.enemies.push({...cb.enemies[0],name:'Glass Squid',icon:'🦑',hp:29,maxHp:38,
      block:0,str:0,venom:0,vuln:0,weak:1,dead:false,intent:{type:'multi',n:5,hits:2}});
    cb.enemies[0].venom=4;cb.enemies[0].hp=Math.round(cb.enemies[0].maxHp*0.62);
    if(cb.enemies[1]){cb.enemies[1].vuln=2;cb.enemies[1].block=8}
    if(cb.enemies[2])cb.enemies[2].weak=1;
    cb.hand=[inst('surge'),inst('trident',true),inst('tidewall'),inst('venomtip'),inst('maelstrom')];
    cb.energy=3;cb.tide=2;cb.turn=4;cb.block=11;cb.str=1;cb.regen=1;
    cb.floaters=[{target:cb.enemies[0],text:'-14',cls:'crit'},{target:cb.enemies[1]||cb.enemies[0],text:'☠ -4',cls:'venom'},
      {target:'player',text:'🛡 Blocked',cls:'block'}];
  }else{
    cb.hand=[inst('leviathan'),inst('aegis'),inst('riptide',true),inst('siren'),inst('phoenix')];
    cb.energy=3;cb.tide=3;cb.turn=6;cb.block=14;cb.str=2;cb.regen=2;
    cb.enemies[0].hp=187;cb.enemies[0].venom=6;cb.enemies[0].vuln=1;
    cb.floaters=[{target:cb.enemies[0],text:'-27',cls:'crit'},{target:cb.enemies[0],text:'☠ -6',cls:'venom'}];
  }
  render();
}
const shot=params.get('shot');
if(shot)stage(shot);else render();
