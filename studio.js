const studio=(()=>{

const materials=['Piel','Vintage','Ante','Lino','Terciopelo','Vaquero','Madera','Corcho','Kraft','Mármol','Purpurina','Holográfico','Cristal','Metal']
const designs=['Clásica','Nerea','Kawaii','Coquette','Universo','Naturaleza','Oxford','Cine con papi','Bullet journal','Sarriguren']
const presets=[
 ['#864522','#fffdf3',0,1,'✧'],['#954574','#fff0f8',10,5,'🌸'],['#5d83b6','#effaff',11,4,'🌈'],['#c45a75','#fff3ef',4,2,'🎀'],['#423079','#f6f1ff',11,5,'🪐'],['#366455','#edf8ef',3,0,'🌿'],['#253e60','#fffcf1',5,3,'✒️'],['#762c46','#fff4da',4,1,'🍿'],['#66462e','#fff8de',8,5,'✦'],['#185956','#f4f9fa',0,4,'🏡']]
const rules=['Liso','Rayas','Doble pauta','Margen escolar','Cuadrícula','Puntos','Milimetrado','Isométrico','Cuadrícula ancha']
const fonts=['Ink','Georgia','system-ui','monospace','cursive']
const kinds=['Caras y corazones','Personas','','Animales y plantas','Comida','Viajes','Deporte y juegos','Objetos','Símbolos','Banderas']
const btn=(a,t)=>`<button type="button" data-art="${e(a)}">${t}</button>`
const list=(arr,n)=>arr.map((x,i)=>`<option value="${i}" ${i==n?'selected':''}>${e(x)}</option>`).join('')
const color=(s,f)=>/^#[\da-f]{6}$/i.test(s)?s:f
const pic=s=>/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(s)?s:''
const num=(v,a,b)=>Math.max(a,Math.min(+v||0,b))
const yr=()=>day.slice(0,4)
function template(n=0){
 const [hide,paper,material,rule,mark]=presets[n]
 return {hide:n?hide:binding(),paper,material,rule,mark:n?mark:'',opacity:10,blur:0,zoom:48,mx:50,my:50,line:'#6296ad',gap:28,weight:1,title:'Mi agenda',subtitle:designs[n],foil:'#ffe3a3',ink:'#194270',font:0,trim:1,auto:false}
}
let db={},state={},available=false,editing=false,closed=false,selected=-1,pen='',undo=[],draft,topic='dogs',q='',size=4,paint='#a93660',saving=false
const current=()=>editing?draft:db
const style=(d=day)=>previewing()?{...template(),hide:'#864522'}:{...template(),...current().years?.[d.slice(0,4)]}
const items=()=>current().items||[]
const item=()=>items()[selected]
const key=()=>get('artKey')||hex(crypto.getRandomValues(new Uint8Array(32)))
async function remote(op,p={},secret=key()){
 if(!get('artKey'))save('artKey',secret)
 const r=await fetch(base.replace('agenda_familiar','agenda_studio'),{method:'POST',headers:{apikey,'content-type':'application/json'},cache:'no-store',body:JSON.stringify({op,token,p:{...p,key:secret}}),signal:AbortSignal.timeout?.(20000)})
 const v=await r.json()
 if(!r.ok)throw Error(v.code==='P0001'?v.message:'No se pudo guardar. Comprueba la conexión.')
 return v
}
function receive(v){state=v;db=v.content||{};available=true}
async function sync(){
 if(editing)return
 try{receive(await remote('read'))}catch{available=false;db={};state={};flash('No se pudo cargar la decoración. Pulsa ↻ para reintentar.')}
}
async function commit(content){receive(await remote('save',{content,revision:state.revision||0}))}
function initialize(){
 draft=structuredClone(db);draft.items??=[];draft.years??={};draft.years[yr()]=style();editing=true;selected=-1;undo=[];pen=''
}
function snapshot(){undo.push(structuredClone(draft));if(undo.length>24)undo.shift()}
const sheets=new Map()
function count(d){
 if(previewing())return 1
 return items().reduce((n,t)=>!t.cover&&t.from<=d&&t.to>=d?Math.max(n,(t.sheet||0)+1):n,current().sheets?.[d]||1)
}
function sheet(d){return Math.min(sheets.get(d)||0,count(d)-1)}
function sheetTools(d){
 if(previewing())return ''
 const n=count(d),text=n>1?(sheet(d)+1)+'/'+n:''
 const title='Hojas del día'+(text?' · '+text:'')
 return '<button type="button" class="sheets" aria-haspopup="dialog" title="'+title+'" aria-label="'+title+'" data-art="sheets:'+d+'">'+icon('pages')+(text?'<small>'+text+'</small>':'')+'</button>'
}
function pageMenu(d){
 const n=count(d),active=sheet(d)
 const rows=Array.from({length:n},(_,i)=>{
  const note=items().find(o=>(o.sheet||0)===i&&!o.cover&&o.from<=d&&o.to>=d&&o.text)
  const name=i===0?'Agenda':note?.text?.slice(0,38)||'Anotaciones'
  return '<button data-art="sheet:'+d+':'+i+'" aria-pressed="'+(i===active)+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+e(name)+'</span>'+(i===active?'✓':'')+'</button>'
 })
 panel('Hojas del día','<p class="sheetDate">'+format(d)+'</p><div class="sheetList">'+btn('more:'+d,icon('pages')+'Añadir hoja')+rows.join('')+'</div>')
}
function tools(d,right){
 if(previewing())return ''
 const marked=db.marks?.includes(d),mark=marked?'Quitar marcapáginas':'Marcar día'
 return '<div class="artTools"><button aria-label="'+mark+'" title="'+mark+'" aria-pressed="'+!!marked+'" data-art="mark:'+d+'">'+icon('mark')+'</button>'+sheetTools(d)+'<button title="Decorar hoja" aria-label="Decorar hoja" data-art="'+(right?'edit:right':'edit')+'">'+icon('paint')+'<span>Decorar</span></button></div>'
}
function matches(o,d,front){
 if(front)return o.cover===d.slice(0,4)
 if((o.sheet||0)!==sheet(d))return false
 if(o.cover||o.from>d||o.to<d)return false
 const t=data.days[d]||{}
 switch(o.when){
 case 'weekdays':return ![0,6].includes(new Date(d+'T12:00:00').getDay())
 case 'weekend':return [0,6].includes(new Date(d+'T12:00:00').getDay())
 case 'holiday':return scopes().includes('school')&&/vacaciones/i.test(t.school)
 case 'birthday':return scopes().includes('birthday')&&!!t.birthday
 case 'father':case 'other':return scopes().includes('custody')&&t.custody?.status===o.when
 default:return true
 }
}

function layerName(o){
 return o.text?.slice(0,42)||(o.path?'Dibujo':o.photo?'Fotografía':'Pegatina')
}
// Back to front. The divider represents the ink already printed on this page.
function pile(){
 const visible=items().filter(o=>matches(o,day,closed))
 return [...visible.filter(o=>o.behind),null,...visible.filter(o=>!o.behind)]
}
function layerMenu(){
 const order=pile().reverse()
 panel('Capas',`<p class="stackCaption">De delante hacia atrás · Elige un elemento para moverlo</p><div class="stackList"></div>`)
 const list=$('.stackList')
 for(const o of order){
  if(!o){list.insertAdjacentHTML('beforeend','<div class="inkDivider">'+icon('pen')+(closed?'Título de la tapa':'Texto de la agenda')+'</div>');continue}
  const i=items().indexOf(o)
  const row=document.createElement('button')
  row.dataset.art='layer:'+i
  row.setAttribute('aria-pressed',String(i===selected))
  row.innerHTML='<span class="sample"></span><strong>'+e(layerName(o))+'</strong><small>'+(o.lock?'🔒 ':'')+(100-(o.alpha??100))+' % transparente</small>'
  row.firstChild.append(piece({...o,x:50,y:50,w:88,h:88,alpha:100,r:0},-4))
  list.append(row)
 }
 if(order.length===1)list.insertAdjacentHTML('beforeend','<p>Añade una pegatina, una foto o una nota para empezar.</p>')
}
function reorder(move){
 const o=item(),order=pile(),at=order.indexOf(o)
 if(at<0)return
 const dest={top:order.length-1,bottom:0,forward:at+1,back:at-1}[move]
 if(move==='ink'){
  snapshot();o.behind=!o.behind
 }else{
  if(dest==null||dest<0||dest>=order.length||dest===at)return
  snapshot()
  const other=order[dest]
  const behind=dest<order.indexOf(null)||(other===null&&dest<at)
  // Reinsert next to the visible neighbour, skipping decorations for other dates.
  draft.items.splice(selected,1)
  o.behind=behind
  if(other)selected=draft.items.indexOf(other)+(dest>at?1:0)
  else if(behind)selected=draft.items.length
  else selected=0
  draft.items.splice(selected,0,o)
 }
 render()
}
function layerBar(){
 const o=item()
 if(!o||pen)return ''
 const order=pile(),i=order.indexOf(o)
 const steps=[['bottom','Al fondo','M4 20h16M6 9l6 6 6-6'],['back','Hacia atrás','M6 9l6 6 6-6'],['forward','Hacia delante','M6 15l6-6 6 6'],['top','Al frente','M4 4h16M6 15l6-6 6 6']]
 const value=100-(o.alpha??100)
 return `<div class="layerBar"><div class="moveLayer">${steps.map(([k,t,d],n)=>`<button data-art="order:${k}" aria-label="${t}" title="${t}" ${(n<2?i===0:i===order.length-1)?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span>${t}</span><small>${['Fondo','Atrás','Delante','Frente'][n]}</small></button>`).join('')}</div>
 <button class="inkSide" data-art="order:ink" aria-pressed="${!!o.behind}" title="Cambiar de lado respecto al texto" aria-label="Pasar ${o.behind?'delante':'detrás'} del texto">${o.behind?'Detrás':'Delante'} del texto</button>
 <label>Transparencia <input type="range" min="0" max="100" step="1" value="${value}" id="transparency"><output for="transparency">${value} %</output></label></div>`
}
function changeAlpha(value){
 const o=item()
 if(!o)return
 if(!alphaEditing){snapshot();alphaEditing=true}
 o.alpha=100-num(value,0,100)
 document.querySelectorAll('.artwork .decal[data-i="'+selected+'"]>span').forEach(el=>el.style.opacity=o.alpha/100)
 $('.layerBar output').textContent=value+' %'
}
let alphaEditing=false
document.addEventListener('change',ev=>{if(ev.target.id==='transparency')alphaEditing=false; if(ev.target.id==='collections')action('topic:'+ev.target.value).catch(err=>flash(err.message))})

function piece(o,i){
 const el=document.createElement('div')
 el.className='decal '+(o.kind||'')+(editing&&i===selected?' chosen':'')
 el.dataset.i=i;el.classList.toggle('behind',!!o.behind)
 const inner=document.createElement('span')
 const art=o.stamp?atelier.byId.get(o.stamp):Number.isInteger(o.art)?scrapbook.entries[o.art]:null
 if(art){
  const img=new Image();img.src=o.stamp&&o.hideName?art.picture(true):art.src;img.alt=art.text;img.draggable=false;inner.append(img)
 }else if(o.path){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none')
  const path=document.createElementNS(svg.namespaceURI,'polyline')
  path.setAttribute('points',String(o.path).replace(/[^\d., ]/g,''));path.setAttribute('stroke',color(o.color,paint))
  path.setAttribute('stroke-width',num(o.line,1,80));path.setAttribute('vector-effect','non-scaling-stroke')
  path.setAttribute('fill','none');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round')
  svg.append(path);inner.append(svg)
 }else if(pic(o.photo)){const img=new Image();img.src=o.photo;img.draggable=false;inner.append(img)}
 else {inner.textContent=o.text;inner.style.color=color(o.color,'#282133');inner.style.fontFamily=fonts[o.font]||'Ink'}
 if(o.kind==='bubble'){
  el.dataset.shape=+o.shape||0
  el.style.setProperty('--bubble',color(o.fill,'#fffdf4'))
 }
 el.append(inner)
 if(i===selected&&editing&&!o.lock){const grip=document.createElement('b');grip.textContent='↘';el.append(grip)}
 position(el,o);return el
}
function position(el,o){
 Object.assign(el.style,{left:o.x+'%',top:o.y+'%',width:o.w+'%',height:o.path?o.h+'%':'auto',transform:`translate(-50%,-50%) rotate(${+o.r||0}deg)`})
 el.firstChild.style.opacity=(o.alpha??100)/100
 el.firstChild.style.transform=o.mirror?'scaleX(-1)':''
}
function decorate(root,d,front=false){
 const s=style(d),layer=root.querySelector('.artwork')
 if(!layer)return
 const css=(k,v)=>root.style.setProperty('--'+k,v)
 css('paper',color(s.paper,'#fffdf3'));css('line',color(s.line,'#6296ad')+'55');css('gap',s.gap+'px');css('weight',s.weight+'px');css('ink',color(s.ink,'#194270'));css('foil',color(s.foil,'#ffe3a3'))
 root.dataset.rule=s.rule
 const mark=root.querySelector('.watermark')
 if(mark){if(pic(s.mark)){const img=new Image();img.src=s.mark;mark.replaceChildren(img)}else mark.textContent=s.mark
 Object.assign(mark.style,{width:s.zoom+'%',top:s.my+'%',left:s.mx+'%',filter:`blur(${s.blur}px)`,opacity:s.opacity/100,fontSize:s.zoom*.53+'cqw'})}
 if(previewing())return
 if(!front&&!sheet(d)&&s.auto){
 const t=data.days[d]||{},text=scopes().includes('birthday')&&t.birthday?'🎂':scopes().includes('school')&&/vacaciones/i.test(t.school)?'🌴':['🌻','☕','🌈','🦋','🍀','✨','🎈'][new Date(d+'T12:00:00').getDay()]
 layer.append(piece({x:84,y:82,w:17,text,alpha:70},-2))}
 items().forEach((o,i)=>{if(matches(o,d,front))layer.append(piece(o,i))})
}
function face(){
 const s=style()
 return `<div class="front"><div class="bookbar"><button class="bookMenu" data-act="bookmenu" aria-label="Menú">${icon('menu')}</button>${btn('open','Abrir agenda '+icon('next'))}</div><div class="emboss"><small>✦ &nbsp; ${yr()} &nbsp; ✦</small><strong>${e(s.title)}</strong><span>${e(s.subtitle)}</span></div><div class="artwork"></div>${previewing()?'':btn('edit',icon('paint')+' Diseñar tapa')}</div>`
}
let editRight=false
function paintPages(root){
 for(const page of root.querySelectorAll('.leaf')){
  const d=page.dataset.date
  decorate(page,d)
  if(editing&&d!==day)page.inert=true
 }
}
function bookView(){
 const s=style()
 return `<section class="cover ${closed?'shut':'opened'}" data-hide="${+s.material}" data-trim="${+s.trim}">${closed?face():`<div class="gutter"></div><div class="spread">${pages(editRight&&landscape.matches?shift(day,-1):day)}</div>`}</section>${editing?toolbar():''}`
}
function toolbar(){
 return `${layerBar()}<div class="artbar">${btn('gallery','🌟 Pegatinas')}${btn('photo','📷 Foto')}${btn('text','Aa Nota')}${btn('speech','Bocadillo')}${btn('pen','✎ Dibujo')}${btn('design',closed?'Tapa':'Papel')}${btn('layers','Capas')}${closed?'':sheetTools(day)}${btn('undo','↶')}${btn('cancel','Cancelar')}${btn('save','Guardar ✓')}</div>`
}
let welcoming=false,openingTimer
function enter(){
 if(previewing())return
 day=today();sheets.delete(day)
 welcoming=closed=!matchMedia('(prefers-reduced-motion: reduce)').matches
}
function mount(){
 alphaEditing=false
 clearTimeout(openingTimer)
 if(welcoming&&closed&&tab==='book'){
  openingTimer=setTimeout(()=>{if(welcoming&&closed&&tab==='book'&&!editing)$('.front [data-art=open]')?.click()},1450)
 }
 const cover=$('.cover')
 if(!cover)return
 const s=style()
 cover.style.setProperty('--binding',color(s.hide,binding()))
 cover.style.setProperty('--stack',(2+(12-Number(day.slice(5,7)))*.32)+'px')
 cover.style.setProperty('--paper',color(s.paper,'#fffdf3'))
 cover.classList.toggle('editing',editing);cover.classList.toggle('sketch',!!pen)
 const gutter=cover.querySelector('.gutter')
 if(gutter){
  gutter.dataset.rule=s.rule
  gutter.style.setProperty('--gap',s.gap+'px')
  gutter.style.setProperty('--line',color(s.line,'#6296ad')+'55')
  gutter.style.setProperty('--weight',s.weight+'px')
 }
 const root=cover.querySelector('.front,.leaf')
 if(closed)decorate(root,day,true);else paintPages(cover)
 if(closed)root.querySelector('.emboss').style.fontFamily=fonts[s.font]||'Ink'
 if(editing){
  const bar=$('.artbar')
  if(item())bar.insertAdjacentHTML('afterbegin',btn('props','Ajustar ✦'))
  if(pen)bar.insertAdjacentHTML('afterbegin',btn('stop','Terminar trazo'))
  bar.scrollLeft=0
 }
}
function panel(name,html){
 modal.className='artpanel'
 modal.innerHTML=`<div class="arttop"><h2>${e(name)}</h2>${btn('exit','Listo ✓')}</div>`+html
 if(!modal.open)modal.showModal()
}
function repaint(){modal.close();render()}
function add(o){
 snapshot()
 const visible=items().filter(t=>matches(t,day,closed))
 const choices=[[50,50],[77,74],[23,27],[77,27],[23,74],[50,73],[50,28]]
 const distance=([x,y])=>Math.min(...visible.map(t=>Math.hypot((x-t.x)*.8,y-t.y)-t.w*.35))
 const [x,y]=visible.length?choices.sort((a,b)=>distance(b)-distance(a))[0]:choices[0]
 selected=draft.items.push({from:day,to:day,cover:closed?yr():null,x,y,w:23,r:-6,alpha:100,...o,sheet:closed?0:sheet(day)})-1
 pen='';repaint()
}
function field(k,t,val,type='text',extra=''){return `<label>${t}<input data-field="${k}" type="${type}" value="${e(val)}" ${extra}></label>`}
const range=(k,t,v,min,max)=>field(k,t,v,'range',`min="${min}" max="${max}"`)
function select(k,t,arr,v){return `<label>${t}<select data-field="${k}">${list(arr,v)}</select></label>`}
function design(){
 const s=style()
 panel('Diseño · '+yr(),`<div class="looks">${designs.map((t,i)=>btn('look:'+i,`${presets[i][4]} ${t}`)).join('')}</div>${draft.years[+yr()-1]?btn('copyYear','Copiar estilo del año anterior'):''}<section data-fields="style">
 ${select('material','Material',materials,s.material)}${field('hide','Color de la tapa y el lomo',s.hide,'color')}${select('trim','Acabado',['Sencillo','Cinta de seda','Elástico','Esquinas doradas'],s.trim)}
 ${closed?field('title','Título',s.title,'text','maxlength="60"')+field('subtitle','Dedicatoria',s.subtitle,'text','maxlength="110"')+select('font','Letra',['Manuscrita','Clásica','Moderna','Máquina','Cursiva'],s.font)+field('foil','Grabado',s.foil,'color'):
 field('paper','Papel',s.paper,'color')+field('ink','Tinta',s.ink,'color')+select('rule','Pauta',rules,s.rule)+field('line','Color de pauta',s.line,'color')+range('gap','Separación',s.gap,10,48)+range('weight','Grosor',s.weight,1,4)+
 `<label>Adornos automáticos<input data-field="auto" type="checkbox" ${s.auto?'checked':''}></label><h3>Marca de agua</h3><div class="looks">${['Quitar','🌿','🌙','🌸','🦋','🐾','🎬','🪐','♡','✧','❄️','☀️'].map((x,i)=>btn('wm:'+(i?x:''),x)).join('')}${btn('water','📷 Mi foto')}</div>`+range('opacity','Intensidad',s.opacity,0,85)+range('zoom','Tamaño',s.zoom,10,120)+range('blur','Desenfoque',s.blur,0,14)+range('mx','Horizontal',s.mx,0,100)+range('my','Vertical',s.my,0,100)}
 </section>`)
}

let cinema=[]

const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const cardRef=o=>o.stamp?'stamp:'+o.stamp:Number.isInteger(o.art)?'art:'+o.art:o.emoji
function pick(o){
 add(o)
 const ref=cardRef(o)
 draft.recent=[ref,...(draft.recent||[]).filter(n=>n!==ref)].slice(0,48)
}
let galleryPage=0
const sections=[
 ['Mi álbum',[['f','Favoritas'],['r','Recientes'],['cinema','Mis palomiteros']]],
 ['Colecciones',atelier.packs.map(p=>[p.id,p.name+' · '+p.count])],
 ['Ilustraciones',scrapbook.packs.map(([name],i)=>['art'+i,name])],
 ['Emojis',kinds.flatMap((k,i)=>k?[[String(i),k]]:[])]
]
const shortcuts=[['f','♥ Favoritas'],['r','Recientes'],['dogs','Perros'],['cats','Gatos'],['tv','Series'],['cinema','Palomiteros'],['cars','Coches'],['world','Ciudades'],['rides','Atracciones'],['famous','Famosos']]
const catalogue=[
 ...atelier.entries.map(s=>({ref:'stamp:'+s.id,topic:s.group,name:s.text,search:s.search,art:s})),
 ...scrapbook.entries.map((s,i)=>({ref:'art:'+i,topic:'art'+s.group,name:s.text,search:clean(s.name+' '+s.text),art:s})),
 ...stickers.map(([emoji,name,group,tags],i)=>({ref:i,topic:String(group),name,search:clean([name,emoji,tags].join(' ')),emoji}))
]
const byRef=new Map(catalogue.map(s=>[s.ref,s]))
function gallery(){
 const options=sections.map(([name,group])=>`<optgroup label="${name}">${group.map(([id,text])=>`<option value="${id}" ${id===topic?'selected':''}>${e(text)}</option>`).join('')}</optgroup>`).join('')
 panel('Pegatinas',`<div class="finder">
 <input id="findArt" type="search" autocomplete="off" placeholder="Busca en todo el álbum…" aria-label="Buscar en todo el álbum" value="${e(q)}">
 <select aria-label="Colección" id="collections">${options}</select>
 <div class="packs">${shortcuts.map(([id,t])=>btn('topic:'+id,t)).join('')}</div>
 <div class="cataloguePager"><span id="groupName" role="status"></span><div id="pager"></div></div></div>
 ${topic==='cinema'?btn('bucketPhoto','＋ Foto de palomitero'):''}<div class="tiles"></div>`)
 modal.classList.add('gallery')
 results()
 const chosen=$('.packs button[aria-pressed=true]')
 if(chosen&&topic!=='dogs')chosen.parentNode.scrollLeft=Math.max(0,chosen.offsetLeft-chosen.parentNode.offsetLeft-120)
}
function results(){
 const query=clean(q.trim()),words=query.split(/\s+/)
 const photos=cinema.map(({name,photo},i)=>({ref:'bucket:'+i,topic:'cinema',search:clean('palomitero '+name),name,photo:pic(photo)}))
 const saved=topic==='f'?draft.favs:topic==='r'?draft.recent:null
 const data=query?[...photos,...catalogue].filter(s=>words.every(w=>s.search.includes(w)))
   .sort((a,b)=>Number(clean(b.name).startsWith(query))-Number(clean(a.name).startsWith(query))):
   topic==='cinema'?photos:topic==='f'||topic==='r'?(saved||[]).map(k=>byRef.get(k)).filter(Boolean):catalogue.filter(s=>s.topic===topic)
 for(const b of document.querySelectorAll('.packs button'))b.setAttribute('aria-pressed',String(!query&&b.dataset.art==='topic:'+topic))
 const take=36,total=data.length,last=Math.max(0,Math.ceil(total/take)-1)
 galleryPage=Math.min(last,Math.max(0,galleryPage))
 const start=galleryPage*take
 $('#groupName').textContent=(query?'Resultados · ':'')+(last?`${start+1}–${Math.min(start+take,total)} de `:'')+new Intl.NumberFormat('es-ES',{useGrouping:'always'}).format(total)
 $('#pager').innerHTML=last?`<button data-art="catalogue:-1" aria-label="Anteriores" ${!galleryPage?'disabled':''}>‹</button><span>${galleryPage+1} / ${last+1}</span><button data-art="catalogue:1" aria-label="Siguientes" ${galleryPage===last?'disabled':''}>›</button>`:''
 const tiles=$('.tiles')
 tiles.innerHTML=data.slice(start,start+take).map(s=>{
  const label=e(s.name)
  const fav=(draft.favs||[]).includes(s.ref)?'<i aria-hidden="true">♥</i>':''
  return s.emoji?`<button data-art="sticker:${s.ref}" title="${label}" aria-label="${label}">${s.emoji}${fav}</button>`:
   `<button class="illustration" data-art="${e(s.ref)}" title="${label}" aria-label="${label}"><img src="${s.art?s.art.src:s.photo}" alt="${label}">${s.photo?label:''}${fav}</button>`
 }).join('')||'<p>'+(query?'Prueba otro nombre o busca una palabra más corta.':topic==='cinema'?'Sube tu foto aquí o abre Decorar mi agenda desde Sarriguren Center para usar las fotos de Cine.':topic==='f'?'Elige una pegatina en la hoja y pulsa Ajustar → Favorita.': 'Cuando uses una pegatina la verás aquí.')+'</p>'
 tiles.scrollTop=0;modal.scrollTop=0
}
function props(){
 const o=item()
 panel('Personalizar',`<section data-fields="item">
 ${!closed?`<h3>¿En qué hojas?</h3><div class="looks">${['Día','Semana','Mes','Año'].map((t,i)=>btn('span:'+i,t)).join('')}</div>${field('from','Desde',o.from,'date')+field('to','Hasta',o.to,'date')}<label>Repetir<select data-field="when">${opt({all:'Todos los días',weekdays:'De lunes a viernes',weekend:'Fines de semana',holiday:'Vacaciones escolares',birthday:'Cumpleaños',father:'Con papá',other:'Con mamá'},o.when)}</select></label>`:''}
 ${['memo','bubble','tape'].includes(o.kind)?field('text','Texto',o.text,'text','maxlength="400"')+select('font','Letra',fonts,o.font)+field('color','Tinta',o.color,'color'):''}
 ${o.kind==='bubble'?select('shape','Bocadillo',['Diálogo','Pensamiento','Grito','Susurro'],o.shape)+field('fill','Fondo',o.fill,'color'):''}
 ${range('w','Tamaño',o.w,3,120)+range('r','Giro',o.r,-180,180)}
 ${o.path?field('color','Color',o.color,'color'):''}
 </section><div class="looks">${cardRef(o)!=null?btn('fav',(draft.favs||[]).includes(cardRef(o))?'♥ Quitar de favoritas':'♡ Favorita'):''}
 ${o.stamp?btn('caption',o.hideName?'Mostrar nombre':'Solo dibujo'):''}
 ${btn('lock',o.lock?'Desbloquear':'Bloquear')+btn('mirror','Reflejar')+btn('clone','Duplicar')+btn('delete','Eliminar')}
 ${['owner','child'].includes(role())?btn('letter','✉ Compartir en un sobre'):''}</div>`)
}
function photo(water,bucket=false){
 const f=document.createElement('input');f.type='file';f.accept='image/*'
 f.onchange=async()=>{
  try{
   if(!f.files.length)return
   const img=await createImageBitmap(f.files[0]),c=document.createElement('canvas'),scale=Math.min(1,768/Math.max(img.width,img.height))
   c.width=img.width*scale;c.height=img.height*scale
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
   const src=c.toDataURL('image/webp',.76)
   if(water){snapshot();draft.years[yr()].mark=src;repaint()}
   else if(bucket){
    const obj={photo:src,name:'Mi palomitero'}
    add({...obj,kind:'bucket',w:33})
    draft.cinema=[obj,...(draft.cinema||[])]
   }else add({photo:src,kind:'polaroid',w:40})
  }catch{alert('No se pudo leer esa foto. Prueba con un JPEG o PNG.')}
 }
 f.click()
}
const contacts=()=>['owner','child'].includes(role())
function mail(){
 if(!contacts()||previewing())return ''
 return `<article><h2>✉ Sobres sorpresa</h2>${btn('mail','Escribir a '+(user()?'Nerea':'papá'))}${(state.letters||[]).map((o,i)=>o.letter?btn('read:'+i,'💌 Abrir · '+e(o.date)):`<p>🔒 Se abre el ${e(o.date)}</p>`).join('')}</article>`
}
function compose(attachment){
 panel('Para '+(user()?'Nerea':'papá'),`<label>Dirección privada de destino<input id="dest" placeholder="Código de Ajustes → Mi álbum" value="${e(get('recipient'))}"></label>
 <label>Abrir a partir del<input type="date" id="opens" value="${day<today()?today():day}" min="${today()}"></label>
 <textarea id="message" maxlength="800" placeholder="Escribe algo bonito…"></textarea>${attachment?'<p>Adjunto · Solo el elemento seleccionado</p>':''}${btn(attachment?'send:yes':'send','Enviar sobre')}`)
}
function settingsCard(){
 return `<article><h2>Mi álbum · ${yr()}</h2><p>El papel y la tapa se pueden cambiar cada año. Solo tú ves tus notas y dibujos.</p>${btn('page','✎ Diseñar hojas')+btn('cover','Diseñar tapa')+btn('bookmarks','★ Marcapáginas')+btn('album','Recuerdos y PDF')+btn('keys','Mi álbum y códigos')}</article>`
}
function keysPanel(){
 panel('Mi álbum',`${contacts()?`<p>Tu dirección para recibir sobres de ${user()?'Nerea':'papá'}. Comparte solo esta dirección.</p><input readonly value="${e(state.address)}">${btn('copy','Copiar dirección')}`:''}
 ${user()?'<p>El ordenador y tu móvil comparten tu álbum automáticamente.</p>':`<details><summary>Clave de recuperación privada</summary><p>Guárdala en un lugar seguro antes de cambiar de teléfono. No la compartas. Permite abrir tu álbum en otro dispositivo de tu perfil.</p><input readonly value="${e(get('artKey'))}"></details><label>Recuperar otro álbum<input id="restore" type="password" autocomplete="off"></label>${btn('restore','Recuperar con clave')}`}`)
}
function album(){
 const all=items().filter(o=>!o.cover&&o.from<=yr()+'-12-31'&&o.to>=yr()+'-01-01')
 panel('Recuerdos de '+yr(),`<p>Una copia de cada adorno, nota y dibujo de tus hojas. Guarda como PDF al imprimir.</p>${btn('printArt','Imprimir álbum')}<div class="memories"></div>`)
 for(const o of all.sort((a,b)=>a.from.localeCompare(b.from))){
  const card=document.createElement('div')
  card.innerHTML=btn('goto:'+Math.max(+yr(),+o.from.slice(0,4))+(o.from.slice(0,4)<yr()?'-01-01':o.from.slice(4))+':'+(o.sheet||0),e(o.from)+(o.from===o.to?'':' → '+e(o.to)))
  if(['memo','bubble'].includes(o.kind)){const p=document.createElement('p');p.textContent=o.text;card.append(p)}
  else card.append(piece({...o,x:50,y:55,w:55,h:55,r:0},-4))
  $('.memories').append(card)
 }
}
// The board is a rigid, two-sided slab. The exposed sheet and its spine
// translate together as the book settles into the space available.
let moving=false
async function turnCover(shut){
 if(moving||closed===shut||!$('.cover'))return
 const instant=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(instant){closed=shut;render();return}
 moving=true
 const original=$('.cover')
 const motion=[]
 try{
  preparePaper()
  const front=shut?null:original
  const startRect=front?.getBoundingClientRect()
  if(shut){closed=true;render()}
  const board=front||$('.shut')
  const rect=startRect||board.getBoundingClientRect()
  closed=false
  if(shut)app.replaceChildren(original)
  else render()
  const opened=$('.opened'),bounds=opened.getBoundingClientRect()
  const wide=!!opened.querySelector('.right')
  const pivot=wide?bounds.width/2:opened.querySelector('.spread').getBoundingClientRect().left-bounds.left
  const offset=rect.left-bounds.left-pivot
  const hinge=document.createElement('div')
  hinge.className='hinge';hinge.inert=true
  Object.assign(hinge.style,{left:bounds.left+pivot+'px',top:bounds.top+'px',width:rect.width+'px',height:bounds.height+'px'})
  const lining=document.createElement('div')
  lining.className='lining'
  const reverse=opened.cloneNode(true)
  reverse.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'))
  reverse.style.width=bounds.width+'px'
  if(!wide)reverse.style.left=rect.width-pivot+'px'
  lining.append(reverse)
  hinge.append(board,lining)
  const shadow=document.createElement('div')
  shadow.className='boardShadow';shadow.style.left=pivot+'px'
  opened.append(shadow)
  app.append(hinge)
  app.inert=true
  const duration=wide?2450:2300
  const timing={duration,fill:'both',direction:shut?'reverse':'normal',easing:wide?'cubic-bezier(.4,.02,.56,.98)':'cubic-bezier(.44,.03,.66,.97)'}
  const animate=(node,frames)=>motion.push(node.animate(frames,timing))
  const depth=Math.max(rect.width*4.8,1500)
  const frame=(x,angle)=>({transform:'translateX('+x+'px) perspective('+depth+'px) rotateY('+angle+'deg)'})
  animate(hinge,[frame(offset,0),{...frame(offset*.35,wide?-97:-79),offset:wide?.54:.69},frame(0,-180)])
  // Keep the left page on the back of the cover until the last frame.
  animate(opened,[{transform:'translateX('+offset+'px)'},{transform:'translateX('+(offset*.35)+'px)',offset:wide?.54:.69},{transform:'translateX(0px)'}])
  opened.style.clipPath='inset(0 0 0 '+pivot+'px)'
  animate(shadow,[{opacity:.68},{opacity:.44,offset:.35},{opacity:.09,offset:.75},{opacity:0}])
  playPaper(duration,true)
  const finish=()=>motion.forEach(animation=>animation.finish())
  landscape.addEventListener('change',finish,{once:true})
  try{await Promise.all(motion.map(animation=>animation.finished))}
  finally{landscape.removeEventListener('change',finish)}
 }finally{
  motion.forEach(animation=>animation.cancel())
  moving=false;app.inert=false
  if(tab==='book'&&data){closed=shut;render()}
 }
}
async function action(a){
 if(previewing()||saving||loading||!data)return
 const [op,v,page]=a.split(':'),o=item()
 welcoming=false;clearTimeout(openingTimer)
 if(!available&&!['exit','open','close'].includes(op))throw Error('Actualiza la agenda antes de decorar.')
 if(op==='exit')return repaint()
 if(op==='bookmarks')return panel('Mis marcapáginas',(db.marks||[]).map(d=>btn('goto:'+d,e(d))).join('')||'Pulsa el marcapáginas junto a la fecha para guardar una fecha.')
 if(op==='sheets')return pageMenu(v)
 if(op==='more'||op==='sheet'){
  const to=Number(page)
  if(op==='sheet'&&(!Number.isInteger(to)||to<0||to>=count(v)))return
  const n=count(v)
  if(editing){
   if(v!==day||closed)return
   if(op==='more'){snapshot();draft.sheets={...draft.sheets,[v]:n+1}}
   sheets.set(v,op==='more'?n:to)
   pen='';selected=-1;return repaint()
  }
  if(op==='more'){
   await commit({...db,sheets:{...db.sheets,[v]:n+1}})
   sheets.set(v,n)
  }else sheets.set(v,to)
  repaint();return
 }
 if(op==='mark'){
  const date=v||day
  const marks=db.marks||[]
  await commit({...db,marks:marks.includes(date)?marks.filter(d=>d!==date):[date,...marks].sort()});render();return
 }
 if(op==='open'||op==='close')return turnCover(op==='close')
 if(op==='page'||op==='cover'||op==='edit'){
  editRight=op==='edit'&&v==='right'
  if(editRight)day=shift(day,1)
  closed=op==='cover'||(op==='edit'&&closed);tab='book';nowReady=false;initialize();render();if(op!=='edit'){snapshot();design()}return}
 if(op==='album')return album()
 if(op==='printArt')return window.print()
 if(op==='goto'){modal.close();tab='book';closed=false;day=v;sheets.set(v,+page||0);return load()}
 if(op==='keys'){if(!state.address)await commit(db);return keysPanel()}
 if(op==='copy'){await navigator.clipboard.writeText(state.address);return modal.querySelector('[data-art=copy]').textContent='Copiada ✓'}
 if(op==='restore'){
  const k=$('#restore').value.trim()
  if(!valid(k))throw Error('Revisa la clave')
  const result=await remote('read',{},k)
  if(!result.address)throw Error('No se ha encontrado ese álbum')
  if(confirm('¿Abrir este álbum en lugar del actual? Guarda primero tu clave actual.')){save('artKey',k);receive(result);repaint()}return
 }
 if(op==='mail'||op==='letter')return compose(op==='letter')
 if(op==='send'){
  const to=$('#dest').value.trim(),date=$('#opens').value,text=$('#message').value.trim()
  if(!/^[a-f0-9-]{36}$/.test(to)||!date||(!text&&!v))throw Error('Revisa la dirección, la fecha y el mensaje')
  if(!state.address)await commit(db)
  const part=v?{...o,from:undefined,to:undefined,cover:undefined,when:undefined}:null
  receive(await remote('send',{to,date,letter:{text,part}}));save('recipient',to);repaint();return flash('Sobre enviado')
 }
 if(op==='read'){
  const l=state.letters[v]
  panel('💌 '+l.date,`<p>${e(l.letter.text)}</p>${l.letter.part?`<div class="letterArt"></div>${btn('paste:'+v,'Añadir a mi hoja de '+day)}`:''}${btn('remove:'+v,'Eliminar sobre')}`)
  if(l.letter.part)$('.letterArt').append(piece({...l.letter.part,x:50,y:50,w:45,h:60},-4))
  return
 }
 if(op==='paste'){tab='book';closed=false;initialize();add({...state.letters[v].letter.part,cover:null,from:day,to:day,when:'all',lock:false});return}
 if(op==='remove'){if(confirm('¿Eliminar este sobre?')){receive(await remote('remove',{id:state.letters[v].id}));repaint()}return}
 if(!editing)return
 if(op==='save'||op==='cancel'){
  if(op==='save'){
   if(items().some(t=>!t.cover&&(!t.from||!t.to||t.from>t.to)))throw Error('Revisa las fechas del adorno en Capas')
   saving=true;document.body.inert=true
   try{await commit(draft)}finally{saving=false;document.body.inert=false}
  }else if(undo.length&&!confirm('¿Descartar los cambios?'))return
  if(editRight&&landscape.matches)day=shift(day,-1)
  editRight=false;editing=false;draft=null;undo=[];selected=-1;pen='';repaint();if(op==='save')flash('Álbum guardado ✓');return
 }
 if(op==='gallery'||op==='topic'){
  if(v){topic=v;q='';galleryPage=0}
  cinema=draft.cinema||[]
  if(topic==='cinema'&&window.cinemaAlbum&&user()){
   try{const local=await window.cinemaAlbum.photos();cinema=[...local,...cinema.filter(t=>!local.some(p=>p.photo===t.photo))]}catch{flash('No se pudo consultar la colección')}
  }
  return gallery()
 }
 if(op==='catalogue'){galleryPage+=+v;return results()}
 if(op==='stamp'){
  const entry=atelier.byId.get(v)
  if(entry)return pick({kind:'illustrated',stamp:v,w:31,text:entry.text})
  return
 }
 if(op==='art')return pick({kind:'illustrated',art:+v,w:31,text:scrapbook.entries[v].text})
 if(op==='bucket'){
  const obj=cinema[v]
  if(!pic(obj?.photo))return
  add({photo:obj.photo,w:33,text:obj.name,kind:'bucket'})
  draft.cinema=[obj,...(draft.cinema||[]).filter(t=>t.photo!==obj.photo)]
  return
 }
 if(op==='sticker')return pick({text:stickers[v][0],emoji:+v})
 if(op==='photo'||op==='water'||op==='bucketPhoto')return photo(op==='water',op==='bucketPhoto')
 if(op==='speech')return panel('Bocadillo','<textarea id="speech" placeholder="¿Qué quieres decir?" maxlength="160"></textarea><div class="looks">'+['Diálogo','Pensamiento','Grito','Susurro'].map((t,i)=>btn('bubble:'+i,t)).join('')+'</div>')
 if(op==='bubble'){
  const text=$('#speech').value.trim()
  if(!text)return $('#speech').focus()
  return add({kind:'bubble',text,shape:+v,w:48,r:0,font:0,color:'#302441',fill:['#fffdf4','#e0f3ff','#ffe183','#ffe5ef'][v]})
 }
 if(op==='text')return panel('Nota y estado de ánimo',`<textarea maxlength="400" placeholder="¿Cómo ha ido el día?" id="memo"></textarea><div class="looks">${['😊','🤩','🥰','😴','😢','😡','🥳'].map(m=>btn('mood:'+m,m)).join('')}</div>${btn('memo','Pegar nota')+btn('tape','Cinta de papel')+btn('clip','📎 Clip')}`)
 if(op==='mood'){$('#memo').value+=v;return}
 if(op==='memo'||op==='tape'||op==='clip')return add({kind:op==='clip'?'':op,text:op==='clip'?'📎':$('#memo').value||'♡',w:op==='clip'?12:44,font:0,color:'#302441'})
 if(op==='pen')return panel('Dibujo libre',`<input type="color" id="paint" value="${paint}"><input type="range" min="1" max="14" id="size" value="${size}">${btn('draw:ink','Bolígrafo')+btn('draw:marker','Subrayador')+btn('draw:erase','Borrar trazos')}`)
 if(op==='draw'){paint=$('#paint').value;size=+$('#size').value;pen=v;selected=-1;return repaint()}
 if(op==='stop'){pen='';return repaint()}
 if(op==='undo'){if(undo.length)draft=undo.pop();selected=-1;return repaint()}
 if(op==='layers')return layerMenu()
 if(op==='layer'){selected=+v;pen='';return repaint()}
 if(op==='order')return reorder(v)
 if(op==='props'){snapshot();return props()}
 if(op==='design'){snapshot();return design()}
 if(op==='wm'){draft.years[yr()].mark=v||'';return repaint()}
 if(op==='look'||op==='copyYear'){
  const s=draft.years[yr()]
  draft.years[yr()]=v?{...template(+v),title:s.title,subtitle:designs.includes(s.subtitle)?designs[v]:s.subtitle}:structuredClone(draft.years[+yr()-1])
  if(!v)for(const obj of draft.items.filter(t=>t.cover===String(+yr()-1)))draft.items.push({...obj,cover:yr()})
  return repaint()
 }
 if(!o)return
 if(op==='span'){
  const mon=shift(day,-((new Date(day+'T12:00:00').getDay()+6)%7))
  ;[o.from,o.to]=[[day,day],[mon,shift(mon,6)],[first(day),shift(next(day),-1)],[yr()+'-01-01',yr()+'-12-31']][v];return props()
 }
 if(op==='fav'){
  const f=draft.favs||[],ref=cardRef(o)
  draft.favs=f.includes(ref)?f.filter(n=>n!==ref):[ref,...f]
  return props()
 }
 if(op==='caption'){o.hideName=!o.hideName;return repaint()}
 if(op==='clone'){const copy={...o,lock:false};delete copy.x;delete copy.y;return add(copy)}
 if(op==='mirror'||op==='lock')o[op]=!o[op]
 if(op==='delete'){draft.items.splice(selected,1);selected=-1}
 repaint()
}

let drag,points=new Map(),busy=false
const pt=(ev,r)=>[num((ev.clientX-r.left)*100/r.width,0,100),num((ev.clientY-r.top)*100/r.height,0,100)]
function polar(a,b,r){const dx=(a[0]-b[0])*r.width,dy=(a[1]-b[1])*r.height;return [Math.hypot(dx,dy)||1,Math.atan2(dy,dx)*180/Math.PI]}
document.addEventListener('pointerdown',ev=>{
 if(!editing||saving)return
 const layer=ev.target.closest('.artwork')
 if(!layer)return
 const r=layer.getBoundingClientRect(),p=pt(ev,r),el=ev.target.closest('.decal'),i=Number(el?.dataset.i)
 if(!drag&&!pen&&(!el||i<0))return
 ev.preventDefault();layer.setPointerCapture(ev.pointerId)
 points.set(ev.pointerId,p)
 if(drag){
  if(points.size===2&&!pen&&!item().lock){drag.base={...item()};drag.polar=polar(...points.values(),r)}
  return
 }
 if(pen==='erase'){
  if(items()[i]?.path&&!items()[i].lock){snapshot();draft.items.splice(i,1);render()}
  points.clear();return
 }
 if(pen){
  const line=piece({x:50,y:50,w:100,h:100,path:'0,0',line:size*(pen==='marker'?3:1),color:paint,alpha:pen==='marker'?35:100},-3)
  layer.append(line);drag={r,el:line,line:[p]};return
 }
 selected=i;layer.querySelector('.chosen')?.classList.remove('chosen');el.classList.add('chosen')
 snapshot();drag={el,r,p,base:{...item()},resize:ev.target.tagName==='B'}
})
document.addEventListener('pointermove',ev=>{
 if(!drag||!points.has(ev.pointerId))return
 const {r,line,el,base:b,p}=drag,a=pt(ev,r);points.set(ev.pointerId,a)
 if(line){line.push(a);el.querySelector('polyline').setAttribute('points',line.map(([x,y])=>`${x*10},${y*10}`).join(' '));return}
 const o=item();if(!o||o.lock)return
 if(points.size===2||drag.resize){
  const center=[b.x,b.y],start=drag.polar||polar(p,center,r),end=points.size===2?polar(...points.values(),r):polar(a,center,r)
  o.w=num(b.w*end[0]/start[0],3,120);if(o.path)o.h=b.h*o.w/b.w
  o.r=b.r+end[1]-start[1]
 }else{o.x=num(b.x+a[0]-p[0],0,100);o.y=num(b.y+a[1]-p[1],0,100)}
 position(el,o)
})
function finish(ev){
 if(!points.has(ev.pointerId)||!drag)return
 const {line}=drag;drag=null;points.clear()
 if(line){
  if(line.length<2)return render()
  const bounds=k=>{const vals=line.map(p=>p[k]),lo=Math.min(...vals);return [lo,Math.max(1,Math.max(...vals)-lo)]}
  const [x,w]=bounds(0),[y,h]=bounds(1),mode=pen
  add({x:x+w/2,y:y+h/2,w,h,r:0,line:size*(pen==='marker'?3:1),color:paint,alpha:pen==='marker'?35:100,path:line.map(([a,b])=>Math.round((a-x)*1000/w)+','+Math.round((b-y)*1000/h)).join(' ')})
  pen=mode;selected=-1
 }
 render()
}
document.addEventListener('pointerup',finish);document.addEventListener('pointercancel',finish)
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-art]')
 if(!b||busy)return
 busy=true
 try{await action(b.dataset.art)}catch(err){if(modal.open)alert(err.message);else flash(err.message)}finally{busy=false}
})
document.addEventListener('input',ev=>{
 const t=ev.target,k=t.dataset.field
 if(t.id==='transparency'&&editing)return changeAlpha(t.value)
 if(t.id==='findArt'){q=t.value;galleryPage=0;results()}
 if(!k||!editing)return
 const o=t.closest('[data-fields=style]')?draft.years[yr()]:item()
 if(o.path&&k==='w')o.h*=+t.value/o.w
 o[k]=t.type==='checkbox'?t.checked:t.type==='range'||(t.tagName==='SELECT'&&k!=='when')?+t.value:t.value
 render()
})
document.addEventListener('click',ev=>{
 if(editing&&ev.target.closest('[data-act]')){ev.stopImmediatePropagation();flash('Guarda o cancela para salir del editor.')}
},true)
window.addEventListener('beforeunload',ev=>{if(editing&&undo.length){ev.preventDefault();ev.returnValue=true}})
function start(){closed=get('start')==='cover';if(closed||location.search.includes('studio=1'))tab='book'
 if(tab==='book'&&!closed&&get('start')!=='last'){welcoming=closed=!matchMedia('(prefers-reduced-motion: reduce)').matches}
 if(get('start')==='last'&&/^\d{4}-\d\d-\d\d$/.test(get('lastDay')))day=get('lastDay')}
return {moving:()=>moving,sync,bookView,paintPages,sheet,sheetTools,enter,bindingColor:()=>style().hide,changeBinding:async v=>{if(available&&db.years?.[yr()])await commit({...db,years:{...db.years,[yr()]:{...style(),hide:v}}})},mount,decorate,settingsCard,mail,start,editing:()=>editing,closed:()=>closed,reset:()=>{closed=false;welcoming=false;clearTimeout(openingTimer)},
 tools,close:()=>previewing()?'':btn('close',icon('book')+'Cerrar libro')}

})()
