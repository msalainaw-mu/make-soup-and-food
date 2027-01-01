// Original three-beat miniature, rendered locally with a soft piano-like envelope.
const score=[
[48,55,64, 64,67,72,71,69,67],[45,57,60, 69,72,76,0,72,69],
[41,53,60, 65,69,72,74,72,69],[43,55,59, 71,0,67,0,62,0],
[40,55,60, 64,67,72,76,74,72],[41,53,57, 69,72,77,0,76,72],
[43,53,59, 74,71,67,69,71,74],[48,55,64, 72,0,0,0,67,0],
[45,52,60, 76,0,72,71,69,67],[40,56,59, 68,71,76,0,74,71],
[45,52,60, 72,76,81,79,76,72],[43,55,59, 74,0,71,0,67,0],
[41,53,57, 69,72,77,76,74,72],[40,55,60, 67,72,76,0,72,67],
[43,53,59, 65,69,74,71,67,62],[48,55,64, 72,0,0,0,0,0]]
let audio,nextBeat=0,beat=0,musicTimer
function playMusic(){
 if($('wishWall'))return
 if(s.muted||document.hidden||!window.AudioContext)return
 if(!audio)audio=new AudioContext()
 audio.resume()
 if(musicTimer)return
 function tone(key,t,volume,length){
  if(!key)return
  let osc=audio.createOscillator(),gain=audio.createGain()
  osc.type='triangle'
  osc.frequency.value=440*2**((key-69)/12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(volume,t+.021)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(gain).connect(audio.destination)
  osc.start(t);osc.stop(t+length)
 }
 function schedule(){
  nextBeat=Math.max(nextBeat,audio.currentTime+.02)
  while(nextBeat<audio.currentTime+.32){
   const bar=score[Math.floor(beat/6)%score.length],k=beat%6
   if(!k)tone(bar[0],nextBeat,.059,1.5)
   if(k===2||k===4){tone(bar[1],nextBeat,.026,.65);tone(bar[2],nextBeat+.025,.022,.66)}
   tone(bar[3+k],nextBeat,k%2?.039:.056,bar[k+4]?1:1.65)
   beat++;nextBeat+=.275
  }
 }
 schedule();musicTimer=setInterval(schedule,120)
}
function musicLabel(){$('music').textContent=s.muted?'♫ Off':'♫ On';$('music').setAttribute('aria-pressed',!s.muted)}
function toggleMusic(){s.muted=!s.muted;save();musicLabel();if(s.muted)audio?.suspend();else playMusic()}
musicLabel()
for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{if(e.target.id!=='music'&&audio?.state!=='running')playMusic()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio?.suspend();else if(audio)playMusic()})

