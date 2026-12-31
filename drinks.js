// Free cups retain their original shop IDs. Premium cups use IDs 9 and 10.
const cupStyles=[
 ['Cloud','#fff7df','☁'],['Midnight','#474464','☾'],['Starlight','#ffce63','★'],['Blossom','#d9b2f0','✿'],
 ['Sweetheart','#ff9da9','♥'],['Seaside','#72dace','≈'],['Little bear','#dfa56d','●'],['Blue dots','#95bff2','•'],
 ['Royal pearl','#a08be4','♛'],['Sunrise','#ff9973','☀']
]
const bases=[['Milk','#fff4db'],['Tea','#d3843e'],['Lemonade','#ffee8b'],['Soda','#a3eaff']]
const flavours=[['Original',''],['Strawberry','#ff728a'],['Blueberry','#8674de'],['Peach','#ffad62'],['Mango','#ffbc18'],['Dragon fruit','#ed49a1'],['Kiwi','#96ca4e']]
const toppings=['Plain','Ice','Cream','Boba','Star jelly','Flower ice']
const newDrink=()=>({cup:s.decor.cup||1,base:0,flavour:1,top:0})
const drinkName=d=>[flavours[d.flavour][0],bases[d.base][0],d.top?'· '+toppings[d.top]:''].join(' ').trim()
let glassId=0
function glass(n,d=null){
 const [name,trim,symbol]=cupStyles[n-1],id='cup'+(++glassId)
 const mug=[1,2,4,5,7].includes(n),x=mug?77:88
 const width=n===7?44:mug?54:47
 const lip=n===7?86:mug?66:49,bottom=168
 const body=mug?'M-54 0 Q-54 100 -28 100 H28 Q54 100 54 0Z':'M-47 0L-36 106Q-35 117 -20 117H20Q35 117 36 106L47 0Z'
 const scale=mug?(bottom-lip)/100:(bottom-lip)/117
 const fill=d?bases[d.base][1]:'#fffaf0',tint=d?flavours[d.flavour][1]||fill:'#e9f5ee'
 const dot=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`
 const scatter=(count,draw)=>Array.from({length:count},(_,k)=>draw(k)).join('')
 const edge='#59392e'
 const shape=`<path d="${body}" transform="scale(1 ${scale})"/>`
 let garnish=''
 if(d){
  if(d.top===2)garnish='<path d="M-40 6 Q-51 -7 -28 -15Q-32 -26 -11 -28Q3 -30 1 -43Q30 -36 25 -22Q48 -18 37 -7Q54 8 23 11H-23Z" fill="#fff9e8" stroke="#855340" stroke-width="3"/><path d="M-24 -15Q-8 -9 22 -22M-31 -3Q5 4 34 -7" fill="none" stroke="#e8c899" stroke-width="4"/>'+dot(4,-38,8,'#e9435b')
  if(d.top===1||d.top===5)garnish=scatter(3,k=>`<g transform="translate(${(k-1)*24} ${k===1?0:9}) rotate(${k*27-22})"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="#e2fcffcc" stroke="#76b8cb" stroke-width="2"/><text y="6" font-size="16" fill="#ec5d84">${d.top===5?'✿':'✧'}</text></g>`)
 }
 const title=d?drinkName(d):name+' cup'
 return `<svg class="glass" viewBox="0 0 180 190" role="img" aria-label="${title}">
 <defs><clipPath id="${id}Mask">${shape}</clipPath>
 <linearGradient id="${id}Juice" x2="0" y2="1"><stop stop-color="${fill}"/><stop offset="1" stop-color="${tint}"/></linearGradient>
 <linearGradient id="${id}Gloss"><stop stop-color="#875345" stop-opacity=".2"/><stop offset=".2" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#703520" stop-opacity=".2"/></linearGradient></defs>
 <ellipse cx="90" cy="170" rx="64" ry="10" fill="#88482726"/>
 <g transform="translate(${x} ${lip})" text-anchor="middle">
 ${mug?`<path d="M46 19C111 -4 99 79 41 72" stroke="${edge}" stroke-width="20" fill="none"/><path d="M46 19C111 -4 99 79 41 72" stroke="${trim}" stroke-width="12" fill="none"/>`:''}
 <g fill="#fffdf1" stroke="${edge}" stroke-width="5">${shape}</g>
 <g clip-path="url(#${id}Mask)">
 <rect x="-56" y="0" width="112" height="125" fill="url(#${id}Juice)"/>
 ${d?scatter(12,k=>dot((k*23)%70-35,13+(k*37)%62,k%3+1,'#ffffff99')):''}
 <path d="M-60 38Q-30 53 0 39T60 38V78Q26 64 0 78T-60 78Z" fill="${trim}"/>
 ${n===8||n===3||n===4?scatter(8,k=>`<text x="${(k%4)*21-32}" y="${k<4?29:92}" font-size="15" fill="${n===8?'#487cab':'#ab5e56'}">${symbol}</text>`):''}
 ${d?.top===3?scatter(10,k=>dot((k%5-2)*14,bottom-lip-10-Math.floor(k/5)*13,6.8,'#432b36')):''}
 ${d?.top===4?scatter(5,k=>`<text x="${(k%3-1)*23}" y="${bottom-lip-6-Math.floor(k/3)*16}" fill="#ffcc26" stroke="#b86229" font-size="20">★</text>`):''}
 <rect x="-55" width="110" height="125" fill="url(#${id}Gloss)"/>
 <path d="M-33 17l3 18" stroke="white" opacity=".7" stroke-width="6" stroke-linecap="round"/>
 </g>
 <ellipse rx="${mug?54:47}" ry="11" fill="${trim}" stroke="${edge}" stroke-width="4"/>
 <ellipse cy="2" rx="${mug?47:40}" ry="7" fill="${d?tint:'#d1b494'}"/>
 ${n===7?dot(-17,50,4,edge)+dot(17,50,4,edge)+dot(0,60,10,'#ffefcf')+dot(0,58,4,edge):`<text y="67" font-size="29" fill="${n===1?'#97cced':'#fff5cf'}" stroke="${edge}" stroke-width="1">${symbol}</text>`}
 ${d?`<path d="M18 3L30 -27L51 -34" stroke="${edge}" stroke-width="10" fill="none"/><path d="M18 3L30 -27L51 -34" stroke="#ff8493" stroke-width="6" fill="none"/>`:''}
 ${garnish}</g></svg>`
}

// Drink drafts are independent of the meal and of a poured drink.
function station(change=false){
 if(!change)window.scrollTo(0,0)
 const d=s.draft??={...(s.drink||newDrink())}
 const options=(field,list)=>list.map((entry,i)=>{
  const [label,color]=Array.isArray(entry)?entry:[entry]
  return btn((color?'<span class="swatch" style="background:'+color+'"></span>':'')+label,"mix('"+field+"',"+i+")",d[field]===i?'selected':'')
 }).join('')
 const cups=cupStyles.slice(0,s.perks.fancy?10:8).map(([name],i)=>btn(glass(i+1)+name,"mix('cup',"+(i+1)+")",'cupChoice '+(d.cup===i+1?'selected':''))).join('')
 const ready=s.drink&&['cup','base','flavour','top'].every(k=>s.drink[k]===d[k])
 frame('Drink station',btn('← Kitchen','kitchen()')+btn('💎 Diamond shop','boutique()')+
 `<div class="bar"><section class="panel counter"><div id="sample">${glass(d.cup,d)}</div>
 <h2>${drinkName(d)}</h2>
 ${ready?'<small>Ready to serve · +2 🎟️ with a meal</small>'+btn('Serve drink alone','serveDrink()','red')+btn(s.cooked?'Serve with meal':'Take to kitchen',s.cooked?'serve()':'kitchen()','green'):btn('Pour drink','pour()','red')}
 ${s.drink?btn('Clear drink','clearDrink()'):''}</section>
 <section class="panel mixers"><h2>Choose a base</h2>${options('base',bases)}
 <h2>Pick a flavour</h2>${options('flavour',flavours.slice(0,s.perks.tropical?7:4))}
 <h2>Finish with a topping</h2>${options('top',toppings.slice(0,s.perks.boba?6:3))}</section></div>
 <section class="panel"><h2>Choose your cup</h2>${cups}</section>`)
}
function mix(field,value){
 s.draft[field]=value;save();station(true)
 $('sample').animate([{transform:'rotate(-6deg)'},{transform:'rotate(5deg)'},{transform:'none'}],300)
}
function pour(){
 s.drink={...s.draft};s.decor.cup=s.drink.cup
 if(s.drink.cup<=8&&!s.owned.includes(s.drink.cup+10))s.owned.push(s.drink.cup+10)
 save();station();$('sample').animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],550)
}
function clearDrink(){s.drink=null;save();station()}
function drinkButton(){
 return btn(s.drink?glass(s.drink.cup,s.drink)+'Drink station · '+drinkName(s.drink):(s.decor.cup?glass(s.decor.cup):'🥤 ')+'Drink station','station()','barLink')
}
function tableDrink(){
 return s.drink?'<div class="tableDrink">'+glass(s.drink.cup,s.drink)+'</div>':''
}
function serveDrink(){
 if(!s.drink)return
 const d=s.drink,i=s.tester
 const reactions=['Now that hits the spot!','I love that cup!','Excellent blending technique.','Can I get a refill?','Just what I needed.','What a lovely little treat!','Refreshing as a mountain spring.','A fine finish to my day.','Hydration experiment successful!']
 const html=room(i,4,reactions[i],null)
 s.drink=null;s.tester=(i+1)%people.length;save()
 frame(people[i]+'’s drink',html+'<h2>'+drinkName(d)+'</h2>'+btn('Make another','station()','green')+btn('Kitchen','kitchen()'))
 window.scrollTo(0,0)
 $('solo').animate([{transform:'translateX(-50%)'},{transform:'translate(-50%,-65%) rotate(-18deg)'},{transform:'translateX(-50%)'}],1250)
}
function stars(){
 return '<div class="twinkle" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<span style="left:'+(4+i*8)+'%;animation-delay:-'+i*.37+'s">✦</span>').join('')+'</div>'
}
