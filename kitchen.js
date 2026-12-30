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
 const spoon=room.querySelector('.utensil')
 const rect=room.getBoundingClientRect(),mouth=$('guest').getBoundingClientRect()
 let target=mouth.top+mouth.height*.65-rect.top
 spoon.innerHTML='🥄'+plating(s.food,true)
 let motion=spoon.animate([{left:'16%',top:'54%'},{left:'44%',top:'72%',transform:'rotate(-30deg)',offset:.4},{left:'48%',top:target-20+'px',transform:'rotate(12deg) scale(.7)'}],{duration:860,fill:'forwards'})
 await motion.finished
 if(!room.isConnected)return
 spoon.innerHTML='🥄';motion.reverse()
 room.classList.add('chewing')
 await new Promise(resolve=>setTimeout(resolve,900))
 if(room.isConnected)verdict()
}
function react(q){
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
function finishedMeal(items){
 const recipe=matchingRecipe(items)
 if(recipe)return mealNames.indexOf(recipe[0])
 const has=(...ids)=>ids.some(id=>items.includes(id))
 const pot=s.tool===tools[0],oven=s.tool===tools[2]
 const meat=has(22,23,24,28),sea=has(17,18,19,20,21)
 if(!meat&&!sea&&!has(0,1,2,3,4,5,6,7)){
  if(has(11)&&has(12))return 8
  if(has(12,26))return has(9)&&!has(25)?9:14
  if(has(11,25,27))return 4
  if(has(9,14))return 9
 }
 if(has(7))return has(18)?6:2
 if(pot){
  if(meat)return 15
  if(sea)return 12
  if(has(3))return 5
  return has(0,1,2,4,5,6)?1:12
 }
 if(has(28,23))return sea?7:0
 if(meat)return 3
 if(sea)return has(18)&&!has(17)?6:13
 return oven?11:10
}
function plating(items,cooked){
 if(!cooked)return items.map((id,index)=>foodArt(id,false,s.chopped[index]?3:0)).join('')
 const n=finishedMeal(items)
 const liquid=[1,5,12,15].includes(n)?' liquid':''
 return '<span class="finished'+liquid+'" role="img" aria-label="'+mealNames[n]+'" style="background-position:'+n%4*100/3+'% '+Math.floor(n/4)*100/3+'%"></span>'
}