// Each guest has two lines per rating, followed by salt, heat and sweet/savoury reactions.
const greetings=['I want good food!','Ooh! What did you make?','Let’s see what you learned!','Is it my turn yet?','I worked up an appetite!','That smells lovely, chef.','My spoon is ready.','Let the tasting begin.','Time for a taste test!']
const voices={
 'Bald man':[
  ['Even my eyebrows ran away!','I need a glass of water. Or three.'],
  ['My belly has a few questions.','My spoon wants a second opinion.'],
  ['This is quite decent!','That hit the spot.'],
  ['You put a grin on this old face!','Save me a little for supper.'],
  ['Wow, this is amazing!','So good I nearly grew hair!'],
  'I can taste the whole ocean!','My head is steaming!','Is this pudding in disguise?'],
 Girl:[
  ['My taste buds are hiding!','Can I swap this for a snack?'],
  ['My teddy might like it.','I’m still looking for my favourite bit.'],
  ['I’d pack this for a picnic.','I like the little crunchy bits!'],
  ['Can I share some with my best friend?','This makes me do a happy dance!'],
  ['You made my birthday wish come true!','A million sparkly stars for you!'],
  'That’s saltier than a mermaid’s tears!','My cheeks are on fire!','Did dessert jump into dinner?'],
 Professor:[
  ['Back to the drawing board!','A useful lesson in what to change.'],
  ['A promising first draft.','Let’s revise the seasoning.'],
  ['A solid pass, chef.','You’ve mastered the basics.'],
  ['Excellent work on flavour balance!','Top marks for technique.'],
  ['A masterpiece! Class dismissed!','May I teach this recipe?'],
  'Lesson one, a pinch of salt will do.','A little less chilli next term.','Two subjects in one lesson!'],
 Boy:[
  ['Whoa! I need a timeout!','Can we restart this level?'],
  ['That was a tricky bite.','One more try, chef!'],
  ['Pretty good. Level cleared!','I’d eat this after football.'],
  ['That’s a home run!','Can I have another scoop?'],
  ['New high score! Best lunch ever!','You win the cooking trophy!'],
  'That salt just beat me!','Dragon breath unlocked!','A dessert and dinner combo?'],
 Man:[
  ['I’ll stick with my sandwich today.','That first bite stopped me cold.'],
  ['I’d change the seasoning a bit.','Nearly there. Try a simpler mix.'],
  ['A good lunch for a busy day.','That’ll keep me going till dinner.'],
  ['I’d queue up for this again.','That’s proper comfort food!'],
  ['I’d drive across town for this!','I want the recipe right now!'],
  'Easy on the salt next time.','That chilli packs a punch!','I wasn’t expecting a sweet lunch.'],
 Woman:[
  ['Oh dear, let’s try a fresh batch.','My poor taste buds need a rest.'],
  ['A gentle stir might help.','One flavour is taking over.'],
  ['What a pleasant little meal.','This would go nicely with tea.'],
  ['Just like Sunday at home!','You’ve made my evening.'],
  ['I’m inviting everyone over for this!','That tastes like a warm hug!'],
  'Just a little pinch next time, dear.','Pass the milk, please!','What a curious sweet surprise.'],
 Ninja:[
  ['Retreat! My tongue is under attack!','I must vanish before the next bite.'],
  ['The flavours are out of formation.','More training, young chef.'],
  ['Mission complete.','A worthy meal for the road.'],
  ['Silent spoon. Powerful flavour.','You’ve mastered the art of lunch.'],
  ['The secret scroll is yours!','Five stars from the shadow clan!'],
  'A salt ambush!','A fire attack! Quick, water!','A sweet surprise attack!'],
 'Food critic':[
  ['The flavours clash on the first bite.','I’m putting down my fork.'],
  ['An uneven finish. Simplify the dish.','The seasoning needs more care.'],
  ['This is quite decent. A fair effort.','A respectable everyday plate.'],
  ['Beautiful balance and a lovely finish.','I’d recommend this to my readers.'],
  ['Five stars. A triumph, chef!','My dish of the year!'],
  'Salt overwhelms the entire dish.','The heat hides the finer flavours.','Sweet and savoury need balance.'],
 Scientist:[
  ['Experiment failed. Notes taken!','My flavour meter just broke!'],
  ['Let’s change one variable.','An unexpected result. Try again.'],
  ['Results within the tasty range.','A successful trial!'],
  ['High levels of deliciousness!','I need another sample to be sure.'],
  ['A breakthrough in flavour science!','My taste meter is off the charts!'],
  'Sodium overload detected!','Chilli levels are critical!','An unusual sugar reaction!']
}
function review(q,salty,odd,hot){
 const guest=people[s.tester],lines=voices[guest]
 const key=guest+'-'+q
 s.reviews??={}
 const turn=s.reviews[key]||0
 s.reviews[key]=turn+1
 const special=salty?lines[5]:hot?lines[6]:odd?lines[7]:null
 return special&&turn%2===0?special:lines[q-1][turn%2]
}
async function taste(){
 const room=$('room')
 if(!room||room.dataset.busy||!s.cooked)return
 room.dataset.busy='1'
 document.querySelectorAll('main button').forEach(b=>b.disabled=true)
 $('speech').textContent='Mmm…'
 const fork=room.querySelector('.fork')
 const start=fork.getBoundingClientRect(),mouth=$('guest').getBoundingClientRect()
 const dish=room.querySelector('#meal .finished').getBoundingClientRect()
 const reach=(x,y)=>'translate('+(x-start.left-start.width/2)+'px,'+(y-start.top-14)+'px)'
 fork.style.rotate='none'
 const motion=fork.animate([{transform:'none'},{transform:reach(dish.left+dish.width/2,dish.top+dish.height/2),offset:.4},{transform:reach(mouth.left+mouth.width/2,mouth.top+mouth.height*.65)}],{duration:860,fill:'forwards'})
 setTimeout(()=>{if(room.isConnected)fork.insertAdjacentHTML('beforeend',plating(s.food,true))},340)
 await motion.finished
 if(!room.isConnected)return
 fork.querySelector('.finished')?.remove();motion.reverse()
 room.classList.add('chewing')
 await new Promise(resolve=>setTimeout(resolve,900))
 if(room.isConnected)verdict()
}
function ratingSound(q){
 if((q!==1&&q!==5)||s.muted||document.hidden||!window.AudioContext)return
 playMusic()
 const start=audio.currentTime+.025
 function chime(hz,delay,length,end,level){
  const t=start+delay,o=audio.createOscillator(),g=audio.createGain()
  o.type=q===5?'sine':'triangle'
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+length*.8)
  g.gain.setValueAtTime(.0001,t)
  g.gain.linearRampToValueAtTime(level,t+.018)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g).connect(audio.destination)
  o.start(t);o.stop(t+length)
 }
 if(q===5){
  ;[523,659,784,1047,1319,1568].forEach((hz,i)=>{
   chime(hz,i*.094,.87,hz,.115)
   chime(hz*2,i*.094,.4,hz*2,.024)
  })
 }else{
  chime(349,0,.32,287,.14)
  chime(277,.23,.34,220,.14)
  chime(207,.46,.75,98,.17)
 }
}
// Reactions live inside the verdict scene. Leaving or skipping cancels the sound.
let stopShow=()=>{}
function siren(){
 if(s.muted||document.hidden||!window.AudioContext)return ()=>{}
 playMusic()
 const horn=audio.createOscillator(),volume=audio.createGain(),now=audio.currentTime
 horn.type='sine'
 horn.frequency.setValueAtTime(490,now)
 for(let i=1;i<=9;i++)horn.frequency.exponentialRampToValueAtTime(i%2?775:490,now+i*.32)
 volume.gain.setValueAtTime(0,now)
 volume.gain.linearRampToValueAtTime(.062,now+.12)
 volume.gain.setValueAtTime(.062,now+2.4)
 volume.gain.linearRampToValueAtTime(0,now+3.12)
 horn.connect(volume).connect(audio.destination)
 horn.start();horn.stop(now+3.14)
 return ()=>horn.disconnect()
}
function ambulance(){
 return `<div id="van" aria-label="Ambulance">
 <svg viewBox="0 0 420 230" stroke="#58382b" stroke-width="5" stroke-linejoin="round">
 <ellipse cx="211" cy="214" rx="194" ry="11" stroke="none" fill="#68392242"/>
 <g class="beacon"><path d="M187 42V25Q187 8 204 8H222Q239 8 239 25V42" fill="#ff6259"/>
 <path d="M198 28V22L204 18" stroke="#fff5bd" fill="none" stroke-linecap="round"/>
 <path d="M170 24l-14 -8m100 8 14 -8" stroke="#faad28" stroke-width="8" stroke-linecap="round"/></g>
 <path fill="#fff9e9" d="M12 181V53Q12 35 33 35H252Q269 35 269 56H325Q340 56 350 75L375 120L400 128Q410 132 410 145V181Q410 194 392 194H28Q12 194 12 181Z"/>
 <path fill="#ff7367" d="M12 147H410V172H12Z"/>
 <path fill="#98e2e1" d="M285 71H323Q332 71 338 83L355 119H285Z"/>
 <rect x="34" y="52" width="119" height="88" rx="16" fill="#a5e6ed"/>
 <path d="M269 56V183M283 133h17" stroke-linecap="round"/>
 <path fill="#ff6559" d="M211 118C141 74 194 44 211 74C231 43 282 77 211 118Z"/>
 <path d="M177 90H199L207 80L217 101L225 90H245" fill="none" stroke="white" stroke-width="4"/>
 <text x="211" y="138" text-anchor="middle" stroke="none" fill="#8d3931" font-size="16" font-weight="700">AMBULANCE</text>
 <rect x="386" y="145" width="23" height="20" rx="7" fill="#ffe580"/>
 ${[86,331].map(x=>`<g transform="translate(${x} 189)"><circle r="34" fill="#4b4650"/><circle r="19" fill="#fff3c9"/><path d="M-10 0H10M0 -10V10" stroke-linecap="round" stroke="#71b9b8"/></g>`).join('')}
 </svg><div id="passenger"></div></div>`
}
function dancer(guest){
 const head=guest.querySelector('svg').cloneNode(true)
 const shirt=head.querySelector('path')
 const colour=shirt.getAttribute('fill'),skin=head.querySelector('rect').getAttribute('fill')
 shirt.remove()
 head.removeAttribute('width')
 const limb=(type,side)=>`<g class="${type}" data-side="${side}" fill="none" stroke-linejoin="round">
 <path stroke="#503327" stroke-width="25"/><path stroke="${type==='arm'?colour:'#53547f'}" stroke-width="16"/>
 <ellipse rx="${type==='arm'?12:18}" ry="11" fill="${type==='arm'?skin:'#ff7767'}" stroke="#503327" stroke-width="4"/></g>`
 return `<svg id="dancer" viewBox="-170 -175 340 340" stroke-linecap="round">
 <ellipse cy="144" rx="72" ry="10" fill="#62382044"/>
 <g id="feet">${limb('leg',-1)+limb('leg',1)}</g>
 <g id="torso">
 ${limb('arm',-1)+limb('arm',1)}
 <path d="M-29 -4Q0 -27 29 -4L42 65Q0 81 -42 65Z" fill="${colour}" stroke="#503327" stroke-width="5"/>
 <text y="48" font-size="40" text-anchor="middle">⭐</text>
 <g id="bobHead"><g transform="translate(-80 -125)">${head.innerHTML}</g>
 ${s.perks.crown?'<text text-anchor="middle" y="-104" font-size="48">👑</text>':''}</g></g>
 </svg>`
}
function dancePose(figure,ms){
 const phase=ms*Math.PI/310,sway=Math.sin(phase),kick=Math.sin(phase*2)
 const hop=23*Math.abs(kick),slide=32*sway
 const spin=Math.max(0,Math.min(1,(ms-2220)/540))
 const turn=Math.cos(spin*2*Math.PI)
 figure.querySelector('#feet').setAttribute('transform',`translate(${slide} 0) scale(${turn} 1) translate(${-slide} 0)`)
 figure.querySelector('#torso').setAttribute('transform',`translate(${slide} ${-hop}) scale(${turn} 1) rotate(${sway*13})`)
 figure.querySelector('#bobHead').setAttribute('transform',`rotate(${-25*sway}) translate(0 ${-6*Math.abs(kick)})`)
 for(const part of figure.querySelectorAll('[data-side]')){
  const side=Number(part.dataset.side),arm=part.classList.contains('arm')
  const lift=Math.max(0,kick*side)
  const x=arm?side*(113+7*kick):slide+side*(32+70*lift)
  const y=arm?-14+side*65*sway:133-hop-70*lift
  const path=arm?`M${side*26} 11L${side*81} ${28+28*side*sway}L${x} ${y}`:
   `M${slide+side*17} ${51-hop}L${slide+side*(39+20*lift)} ${93-hop-lift*42}L${x} ${y}`
  for(const p of part.querySelectorAll('path'))p.setAttribute('d',path)
  part.querySelector('ellipse').setAttribute('cx',x)
  part.querySelector('ellipse').setAttribute('cy',y)
 }
}
function showReaction(q){
 const room=$('room'),guest=$('guest'),rescue=q===1
 let running=true,quiet=()=>{}
 const layer=document.createElement('div')
 layer.className='show'
 layer.innerHTML=(rescue?ambulance():dancer(guest))+'<button class="skip">Skip</button>'
 room.append(layer)
 const finish=()=>{
  running=false;quiet();layer.remove()
  room.classList.remove('performing')
  guest.style.visibility=rescue?'hidden':''
  stopShow=()=>{}
 }
 stopShow=finish
 layer.querySelector('.skip').onclick=finish
 const van=$('van'),figure=$('dancer')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 let loaded=false,started=false
 function tick(now){
  if(!running)return
  if(!room.isConnected){finish();return}
  const t=now-start
  if(t<490){requestAnimationFrame(tick);return}
  if(!started){
   started=true
   layer.style.visibility='visible'
   room.classList.add('performing')
   if(rescue)quiet=siren()
   else guest.style.visibility='hidden'
  }
  const ms=t-490
  if(ms>(reduced?1550:rescue?3540:4080)){finish();return}
  if(rescue){
   const travel=Math.max(0,1-ms/950)**2*-1+Math.max(0,(ms-2270)/1250)**2
   van.style.transform='translateX(-50%) translateX('+(reduced?0:travel*105)+'cqw)'
   if(!loaded&&(ms>=970||reduced)){
    loaded=true
    const seat=$('passenger'),box=guest.getBoundingClientRect()
    seat.innerHTML=guest.innerHTML
    guest.style.visibility='hidden'
    const dest=seat.getBoundingClientRect()
    if(!reduced)seat.animate([{transform:`translate(${box.left-dest.left+(box.width-dest.width)/2}px,${box.top-dest.top+(box.height-dest.height)/2}px) scale(${box.width/dest.width})`},{transform:'translateY(-25%) scale(1.2)',offset:.7},{transform:'none'}],{duration:660, easing:'ease-in-out'})
   }
  }else dancePose(figure,reduced?180:ms)
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function react(q){
 if(q===1||q===5)showReaction(q)
 ratingSound(q)
 const guest=$('guest')
 guest.classList.add(q>3?'delighted':q<3?'dislike':'nod')
 $('speech').animate([{transform:'scale(.55)'},{transform:'scale(1.06)'},{transform:'none'}],340)
 if(q>=4)for(let i=0;i<6;i++){
  let sparkle=document.createElement('b')
  sparkle.textContent=i%2?'✨':'💗'
  sparkle.style.cssText='position:absolute;top:42%;left:'+(25+i*10)+'%;font-size:27px'
  $('room').append(sparkle)
  sparkle.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0,transform:'translateY(-125px) rotate(22deg)'}],{duration:1200,delay:i*100,fill:'both'}).onfinish=()=>sparkle.remove()
 }
}

