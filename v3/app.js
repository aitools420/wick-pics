const initial=[{"date": "2026-12-18", "line": "WICK added to PUMP FUN!!", "links": [{"label": "pump.fun", "url": "https://pump.fun/coin/0x8CDaf3d630Da9E1450832924D5701CC0500E9cfC"}]}, {"date": "2026-09-01", "line": "Massive upgrades to AI copy-trading on Noxa Bot", "links": [{"label": "Copy Observatory", "url": "https://noxa.bot/nbresearch/copy"}]}, {"date": "2026-08-31", "line": "Every WICK LP drawn on one price picture", "links": [{"label": "See LPs", "url": "https://lp.wick.pics/"}]}, {"date": "2026-08-30", "line": "CTOable pump tickers with PAID DexScreeners", "links": [{"label": "GEMS", "url": "https://gems.wick.pics/"}]}, {"date": "2026-08-29", "line": "Light the WICK: ready-made X missions, always loaded", "links": [{"label": "ReplyGuy", "url": "https://hype.wick.pics/replyguy/"}]}];
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),ca=$('code').textContent
const dialog=$('dialog')
all('.buy').forEach(b=>b.onclick=()=>dialog.showModal())
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
all('.copy').forEach(b=>{b.title='Copy contract address';b.onclick=async()=>{
try{await navigator.clipboard.writeText(ca);b.querySelector('span').textContent='✓';setTimeout(()=>b.querySelector('span').textContent='⧉',1800)}
catch{prompt('Copy the WICK contract',ca)}}})
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('header').addEventListener('click',e=>{if(e.target.closest('a, .buy')){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}})
function line(parent,title,detail,url){
if(!/^https:\/\//.test(url))return
let a=document.createElement('a'),s=document.createElement('small')
a.className='line';a.href=url;a.textContent=title;s.textContent=detail;a.append(s);$(parent).append(a)}
for(let [slug,name,tag] of [['swap','WICK Swap','Compare routes'],['pfp','Ring Forge','Make a PFP'],['sim','WICK World','Simulation'],['memes','Meme Gallery','Browse memes'],['war','Token vs Token','Play War'],['merch','WICK Merch','Shop'],['zhc','Zero Human Company','AI agents'],['hype','Hype','Marketing']])line('#list',name,tag,'https://'+slug+'.wick.pics')
function news(items){
let i=0;const links=items.slice(0,5).map(n=>[n.line,n.date,n.links?.[0]?.url||'https://wick.pics/news'])
if(!links.length)return
$('#news').replaceChildren();links.forEach(n=>line('#news',...n))
function show(){const [title,date,url]=links[i++%links.length];$('#headline').textContent=title;$('#headline').href=/^https:\/\//.test(url)?url:'https://wick.pics/news'}
$('#next').onclick=show;show()}
news(initial)
fetch('https://wick.pics/news.json').then(r=>r.json()).then(news).catch(()=>{})
async function market(){
try{const r=await fetch('https://api.dexscreener.com/latest/dex/tokens/'+ca,{signal:AbortSignal.timeout(6500)})
const data=(await r.json()).pairs.filter(p=>p.chainId==='pulsechain'&&p.liquidity?.usd>0&&[p.baseToken,p.quoteToken].some(t=>t.address.toLowerCase()===ca.toLowerCase())).sort((a,b)=>b.liquidity.usd-a.liquidity.usd)
if(!data.length)throw Error()
$('#pools').replaceChildren()
for(const p of data.slice(0,5))line('#pools',p.baseToken.symbol+' / '+p.quoteToken.symbol+' · '+p.dexId,'$'+Math.round(p.liquidity.usd).toLocaleString('en-US')+' liquidity',p.url)
const best=data.find(p=>p.baseToken.address.toLowerCase()===ca.toLowerCase()&&+p.priceUsd>0)
if(best){$('.chart').href=best.url;$('#pools').prepend('$WICK $'+best.priceUsd+' · DexScreener · '+new Date().toLocaleTimeString())}
}catch{$('#pools').textContent='Pool feed unavailable. Open the pool dashboard below.'}}
market();setInterval(()=>{if(!document.hidden)market()},60000)
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const motion={matches:systemMotion.matches}
document.documentElement.classList.toggle('still',motion.matches)
const story=$('#story'),panels=all('article'),clamp=x=>Math.min(1,Math.max(0,x))
function update(){
const y=scrollY,h=innerHeight
$('header').classList.toggle('dark',y>45)
$('header').style.setProperty('--read',100*y/(document.documentElement.scrollHeight-h)+'%')
const p=clamp(-story.getBoundingClientRect().top/Math.max(1,story.offsetHeight-$('.scene').offsetHeight))
$('#poster').style.transform=motion.matches?'':'translateY('+Math.min(h,y)*.24+'px) scale('+(1+clamp(y/h)*.14)+')'
$('#rain').style.transform=motion.matches?'':'scale('+(1+p*.32)+')'
panels.forEach((a,i)=>{
const t=motion.matches?1:i?clamp((p-.46)*5):clamp((.49-p)*5)
a.style.opacity=t;a.inert=t<.25;a.style.pointerEvents=t<.25?'none':'auto';a.style.transform='translateY('+(1-t)*(i?55:-55)+'px)'})}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()
let c=$('#home canvas'),ctx=c.getContext('2d')
function resize(){c.width=c.clientWidth;c.height=c.clientHeight}
resize();addEventListener('resize',resize)
function fall(ms){
if(!motion.matches&&scrollY<c.height){
ctx.clearRect(0,0,c.width,c.height);ctx.strokeStyle='#d4ffc840';ctx.beginPath()
for(let i=1;i<Math.min(140,c.width/7);i++){
const y=(i*371+ms*(.38+i%5*.08))%(c.height+60)-30,x=(i*157-y*.31+c.width)%c.width
ctx.moveTo(x,y);ctx.lineTo(x-5,y+16)}
ctx.stroke()
// Cross the rain with slower, rising sparks in three planes.
ctx.save()
ctx.globalCompositeOperation='lighter'
for(let i=1;i<=Math.min(62,c.width/13);i++){
 const depth=(i%3)+1, life=(ms*(.00003+depth*.000023)+i*.618)%1
 const x=(c.width+i*131+Math.cos(life*9+i)*16+life*depth*36)%c.width
 const y=c.height*(1-life*.92)
 ctx.globalAlpha=Math.sin(life*Math.PI)*.72
 ctx.fillStyle=i%6?'#caff76':'#ffb151'
 ctx.fillRect(x,y,depth*.88,depth*1.63)
}
ctx.restore()
}
if(!motion.matches && scrollY<c.height) rainFrame=requestAnimationFrame(fall)}
let rainFrame
function refreshRain(){
 cancelAnimationFrame(rainFrame)
 ctx.clearRect(0,0,c.width,c.height)
 if(!motion.matches && scrollY<c.height) rainFrame=requestAnimationFrame(fall)
}
new IntersectionObserver(refreshRain).observe(c)
refreshRain()
