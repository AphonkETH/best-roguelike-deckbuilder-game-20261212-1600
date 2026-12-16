// Ambient canvas: god-rays, parallax lighthouse/reef silhouettes, rising bubbles,
// drifting plankton motes and burst particles. Runs behind the DOM UI at 60fps.
export function startFx(canvas){
  const ctx=canvas.getContext('2d');let W=0,H=0,t=0;
  const bubbles=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*4,s:0.0006+Math.random()*0.002,w:Math.random()*6.28}));
  const motes=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),r:0.6+Math.random()*1.8,s:0.0002+Math.random()*0.0008,tw:Math.random()*6.28}));
  let bursts=[];
  function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight}
  addEventListener('resize',resize);resize();
  window.__burst=(x,y,color='#5ff2d0',n=22)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=1+Math.random()*3.4;
    bursts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:1,color,r:1.5+Math.random()*2.5})}};
  function lighthouse(x,base,h,alpha){
    ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#02141f';
    ctx.beginPath();ctx.moveTo(x-h*0.09,base);ctx.lineTo(x-h*0.055,base-h);ctx.lineTo(x+h*0.055,base-h);ctx.lineTo(x+h*0.09,base);ctx.closePath();ctx.fill();
    ctx.fillRect(x-h*0.075,base-h-h*0.07,h*0.15,h*0.07);
    ctx.beginPath();ctx.moveTo(x-h*0.09,base-h-h*0.07);ctx.lineTo(x,base-h-h*0.16);ctx.lineTo(x+h*0.09,base-h-h*0.07);ctx.closePath();ctx.fill();
    // Rotating lamp beam.
    const bx=x,by=base-h-h*0.035,ang=Math.sin(t*0.00022)*0.9-0.2;
    const grad=ctx.createRadialGradient(bx,by,0,bx,by,h*1.5);
    grad.addColorStop(0,'rgba(255,236,170,0.5)');grad.addColorStop(1,'rgba(255,236,170,0)');
    ctx.globalAlpha=alpha;ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(bx,by);
    ctx.arc(bx,by,h*1.5,ang-0.16,ang+0.16);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.arc(bx,by,5,0,6.29);ctx.fill();
    ctx.restore();
  }
  function frame(now){
    t=now;
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#0a3d56');g.addColorStop(0.45,'#062a42');g.addColorStop(1,'#020d1a');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // God rays.
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=0;i<5;i++){const x=W*(0.12+i*0.19)+Math.sin(t*0.0003+i)*26;
      const rg=ctx.createLinearGradient(x,0,x+90,H);
      rg.addColorStop(0,'rgba(120,240,220,0.13)');rg.addColorStop(1,'rgba(120,240,220,0)');
      ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+54,0);ctx.lineTo(x+190,H);ctx.lineTo(x+40,H);ctx.closePath();ctx.fill();}
    ctx.restore();
    lighthouse(W*0.86,H*1.02,H*0.86,0.85);
    lighthouse(W*0.07,H*1.05,H*0.5,0.4);
    // Reef silhouette.
    ctx.fillStyle='#031826';ctx.beginPath();ctx.moveTo(0,H);
    for(let x=0;x<=W;x+=40)ctx.lineTo(x,H-26-Math.abs(Math.sin(x*0.011+2))*54-Math.sin(x*0.004)*18);
    ctx.lineTo(W,H);ctx.closePath();ctx.fill();
    // Plankton motes.
    for(const m of motes){m.y-=m.s;if(m.y<0)m.y=1;
      ctx.globalAlpha=0.25+0.55*Math.abs(Math.sin(t*0.001+m.tw));
      ctx.fillStyle='#9ff5e2';ctx.beginPath();ctx.arc(m.x*W,m.y*H,m.r,0,6.29);ctx.fill();}
    ctx.globalAlpha=1;
    // Bubbles.
    for(const b of bubbles){b.y-=b.s;if(b.y<-0.02){b.y=1.02;b.x=Math.random()}
      const x=b.x*W+Math.sin(t*0.002+b.w)*7,y=b.y*H;
      ctx.strokeStyle='rgba(190,250,240,0.55)';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(x,y,b.r,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.7)';ctx.beginPath();ctx.arc(x-b.r*0.35,y-b.r*0.35,Math.max(0.6,b.r*0.25),0,6.29);ctx.fill();}
    // Bursts.
    bursts=bursts.filter(p=>p.life>0);
    for(const p of bursts){p.x+=p.vx;p.y+=p.vy;p.vy-=0.03;p.life-=0.022;
      ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);ctx.fill();}
    ctx.globalAlpha=1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
