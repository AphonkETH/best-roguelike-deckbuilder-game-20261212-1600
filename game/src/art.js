// Procedural canvas art: every hero/foe portrait and act backdrop is drawn in code — no image files, no network.
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
export function paintBackground(cv,act,t=0){
 const c=cv.getContext('2d'),W=cv.width=cv.clientWidth||1280,H=cv.height=cv.clientHeight||720;
 const sky=act.sky,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,sky[0]);g.addColorStop(.62,sky[1]);g.addColorStop(1,sky[2]);
 c.fillStyle=g;c.fillRect(0,0,W,H);
 const R=rng(1234+act.name.length*77);
 // giant drowned clock face
 c.save();c.translate(W*.78,H*.34);c.globalAlpha=.5;
 c.strokeStyle='#ffe9b0';c.lineWidth=5;c.beginPath();c.arc(0,0,H*.30,0,7);c.stroke();
 c.lineWidth=2;c.beginPath();c.arc(0,0,H*.26,0,7);c.stroke();
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.beginPath();c.moveTo(Math.cos(a)*H*.26,Math.sin(a)*H*.26);c.lineTo(Math.cos(a)*H*.30,Math.sin(a)*H*.30);c.stroke()}
 c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(-1.1)*H*.17,Math.sin(-1.1)*H*.17);c.stroke();
 c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(.7+t*.00002)*H*.23,Math.sin(.7+t*.00002)*H*.23);c.stroke();
 c.restore();
 // moon / sun disc
 const mg=c.createRadialGradient(W*.16,H*.2,10,W*.16,H*.2,150);mg.addColorStop(0,'rgba(255,240,200,.95)');mg.addColorStop(.25,'rgba(255,210,140,.55)');mg.addColorStop(1,'rgba(255,210,140,0)');
 c.fillStyle=mg;c.beginPath();c.arc(W*.16,H*.2,150,0,7);c.fill();
 // stars / embers
 for(let i=0;i<130;i++){c.fillStyle=`rgba(255,240,210,${.25+R()*.7})`;c.fillRect(R()*W,R()*H*.55,2,2)}
 // skyline layers: drowned towers, bells, masts
 const layer=(base,hMin,hMax,col,seed)=>{const r=rng(seed);c.fillStyle=col;let x=-20;
  while(x<W+40){const w=36+r()*90,h=hMin+r()*(hMax-hMin);c.fillRect(x,base-h,w,h);
   if(r()<.4){c.beginPath();c.moveTo(x,base-h);c.lineTo(x+w/2,base-h-26-r()*30);c.lineTo(x+w,base-h);c.fill()}
   if(r()<.35)c.fillRect(x+w/2-2,base-h-58,4,58); // mast
   c.fillStyle='rgba(255,205,110,.85)';
   for(let wy=base-h+14;wy<base-16;wy+=20)for(let wx=x+7;wx<x+w-9;wx+=16)if(r()<.34)c.fillRect(wx,wy,6,9);
   c.fillStyle=col;x+=w+4+r()*26}};
 layer(H*.80,H*.16,H*.42,'rgba(16,30,52,.75)',99);
 layer(H*.88,H*.10,H*.30,'rgba(8,16,30,.92)',7);
 // water
 const wg=c.createLinearGradient(0,H*.8,0,H);wg.addColorStop(0,'rgba(20,80,105,.88)');wg.addColorStop(1,'rgba(4,14,24,.97)');
 c.fillStyle=wg;c.fillRect(0,H*.8,W,H*.2);
 c.strokeStyle='rgba(190,235,230,.5)';c.lineWidth=2;
 for(let i=0;i<26;i++){const y=H*.82+R()*H*.16,x=R()*W,l=30+R()*90;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-4,x+l,y);c.stroke()}
 // floating embers
 for(let i=0;i<46;i++){const x=(R()*W+((t*.02*(1+R()))%W))%W,y=H*.25+R()*H*.65;
  c.fillStyle=`rgba(255,${140+Math.floor(R()*90)},60,${.35+R()*.6})`;c.beginPath();c.arc(x,y,1.6+R()*2.6,0,7);c.fill()}
}
const INK='#10151f';
export function paintFighter(cv,shape,hue,big=false){
 const S=big?300:220;cv.width=S;cv.height=S;const c=cv.getContext('2d');
 const col=(l,a=1)=>`hsla(${hue},62%,${l}%,${a})`,R=rng(hue*131+shape.length*17);
 c.lineJoin='round';
 const body=(x,y,w,h,l=42)=>{c.fillStyle=col(l);c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke()};
 const eye=(x,y,r=6,glow='#ffd23c')=>{c.fillStyle=glow;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(x,y,r*.45,0,7);c.fill()};
 const cx=S/2;
 // aura
 const ag=c.createRadialGradient(cx,S*.52,10,cx,S*.52,S*.48);ag.addColorStop(0,col(60,.4));ag.addColorStop(1,col(60,0));
 c.fillStyle=ag;c.fillRect(0,0,S,S);
 c.save();c.translate(cx,S*.54);const u=S/220;c.scale(u,u);
 const limb=(x1,y1,x2,y2,w,l=34)=>{c.strokeStyle=col(l);c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
 switch(shape){
  case 'witch': // Wren: hooded tide-witch, lantern staff, ember cloak
   limb(34,20,58,-70,7,26);c.fillStyle='#ffd23c';c.beginPath();c.arc(60,-80,13,0,7);c.fill();c.strokeStyle=INK;c.stroke();
   body(0,34,44,62,30);c.fillStyle=col(20);c.beginPath();c.moveTo(-46,92);c.quadraticCurveTo(0,-6,46,92);c.closePath();c.fill();
   c.fillStyle=col(24);c.beginPath();c.moveTo(-54,-24);c.quadraticCurveTo(-30,-104,14,-96);c.quadraticCurveTo(54,-88,50,-24);c.quadraticCurveTo(24,-46,0,-46);c.quadraticCurveTo(-28,-46,-54,-24);c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
   c.fillStyle='#f2c9a0';c.beginPath();c.arc(0,-34,23,0,7);c.fill();c.stroke();
   c.fillStyle='#7a3b1e';c.beginPath();c.arc(0,-46,23,Math.PI*1.05,Math.PI*1.95);c.quadraticCurveTo(0,-34,-23,-46);c.fill();
   eye(-8,-34,4.2,'#20303f');eye(8,-34,4.2,'#20303f');
   c.strokeStyle='#8a4a2c';c.lineWidth=3;c.beginPath();c.arc(0,-24,7,.2,Math.PI-.2);c.stroke();
   for(let i=0;i<12;i++){c.fillStyle=`rgba(255,150,60,${.5+R()*.5})`;c.beginPath();c.arc(-40+R()*80,10+R()*80,2.4,0,7);c.fill()}
   break;
  case 'knight': case 'sentinel': case 'saltknight': case 'admiral': case 'bishop':
   body(0,36,46,60,shape==='admiral'?30:44);
   c.fillStyle=col(58);c.fillRect(-34,-6,68,58);c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(-34,-6,68,58);
   c.fillStyle=col(66);c.beginPath();c.arc(0,-38,27,Math.PI,0);c.fill();c.fillRect(-27,-38,54,30);c.stroke();
   c.fillStyle=INK;c.fillRect(-18,-34,36,7);eye(-9,-30,4);eye(9,-30,4);
   c.fillStyle=col(72);c.beginPath();c.moveTo(0,-66);c.quadraticCurveTo(26,-92,8,-104);c.quadraticCurveTo(-4,-84,-8,-66);c.fill(); // plume
   limb(40,6,74,-46,11,40);c.strokeStyle='#e8eef4';c.lineWidth=6;c.beginPath();c.moveTo(74,-46);c.lineTo(96,-92);c.stroke(); // sword
   c.fillStyle=col(50);c.beginPath();c.moveTo(-72,-22);c.lineTo(-40,-22);c.lineTo(-42,44);c.quadraticCurveTo(-56,62,-70,44);c.closePath();c.fill();c.strokeStyle=INK;c.stroke();
   c.fillStyle='#ffd23c';c.font='bold 26px Georgia';c.textAlign='center';c.fillText(shape==='bishop'?'♰':'♩',-56,18);
   break;
  case 'diver': case 'archivist': case 'widow': case 'cultist': case 'choir':
   body(0,38,42,60,26);c.fillStyle=col(16);c.beginPath();c.moveTo(-44,94);c.quadraticCurveTo(0,-4,44,94);c.closePath();c.fill();
   c.fillStyle=col(72);c.beginPath();c.arc(0,-40,24,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke(); // pale mask
   eye(-9,-42,5,'#1a0f2e');eye(9,-42,5,'#1a0f2e');
   c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(0,-26,8,.3,Math.PI-.3);c.stroke();
   limb(-36,10,-66,-24,9,24);limb(36,10,66,-24,9,24);
   c.fillStyle='#f3e9d2';c.fillRect(-84,-52,36,28);c.strokeStyle=INK;c.strokeRect(-84,-52,36,28); // drowned book
   c.strokeStyle='#7a6a4a';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-80,-45+i*6);c.lineTo(-52,-45+i*6);c.stroke()}
   for(let i=0;i<8;i++){c.fillStyle=col(70,.8);c.beginPath();c.arc(-50+R()*100,-70+R()*140,3,0,7);c.fill()} // bubbles/ink
   break;
  case 'golem':
   c.fillStyle=col(78);c.beginPath();c.arc(0,-6,52,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();
   c.fillStyle=col(88,.85);c.beginPath();c.arc(-18,-28,20,0,7);c.fill();
   eye(-16,-14,6,'#7a1030');eye(16,-14,6,'#7a1030');
   c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-20+i*10,14);c.lineTo(-15+i*10,28);c.lineTo(-10+i*10,14);c.fill()}
   limb(-46,16,-78,58,17,62);limb(46,16,78,58,17,62);limb(-24,44,-34,92,16,58);limb(24,44,34,92,16,58);
   break;
  case 'hound': case 'crab': case 'spider':
   body(0,26,58,44,40);
   for(let i=-1;i<=1;i+=2){limb(i*40,52,i*66,92,13,30);limb(i*18,58,i*30,94,13,30)}
   c.fillStyle=col(48);c.beginPath();c.arc(52,-8,27,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();
   eye(60,-16,6,'#ff5c4c');eye(42,-20,5,'#ff5c4c');
   c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.moveTo(38+i*9,6);c.lineTo(42+i*9,18);c.lineTo(47+i*9,6);c.fill()}
   for(let i=0;i<14;i++){c.fillStyle=col(66,.9);c.beginPath();c.arc(-52+R()*100,-14+R()*52,3+R()*5,0,7);c.fill()} // barnacles
   if(shape==='crab'){c.fillStyle=col(52);c.beginPath();c.arc(-78,-34,24,0,7);c.arc(84,-40,28,0,7);c.fill();c.strokeStyle=INK;c.stroke()}
   if(shape==='spider'){for(let i=0;i<4;i++){limb(-30,-6+i*16,-86,-40+i*30,7,28);limb(30,-6+i*16,86,-40+i*30,7,28)}
    c.fillStyle='#c9a13f';c.beginPath();c.arc(0,-34,20,0,7);c.fill();c.strokeStyle=INK;c.stroke()}
   break;
  case 'gull': case 'imp': case 'jelly': case 'wraith':
   body(0,16,38,50,shape==='wraith'?20:52);
   c.fillStyle=col(shape==='wraith'?26:64);c.beginPath();c.arc(0,-40,24,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=3.5;c.stroke();
   eye(-9,-42,5.5,'#ff5c4c');eye(9,-42,5.5,'#ff5c4c');
   if(shape==='gull'){c.fillStyle='#f5a623';c.beginPath();c.moveTo(6,-34);c.lineTo(48,-26);c.lineTo(6,-20);c.fill();
    c.fillStyle=col(70);c.beginPath();c.ellipse(-52,-6,44,17,-.6,0,7);c.ellipse(52,-6,44,17,.6,0,7);c.fill();c.strokeStyle=INK;c.stroke()}
   if(shape==='imp'){c.fillStyle=col(40);c.beginPath();c.moveTo(-20,-58);c.lineTo(-38,-88);c.lineTo(-4,-66);c.moveTo(20,-58);c.lineTo(38,-88);c.lineTo(4,-66);c.fill();
    for(let i=0;i<10;i++){c.fillStyle='rgba(255,140,50,.9)';c.beginPath();c.arc(-40+R()*80,-10+R()*80,3,0,7);c.fill()}}
   if(shape==='jelly'||shape==='wraith'){c.strokeStyle=col(66,.85);c.lineWidth=6;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*15,52);c.quadraticCurveTo(i*22,80,i*12,104);c.stroke()}}
   if(shape==='wraith'){c.fillStyle='#ffd23c';c.beginPath();c.arc(58,-18,14,0,7);c.fill();c.strokeStyle=INK;c.stroke();limb(30,0,52,-14,8,22)}
   break;
  case 'oyster': case 'leviathan': case 'bell':
   if(shape==='bell'){c.fillStyle=col(52);c.beginPath();c.moveTo(-56,62);c.quadraticCurveTo(-48,-52,0,-72);c.quadraticCurveTo(48,-52,56,62);c.closePath();c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    c.fillStyle=col(66);c.fillRect(-64,58,128,16);c.strokeRect(-64,58,128,16);
    c.beginPath();c.arc(0,92,15,0,7);c.fill();c.stroke();
    eye(-18,-8,8,'#ff3c2c');eye(18,-8,8,'#ff3c2c');
    c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(0,26,26,.15,Math.PI-.15);c.stroke();
    c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-24+i*10,34);c.lineTo(-19+i*10,50);c.lineTo(-14+i*10,34);c.fill()}
    for(let i=0;i<16;i++){c.fillStyle='rgba(255,160,60,.95)';c.beginPath();c.arc(-70+R()*140,-80+R()*170,3,0,7);c.fill()}}
   else{body(0,20,74,58,38);c.fillStyle=col(56);c.beginPath();c.ellipse(0,-16,66,40,0,Math.PI,0);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();
    c.fillStyle='#fff6da';c.beginPath();c.arc(0,6,24,0,7);c.fill();c.stroke(); // pearl
    eye(-34,-26,6,'#ff5c4c');eye(34,-26,6,'#ff5c4c');
    for(let i=0;i<10;i++){limb(-60+i*13,58,-70+i*15,92,7,30)}}
   break;
  default: body(0,20,46,58,42);eye(-12,-30,6);eye(12,-30,6);
 }
 c.restore();
 // ground shadow
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(cx,S*.94,S*.3,S*.045,0,0,7);c.fill();
}
