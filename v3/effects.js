'use strict';
(() => {
const crew = [
 ['The Frog','Founder myth','One missing dog. One very long night. The face of Green Wick has a score to settle.','#b4ff22','WICK World','sim'],
 ['The Operator','Human direction','One human picks the missions. The crew gets to work. See what made the cut.','#ff9834','Browse builds','sites'],
 ['The Agents','AI operations','The machines behind the curtain write code, run tests and keep watch while the city sleeps.','#32edff','Zero Human Company','zhc'],
 ['The Player','Arcade Alley','The only one on the crew with extra lives. Take a run through Arcade Alley.','#ff5ee4','Enter the arcade','games'],
 ['The Scout','On-chain tools','The panther follows the trail from a token name to its contract. Bring an address to investigate.','#ffd03a','Open checker','onchain'],
 ['The Artist','Ring Forge','The crew needs a face. Bring a profile picture and give it a WICK ring.','#ce84ff','Make a PFP','pfp'],
 ['The Pilot','Route finder','The pilot charts a course between tokens and compares the swap routes.','#5effd2','Explore WICK Swap','swap'],
 ['The Wolf','Street team','The howl that brings the pack together. Find the latest community missions.','#ff625c','Visit Hype','hype']
]
const stage=$('#stage'), deck=$('#deck'), wheel=$('#wheel'), file=$('#file')
const count=crew.length, step=360/count, wrap=n=>(n%count+count)%count
let angle=0, target=null, velocity=0, pointer=null, paused=false, resume=0, active=-1
let hover=false, visible=false, raf=0, last=0, clock=0, rush=0, tilt=0
const reduced=()=>motion.matches
const selected=()=>wrap(Math.round(-angle/step))
function portrait(el,i){
 el.style.setProperty('--tint',crew[i][3])
 el.style.setProperty('--sx',(0.4+(i%4)*33.07)+'%')
 el.style.setProperty('--sy',i<4?'1%':'99%')
}
const cards=crew.map(([name],i)=>{
 const el=document.createElement('div')
 el.setAttribute('role','button'); el.className='member'; el.tabIndex=-1
 el.setAttribute('aria-label','Open '+name)
 el.style.setProperty('--angle',i*step+'deg')
 portrait(el,i)
 el.innerHTML='<span class="front"><i aria-hidden="true">+</i><b>'+name+'</b></span><span class="reverse" aria-hidden="true"></span>'
 el.lastElementChild.append($('.logo svg').cloneNode(true))
 el.addEventListener('click',e=>{if(!e.detail||performance.now()>suppressClick)openCard(i)})
 deck.append(el)
 return el
})
function paint(){
 const i=selected()
 if(active!==i){
  active=i
  wheel.style.setProperty('--accent',crew[i][3])
  $('#inspect').textContent=crew[i][0]
  $('#inspect').setAttribute('aria-label','Open '+crew[i][0])
  cards.forEach((el,j)=>el.classList.toggle('active',j===i))
  tickSound()
 }
 deck.style.transform='rotateY('+angle+'deg)'
 cards.forEach((el,j)=>el.style.setProperty('--foil',50+Math.sin((angle+j*step)*Math.PI/180)*78+'%'))
}
function openCard(i){
 if(file.open)return
 velocity=0;target=null
 angle=-i*step+360*Math.round((angle+i*step)/360)
 paint();space()
 const [name,role,description,,label,slug]=crew[i]
 portrait(file,i)
 $('#who').textContent=name;$('#role').textContent=role;$('#about').textContent=description
 $('#project').textContent=label;$('#project').href='https://'+slug+'.wick.pics/'
 file.showModal()
 if(!reduced())file.animate([{opacity:0,transform:'perspective(900px) rotateY(-48deg) scale(.7)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.15,.8,.24,1)'})
}
$('#dismiss').onclick=()=>file.close()
file.addEventListener('close',()=>{resume=performance.now()+2600;stage.focus({preventScroll:true});start()})
for(const modal of [dialog,file])modal.onclick=e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
}
function go(direction){
 velocity=0;resume=performance.now()+3600
 target=(Math.round((target??angle)/step)-direction)*step
 if(reduced()){angle=target;target=null;paint();space()}
 else start()
}
function spinLabel(){
 $('#spin').textContent=paused?'▶':'Ⅱ'
 $('#spin').setAttribute('aria-label',paused?'Start automatic spin':'Pause automatic spin')
 $('#spin').hidden=reduced()
}
$('#prevCard').onclick=()=>go(-1);$('#nextCard').onclick=()=>go(1)
$('#inspect').onclick=()=>openCard(selected())
$('#spin').onclick=()=>{
 paused=!paused;spinLabel()
 if(paused)go(0)
 else {resume=0;hover=false;start()}
}
stage.onkeydown=e=>{
 if(e.key==='ArrowLeft')go(-1)
 else if(e.key==='ArrowRight')go(1)
 else if(e.key==='Enter'||e.key===' '){if(!e.repeat)openCard(selected())}
 else return
 e.preventDefault()
}
stage.onpointerover=e=>{hover=e.pointerType==='mouse' && !!e.target.closest('.member')}
stage.onpointerleave=()=>{hover=false;tilt=0}
let suppressClick=0
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||pointer)return
 pointer={id:e.pointerId,x:e.clientX,last:e.clientX,at:e.timeStamp,drag:false}
 velocity=0;target=null
}
stage.onpointermove=e=>{
 if(!pointer){
  if(e.pointerType==='mouse')tilt=(e.clientX/innerWidth-.5)*5
  return
 }
 if(pointer.id!==e.pointerId)return
 if(!pointer.drag){
  if(Math.abs(e.clientX-pointer.x)<6)return
  stage.setPointerCapture(e.pointerId);pointer.drag=true;start()
 }
 const delta=(e.clientX-pointer.last)*step/(cards[0].offsetWidth*1.08)
 const dt=Math.max(8,e.timeStamp-pointer.at)
 velocity=Math.max(-470,Math.min(470,velocity*.4+delta*600/dt))
 pointer.last=e.clientX;pointer.at=e.timeStamp;angle+=delta
 paint()
 if(reduced())space()
}
function release(e){
 if(!pointer||pointer.id!==e.pointerId)return
 if(pointer.drag){
  suppressClick=performance.now()+300
  if(e.type==='pointercancel'||e.timeStamp-pointer.at>100||reduced())velocity=0
  if(!velocity)go(0)
 }
 pointer=null;resume=performance.now()+3800;start()
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
stage.addEventListener('lostpointercapture',release)
addEventListener('blur',()=>{pointer=null;hover=false;velocity=0;go(0)})
const canvas=$('#cosmos'), gc=canvas.getContext('2d')
let w=1,h=1,cy=0
function layout(){
 const card=cards[0].offsetWidth
 const radius=Math.max(card*1.34,Math.min(wheel.clientWidth*.335,card*2.06))
 stage.style.setProperty('--radius',radius+'px')
 stage.style.setProperty('--lens',radius*3.35+'px')
 w=wheel.clientWidth;h=wheel.clientHeight
 cy=stage.offsetTop+stage.clientHeight/2
 const d=Math.min(devicePixelRatio||1,1.5)
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);gc.setTransform(d,0,0,d,0,0)
 space()
}
// Project the dust through a rotating tunnel. Fast flicks lengthen the trails.
function space(){
 gc.clearRect(0,0,w,h)
 const tone=crew[selected()][3], speed=Math.min(1,Math.abs(velocity)/330+rush)
 const size=Math.max(w,h), theta=angle*Math.PI/180
 gc.save();gc.translate(w/2,cy);gc.strokeStyle=tone
 for(let i=0;i<6;i++){
  gc.save();gc.rotate(theta*.25+i*.45)
  gc.globalAlpha=.28-i*.032
  gc.setLineDash(i%2?[2,13]:[54,72,4,14]);gc.lineWidth=i===1?3:1
  gc.beginPath();gc.arc(0,0,Math.min(w*.54,h*.56)*(.5+i*.14),0,Math.PI*2);gc.stroke()
  gc.restore()
 }
 gc.lineWidth=1.5
 for(let i=1;i<Math.min(280,Math.round(w*.35));i++){
  const a=i*2.39996+theta*.24,z=1-((i*.61803+clock*.092)%1)
  const radius=.065*size/(z+.025)
  if(radius>size*.82)continue
  const x=radius*Math.cos(a),y=radius*Math.sin(a),trail=.006+.16*speed+.009/z
  gc.globalAlpha=clamp(.92-z*.94)
  gc.beginPath();gc.moveTo(x,y);gc.lineTo(x*(1+trail),y*(1+trail));gc.stroke()
 }
 gc.restore()
}
function start(){
 if(!raf&&visible&&!reduced()&&!file.open&&!document.hidden)raf=requestAnimationFrame(frame)
}
function frame(now){
 raf=0
 if(!visible||reduced()||file.open||document.hidden)return
 const dt=Math.max(0,Math.min(.045,(now-last)/1000));last=now
 if(!pointer){
  if(target!==null){
   angle+=(target-angle)*(1-Math.exp(-12*dt))
   if(Math.abs(target-angle)<.055){angle=target;target=null}
  }else if(Math.abs(velocity)>0){
   angle+=velocity*dt;velocity*=Math.exp(-3.8*dt)
   if(Math.abs(velocity)<10){velocity=0;target=Math.round(angle/step)*step}
  }else if(!paused&&!hover&&now>resume){angle-=dt*9}
 }
 if(!paused)clock+=dt*(1+4*rush+Math.abs(velocity)/85)
 rush*=Math.exp(-4*dt)
 stage.style.setProperty('--pitch',(-11+tilt+Math.sin(clock*.94)*1.7)+'deg')
 paint();space()
 if(!paused||pointer||target!==null||velocity)start()
}
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 if(visible){layout();start()}
},{rootMargin:'90px'}).observe(wheel)
new ResizeObserver(layout).observe(wheel)
document.addEventListener('visibilitychange',start)

