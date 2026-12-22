// Original modal phrases. Each entry is a semitone offset or a rest.
const hearthScores = {
  hearth: {step:.32, root:146.83, bass:[0,5,7,0], tune:[7,null,10,12,null,10,7,null,5,7,null,3,2,null,0,null]},
  trail: {step:.29, root:130.81, bass:[0,3,5,7], tune:[0,7,null,10,7,null,5,3,null,5,7,12,null,10,7,null]},
  rift: {step:.35, root:110, bass:[0,1,0,-2], tune:[7,null,null,8,7,null,3,null,1,null,5,null,3,1,null,null]},
  boss: {step:.215, root:110, bass:[0,0,3,1], tune:[0,null,7,0,3,7,null,8,7,3,0,null,1,3,7,null]}
};

export function createHearthAudio(options, location) {
  let ctx, noise, currentScene, nextBeat=0, beatIndex=0, nextAmbient=0;
  const buses={}, lastCue=new Map();
  const volumes={Effects:.78, Music:.46, Ambience:.52};
  function mix(){
    if(!ctx)return;
    for(const [key, scale] of Object.entries(volumes)){
      buses[key].gain.setTargetAtTime(options[key]/100*scale,ctx.currentTime,.025);
    }
  }
  function unlock(){
    if(document.hidden)return;
    if(!ctx){
      const Context=window.AudioContext || window.webkitAudioContext;
      if(!Context)return;
      ctx=new Context();
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-15;
      limiter.connect(ctx.destination);
      for(const key of Object.keys(volumes)){
        buses[key]=ctx.createGain();
        buses[key].connect(limiter);
      }
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      mix();
      setInterval(schedule,90);
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function part(bus, wave, from, to, length, volume, start, attack=.006){
    const isNoise=wave==='noise';
    const source=isNoise?ctx.createBufferSource():ctx.createOscillator();
    const env=ctx.createGain();
    let filter;
    if(isNoise){
      source.buffer=noise;
      source.loop=true;
      filter=ctx.createBiquadFilter();
      filter.type='bandpass';
      filter.Q.value=.8;
      source.connect(filter).connect(env);
    }else{
      source.type=wave;
      source.connect(env);
    }
    const pitch=isNoise?filter.frequency:source.frequency;
    pitch.setValueAtTime(from,start);
    pitch.exponentialRampToValueAtTime(to,start+length);
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(volume,start+attack);
    env.gain.exponentialRampToValueAtTime(.0001,start+length);
    env.connect(buses[bus]);
    source.onended=()=>{source.disconnect();filter?.disconnect();env.disconnect()};
    if(isNoise)source.start(start,Math.random());
    else source.start(start);
    source.stop(start+length+.01);
  }
  // Layer recipes use pitch sweeps in Hz, duration, amplitude, delay and attack.
  const recipes={
    swing:[['noise',520,2700,.18,.37,0,.045],['triangle',175,69,.14,.13,.02]],
    blade:[['noise',2300,600,.09,.32],['sine',1140,720,.16,.13],['triangle',128,54,.12,.25]],
    bow:[['triangle',460,118,.12,.24],['noise',2100,3900,.16,.20,.018,.019]],
    arrow:[['noise',1450,430,.08,.30],['triangle',186,73,.12,.29]],
    cast:[['sine',380,880,.22,.18],['triangle',570,1320,.18,.075,.02]],
    spark:[['sine',1160,450,.15,.17],['noise',3200,720,.11,.18]],
    fire:[['noise',2200,170,.59,.59],['sine',152,43,.42,.44],['noise',3700,900,.19,.18,.07]],
    storm:[['noise',6000,1650,.095,.68],['noise',3200,430,.24,.47,.045],['triangle',102,36,.70,.30,.07]],
    ice:[['noise',4200,1900,.13,.30],['sine',1850,1420,.36,.16],['sine',2730,2060,.27,.12,.035],['sine',990,781,.44,.14,.08]],
    roots:[['noise',1250,180,.29,.43],['triangle',151,68,.18,.28]],
    grace:[['sine',587,587,.55,.15],['sine',880,880,.52,.12,.04]],
    wood:[['noise',1090,390,.075,.34],['triangle',210,85,.14,.28]],
    metal:[['noise',2900,1100,.065,.22],['sine',940,873,.32,.22],['sine',1660,1630,.21,.11]],
    cook:[['noise',2800,820,.34,.27],['sine',736,719,.20,.13,.045]],
    horn:[['triangle',143,147,.80,.24,0,.12],['sine',215,220,.86,.20,.07,.14],['triangle',216,220,1.2,.18,.63,.13]]
  };
  function cue(name){
    if(!ctx||ctx.state!=='running'||document.hidden||!options.Effects||!recipes[name])return;
    const now=ctx.currentTime;
    if(now-(lastCue.get(name)??-1)<.095)return;
    lastCue.set(name,now);
    const variation=.95+Math.random()*.10;
    for(const [wave,from,to,len,gain,delay=0,attack] of recipes[name]){
      part('Effects',wave,from*variation,to*variation,len,gain,now+delay,attack);
    }
  }
  function tone(freq,duration=.14){
    if(ctx?.state==='running'&&!document.hidden&&options.Effects)
      part('Effects','triangle',freq,freq,duration,.089,ctx.currentTime);
  }
  function musicStep(score,index,t){
    const bar=Math.floor(index/8)%4;
    const offset=score.tune[index%16];
    if(offset!==null){
      const pitch=score.root*2**((offset+(index%32>=16?5:0))/12)*2;
      part('Music','triangle',pitch*1.003,pitch,.55,.105,t);
      part('Music','sine',pitch*2,pitch*2,.24,.045,t+.012);
    }
    if(index%4===0){
      const bass=score.root*2**(score.bass[bar]/12);
      part('Music','triangle',bass*.998,bass,score.step*4.1,.12,t,.14);
      part('Music','sine',bass*1.5,bass*1.5,score.step*3.9,.055,t+.025,.17);
    }
    if(score===hearthScores.boss && index%2===0)
      part('Music','sine',112,48,.19,index%4===0?.29:.15,t);
  }
  function ambience(scene,t){
    const air=(from,to,len,gain,attack)=>part('Ambience','noise',from,to,len,gain,t,attack);
    if(['village','tavern','smithy','larder'].includes(scene)){
      air(460,240,1.6,.12,.35);
      for(let i=0;i<3;i++)part('Ambience','noise',2600,880,.06,.14,t+Math.random()*.8);
      return;
    }
    if(scene==='study'||scene==='portal'||scene==='boss'){
      part('Ambience','sine',82.4,83,2.4,.08,t,.6);
      air(530,260,2.3,.12,.5);
      return;
    }
    air(920,500,2.6,.15,.65);
    if(scene==='fen')part('Ambience','triangle',130,71,.24,.12,t+.3);
    else if(Math.random()<.6)
      for(const d of [0,.13])part('Ambience','sine',1750,2460,.105,.07,t+.4+d,.026);
  }
  function schedule(){
    if(ctx.state!=='running'||document.hidden)return;
    const scene=location(), now=ctx.currentTime;
    const score=hearthScores[({boss:'boss',portal:'rift',road:'trail',fen:'trail'})[scene]||'hearth'];
    if(scene!==currentScene){
      currentScene=scene; beatIndex=0; nextBeat=now+.025; nextAmbient=now;
    }
    if(nextBeat<now)nextBeat=now;
    while(nextBeat<now+.13){
      if(options.Music)musicStep(score,beatIndex,nextBeat);
      nextBeat+=score.step;beatIndex++;
    }
    if(now>=nextAmbient){
      if(options.Ambience)ambience(scene,now);
      nextAmbient=now+1.25+Math.random()*.55;
    }
  }
  function visibility(){
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else unlock();
  }
  document.addEventListener('visibilitychange',visibility);
  return {unlock,mix,cue,tone};
}
