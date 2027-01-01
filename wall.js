const Wish=(()=>{
 const endpoint='https://wish-wall-make-soup-2026.mythicclout2048.chatgpt.site/wall'
 const key='muWishWall1',saved=JSON.parse(localStorage.getItem(key)||'{}')
 const state={private:true,snow:true,music:!s.muted,notes:[],mine:[],...saved}
 const stickers=['⭐','💗','🌈','☁️','☀️','💯','👍','🎀','❄️','🌸','🐱','🦋']
 const inks=['#513649','#dd365d','#ed791c','#e9af08','#218653','#186bc5','#8654cd','#df4d9e']
 const papers=['Dotted','Striped','Flowers','Lined']
 let draft=null,publicNotes=[],mode='wall',tool=0,ink=0,gesture=null,ctx,loop,bus,beat=0,refresh,loading=false,posting=false,visibleId
 const clamp=(x,m)=>Math.min(m,Math.max(0,x))
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));return true}
  catch{note('Storage full. Save your picture before leaving.');return false}
 }
 function identity(){
  if(!state.key){state.key=crypto.randomUUID();if(!persist())throw Error('Please enable local storage.')}
  return state.key
 }
 function tone(hz,t,d,v,out){
  const osc=ctx.createOscillator(),g=ctx.createGain()
  osc.frequency.value=hz;osc.type='sine';g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.connect(g).connect(out);osc.start(t);osc.stop(t+d)
 }
 function sound(){
  if(!window.AudioContext)return
  if(!ctx)ctx=new AudioContext()
  ctx.resume()
 }
 function music(){
  clearInterval(loop);bus?.disconnect();bus=null
  if(!state.music||!$('wishWall')||document.hidden)return
  sound();if(!ctx)return
  bus=ctx.createGain();bus.connect(ctx.destination)
  const melody=[72,76,79,83,81,79,76,0,69,72,76,79,77,76,72,0,65,69,72,76,74,72,69,0,67,71,74,79,76,74,72,0]
  function ring(){
   const n=beat++%32,t=ctx.currentTime
   if(melody[n])tone(440*2**((melody[n]-69)/12),t,2.4,.048,bus)
   if(n%4===0)tone([130.81,110,87.31,98][Math.floor(n/8)],t,3,.038,bus)
  }
  ring();loop=setInterval(ring,540)
 }
 function magic(){
  if(s.muted)return
  sound();if(!ctx)return
  ;[659,988,1318,1568,1976].forEach((hz,i)=>tone(hz,ctx.currentTime+i*.074,1.15,.085,ctx.destination))
 }
 document.addEventListener('visibilitychange',()=>{if($('wishWall'))music()})
 function open(){
  audio?.suspend();$('music').hidden=true
  app.innerHTML=`<section id="wishWall">
  <div id="frost" aria-hidden="true"></div>
  <div class="wallTop"><div>${btn('← Kitchen','Wish.exit()')}${btn('Rules','Wish.rules()')}</div>
   <h1><span>✧</span> Wish Wall <span>✧</span></h1><div id="wallSettings"></div></div>
  <div id="wallHint"></div><div id="pinboard"></div>
  <div id="bench"></div><div id="wallBottom"></div></section>`
  window.scrollTo(0,0);mode='wall';draft=null;gesture=null;render();rules();music()
  if(!state.private)sync()
  refresh=setInterval(()=>{if(!document.hidden&&mode==='wall'&&!state.private&&!modal.open)sync()},25000)
 }
 function exit(){
  if(posting)return
  if(draft){pop('Leave your drawing?',btn('Discard and leave','Wish.discard()','red'));return}
  stop()
 }
 function stop(){
  clearInterval(refresh);clearInterval(loop);bus?.disconnect();bus=null;ctx?.suspend()
  $('music').hidden=false;kitchen();playMusic();window.scrollTo(0,0)
 }
 function rules(){
  pop('✧ Wish Wall rules ✧','<div class="ruleText"><p>1. No bad words!</p><p>2. Be kind!</p><p>3. Or your wish will never be granted!</p></div><small>Keep names, schools and contact details off the shared wall.</small>')
 }
 function settings(){
  $('wallSettings').innerHTML=['private','snow','music'].map((k,i)=>btn(['Private','❄ Snow','♫ Music'][i]+' '+(state[k]?'On':'Off'),"Wish.toggle('"+k+"')",state[k]?'selected':'')).join('')
  $('frost').innerHTML=state.snow?Array.from({length:44},(_,i)=>'<span style="left:'+((i*37)%101)+'%;font-size:'+(10+i%6*3)+'px;animation-duration:'+(8+i%9)+'s;animation-delay:-'+(i*2.72)+'s">❄</span>').join(''):''
 }
 function toggle(k){
  if(posting)return
  state[k]=!state[k];persist()
  if(k==='private'){render();if(!state.private&&!draft)sync()}
  else{settings();if(k==='music')music()}
 }
 function render(){
  settings()
  const wall=mode==='wall',editing=mode==='edit'
  $('wishWall').dataset.mode=mode
  $('wallHint').textContent=(state.private?'Private · Only in this browser':'Shared · Visible to all players')+'   ✦   '+(wall?'Pick a paper below or tap a wish.':editing?'Drag words to move them. Tap to edit.':'Tap anywhere on the wall to tape your wish.')
  $('bench').hidden=!editing;$('pinboard').hidden=editing
  if(editing)editor()
  else wallView()
 }
 function paperCard(i){
  return '<button class="paperChoice" onclick="Wish.begin('+i+')"><canvas width="100" height="120"></canvas>'+papers[i]+'</button>'
 }
 function wallView(){
  const board=$('pinboard')
  board.replaceChildren()
  for(const w of (state.private?state.notes:publicNotes).slice().reverse()){
   const pin=document.createElement('button')
   pin.className='wNote';pin.setAttribute('aria-label','Open wish')
   pin.style.cssText='--x:'+w.x/1000+';--y:'+w.y/1000+';--tilt:'+((w.x%15)-7)+'deg'
   const c=document.createElement('canvas');c.width=200;c.height=240
   draw(c,w);pin.append(c);board.append(pin)
   if(mode==='wall')pin.onclick=()=>inspect(w)
  }
  if(mode==='wall'){
   $('wallBottom').innerHTML='<section><b>Choose paper</b><div class="paperRow">'+papers.map((_,i)=>paperCard(i)).join('')+'</div></section><section class="previewTools"><b>Stickers</b><p>'+stickers.slice(0,6).join(' ')+'<br>'+stickers.slice(6).join(' ')+'</p></section><section class="previewTools"><b>Stationery</b><p>✏️　🖊️　🧽</p><div class="samples">'+inks.map(col=>'<i style="background:'+col+'"></i>').join('')+'</div></section><div id="syncStatus"></div>'
   document.querySelectorAll('.paperChoice canvas').forEach((c,i)=>draw(c,{paper:i,lines:[]}))
   const count=state.private?state.notes.length:publicNotes.length
   $('syncStatus').innerHTML=(count?btn('Browse wishes ('+count+')','Wish.browse()'):'')+
    (!state.private?btn('Refresh','Wish.sync()')+'<small>Latest 40 shared wishes</small>':'')
   board.onclick=null;board.onpointermove=null;board.onpointerleave=null
   board.onpointerdown=board.onpointerup=board.onpointercancel=null
  }else{
   $('wallBottom').innerHTML='<canvas id="little" width="140" height="168"></canvas>'+btn('← Edit','Wish.edit()')+btn('Save picture','Wish.download()')
   draw($('little'),draft)
   const marker=document.createElement('canvas')
   marker.id='placePreview';marker.width=200;marker.height=240;marker.hidden=true
   draw(marker,draft);board.append(marker)
   board.onpointermove=e=>{
    if(e.pointerType!=='mouse')return
    const bounds=board.getBoundingClientRect()
    marker.hidden=false
    marker.style.left=clamp(e.clientX-bounds.left-marker.offsetWidth/2,bounds.width-marker.offsetWidth)+'px'
    marker.style.top=clamp(e.clientY-bounds.top-marker.offsetHeight/2,bounds.height-marker.offsetHeight)+'px'
   }
   board.onpointerleave=()=>marker.hidden=true
   const positionWish=e=>{
    if(posting||mode!=='place'||modal.open)return
    const r=board.getBoundingClientRect(),n=getComputedStyle(board),w=parseFloat(n.getPropertyValue('--noteWidth'))||80
    draft.x=Math.round(1000*clamp((e.clientX-r.left-w/2)/(r.width-w),1))
    draft.y=Math.round(1000*clamp((e.clientY-r.top-w*.6)/(r.height-w*1.2),1))
    if(state.private)tape()
    else pop('Share with all players?','<p>Everyone can see and save this wish. Leave out personal information.</p>'+btn('Tape to shared wall','Wish.tape()','green'))
   }
   let start
   board.onpointerdown=e=>{start=e.isPrimary&&e.pointerType==='touch'?e:null}
   board.onpointercancel=()=>{start=null}
   board.onpointerup=e=>{
    if(start&&start.pointerId===e.pointerId&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<12)positionWish(e)
    start=null
   }
   board.onclick=e=>{if(e.pointerType!=='touch')positionWish(e)}
  }
 }