function foodArt(i,cooked=false,cuts=0){
 let id=cooked&&i===28?29:i
 let x=[0,229,458,687,916,1145][id%6],y=[0,233,465,693,901][Math.floor(id/6)]
 let w=229,h=[228,232,228,208,244][Math.floor(id/6)]
 if(id===12)w=245
 if(id===13)x+=20
 if(id===13)w-=20
 if(id===27){x=665;w=249}
 if(id===24)w=239
 if(id===25){x=241;w=214}
 if(id===26)w=206
 if(id===21){x=679;w=236}
 if(id===20)w=221
 if(id===28){x=916;w=222}
 if(id===29){x=1140;w=234}
 if(id===12){y=480;h=202}
 if(id===24||id===25||id===26||id===27||id===28||id===29){y=905;h=240}
 let html='<span class="ingredient" role="img" aria-label="'+names[i]+'">'
 for(let k=0;k<=cuts;k++){
  let left=k*25,right=k===cuts?0:75-left
  let offset=(k-cuts/2)*8
  html+='<svg aria-hidden="true" preserveAspectRatio="none" viewBox="'+[x,y,w,h].join(' ')+'" style="clip-path:inset(0 '+right+'% 0 '+left+'%);transform:translateX('+offset+'%)"><image width="1374" height="1145" href="ingredients.png"/></svg>'
 }
 return html+'</span>'
}
// Keep ingredients intact for undo, scoring and saved games. Only the presentation changes.
const mealNames=['Butter steak','Garden soup','Seafood noodles','Forest roast','Berry cake','Mushroom soup','Shrimp scampi','Surf & turf','Chocolate strawberries','Chewy cookies','Vegetable stir-fry','Golden gratin','Golden broth','Grilled fish','Chocolate cake','Hearty stew']
function matchingRecipe(items){
 return recipeBook().find(([,ids,t])=>s.tool===tools[t]&&ids.length===items.length&&ids.every(id=>items.includes(id)))
}
// Only use a complete illustration when its featured foods match the order.
// In particular the original mixed-seafood tile contains shrimp, even for fish noodles.
function mealTitle(items){
 const recipe=matchingRecipe(items)
 if(recipe)return recipe[0]
 const parts=mainFoods(items)
 const label=parts.map(i=>names[i]).slice(0,2).join(' & ')
 if(!label&&!items.includes(7))return [...new Set(items)].map(i=>names[i]).join(' & ')+' mix'
 if(items.includes(7))return (parts.length?names[parts[0]]+' ':'')+'Noodles'
 if(parts.length===1&&parts[0]>=25&&parts[0]<=27)return label
 if(s.tool===tools[0])return label+' soup'
 return (s.tool===tools[2]?'Baked ':'Pan-fried ')+label
}
function mainFoods(items){
 return [...new Set(items.filter(i=>i<=6||i===11||i===12||i===16||i>=17))].sort((a,b)=>Number(b>=17)-Number(a>=17))
}
function mealTile(n){
 return 'background-image:url(meals.png);background-size:400% 400%;background-position:'+n%4*100/3+'% '+Math.floor(n/4)*100/3+'%'
}
function servedSoup(items,parts,title,bowl){
 const palette=items.includes(0)?['#ffb032','#da4916','#8b220d']:items.includes(8)?['#fff4cc','#e9ba78','#976035']:items.includes(15)?['#ed9b38','#9e4518','#572011']:['#fff07c','#f69b1c','#aa440c']
 const [light,mid,dark]=palette
 let seed=123
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 let surface=''
 for(let i=0;i<(bowl?150:470);i++){
  const x=rand()*600,y=rand()*(bowl?100:600),r=rand()**3*7+1
  surface+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r*(bowl ? .49:.9)+'" fill="'+(i%3?light:dark)+'" opacity=".52" stroke="#fff6cd" stroke-opacity=".45"/>'
 }
 const gloss='<svg class="brothLight" viewBox="0 0 600 '+(bowl?100:600)+'" preserveAspectRatio="none">'+surface+'<path transform="scale(1 '+(bowl?1:6)+')" d="M44 39Q68 21 180 14M402 85Q518 79 552 60M95 64l39 6M493 30l22 3" fill="none" stroke="#fff9da" vector-effect="non-scaling-stroke" stroke-width="1.6" stroke-linecap="round" opacity=".72"/></svg>'
 let layers=''
 const count=parts.length
 parts.forEach((id,i)=>{
  const angle=i*2.4
  const x=bowl?(i===0?count===2?38:50:i%2?25:75):i?50+29*Math.cos(angle):50
  const y=bowl?(i?42:30):i?50+28*Math.sin(angle):50
  if([0,1,4,5,6].includes(id)){
   const [base,shade,shine]=[['#f54721','#b8220b','#ffad60'],['#ff8c17','#d54c05','#ffd26d'],,,['#ffe4a2','#c98a3d','#fff6cf'],['#ffc800','#ed8400','#fff280'],['#fff1d9','#c98859','#fffef2']][id]
   for(let j=0;j<3;j++){
    const a=(i+j*count)*Math.PI*2/(3*count)+.42
    const cx=bowl?(count===2&&i?70:x)+(j-1)*(i?9:14):50+(19+rand()*17)*Math.cos(a)
    const cy=bowl?35+rand()*32:50+(18+rand()*17)*Math.sin(a)
    layers+='<i data-food="'+id+'" style="position:absolute;left:'+cx+'%;top:'+cy+'%;width:'+(id===5?5:i?9:13)+'%;aspect-ratio:1.45;transform:translate(-50%,-65%) rotate('+(rand()*54-27)+'deg);background:linear-gradient(155deg,'+shine+' 12%,'+base+' 35%,'+shade+' 83%);border-radius:36% 45% 28% 33%;box-shadow:inset 1px 1px 2px #fff8,0 2px 2px #87290066;opacity:.94"></i>'
   }
   return
  }
  const width=bowl?(i?25:count===1?48:40):(i?32:55)
  const art=id===17?'<span class="fillet" style="'+mealTile(13)+'"></span>':foodArt(id,true)
  layers+='<span class="topping" data-food="'+id+'" style="left:'+(bowl&&count===2&&i?70:x)+'%;top:'+y+'%;width:'+width+'%;height:'+width*5.2+'%;transform:translate(-50%,-50%) rotate('+(i%2?-12:8)+'deg);z-index:'+(i?1:2)+'">'+art+'</span>'
 })
 return '<span class="finished composed liquid" role="img" aria-label="'+title+'" style="background:radial-gradient(ellipse at 42% 42%,'+light+','+mid+' 58%,'+dark+' 88%)">'+gloss+layers+'</span>'
}
function plating(items,cooked,inBowl){
 if(!cooked)return items.map((id,index)=>foodArt(id,false,s.chopped[index]?3:0)).join('')
 const title=mealTitle(items),recipe=matchingRecipe(items),parts=mainFoods(items)
 const noodles=items.includes(7)
 let tile=recipe?mealNames.indexOf(recipe[0]):-1
 // The seafood noodle recipe uses fish. Build it from the actual ingredients.
 if(tile===2)tile=-1
 if(tile<0&&!noodles&&s.tool!==tools[0]&&parts.length===1){
  if(parts[0]===17)tile=13
  if(parts[0]===28&&items.includes(10))tile=0
 }
 const soup=tile>=0?[1,5].includes(tile):s.tool===tools[0]&&!noodles&&!parts.some(i=>[25,26,27].includes(i))
 if(soup&&inBowl!==undefined)return servedSoup(items,parts,title,inBowl)
 let style='',layers=''
 if(tile>=0)style=mealTile(tile)
 else{
  const broth=items.includes(0)?'#c54419':items.includes(8)?'#f7deac':items.includes(15)?'#915120':'#efa438'
  if(soup)style='border-radius:50%;background:radial-gradient(ellipse at 40% 30%,#fff8ce88,transparent 55%),'+broth+';box-shadow:inset 0 0 8px #803502aa;overflow:hidden'
  const layer=(id,x,y,size,turn)=>{
   const artwork=id===17?'<span class="fillet" style="'+mealTile(13)+'"></span>':foodArt(id,true)
   return '<span class="topping" data-food="'+id+'" style="left:'+x+'%;top:'+y+'%;width:'+size+'%;height:'+size+'%;transform:translate(-50%,-50%) rotate('+turn+'deg)">'+artwork+'</span>'
  }
  if(noodles)layers+=layer(7,50,50,99,0)
  if(parts.length){
   const sides=parts.slice(1)
   sides.forEach((id,k)=>{
    const a=k*2*Math.PI/sides.length+.65
    layers+=layer(id,50+28*Math.cos(a),50+27*Math.sin(a),sides.length>3?32:44,k*21-12)
   })
   layers+=layer(parts[0],sides.length===1?42:50,sides.length===1?44:50,sides.length?64:noodles||soup?76:98,-6)
  }else if(!noodles){
   // Show loose seasonings and sauces instead of the pantry containers.
   const colors={8:'#fffaf0',9:'#f6e6c4',10:'#ffd24a',13:'#fff',14:'#fff7dd',15:'#6e3018'}
   const shades=items.map(i=>colors[i])
   if(!soup)style='border-radius:50%;background:radial-gradient(ellipse at 45% 32%,'+shades.join(',')+',#d4ad7e);transform-origin:center'
   for(let j=0;j<56;j++){
    const a=j*2.4,r=43*Math.sqrt(j/56)
    layers+='<i style="position:absolute;left:'+(48+Math.cos(a)*r)+'%;top:'+(47+Math.sin(a)*r)+'%;width:5%;height:5%;background:'+shades[j%shades.length]+';box-shadow:0 1px 2px #70411755;rotate:'+j*37+'deg"></i>'
   }
  }
 }
 return '<span class="finished composed'+(soup?' liquid':'')+'" role="img" aria-label="'+title+'" style="'+style+'">'+layers+'</span>'
}