// Scroll scrub, without taking over native scrolling.
let previous=scrollY
function scrollArt(){
 const top=story.getBoundingClientRect().top
 const pos=clamp(-top/Math.max(1,story.offsetHeight-$('.scene').offsetHeight))
 $('.scene').style.setProperty('--slash',((clamp((pos-.34)/.28)-.5)*200)+'%')
 const dy=scrollY-previous;previous=scrollY
 if(!visible||reduced()||paused||pointer||file.open||performance.now()<resume)return
 if(Math.abs(dy)>0&&Math.abs(dy)<innerHeight*.65){
  rush=Math.min(1,rush+Math.abs(dy)*.003)
  if(target===null&&!velocity){angle-=dy*.055;paint()}
 }
}
addEventListener('scroll',scrollArt,{passive:true})
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.classList.add('arrived');reveal.unobserve(e.target)
 }
})
all('.block h2,.block h3,.feature,.steps details,#anthem h2,#list .line,#news .line').forEach(el=>{
 el.classList.add('entering');reveal.observe(el)
})
const game=$('.feature')
game.onpointermove=e=>{
 if(reduced()||e.pointerType!=='mouse')return
 const rect=game.getBoundingClientRect()
 game.style.setProperty('--rx',((.5-(e.clientY-rect.top)/rect.height)*14)+'deg')
 game.style.setProperty('--ry',(((e.clientX-rect.left)/rect.width-.5)*14)+'deg')
}
game.onpointerleave=()=>{game.style.removeProperty('--rx');game.style.removeProperty('--ry')}
const commands=[...all('#list a')].map(a=>a.href).concat(['https://games.wick.pics/','https://compute.wick.pics/','https://freeai.wick.pics/'])
let cmd=0,buildsInView=false
function terminal(){
 if(reduced()||!buildsInView||document.hidden||$('#command').matches(':hover,:focus'))return
 const name=new URL(commands[cmd]).host
 $('#command').href=commands[cmd];$('#command').textContent=name
 $('#command').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:730,easing:'steps('+name.length+')'})
 cmd=(cmd+1)%commands.length
}
new IntersectionObserver(([e])=>{buildsInView=e.isIntersecting;if(buildsInView)terminal()}).observe($('#console'))
setInterval(terminal,4100)