// Type 4 is a movable text block. Coordinates use the same 400 × 480 paper as the pen.
const fonts=[
 ['Rounded','600 SIZEpx Fredoka, sans-serif'],
 ['Handwriting','SIZEpx "Comic Sans MS", "Comic Sans", cursive'],
 ['Storybook','bold SIZEpx Georgia, serif'],
 ['Italic','italic SIZEpx Georgia, serif'],
 ['Typewriter','bold SIZEpx "Courier New", monospace']
]
let typeFace=0,typeSize=32,typeColour=null
const measure=document.createElement('canvas').getContext('2d')
function layout(a){
 const font=fonts[a[4]][1].replace('SIZE',a[5])
 measure.font=font
 const rows=[]
 for(const paragraph of a[6].split('\n')){
  let row=''
  for(const word of paragraph.split(/( +)/)){
   if(row&&measure.measureText(row+word).width>366){
    rows.push(row.trimEnd());row=''
   }
   if(!row&&!word.trim())continue
   for(const ch of word){
    if(row&&measure.measureText(row+ch).width>366){rows.push(row);row=''}
    row+=ch
   }
  }
  rows.push(row.trimEnd())
 }
 const step=a[5]*1.24
 const w=Math.ceil(Math.max(24,...rows.map(row=>measure.measureText(row).width)))
 const h=Math.ceil(rows.length*step)
 const x=Math.round(Math.min(393-w/2,Math.max(7+w/2,a[2])))
 const y=Math.round(Math.min(473-h/2,Math.max(7+h/2,a[3])))
 return {font,rows,w,h,step,x,y}
}
function writeBlock(p,a){
 const box=layout(a)
 p.save();p.fillStyle=a[1];p.font=box.font;p.textAlign='center';p.textBaseline='middle'
 box.rows.forEach((row,i)=>p.fillText(row,box.x,box.y+(i-(box.rows.length-1)/2)*box.step))
 p.restore()
}
function hitText(x,y){
 return draft.lines.findLastIndex(a=>{
  if(a[0]!==4)return false
  const b=layout(a)
  return Math.abs(x-b.x)<=b.w/2+5&&Math.abs(y-b.y)<=b.h/2+5
 })
}
const history=[]
function remember(){history.push(draft.lines.slice());if(history.length>80)history.shift()}
function fits(lines){return lines.length<=400&&new TextEncoder().encode(JSON.stringify(lines)).length<40800}
function textBox(index=-1){
 if(gesture||mode!=='edit')return
 const a=draft.lines[index]||[4,typeColour||inks[ink],200,240,typeFace,typeSize,'']
 modal.innerHTML=`<form id="letterForm">
 <h2>${index<0?'Write your wish':'Edit your words'}</h2>
 <div class="letterGrid"><canvas id="letterPreview" width="400" height="480" aria-label="Wish preview"></canvas>
 <div><textarea id="letterWords" aria-label="Wish text" maxlength="180" rows="4" placeholder="I wish for…" spellcheck="false" autocomplete="off"></textarea>
 <label>Font <select id="letterFont">${fonts.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
 <label>Size <input type="range" id="letterSize" min="14" max="64"><output id="letterValue"></output></label>
 <label>Colour <input type="color" id="letterInk" aria-label="Text colour"></label>
 <div class="letterSwatches">${inks.map((c,i)=>'<button type="button" aria-label="Choose '+['brown','red','orange','yellow','green','blue','purple','pink'][i]+'" style="background:'+c+'"></button>').join('')}</div>
 </div></div>
 <small id="letterHelp" role="status"></small>
 <button type="submit" id="applyText" class="green">${index<0?'Add text':'Save changes'}</button>
 ${index<0?'':'<button id="removeText" type="button" class="red">Remove</button>'}
 <button type="button" onclick="modal.close()">Cancel</button></form>`
 const words=$('letterWords'),font=$('letterFont'),size=$('letterSize'),colour=$('letterInk')
 words.value=a[6];font.value=a[4];size.value=a[5];colour.value=a[1]
 function update(){
  const block=[4,colour.value,a[2],a[3],+font.value,+size.value,words.value.replace(/\t/g,' ')]
  const box=layout(block)
  block[2]=box.x;block[3]=box.y
  const next=draft.lines.slice()
  next.splice(index<0?next.length:index,1,block)
  const error=box.h>466?'Use a smaller size or fewer words.':!fits(next)?'Paper full. Undo a stroke first.':''
  $('applyText').disabled=!!error||!block[6].trim()
  $('letterValue').textContent=size.value
  $('letterHelp').textContent=error||'Drag words on the paper to move them. Tap to edit.'
  draw($('letterPreview'),{paper:draft.paper,lines:next})
  return next
 }
 $('letterForm').oninput=update
 modal.querySelectorAll('.letterSwatches button').forEach((b,i)=>b.onclick=()=>{colour.value=inks[i];update()})
 function done(next){
  remember();draft.lines=next;tool=0;modal.close();editor()
 }
 if(index>=0)$('removeText').onclick=()=>done(draft.lines.filter((_,i)=>i!==index))
 $('letterForm').onsubmit=e=>{
  e.preventDefault()
  const next=update()
  if($('applyText').disabled)return
  typeFace=+font.value;typeSize=+size.value;typeColour=colour.value
  done(next)
 }
 modal.showModal();update();words.focus()
}
function draw(c,w){
 const g=c.getContext('2d'),scale=c.width/400
 g.setTransform(scale,0,0,scale,0,0)
 g.fillStyle=['#fff1b9','#ffdfde','#e1f7dc','#fffdf5'][w.paper]
 g.fillRect(0,0,400,480)
 for(let y=20;y<480;y+=40){
  if(w.paper===3){g.fillStyle='#a7cee8';g.fillRect(0,y+14,400,2)}
  if(w.paper===1){g.fillStyle='#fff4ed99';g.fillRect(y,0,19,480)}
  for(let x=20;x<400;x+=40){
   if(w.paper===0){g.fillStyle='#e4ae6688';g.beginPath();g.arc(x,y,4,0,6.29);g.fill()}
   if(w.paper===2&&(x<40||x>360||y<40||y>440)){g.fillStyle='#e69a99';g.font='28px serif';g.textAlign='center';g.fillText('✿',x,y+10)}
  }
 }
 if(w.paper===3){g.fillStyle='#e89888';g.fillRect(42,0,2,480)}
 const layer=document.createElement('canvas');layer.width=c.width;layer.height=c.height
 const p=layer.getContext('2d')
 p.scale(scale,scale);p.lineCap='round';p.lineJoin='round'
 for(const a of w.lines){
  p.globalCompositeOperation=a[0]===2?'destination-out':'source-over'
  p.globalAlpha=a[0]===0?.78:1
  if(a[0]===4){writeBlock(p,a)}else if(a[0]===3){
   p.textAlign='center';p.textBaseline='middle';p.font='60px "Segoe UI Emoji",sans-serif';p.fillText(stickers[a[1]],a[2],a[3])
  }else{
   p.lineWidth=[4,10,32][a[0]];p.strokeStyle=inks[a[1]]
   p.beginPath();p.moveTo(a[2],a[3]);p.lineTo(a[2]+.1,a[3])
   for(let i=4;i<a.length;i+=2)p.lineTo(a[i],a[i+1])
   p.stroke()
  }
 }
 g.drawImage(layer,0,0,400,480)
}
function begin(paper){
 history.length=0;draft={paper,lines:[]};edit()
}
function edit(){mode='edit';render()}
function editor(){
 $('bench').innerHTML='<canvas id="wishPaper" width="600" height="720" aria-label="Draw a wish"></canvas>'
 $('wallBottom').innerHTML=`<section class="wPens"><b>Stationery</b><div>${btn('Aa Text','Wish.textBox()','textTool')}${['Pencil','Pen','Eraser'].map((t,i)=>btn(t,'Wish.pen('+i+')',tool===i?'selected':'')).join('')}</div>
 <div>${inks.map((c,i)=>'<button aria-label="Ink '+['Brown','Red','Orange','Yellow','Green','Blue','Purple','Pink'][i]+'" class="ink '+(ink===i?'chosen':'')+'" style="background:'+c+'" onclick="Wish.colour('+i+')"></button>').join('')}</div></section>
 <section><b>Stickers</b><div id="decalTray">${stickers.map((icon,i)=>'<button data-mark="'+i+'">'+icon+'</button>').join('')}</div></section>
 <section class="wActions">${btn('↶ Undo','Wish.undo()')}${btn('Tape it!','Wish.place()','green')}${btn('Cancel','Wish.cancel()')}</section>`
 const c=$('wishPaper')
 draw(c,draft)
 const pos=e=>{
  const r=c.getBoundingClientRect()
  return [Math.round((e.clientX-r.left)*400/r.width),Math.round((e.clientY-r.top)*480/r.height)]
 }
 function start(e){
  if(gesture||e.button!==0)return
  const el=e.currentTarget
  const sticker=el!==c
  const [x,y]=pos(e)
  const index=sticker?-1:hitText(x,y)
  if(index>=0){
   const block=draft.lines[index].slice()
   const b=layout(block)
   gesture={id:e.pointerId,index,action:block,dx:x-b.x,dy:y-b.y,ox:e.clientX,oy:e.clientY}
   el.setPointerCapture(e.pointerId)
   return
  }
  const action=sticker?[3,Number(el.dataset.mark),200,240]:[tool,ink,clamp(x,400),clamp(y,480)]
  gesture={id:e.pointerId,sticker,action,ox:e.clientX,oy:e.clientY}
  el.setPointerCapture(e.pointerId)
  if(sticker){
   const ghost=document.createElement('div');ghost.id='decalGhost';ghost.textContent=stickers[action[1]]
   $('wishWall').append(ghost);move(e)
  }else preview()
 }
 function preview(){draw(c,{paper:draft.paper,lines:[...draft.lines,gesture.action]})}
 function move(e){
  if(gesture?.id!==e.pointerId)return
  const [x,y]=pos(e),a=gesture.action
  if(gesture.index!=null){
   const box=layout(a)
   a[2]=Math.round(Math.min(393-box.w/2,Math.max(7+box.w/2,x-gesture.dx)))
   a[3]=Math.round(Math.min(473-box.h/2,Math.max(7+box.h/2,y-gesture.dy)))
   draw(c,{paper:draft.paper,lines:draft.lines.map((line,i)=>i===gesture.index?a:line)})
   return
  }
  if(gesture.sticker){
   const ghost=$('decalGhost')
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
   a[2]=clamp(x-26,348)+26;a[3]=clamp(y-26,428)+26
   return
  }
  if(Math.hypot(x-a.at(-2),y-a.at(-1))>=2&&a.length<4800){a.push(clamp(x,400),clamp(y,480));preview()}
 }
 function end(e){
  if(gesture?.id!==e.pointerId)return
  const [x,y]=pos(e)
  let ok=e.type==='pointerup'
  if(gesture.index!=null){
   const {index,action,ox,oy}=gesture
   const moved=Math.hypot(e.clientX-ox,e.clientY-oy)>4
   if(ok&&moved){move(e);remember();draft.lines[index]=action}
   gesture=null;draw(c,draft)
   if(ok&&!moved)textBox(index)
   return
  }
  if(gesture.sticker){
   $('decalGhost')?.remove()
   if(Math.hypot(e.clientX-gesture.ox,e.clientY-gesture.oy)<7)gesture.action.splice(2,2,200,240)
   else if(x<0||x>400||y<0||y>480)ok=false
  }
  if(ok){
   remember();draft.lines.push(gesture.action)
   if(!fits(draft.lines)){history.pop();draft.lines.pop();note('Paper full. Undo a stroke or tape this wish.')}
  }
  gesture=null;draw(c,draft)
 }
 for(const el of [c,...document.querySelectorAll('[data-mark]')]){
  el.onpointerdown=start;el.onpointermove=move;el.onpointerup=end;el.onpointercancel=end;el.onlostpointercapture=end
  if(el!==c)el.onclick=e=>{if(e.detail===0&&draft.lines.length<400){remember();draft.lines.push([3,+el.dataset.mark,200,240]);draw(c,draft)}}
 }
}
function pen(i){tool=i;editor()}
function colour(i){ink=i;typeColour=inks[i];if(tool===2)tool=0;editor()}
function undo(){if(!history.length)return;draft.lines=history.pop();draw($('wishPaper'),draft)}
function place(){
 if(!draft.lines.some(a=>a[0]!==2))return note('Add text, draw or place a sticker first!')
 mode='place';render();if(!state.private)sync()
}
function cancel(){
 if(draft.lines.length)pop('Discard this drawing?',btn('Discard','Wish.reset()','red'))
 else reset()
}
function reset(){
 modal.close();mode='wall';draft=null;gesture=null;render();if(!state.private)sync()
}
function download(){
 const w=visibleId||draft
 const c=document.createElement('canvas');c.width=800;c.height=960;draw(c,w)
 const a=document.createElement('a');a.href=c.toDataURL();a.download='my-wish.png';a.click()
}
async function request(payload){
 const res=await fetch(endpoint,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000),...(payload?{method:'POST',body:JSON.stringify(payload)}:{})})
 if(!res.ok)throw Error(res.status===429?'Wait a few seconds before posting again.':'Shared wall unavailable. Try again.')
 return res.json()
}
let revision=0
async function sync(){
 if(state.private||loading||!$('wishWall'))return
 const seq=revision;loading=true
 try{
  const notes=await request()
  if(!Array.isArray(notes))throw Error()
  if(seq!==revision||state.private||!$('wishWall'))return
  publicNotes=notes
  if(mode!=='edit')wallView()
 }catch{
  if(!state.private&&$('wishWall'))note('Cannot refresh. Check your connection.')
 }finally{loading=false}
}
async function tape(){
 if(posting||!draft||mode!=='place')return
 posting=true;modal.close();$('wishWall').inert=true
 const w=draft,local=state.private
 try{
  if(local){
   w.id=crypto.randomUUID();state.notes.push(w)
   if(!persist()){state.notes.pop();return}
  }else{
   note('Taping your wish…')
   const newWish=await request({key:identity(),action:'post',w})
   revision++;publicNotes.unshift(newWish);state.mine.push(newWish.id);persist()
  }
  magic();reset();note(local?'Private wish saved!':'Wish shared with everyone!')
 }catch(e){note(e.message)}
 finally{posting=false;$('wishWall').inert=false}
}
function browse(){
 const wishes=state.private?state.notes:publicNotes
 pop(state.private?'Private wishes':'Shared wishes','<div id="wishGallery"></div>')
 for(const w of [...wishes].reverse()){
  const preview=document.createElement('button'),c=document.createElement('canvas')
  c.width=120;c.height=144;draw(c,w)
  preview.setAttribute('aria-label','Open wish');preview.append(c)
  preview.onclick=()=>inspect(w);$('wishGallery').append(preview)
 }
}
function inspect(w){
 visibleId=w
 const mine=state.private||state.mine.includes(w.id)
 pop(state.private?'Private wish':'Shared wish','<canvas id="bigWish" width="600" height="720"></canvas>'+btn('Save picture','Wish.download()')+btn(mine?'Remove':'Report','Wish.confirmRemoval()', 'red'))
 draw($('bigWish'),w)
 modal.onclose=()=>{visibleId=null;modal.onclose=null}
}
function confirmRemoval(){
 const mine=state.private||state.mine.includes(visibleId.id)
 pop(mine?'Remove this wish?':'Report an unkind wish?',(mine?'This removes the wish from this wall.':'The report will hide this drawing from all players.')+'<p>'+btn(mine?'Remove wish':'Report wish','Wish.remove()','red')+'</p>')
}
async function remove(){
 const w=visibleId
 if(posting||!w)return
 posting=true;modal.close();$('wishWall').inert=true
 try{
  if(state.private)state.notes=state.notes.filter(a=>a.id!==w.id)
  else{
   await request({action:state.mine.includes(w.id)?'remove':'report',id:w.id,key:identity()})
   revision++;publicNotes=publicNotes.filter(a=>a.id!==w.id)
   state.mine=state.mine.filter(id=>id!==w.id)
  }
  persist();wallView();note('Wish removed from the wall.')
 }catch(e){note(e.message)}
 finally{posting=false;$('wishWall').inert=false}
}
return {open,exit,textBox,rules,toggle,sync,begin,edit,pen,colour,undo,place,tape,cancel,reset,download,confirmRemoval,remove,browse,discard(){modal.close();stop()}}
})()
