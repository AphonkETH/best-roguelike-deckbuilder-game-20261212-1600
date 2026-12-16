// Branching descent map: 8 rows per act, 3–4 nodes/row, edges to the row below,
// final row is the act boss. Node kinds are weighted with guarantees (shop/rest/treasure).
import {ri,pick} from './engine.js';
export const NODE_META={
 combat:{icon:'⚔️',label:'Combat'},elite:{icon:'💀',label:'Elite'},event:{icon:'❓',label:'Event'},
 shop:{icon:'🛒',label:'Shop'},rest:{icon:'🔥',label:'Rest Site'},treasure:{icon:'🧰',label:'Treasure'},
 boss:{icon:'🗼',label:'BOSS'}};
export function genMap(rng,act){
  const rows=[];const ROWS=8;let id=0;
  for(let r=0;r<ROWS;r++){
    const n=r===ROWS-1?1:ri(rng,3,4);const row=[];
    for(let i=0;i<n;i++){
      let type='combat';
      if(r===ROWS-1)type='boss';
      else if(r===0)type='combat';
      else if(r===3&&i===0)type='treasure';
      else if(r===5&&i===0)type='shop';
      else if(r===ROWS-2)type=i===0?'rest':pick(rng,['rest','shop','elite','event']);
      else{const roll=rng();type=roll<0.46?'combat':roll<0.62?'event':roll<0.74?'elite':roll<0.84?'shop':roll<0.93?'rest':'treasure'}
      row.push({id:id++,row:r,col:i,cols:n,type,next:[],done:false,x:n===1?0.5:({2:[0.3,0.7],3:[0.18,0.5,0.82],4:[0.12,0.38,0.62,0.88]}[n][i])+(rng()-0.5)*0.04});
    }
    rows.push(row);
  }
  for(let r=0;r<ROWS-1;r++)for(const node of rows[r]){
    const below=rows[r+1];
    const sorted=[...below].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x));
    node.next=[sorted[0].id];
    if(sorted[1]&&rng()<0.55)node.next.push(sorted[1].id);
  }
  // Guarantee every node below is reachable.
  for(let r=1;r<ROWS;r++)for(const node of rows[r]){
    if(!rows[r-1].some(p=>p.next.includes(node.id))){
      const nearest=[...rows[r-1]].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x))[0];
      nearest.next.push(node.id);
    }
  }
  return {act,rows,flat:rows.flat()};
}
export function availableNodes(run){
  if(!run.map)return[];
  if(run.row<0)return run.map.rows[0];
  const cur=run.map.flat.find(n=>n.id===run.nodeId);
  if(!cur)return[];
  return cur.next.map(id=>run.map.flat.find(n=>n.id===id)).filter(Boolean);
}