const tools=[
 [ca,'View contract','#token'],
 ['PulseChain · Gas token PLS','Wallet steps','#wallet'],
 ['WICK pairs on DexScreener','View chart',$('.chart').href],
 ['PulseChain liquidity and market data','View pools','#liquidity']
]
function selectTool(i,burst){
 const [note,label,url]=tools[i]
 all('[data-tool]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#reading span').textContent=note;$('#reading a').textContent=label
 $('#reading a').href=i===2?$('.chart').href:url
 if(!burst||reduced())return
 const wave=document.createElement('i')
 wave.onanimationend=wave.onanimationcancel=()=>wave.remove()
 all('[data-tool]')[i].append(wave)
 tickSound()
}
all('[data-tool]').forEach((b,i)=>b.onclick=()=>selectTool(i,true))
selectTool(0,false)
$('#reading a').onclick=()=>{if($('#reading a').hash==='#wallet')$('#wallet details').open=true}

// The score runs on the audio clock. It never starts without a user gesture.
let audio,master,meter,bins,loop,nextBeat=0,beat=0,playing=false,busy=false
function tone(freq,at,length,volume,type='sine',end=freq){
 const voice=audio.createOscillator(),gain=audio.createGain()
 voice.type=type;voice.frequency.setValueAtTime(freq,at)
 voice.frequency.exponentialRampToValueAtTime(end,at+length*.7)
 gain.gain.setValueAtTime(.0001,at)
 gain.gain.exponentialRampToValueAtTime(volume,at+.012)
 gain.gain.exponentialRampToValueAtTime(.0001,at+length)
 voice.connect(gain).connect(master)
 voice.start(at);voice.stop(at+length+.04)
}
let tickAt=0
function tickSound(){
 if(!playing||audio.currentTime-tickAt<.09)return
 tickAt=audio.currentTime;tone(440,tickAt,.09,.045,'triangle',880)
}
function schedule(){
 if(!playing)return
 if(nextBeat<audio.currentTime-.2)nextBeat=audio.currentTime
 while(nextBeat<audio.currentTime+.17){
  const n=beat%16,root=[55,43.654,65.406,48.999][Math.floor(beat/16)%4]
  if([0,6,8,11].includes(n))tone(110,nextBeat,.22,.31,'sine',35)
  if([0,3,6,8,10,14].includes(n))tone(root,nextBeat,.62,.19,'triangle')
  if([4,12].includes(n))tone(192,nextBeat,.15,.055,'triangle',72)
  if(n%2)tone(5960,nextBeat,.046,.008,'square',3610)
  if(n%4===0){
   const pitch=root*[8,12,16,12][n/4]
   tone(pitch,nextBeat,1.3,.045);tone(pitch*1.002,nextBeat+.22,.86,.018)
  }
  nextBeat+=60/88/4;beat++
 }
}
function synth(){
 audio=new AudioContext()
 master=audio.createGain();master.gain.value=.54
 meter=audio.createAnalyser();meter.fftSize=1024;bins=new Uint8Array(meter.frequencyBinCount)
 master.connect(meter).connect(audio.destination)
 const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=.064*(Math.random()-.5)
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
 filter.frequency.value=2200;noise.buffer=buffer;noise.loop=true
 noise.connect(filter).connect(master);noise.start()
}
async function play(){
 if(busy)return
 busy=true
 try{
  if(!audio)synth()
  if(!playing){
   await audio.resume();playing=true;schedule();loop=setInterval(schedule,60)
  }else{
   await audio.suspend();playing=false;clearInterval(loop)
  }
  $('#sound b').textContent=playing?'Sound on':'Sound off'
  $('#playScore').textContent=playing?'Pause soundtrack':'Play soundtrack'
  for(const el of all('#sound,#playScore'))el.setAttribute('aria-pressed',playing)
  waveDraw()
 }catch{
  $('#playScore').textContent='Audio unavailable'
  $('#sound b').textContent='No audio'
 }finally{busy=false}
}
$('#sound').onclick=play;$('#playScore').onclick=play
const wave=$('#wave'),pen=wave.getContext('2d')
let waveVisible=false,waveFrame=0
function waveDraw(){
 cancelAnimationFrame(waveFrame)
 if(!waveVisible)return
 const width=wave.width,height=wave.height
 if(playing)meter.getByteFrequencyData(bins)
 pen.clearRect(0,0,width,height)
 const t=reduced()?0:performance.now()/800
 for(let i=0;i<105;i++){
  const x=i/104,k=Math.abs(i-52),level=playing&&!reduced()?bins[Math.round(1+k*k*.13)]/255:0
  const amp=(.04+.16*Math.abs(Math.sin(k*.23+t)*Math.cos(k*.45-t))+.75*level)*height*Math.sin(x*Math.PI)
  pen.fillStyle=i%6?'#b4ff22':'#fff'
  pen.fillRect(x*width,(height-amp)/2,width/148,amp+2)
 }
 if(!reduced())waveFrame=requestAnimationFrame(waveDraw)
}
new ResizeObserver(()=>{
 wave.width=wave.clientWidth*1.5;wave.height=wave.clientHeight*1.5;waveDraw()
}).observe(wave)
new IntersectionObserver(([e])=>{waveVisible=e.isIntersecting;waveDraw()}).observe(wave)

function setMotion(off){
 motion.matches=off
 document.documentElement.classList.toggle('still',off)
 $('#fx').setAttribute('aria-pressed',!off)
 if(off){velocity=0;target=null;angle=Math.round(angle/step)*step;game.onpointerleave()}
 spinLabel();update();refreshRain();scrollArt();paint();start();space();waveDraw()
}
$('#fx').onclick=()=>setMotion(!motion.matches)
systemMotion.onchange=e=>setMotion(e.matches)
layout();setMotion(systemMotion.matches)
})()
