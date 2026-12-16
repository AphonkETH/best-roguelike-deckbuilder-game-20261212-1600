// Procedural WebAudio: deep-sea ambience (filtered noise + slow LFO), sonar pings,
// card/combat SFX. No external files. Starts on first user gesture; M toggles mute.
let ctx=null,master=null,muted=false;
export function initAudio(){
  if(ctx)return;
  try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=muted?0:0.5;master.connect(ctx.destination);
    // Ambient ocean: looping filtered noise swell.
    const len=ctx.sampleRate*3,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}
    const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
    const filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;
    const g=ctx.createGain();g.gain.value=0.16;
    const lfo=ctx.createOscillator();lfo.frequency.value=0.09;
    const lfoG=ctx.createGain();lfoG.gain.value=0.08;
    lfo.connect(lfoG);lfoG.connect(g.gain);
    src.connect(filt);filt.connect(g);g.connect(master);src.start();lfo.start();
    // Distant sonar ping every ~7s.
    setInterval(()=>{if(!muted)tone(880+Math.random()*220,0.7,'sine',0.035)},7000);
  }catch(e){/* audio is optional */}
}
function tone(freq,dur,type='sine',vol=0.12,slide=0){
  if(!ctx||muted)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur);
}
export const sfx={
  card:()=>{tone(520,0.12,'triangle',0.08,240)},
  hit:()=>{tone(160,0.18,'sawtooth',0.13,-90);tone(70,0.22,'sine',0.16,-30)},
  block:()=>tone(300,0.14,'square',0.06,80),
  hurt:()=>tone(220,0.25,'sawtooth',0.12,-120),
  gold:()=>{tone(1320,0.1,'sine',0.07);setTimeout(()=>tone(1760,0.14,'sine',0.07),70)},
  win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.35,'triangle',0.1),i*110)),
  lose:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,0.45,'triangle',0.1),i*160)),
  click:()=>tone(700,0.06,'triangle',0.05),
  bubble:()=>tone(400+Math.random()*500,0.16,'sine',0.05,300),
};
export function toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:0.5;return muted}
export const isMuted=()=>muted;
