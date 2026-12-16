// Rendering helpers: glassy rarity-bordered cards, resource bars, intent badges, top HUD.
import {cardDef,cardCost,cardFx,hasRelic,intentLabel} from './engine.js';
import {RELIC_BY_ID,POTIONS} from './data-relics.js';
import {ACT_NAMES} from './data-enemies.js';
export const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
export function cardHTML(card,opts={}){
  const d=cardDef(card),cost=cardCost(card),f=cardFx(card);
  const afford=opts.energy===undefined||cost<=opts.energy;
  const dmg=f.dmg?`<div class="card-num">${f.dmg}${f.hits?'×'+f.hits:''}${f.tide?'+🌊':''}</div>`:'';
  return `<div class="card rarity-${d.rarity.toLowerCase()} type-${d.type.toLowerCase()} ${afford?'':'unafford'} ${opts.selected?'selected':''} ${opts.small?'small':''}"
    ${opts.attrs||''} style="${opts.style||''}" title="${esc(d.name)}">
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(d.name)}${card.up?'<span class="plus">+</span>':''}</div>
    <div class="card-art">${d.icon}${dmg}</div>
    <div class="card-type">${d.type} · ${d.rarity}</div>
    <div class="card-text">${esc(d.text)}${card.up?' <b class="uptag">UPGRADED</b>':''}</div>
  </div>`;
}
export function bar(label,val,max,cls,icon){
  const pct=Math.max(0,Math.min(100,val/max*100));
  return `<div class="bar-wrap"><span class="bar-label">${icon} ${label}</span>
    <div class="bar ${cls}"><div class="bar-fill" style="width:${pct}%"></div>
    <span class="bar-num">${Math.max(0,Math.ceil(val))} / ${max}</span></div></div>`;
}
export function topbar(run,muted){
  const relics=run.relics.map(id=>{const r=RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.desc)}">${r.icon}</span>`}).join('');
  const potions=run.potions.map((id,i)=>{const p=POTIONS.find(x=>x.id===id);
    return `<button class="potion" data-act="potion" data-i="${i}" title="${esc(p.name)} — ${esc(p.desc)} (click in combat)">${p.icon}</button>`}).join('');
  return `<header class="topbar">
    <div class="brand">🗼 TIDEBOUND</div>
    <div class="hud-hero"><span class="hud-face">${run.hero.icon}</span><b>${run.hero.name}</b></div>
    ${bar('HP',run.hp,run.maxHp,'hp','❤️')}
    ${bar('O₂',run.o2,run.maxO2,'o2','🫧')}
    <div class="hud-stat gold">🪙 ${run.gold}</div>
    <div class="hud-stat act">⚓ ACT ${run.act}/3</div>
    <div class="relics">${relics}</div><div class="potions">${potions}</div>
    <button class="hud-btn" data-act="deck">🃏 Deck ${run.deck.length}</button>
    <button class="hud-btn" data-act="help">? Help</button>
    <button class="hud-btn" data-act="mute">${muted?'🔇':'🔊'}</button>
    <button class="hud-btn" data-act="pause">⏸</button>
    <div class="seed">seed ${run.seed}</div>
  </header>`;
}
export function enemyHTML(e,cb,idx){
  const pct=Math.max(0,e.hp/e.maxHp*100);
  const statuses=[
    e.block?`<span class="st block">🛡 ${e.block}</span>`:'',
    e.str?`<span class="st str">▲ ${e.str} STR</span>`:'',
    e.venom?`<span class="st venom">☠ ${e.venom}</span>`:'',
    e.vuln?`<span class="st vuln">◎ ${e.vuln} Vuln</span>`:'',
    e.weak?`<span class="st weak">▼ ${e.weak} Weak</span>`:'',
  ].join('');
  const floats=cb.floaters.filter(f=>f.target===e).map((f,i)=>
    `<div class="floater ${f.cls}" style="left:${30+i*24}%;top:${7+i*10}%;animation-delay:${i*0.12}s">${f.text}</div>`).join('');
  const intentCls=e.intent&&['atk','multi'].includes(e.intent.type)?'danger':'calm';
  return `<div class="enemy ${e.elite?'elite':''} ${e.dead?'dead':''}" data-act="enemy" data-i="${idx}">
    ${floats}
    <div class="intent ${intentCls}" title="Enemy intent">${intentLabel(e)}</div>
    <div class="enemy-art">${e.icon}</div>
    <div class="enemy-name">${esc(e.name)}${e.elite?' 👑':''}</div>
    <div class="bar enemy-hp"><div class="bar-fill" style="width:${pct}%"></div>
      <span class="bar-num">${Math.max(0,e.hp)} / ${e.maxHp}</span></div>
    <div class="statuses">${statuses}</div>
  </div>`;
}
export function tideHTML(cb){
  const pips=[0,1,2,3].map(i=>`<span class="tide-pip ${i<=cb.tide?'on':''}"></span>`).join('');
  return `<div class="tide-box" title="Tide rises each turn. Tide cards grow stronger; at max Tide the sea is furious.">
    <div class="tide-label">🌊 TIDE ${cb.tide}/3</div><div class="tide-pips">${pips}</div>
    <div class="tide-note">${cb.tide>=3?'MAX — Tide cards surge!':'rises each turn'}</div></div>`;
}
export {hasRelic};
