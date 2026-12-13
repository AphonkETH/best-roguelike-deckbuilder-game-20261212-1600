// Synthesized WebAudio: sword clangs, ember whooshes, bell tolls, coin chimes, ambient tide — zero audio files.
let ctx=null,muted=false,master=null;
export function setMuted(m){muted=m}
export function isMuted(){return muted}
function ac(){if(muted)return null;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination)}catch{return null}}
 if(ctx.state==='suspended')ctx.resume();return ctx}
function tone(f,dur,type='sine',vol=.25,slide=0,delay=0){const c=ac();if(!c)return;const t=c.currentTime+delay;
 const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
function noise(dur,vol=.2,freq=1200,delay=0){const c=ac();if(!c)return;const t=c.currentTime+delay;
 const len=c.sampleRate*dur,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const src=c.createBufferSource();src.buffer=buf;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;
 const g=c.createGain();g.gain.value=vol;src.connect(f);f.connect(g);g.connect(master);src.start(t)}
export const sfx={
 click:()=>tone(660,.07,'triangle',.15),
 card:()=>{noise(.12,.14,2400);tone(880,.08,'triangle',.08)},
 hit:()=>{noise(.16,.3,700);tone(150,.18,'square',.16,-80)},
 heavy:()=>{noise(.3,.4,420);tone(82,.4,'sawtooth',.22,-40)},
 block:()=>{tone(320,.14,'square',.12);tone(480,.18,'square',.09,0,.03)},
 hurt:()=>tone(220,.25,'sawtooth',.18,-120),
 poison:()=>tone(520,.3,'sine',.14,-320),
 burn:()=>noise(.4,.22,900),
 detonate:()=>{noise(.8,.5,300);tone(58,.9,'sine',.5,-24);tone(1174,.5,'triangle',.14,0,.05);tone(1568,.6,'triangle',.1,0,.12)},
 bell:()=>{tone(196,1.6,'sine',.34);tone(294,1.3,'sine',.18);tone(587,1,'sine',.1)},
 coin:()=>{tone(1318,.1,'square',.1);tone(1760,.16,'square',.1,0,.07)},
 heal:()=>{[523,659,784].forEach((f,i)=>tone(f,.28,'sine',.14,0,i*.09))},
 victory:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.5,'triangle',.2,0,i*.13));sfx.bell()},
 defeat:()=>{[392,330,262,196].forEach((f,i)=>tone(f,.6,'triangle',.2,0,i*.22))},
 draw:()=>noise(.09,.1,3000),
 potion:()=>tone(740,.2,'sine',.16,420),
};
let ambientTimer=null;
export function startAmbient(){const c=ac();if(!c||ambientTimer)return;
 const pad=()=>{if(muted)return;[110,165,220].forEach((f,i)=>tone(f,5.5,'sine',.028,0,i*.4));
  noise(4.5,.016,480)};pad();ambientTimer=setInterval(pad,5600)}
