(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rand = (a,b) => Math.random()*(b-a)+a;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Loader and navigation
  window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 650));
  $('#menuToggle').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  $('#enterBtn').addEventListener('click', () => { $('#core').scrollIntoView({behavior: reduced?'auto':'smooth'}); pulseCore(); toast('NEBULA LAB ACCESS GRANTED'); sound(520,.08); });
  const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);} }), {threshold:.12});
  $$('.reveal').forEach(el => observer.observe(el));

  // Pointer glow and magnetic buttons
  const glow=$('#cursorGlow');
  window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';glow.style.opacity='1';});
  document.addEventListener('pointerleave',()=>glow.style.opacity='0');
  $$('.magnetic').forEach(el=>{
    el.addEventListener('pointermove',e=>{if(innerWidth<700)return;const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.16}px)`;});
    el.addEventListener('pointerleave',()=>el.style.transform='');
  });

  // Optional sound, generated locally with Web Audio
  let soundOn=false, audioCtx=null;
  function sound(freq=440,duration=.055){
    if(!soundOn)return;
    try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(freq,audioCtx.currentTime);g.gain.setValueAtTime(.035,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch(e){}
  }
  $('#soundToggle').addEventListener('click',()=>{soundOn=!soundOn;$('#soundState').textContent=soundOn?'ON':'OFF';$('#soundToggle').classList.toggle('active',soundOn);if(soundOn)sound(660,.12);toast('SOUND EFFECTS '+(soundOn?'ENABLED':'DISABLED'));});
  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2100);}

  // Canvas helpers
  function fitCanvas(canvas){const dpr=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return {c,w:r.width,h:r.height};}

  // Hero particle field
  const hero=$('#heroCanvas');let heroCtx,heroW,heroH,heroDots=[];
  function initHero(){const x=fitCanvas(hero);heroCtx=x.c;heroW=x.w;heroH=x.h;heroDots=Array.from({length:Math.min(95,Math.floor(heroW/10))},()=>({x:rand(0,heroW),y:rand(0,heroH),vx:rand(-.18,.18),vy:rand(-.18,.18),r:rand(.5,1.6)}));}
  let pointer={x:-1000,y:-1000};window.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;});
  function drawHero(){if(!heroCtx)return;heroCtx.clearRect(0,0,heroW,heroH);heroDots.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>heroW)p.vx*=-1;if(p.y<0||p.y>heroH)p.vy*=-1;let dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<110){p.x+=dx/(d||1)*-.18;p.y+=dy/(d||1)*-.18;}heroCtx.beginPath();heroCtx.arc(p.x,p.y,p.r,0,Math.PI*2);heroCtx.fillStyle='rgba(126,220,255,.65)';heroCtx.fill();for(let j=i+1;j<heroDots.length;j++){let q=heroDots[j],dd=Math.hypot(p.x-q.x,p.y-q.y);if(dd<105){heroCtx.strokeStyle=`rgba(91,177,255,${(1-dd/105)*.16})`;heroCtx.lineWidth=.6;heroCtx.beginPath();heroCtx.moveTo(p.x,p.y);heroCtx.lineTo(q.x,q.y);heroCtx.stroke();}}});requestAnimationFrame(drawHero);}
  initHero();drawHero();

  // AI Core canvas
  const core=$('#coreCanvas');let coreCtx,coreW,coreH,coreParticles=[],coreWaves=[];
  function initCore(){const x=fitCanvas(core);coreCtx=x.c;coreW=x.w;coreH=x.h;coreParticles=Array.from({length:115},(_,i)=>({a:rand(0,Math.PI*2),r:rand(35,Math.min(coreW,coreH)*.34),speed:rand(.001,.006)*(Math.random()<.5?-1:1),z:rand(.4,1.3),size:rand(.6,2)}));}
  function pulseCore(){coreWaves.push({r:10,alpha:.8});sound(780,.1);}
  $('#pulseCore').addEventListener('click',()=>{pulseCore();toast('CORE PULSE TRANSMITTED');});
  core.addEventListener('click',pulseCore);
  function drawCore(){if(!coreCtx)return;coreCtx.clearRect(0,0,coreW,coreH);let cx=coreW/2,cy=coreH/2;let rad=Math.min(coreW,coreH)*.22;let grad=coreCtx.createRadialGradient(cx-rad*.3,cy-rad*.35,2,cx,cy,rad*1.6);grad.addColorStop(0,'rgba(130,248,255,.7)');grad.addColorStop(.24,'rgba(66,137,255,.3)');grad.addColorStop(.65,'rgba(92,76,220,.08)');grad.addColorStop(1,'rgba(5,8,20,0)');coreCtx.fillStyle=grad;coreCtx.beginPath();coreCtx.arc(cx,cy,rad*1.7,0,7);coreCtx.fill();coreCtx.strokeStyle='rgba(105,222,255,.22)';coreCtx.lineWidth=1;coreCtx.beginPath();coreCtx.arc(cx,cy,rad,0,7);coreCtx.stroke();coreCtx.save();coreCtx.translate(cx,cy);coreCtx.rotate(Date.now()*.00012);coreCtx.setLineDash([3,8]);coreCtx.strokeStyle='rgba(164,144,255,.35)';coreCtx.beginPath();coreCtx.ellipse(0,0,rad*1.38,rad*.52,.3,0,7);coreCtx.stroke();coreCtx.restore();
    coreParticles.forEach(p=>{p.a+=p.speed;let x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r*.63;let dx=x-pointer.x,dy=y-pointer.y,dist=Math.hypot(dx,dy);if(dist<90){x+=dx/(dist||1)*-8;y+=dy/(dist||1)*-8;}coreCtx.fillStyle=`rgba(112,230,255,${.35+p.z*.4})`;coreCtx.shadowBlur=9;coreCtx.shadowColor='#5ceaff';coreCtx.beginPath();coreCtx.arc(x,y,p.size*p.z,0,7);coreCtx.fill();coreCtx.shadowBlur=0;});
    pulseWaves(coreCtx,coreWaves,cx,cy);requestAnimationFrame(drawCore);}
  function pulseWaves(ctx,waves,cx,cy){for(let i=waves.length-1;i>=0;i--){let w=waves[i];w.r+=2.4;w.alpha-=.009;ctx.strokeStyle=`rgba(92,234,255,${Math.max(0,w.alpha)})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx,cy,w.r,0,7);ctx.stroke();if(w.alpha<=0)waves.splice(i,1);}}
  initCore();drawCore();

  // Particle playground
  const pc=$('#particleCanvas');let pctx,pw,ph,particles=[],pointers={x:-999,y:-999},bursts=[];
  function initParticles(){const x=fitCanvas(pc);pctx=x.c;pw=x.w;ph=x.h;particles=Array.from({length:Math.min(95,Math.floor(pw/5))},()=>({x:rand(0,pw),y:rand(0,ph),vx:rand(-.45,.45),vy:rand(-.45,.45),r:rand(1,2.2)}));}
  pc.addEventListener('pointermove',e=>{const r=pc.getBoundingClientRect();pointers.x=e.clientX-r.left;pointers.y=e.clientY-r.top;});
  pc.addEventListener('pointerleave',()=>{pointers.x=-999;});
  function emitBurst(){bursts.push({x:pointers.x<0?pw/2:pointers.x,y:pointers.y<0?ph/2:pointers.y,r:0,a:1});sound(430,.08);}
  $('#particleBurst').addEventListener('click',emitBurst);pc.addEventListener('click',emitBurst);
  function drawParticles(){if(!pctx)return;pctx.clearRect(0,0,pw,ph);particles.forEach((p,i)=>{let dx=pointers.x-p.x,dy=pointers.y-p.y,d=Math.hypot(dx,dy);if(d<95){p.vx+=dx/(d||1)*.012;p.vy+=dy/(d||1)*.012;}p.vx*=.992;p.vy*=.992;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>pw)p.vx*=-1;if(p.y<0||p.y>ph)p.vy*=-1;pctx.fillStyle='#79eaff';pctx.shadowBlur=7;pctx.shadowColor='#5ceaff';pctx.beginPath();pctx.arc(p.x,p.y,p.r,0,7);pctx.fill();pctx.shadowBlur=0;for(let j=i+1;j<particles.length;j++){let q=particles[j],dd=Math.hypot(p.x-q.x,p.y-q.y);if(dd<65){pctx.strokeStyle=`rgba(92,194,255,${(1-dd/65)*.28})`;pctx.lineWidth=.6;pctx.beginPath();pctx.moveTo(p.x,p.y);pctx.lineTo(q.x,q.y);pctx.stroke();}}});bursts.forEach((b,i)=>{b.r+=2.7;b.a-=.018;pctx.strokeStyle=`rgba(116,224,255,${b.a})`;pctx.beginPath();pctx.arc(b.x,b.y,b.r,0,7);pctx.stroke();if(b.a<=0)bursts.splice(i,1);});requestAnimationFrame(drawParticles);}
  initParticles();drawParticles();

  // Gravity playground
  const gc=$('#gravityCanvas');let gctx,gw,gh,balls=[],gravity=5;
  function resetGravity(){const x=fitCanvas(gc);gctx=x.c;gw=x.w;gh=x.h;balls=Array.from({length:24},()=>({x:rand(12,gw-12),y:rand(10,gh-70),vx:rand(-1.2,1.2),vy:rand(-.5,.5),r:rand(3,6),h:rand(180,270)}));}
  $('#gravityRange').addEventListener('input',e=>{gravity=+e.target.value;$('#gravityValue').textContent=gravity.toFixed(1);});
  $('#gravityReset').addEventListener('click',()=>{resetGravity();toast('GRAVITY FIELD RESET');});
  function drawGravity(){if(!gctx)return;gctx.clearRect(0,0,gw,gh);balls.forEach(b=>{b.vy+=gravity*.012;b.x+=b.vx;b.y+=b.vy;if(b.x<b.r||b.x>gw-b.r)b.vx*=-.92;if(b.y>gh-b.r){b.y=gh-b.r;b.vy*=-.78;}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy);}gctx.fillStyle=`hsla(${b.h},90%,70%,.9)`;gctx.shadowBlur=12;gctx.shadowColor='#6ceaff';gctx.beginPath();gctx.arc(b.x,b.y,b.r,0,7);gctx.fill();gctx.shadowBlur=0;});requestAnimationFrame(drawGravity);}
  resetGravity();drawGravity();

  // Sound visualizer with generated oscillator
  const sc=$('#soundCanvas');let sctx,sw,sh,playing=false,osc=null,gain=null,analyser=null,sourceStream=null,rafSound=0;
  function initSoundCanvas(){const x=fitCanvas(sc);sctx=x.c;sw=x.w;sh=x.h;}
  function drawSound(){if(!sctx)return;sctx.clearRect(0,0,sw,sh);sctx.beginPath();let data=new Uint8Array(analyser?analyser.fftSize:128);if(analyser)analyser.getByteTimeDomainData(data);for(let x=0;x<sw;x++){let t=x/sw,idx=Math.floor(t*(data.length-1));let amp=playing?(data[idx]-128)/128:Math.sin(t*18+Date.now()*.001)*.035;let y=sh/2+amp*sh*.38+Math.sin(t*8+Date.now()*.0015)*5;if(x===0)sctx.moveTo(x,y);else sctx.lineTo(x,y);}sctx.strokeStyle='#65eaff';sctx.lineWidth=1.6;sctx.shadowBlur=12;sctx.shadowColor='#5ceaff';sctx.stroke();sctx.shadowBlur=0;for(let i=0;i<30;i++){let x=i/30*sw;sctx.fillStyle='rgba(126,142,255,.28)';sctx.fillRect(x,sh-8-(Math.sin(i*.7+Date.now()*.002)+1)*5,2,3);}requestAnimationFrame(drawSound);}
  function startAudio(){try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();osc=audioCtx.createOscillator();gain=audioCtx.createGain();analyser=audioCtx.createAnalyser();analyser.fftSize=256;osc.type='sawtooth';osc.frequency.value=110;gain.gain.value=.025;osc.connect(analyser);analyser.connect(gain);gain.connect(audioCtx.destination);osc.start();playing=true;$('#soundPlay').textContent='Ⅱ PAUSE SIGNAL';$('#audioStatus').textContent='SIGNAL TRANSMITTING';}catch(e){toast('WEB AUDIO NOT AVAILABLE');}}
  function stopAudio(){if(osc){try{osc.stop();}catch(e){}osc.disconnect();osc=null;}playing=false;$('#soundPlay').textContent='▶ PLAY SIGNAL';$('#audioStatus').textContent='SIGNAL STANDBY';}
  $('#soundPlay').addEventListener('click',()=>{if(playing){stopAudio();sound(330,.07);}else{startAudio();sound(660,.07);}});
  initSoundCanvas();drawSound();

  // Terminal
  const output=$('#terminalOutput'),input=$('#terminalInput');
  function line(text,cls='terminal-response'){const p=document.createElement('p');p.className=cls;p.textContent=text;output.appendChild(p);output.scrollTop=output.scrollHeight;}
  function runCommand(raw){const cmd=raw.trim().toLowerCase();if(!cmd)return;line('visitor@nebula:~$ '+raw,'terminal-command');sound(480,.045);
    const responses={
      help:['AVAILABLE COMMANDS','  help     — list all commands','  about    — laboratory information','  time     — local system time','  clear    — clear terminal output','  status   — current simulated status','  matrix   — enter visual matrix mode'],
      about:['NEBULA AI LABORATORY','A browser-based interactive interface exploring simulated intelligence,','visual systems, and experimental digital environments.','Build: 8.9.2 / Runtime: JavaScript / Access: Public'],
      status:['SYSTEM STATUS: NOMINAL','AI CORE ............ ONLINE','NEURAL FIELD ....... STABLE','SECURITY LAYER ..... ACTIVE','TELEMETRY .......... SIMULATED','EXTERNAL HARDWARE .. NOT ACCESSED'],
      matrix:['01001110 01000101 01000010 01010101 01001100 01000001','NEURAL PATTERN DETECTED // SIGNAL SYNCHRONIZED','01001001 01001110 01010100 01000101 01001100 01001100','MATRIX STREAM COMPLETE']
    };
    if(cmd==='clear'){output.innerHTML='';return;}
    if(cmd==='time'){line('LOCAL TIME: '+new Date().toLocaleString(),'terminal-response');return;}
    if(responses[cmd]){responses[cmd].forEach((s,i)=>setTimeout(()=>line(s),i*75));return;}
    line('COMMAND NOT FOUND: '+cmd+'. Type "help" for available commands.','terminal-error');
  }
  $('#terminalForm').addEventListener('submit',e=>{e.preventDefault();runCommand(input.value);input.value='';});
  $$('.terminal-hints button').forEach(b=>b.addEventListener('click',()=>runCommand(b.dataset.command)));

  // Simulated telemetry only
  function updateMetrics(){const cpu=Math.round(rand(24,76)),mem=Math.round(rand(52,78)),net=Math.round(rand(80,240)),temp=(32+rand(0,7)).toFixed(1);$('#cpuValue').textContent=cpu;$('#memoryValue').textContent=mem;$('#networkValue').textContent=net;$('#tempValue').textContent=temp;$('#cpuBar').style.width=cpu+'%';$('#memoryBar').style.width=mem+'%';$('#tempBar').style.width=(+temp/60*100)+'%';$('#cpuState').textContent=cpu>65?'BUSY':'OPTIMAL';$('#neuralValue').textContent=(82+rand(0,15)).toFixed(1)+'%';$('#syncTime').textContent=new Date().toLocaleTimeString();$('#networkSpark').style.transform=`scaleY(${rand(.6,1.4)})`;}
  updateMetrics();setInterval(updateMetrics,1800);

  // Resize canvases safely
  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{initHero();initCore();initParticles();resetGravity();initSoundCanvas();},150);});
  window.addEventListener('beforeunload',stopAudio);
})();