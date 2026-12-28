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
let db={},state={},available=false,editing=false,closed=false,selected=-1,pen='',undo=[],draft,topic='welcome',q='',size=4,paint='#a93660',saving=false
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
 await inurri.ready
 refreshArt()
 if(editing)return
 try{receive(await remote('read'))}catch{available=false;db={};state={};flash('No se pudo cargar la decoración. Pulsa ↻ para reintentar.')}
}
async function commit(content){receive(await remote('save',{content,revision:state.revision||0}))}
function initialize(){
 draft=structuredClone(db);draft.items??=[];draft.years??={};draft.years[yr()]=style();editing=true;selected=-1;undo=[];redo=[];pen=''
}
function snapshot(){redo=[];undo.push(structuredClone(draft));if(undo.length>24)undo.shift()}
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
function monthSticker(d){
 if(previewing())return ''
 const o=items().findLast(t=>t.inurri&&inurri.assets.has(t.inurri)&&matches(t,d,false,true))
 const s=o&&inurri.assets.get(o.inurri)
 return s?'<img class="monthArt" src="'+s.thumb+'" alt="'+e(s.name)+'">':''
}
function matches(o,d,front,anySheet=false){
 if(front)return o.cover===d.slice(0,4)
 if(!anySheet&&(o.sheet||0)!==sheet(d))return false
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
 if(o.inurri)return inurri.assets.get(o.inurri)?.name||'Pegatina local'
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

 el.dataset.finish=Math.max(0,Math.min(16,Number(o.finish)||0))
 el.classList.toggle('pinned',!!o.lock)
 if(o.inurri){
  const s=inurri.assets.get(o.inurri)
  if(s){const img=new Image();img.src=s.image;img.alt=s.name;img.draggable=false;inner.append(img)}
  else{inner.textContent='◇';inner.title='Instala la colección en Ajustes'}
 }else if(o.magicId&&fiesta.byId.has(o.magicId)){
  inner.innerHTML=fiesta.svg(fiesta.byId.get(o.magicId))
 }else if(o.postal&&Object.hasOwn(postales,o.postal)){
  const img=new Image();img.src='../iruna/'+o.postal+'.jpg';img.alt=postales[o.postal][0];img.draggable=false
  inner.append(img)
  if(!o.hideName){const cap=document.createElement('small');cap.textContent=o.text;inner.append(cap)}
 }else if(art&&o.magic&&fiesta.adaptable.has(art.group)){
  inner.innerHTML=fiesta.adapt(art,!!o.hideName)
 }else if(art){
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
 if(o.photo&&o.text&&['polaroid','cutPhoto'].includes(o.kind)){const caption=document.createElement('small');caption.textContent=o.text;inner.append(caption)}
 if(o.kind==='bubble'){
  el.dataset.shape=+o.shape||0
  el.style.setProperty('--bubble',color(o.fill,'#fffdf4'))
 }
 el.append(inner)
 if(editing&&i!==selected&&o.bundle&&o.bundle===item()?.bundle)el.classList.add('pileChosen')
 if(i===selected&&editing&&!o.lock){const grip=document.createElement('b');grip.textContent='↘';el.append(grip)}
 position(el,o);if(i>=0||i===-5)fiesta.bind(el,o);return el
}
function position(el,o){
 Object.assign(el.style,{left:o.x+'%',top:o.y+'%',width:o.w+'%',height:o.path?o.h+'%':'auto',transform:`translate(-50%,-50%) rotate(${+o.r||0}deg)`})
 el.firstChild.style.opacity=(o.alpha??100)/100
 el.firstChild.style.transform=o.mirror?'scaleX(-1)':''
}
function decorate(root,d,front=false){
 const s=style(d),layer=root.querySelector('.artwork')
 if(!previewing()&&!front){const theme=current().themes?.findLast(t=>t.from<=d&&d<=t.to&&t.sheet===sheet(d));if(theme){s.rule=theme.rule;s.paper=theme.paper}}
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

function tool(action,glyph,title,label=title,extra=''){
 return `<button type="button" class="kitBtn" title="${e(title)}" aria-label="${e(title)}" data-art="${e(action)}" ${extra}>${toolIcon(glyph)}${label?`<span>${e(label)}</span>`:''}</button>`
}
function toolbar(){
 const obj=item()
 let primary=tool('gallery','Sticker','Pegatinas')+tool('photo','Camera','Foto')+tool('text','Type','Escribir')+tool('speech','MessageCircle','Bocadillo')+tool('pen','Brush','Dibujar')+tool('design','Palette',closed?'Tapa':'Papel')+tool('layers','Layers','Capas')+(closed?'':sheetTools(day))
 if(pen)primary=tool('stop','Check','Terminar trazo','Terminar')+tool('pen','PenLine','Trazo')+primary
 if(obj)primary=tool('props','SlidersHorizontal','Ajustar')+tool('motion','Sparkles','Animación','Animar')+tool('layers','Layers','Capas')+tool('clone','Copy','Duplicar')+tool('rotate','RotateCw','Girar 15 grados','Girar')+primary.replace(tool('layers','Layers','Capas'),'')
 const q=obj?`<div class="quickTools">${tool('deselect','ArrowLeft','Salir de selección','')}${layerBar()}${tool('removeItem','Trash2','Eliminar pegatina','Eliminar',obj.lock?'disabled':'')}</div>`:''
 return `${q}<div class="artbar kitBar"><div class="rail">${primary}</div><div class="kitEnd">${tool('moreTools','Ellipsis','Más opciones','Más')}${tool('undo','Undo2','Deshacer','',!undo.length?'disabled':'')}${tool('redo','Redo2','Rehacer','',!redo.length?'disabled':'')}${tool('cancel','X','Cancelar','')}${tool('save','Check','Guardar','')}</div></div>`
}
function moreTools(){
 panel('Herramientas',`<div class="toolGrid">${tool('gallery','Sticker','Pegatinas')+tool('topic:live','Sparkles','Animadas')+tool('topic:local','MapPin','Pamplona')+tool('topic:mine','FolderHeart','Mis creaciones')+tool('photo','ImagePlus','Foto')+tool('text','Type','Escribir')+tool('speech','MessageCircle','Bocadillo')+tool('pen','Brush','Dibujar')+tool('design','Palette',closed?'Tapa':'Papel')+tool('templates','SwatchBook','Plantillas')+tool('layers','Layers','Capas')+tool('group','Shapes','Agrupar')+tool('pasteCopy','Copy','Pegar','Pegar',clipboard.length?'':'disabled')+tool('prefs','Settings','Movimiento')+tool('export','ImagePlus','Exportar')+tool('magnify','ZoomIn','Lupa')+tool('present','Expand','Presentación')+tool('credits','Camera','Créditos')+(closed?'':tool('sheets:'+day,'NotebookPen','Hojas del día'))}</div>`)
}
function erase(){
 if(!item()||item().lock)return
 snapshot()
 const gone=members(item()).filter(part=>!part.lock)
 draft.items=draft.items.filter(o=>!gone.includes(o));selected=-1;repaint()
 const snack=document.createElement('div')
 snack.className='undoToast';snack.innerHTML='Eliminado '+btn('undo','Deshacer')
 $('.cover').append(snack)
 setTimeout(()=>snack.remove(),4400)
}
let redo=[],clipboard=[],routeMode=false,zooming=false
const members=o=>o?.bundle?items().filter(x=>x.bundle===o.bundle&&matches(x,day,closed)):[o].filter(Boolean)
function motionPanel(){
 const o=item()
 const can=fiesta.adaptable.has(atelier.byId.get(o.stamp)?.group)
 const allow=!['famous','arts','history','champions','tv','cinemaArt'].includes(atelier.byId.get(o.stamp)?.group)
 const toggle=(k,t)=>`<label class="tick"><input type="checkbox" data-field="${k}" ${o[k]?'checked':''}>${t}</label>`
 panel('Movimiento',`<div class="demoMotion"></div><section data-fields="item" class="motionPanel">
 ${can?toggle('magic','Animación del dibujo'):''}
 ${allow?select('fx','Efecto extra',['Sin efecto','Flotar','Balanceo','Latido','Saltar','Girar','Aparecer'],o.fx||0):''}
 ${select('play','Reproducción',['Al abrir la hoja','Al tocar','Imagen fija'],o.play||0)}
 ${select('chime','Sonido al iniciar',['Silencio','Burbuja','Campanillas','Tambor'],o.chime||0)}
 ${range('speed','Velocidad (%)',o.speed||100,25,250)+range('delay','Retardo (s)',o.delay||0,0,20)}
 ${range('loops','Repeticiones',o.loops||0,0,20)}${toggle('reverse','Sentido inverso')}
 ${['memo','bubble','tape'].includes(o.kind)?toggle('writing','Escritura animada'):''}
 ${o.route?range('travel','Duración de la ruta (s)',o.travel||6,2,30)+toggle('returnTrip','Ida y vuelta'):''}
 </section><div class="looks">${allow?btn('trace',toolIcon('Route')+(o.route?'Redibujar recorrido':'Dibujar recorrido')):''}${o.route?btn('untrace','Quitar recorrido'):''}${btn('prefs','Preferencias de movimiento')}</div><small>Las rutas se reproducen al salir del editor. Con 0 repeticiones se repite siempre, o una vez al tocar. El sonido se activa en Preferencias.</small>`)
 refreshDemo()
}
function refreshDemo(){
 const el=$('.demoMotion')
 if(!el||!modal.open||!item())return
 el.replaceChildren(piece({...item(),play:item().play===2?2:0,loops:0,delay:0,route:null,chime:0,x:50,y:50,w:27,h:65,r:0},-5));fiesta.sweep()
}
function preferences(){
 const cfg=fiesta.prefs()
 const toggles=[['stop','Pausar todas las animaciones'],['eco','Movimiento suave y ahorro de batería'],['sound','Sonidos al reproducir'],['night','Luz cálida de lectura']]
 panel('Preferencias del taller',`<div class="prefs">${toggles.map(([k,t])=>`<label><input data-pref="${k}" type="checkbox" ${cfg[k]?'checked':''}>${t}</label>`).join('')}</div><p>Se guardan en este dispositivo. La agenda respeta la opción de reducir movimiento del teléfono.</p>`)
}
function trace(){
 routeMode=true;pen='';modal.close()
 const layer=$('.editing .decal.chosen')?.closest('.artwork')
 if(!layer){routeMode=false;return}
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none')
 svg.classList.add('traceMap')
 svg.innerHTML='<polyline fill="none" stroke="#d5415d" stroke-width="6" stroke-dasharray="9 6" stroke-linecap="round"/>'
 layer.append(svg)
 const area=layer.getBoundingClientRect(),points=[[item().x,item().y]]
 const hint=document.createElement('div');hint.className='traceHint';hint.innerHTML='Dibuja el camino con el dedo '+btn('stopTrace','Cancelar')
 $('.cover').append(hint)
 let start=false
 const sample=ev=>{
  if(!start)return
  const p=pt(ev,area).map(n=>Math.round(n*10)/10),last=points.at(-1)
  if(Math.hypot(p[0]-last[0],p[1]-last[1])<1.3)return
  if(points.length>=195)points.splice(1,points.length-1,...points.slice(1).filter((_,i)=>i%2===0))
  points.push(p);svg.firstChild.setAttribute('points',points.map(([x,y])=>x*10+','+y*10).join(' '))
 }
 svg.onpointerdown=ev=>{ev.stopPropagation();start=true;svg.setPointerCapture(ev.pointerId);sample(ev)}
 svg.onpointermove=sample
 svg.onpointerup=ev=>{if(!start)return;sample(ev);start=false;routeMode=false;if(points.length>1){snapshot();item().route=points}render()}
 svg.onpointercancel=()=>{start=false;routeMode=false;render()}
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
 document.body.classList.toggle('warmAgenda',!!fiesta.prefs().night)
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
  const bar=$('.artbar .rail')
  bar.scrollLeft=0
 }
}
function panel(name,html){
 modal.className='artpanel'
 modal.innerHTML=`<div class="arttop"><h2>${e(name)}</h2>${btn('exit','Listo ✓')}</div>`+html
 if(!modal.open)modal.showModal()
 updateRanges();fiesta.sweep()
}
function updateRanges(){
 for(const input of modal.querySelectorAll('input[type=range][data-field]')){
  let out=input.parentNode.querySelector('output')
  if(!out){out=document.createElement('output');input.before(out)}
  out.textContent=input.value
 }
}
function repaint(){modal.close();render()}
function add(o){
 snapshot()
 const visible=items().filter(t=>matches(t,day,closed))
 const choices=[[50,50],[77,74],[23,27],[77,27],[23,74],[50,73],[50,28]]
 if(o.inurri&&!closed)choices.unshift([77,73])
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


const clean=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const cardRef=o=>o.inurri?'inurri:'+o.inurri:o.magicId?'magic:'+o.magicId:o.postal?'postal:'+o.postal:o.stamp?(o.magic?'dance:':'stamp:')+o.stamp:Number.isInteger(o.art)?'art:'+o.art:o.emoji
function pick(o){
 const ref=cardRef(o)
 add({...o,finish:galleryStyle})
 draft.recent=[ref,...(draft.recent||[]).filter(n=>n!==ref)].slice(0,48)
 if(multi){
  gallery();$('.tiles').scrollTop=restTop
  $('#groupName').textContent='Añadida ✓'
 }
}
let galleryPage=0,multi=false,restTop=0,galleryStyle=0,compact=0,swatch=''
const finishes=['Original','Vintage','Garabato','Acuarela','Neón','Holográfico','Purpurina','Vinilo','Bordado','Relieve','Cristal','Dorado','Cromo','Papel','Troquelado','Esquina doblada','Tinta azul']
const sections=[
 ['Mi taller',[['welcome','Destacadas'],['all','Todas las pegatinas'],['live','Todas las animadas'],['local','Pamplona e Iruña'],['postal','Postales reales'],['mine','Mis creaciones'],['pics','Mis fotos'],['f','Favoritas'],['r','Recientes'],['cinema','Mis palomiteros']]],
 ['Con movimiento',[...fiesta.groups,...atelier.packs.filter(p=>fiesta.adaptable.has(p.id)).map(p=>['live-'+p.id,p.name+' · '+p.count])]],
 ['Colecciones',atelier.packs.map(p=>[p.id,p.name+' · '+p.count])],
 ['Ilustraciones',scrapbook.packs.map(([name],i)=>['art'+i,name])],
 ['Emojis',kinds.flatMap((k,i)=>k?[[String(i),k]]:[])]
]
const shortcuts=[['all','Todas'],['welcome','Para ti'],['live','▷ Animadas'],['local','Pamplona'],['rojillo','Osasuna'],['fiesta','San Fermín'],['comparsa','Comparsa'],['postal','Postales'],['f','♥ Favoritas'],['r','Recientes'],['mine','Mis creaciones'],['pics','Mis fotos'],['dogs','Perros'],['cats','Gatos'],['tv','Series'],['cinema','Palomiteros'],['cars','Coches'],['world','Ciudades'],['rides','Atracciones'],['famous','Famosos']]
const animated=[
 ...fiesta.entries.map(s=>({ref:'magic:'+s.id,topic:s.topic,name:s.name,search:s.search,magicId:s.id})),
 ...atelier.entries.filter(s=>fiesta.adaptable.has(s.group)).map(s=>({ref:'dance:'+s.id,topic:'live-'+s.group,name:s.text,search:s.search,art:s}))
].map(s=>({...s,animated:true,search:s.search+' animado animada movimiento'}))
const cityPhotos=Object.entries(postales).map(([id,[name]])=>({ref:'postal:'+id,topic:'postal',name,search:clean(name+' pamplona iruña navarra foto postal '+(['4','75'].includes(id)?'osasuna':'')+(['5','70','72','77','89'].includes(id)?' san fermín fiestas':'')),postal:id}))
const catalogue=[
 ...atelier.entries.map(s=>({ref:'stamp:'+s.id,topic:s.group,name:s.text,search:s.search,art:s})),
 ...scrapbook.entries.map((s,i)=>({ref:'art:'+i,topic:'art'+s.group,name:s.text,search:clean(s.name+' '+s.text),art:s})),
 ...animated,...cityPhotos,
 ...stickers.map(([emoji,name,group,tags],i)=>({ref:i,topic:String(group),name,search:clean([name,emoji,tags].join(' ')),emoji}))
]
const byRef=new Map(catalogue.map(s=>[s.ref,s]))
let artGroup='',replacing=null,facets={}
const groupNames=new Map(sections.flatMap(([,a])=>a))
for(const s of catalogue){
 const category=String(groupNames.get(s.topic)||s.topic).replace(/ · \d+$/,'')
 const technique=s.emoji?'Emoji':s.postal?'Postal':s.magicId?'Animación original':s.animated?'Ilustración animada':String(s.topic).startsWith('art')?'Ilustración':'Colección'
 Object.assign(s,stickerIndex.describe({...s,category,technique}))
}
const privateTopic=()=>topic==='retro'||topic==='real'
function refreshArt(){
 for(const s of inurri.assets.values()){
  const ref='inurri:'+s.id,entry={ref,...stickerIndex.local(s),topic:s.style,group:s.group,name:s.name,search:clean([s.name,s.group,s.tags].join(' ')),photo:s.thumb}
  if(byRef.has(ref))Object.assign(byRef.get(ref),entry)
  else{catalogue.push(entry);byRef.set(ref,entry)}
 }
}
function importBox(){
 return '<label class="importArt">Instalar o ampliar colección<input type="file" id="importArt" accept=".json,application/json"></label><p role="status" id="artStatus">Elige una colección .json de Descargas. Las imágenes se guardan en este dispositivo.</p>'
}
document.addEventListener('change',async ev=>{
 const t=ev.target
 if(t.id==='artGroup'&&!editing)return
 if(t.id==='artGroup'){artGroup=t.value;galleryPage=0;results()}
 if(t.id!=='importArt'||!t.files.length)return
 const status=$('#artStatus');t.disabled=true;status.textContent='Instalando…'
 try{
  await inurri.install(t.files[0]);refreshArt()
  status.textContent=inurri.assets.size+' pegatinas instaladas. Abre la agenda y entra en Pegatinas.'
  if(t.isConnected&&editing&&modal.classList.contains('workshop'))gallery()
 }catch{status.textContent='No se pudo instalar. Comprueba el archivo y el espacio disponible.'}
 finally{t.disabled=false;t.value=''}
})
const featured=['magic:fireworks0','magic:balloon3','magic:plane0','magic:luxe.helium2','magic:pets.dog1','magic:luxe.guirnalda','magic:iruna.ayto','magic:fiesta.giant','magic:rojillo.campo','magic:fun2','dance:dogs.111','dance:cats.73','magic:gift3','magic:wheel2','magic:pop8','magic:fairy6','magic:heart0','magic:music3','magic:flower2','magic:butterfly2','magic:rocket4','magic:rain1','magic:lights0','magic:orbit1','magic:disco5','magic:candle0','magic:confetti2'].map(k=>byRef.get(k)).filter(Boolean)
const localTopics=['iruna','fiesta','comparsa','rojillo','navarra','live-navarra','postal']
let listed=[]
function gallery(){
 const family=catalogue.find(s=>s.family)?.family
 const portraits=family?[['portraits',family]]:[]
 const options=[...sections,...(family?[['Álbum privado',portraits]]:[]),['Mis carpetas',(draft.folders||[]).map((f,i)=>['custom'+i,f.name])]].map(([name,group])=>`<optgroup label="${name}">${group.map(([id,text])=>`<option value="${id}" ${id===topic?'selected':''}>${e(text)}</option>`).join('')}</optgroup>`).join('')
 panel(replacing?'Cambiar pegatina':'El taller de Nerea',`<div class="finder ${privateTopic()?'isPack':''}">
 <div class="artFamilies">${[['welcome','Taller'],['retro','Ilustraciones'],['real','Fotografías']].filter(([id])=>!replacing||id!=='welcome').map(([id,title])=>'<button data-art="topic:'+id+'" aria-pressed="'+(privateTopic()?topic===id:id==='welcome')+'">'+title+'</button>').join('')}</div>
 ${privateTopic()?'<div class="privatePacks"><select id="artGroup" aria-label="Tema"><option value="">Todo</option>'+[...new Set(catalogue.filter(s=>s.topic===topic).map(s=>s.group))].sort((a,b)=>a.localeCompare(b,'es')).map(g=>'<option '+(artGroup===g?'selected':'')+'>'+e(g)+'</option>').join('')+'</select>'+btn('topic:f','♥ Favoritas')+btn('topic:r','Recientes')+'</div>':''}
 <input id="findArt" type="search" autocomplete="off" placeholder="Buscar… beso, cole, música" aria-label="Buscar pegatinas" value="${e(q)}">
 <div class="artFacets"></div>
  <select aria-label="Colección" id="collections">${options}</select>
 <div class="packs">${[...portraits,...shortcuts].map(([id,t])=>btn('topic:'+id,e(t))).join('')}</div>
 <div class="kitOptions"><select id="finishGallery" aria-label="Acabado de la pegatina">${list(finishes,galleryStyle)}</select>
 <select id="colourFilter" aria-label="Filtrar por color">${[['','Color'],['rojo','Rojo'],['oro','Oro'],['rosa','Rosa'],['verde','Verde'],['azul','Azul'],['violeta','Violeta']].map(([key,title])=>'<option value="'+key+'" '+(key===swatch?'selected':'')+'>'+title+'</option>').join('')}</select>
 <button data-art="dense" title="Tamaño de las miniaturas" aria-label="Tamaño de las miniaturas">${toolIcon('Grid2X2')}</button>
 <button data-art="random" title="Una al azar" aria-label="Una al azar">${toolIcon('Dices')}</button>
 <button data-art="multi" aria-pressed="${multi}" title="Añadir varias sin cerrar el taller">Varias${multi?' ✓':''}</button></div>
 <div class="cataloguePager"><span id="groupName" role="status"></span><div id="pager"></div></div></div>
 <div class="tileInfo"></div><div class="tiles"></div>`)
 modal.classList.add('gallery','workshop')
 stickerIndex.controls(modal.querySelector('.artFacets'),privateTopic()?catalogue.filter(s=>s.topic===topic):catalogue,facets,clear=>{
  if(clear){facets={};q='';swatch='';artGroup='';galleryPage=0;if(!replacing)topic='all';return gallery()}
  if(topic==='welcome'){topic='all';$('#collections').value=topic}
  galleryPage=0;results()
 })
 if(privateTopic()){
  $('#finishGallery').classList.add('packFinish')
  if(replacing){modal.querySelector('.kitOptions').hidden=true;modal.querySelector('.privatePacks').classList.add('swapping')}
  if(!inurri.assets.size){$('.finder').classList.add('notInstalled');$('.tiles').innerHTML='<div class="packUpload">'+importBox()+'</div>';listed=[];return}
 }
 results()
 const chosen=$('.packs button[aria-pressed=true]')
 if(chosen)chosen.parentNode.scrollLeft=Math.max(0,chosen.offsetLeft-chosen.parentNode.offsetLeft-90)
}
function renderCard(s){
 const label=e(s.name)
 const fav=(draft.favs||[]).includes(s.ref)?'<i aria-hidden="true">♥</i>':''
 if(s.emoji)return `<button data-art="sticker:${s.ref}" title="${label}" aria-label="${label}">${s.emoji}${fav}</button>`
 let content
 if(s.magicId)content=fiesta.svg(fiesta.byId.get(s.magicId))
 else if(s.animated&&!s.photo)content=fiesta.adapt(s.art,false)
 else if(s.creation)content='<span class="miniCreation"></span>'
 else content=`<img loading="lazy" src="${s.art?s.art.src:s.postal?'../iruna/'+s.postal+'.jpg':s.photo}" alt="${label}">`
 return `<button class="illustration" data-art="${e(s.ref)}" title="${label}" aria-label="${label}${s.animated?' · Animada':''}"><span class="miniArt" data-finish="${galleryStyle}">${content}</span>${s.animated||s.photo||s.postal||s.creation?`<small>${s.animated?'▷ ':''}${label}</small>`:''}${fav}</button>`
}
function results(){
 const query=clean(q.trim()),words=stickerIndex.wordsOf(query)
 const photos=cinema.map(({name,photo},i)=>({ref:'bucket:'+i,topic:'cinema',search:clean('palomitero '+name),name,photo:pic(photo)}))
 const saved=topic==='f'?draft.favs:topic==='r'?draft.recent:null
 const projects=(draft.projects||[]).map((obj,i)=>({name:obj.name,ref:'reuse:'+i,topic:obj.parts.some(x=>x.photo)?'pics':'mine',search:clean(obj.name),creation:obj}))
 const filtering=Object.values(facets).some(Boolean)
 for(const s of [...photos,...projects])Object.assign(s,stickerIndex.describe({...s,category:s.creation?'Creaciones':'Palomiteros',technique:s.creation?'Creación':'Fotografía'}))
 const pool=[...photos,...projects,...catalogue]
 const candidates=privateTopic()?catalogue.filter(s=>s.topic===topic&&(!artGroup||s.group===artGroup)):
   topic.startsWith('custom')?(draft.folders?.[+topic.slice(6)]?.refs||[]).map(k=>byRef.get(k)).filter(Boolean):topic==='cinema'?photos:topic==='f'||topic==='r'?(saved||[]).map(k=>byRef.get(k)).filter(Boolean):
   topic==='portraits'?catalogue.filter(s=>s.family):
   topic==='all'||topic==='welcome'&&(query||filtering)?pool:
   topic==='welcome'?featured:topic==='live'?catalogue.filter(s=>s.animated):topic==='local'?catalogue.filter(s=>localTopics.includes(s.topic)).sort((a,b)=>localTopics.indexOf(a.topic)-localTopics.indexOf(b.topic)):
   topic==='mine'?projects:topic==='pics'?projects.filter(s=>s.topic==='pics'):catalogue.filter(s=>s.topic===topic)
 const matchesList=stickerIndex.find(candidates,facets,words)
 const data=swatch&&!privateTopic()?matchesList.filter(s=>hasShade(s,swatch)):matchesList
 for(const b of document.querySelectorAll('.packs button'))b.setAttribute('aria-pressed',String(!query&&b.dataset.art==='topic:'+topic))
 listed=data
 const take=36,total=data.length,last=Math.max(0,Math.ceil(total/take)-1)
 galleryPage=Math.min(last,Math.max(0,galleryPage))
 const start=galleryPage*take
 $('#groupName').textContent=(query?'Resultados · ':'')+(last?`${start+1}–${Math.min(start+take,total)} de `:'')+new Intl.NumberFormat('es-ES',{useGrouping:'always'}).format(total)+(topic==='welcome'&&!query&&!filtering?' favoritas del taller':'')
 $('#pager').innerHTML=last?`<button data-art="catalogue:-1" aria-label="Anteriores" ${!galleryPage?'disabled':''}>‹</button><span>${galleryPage+1} / ${last+1}</span><button data-art="catalogue:1" aria-label="Siguientes" ${galleryPage===last?'disabled':''}>›</button>`:''
 const tiles=$('.tiles'),page=data.slice(start,start+take)
 $('.tileInfo').innerHTML=topic==='cinema'?btn('bucketPhoto','＋ Foto de palomitero'):topic==='pics'?btn('photo','＋ Crear con una foto'):topic==='mine'?btn('manage','Organizar creaciones'):page.some(s=>s.postal)?btn('credits','Autoría y licencias · Wikimedia Commons'):''
 tiles.dataset.size=compact
 tiles.innerHTML=page.map(renderCard).join('')||'<p>'+(query||filtering?'Prueba a limpiar los filtros o busca otro nombre.':topic==='cinema'?'Sube tu foto aquí o abre Decorar mi agenda desde Sarriguren Center para usar las fotos de Cine.':topic==='f'?'Elige una pegatina en la hoja y pulsa Ajustar → Favorita.':topic==='mine'||topic==='pics'?'Selecciona una pegatina o una foto en la hoja y pulsa Ajustar → Guardar creación.':'Cuando uses una pegatina la verás aquí.')+'</p>'
 fiesta.sweep()
 ;[...tiles.children].forEach((el,i)=>{
  const s=page[i]
  if(s?.animated&&!s.photo)fiesta.bind(el,{magic:true},true)
  if(s?.creation){
   const part=s.creation.parts[0]
   el.querySelector('.miniCreation').append(piece({...part,x:50,y:50,w:85,h:60},-4))
  }
 })
 tiles.scrollTop=0;modal.scrollTop=0
}
function credits(){
 panel('Postales de Pamplona',btn('gallery','Volver al taller')+'<p>Fotografías de Wikimedia Commons. Las miniaturas se guardan sin modificar. El marco y el acabado se aplican al mostrarlas. Cada foto conserva la licencia indicada.</p>'+Object.values(postales).map(([name,file,author,license,url,link])=>`<p><b>${e(name)}</b> · <a target="_blank" rel="noopener noreferrer" href="${e(link)}">${e(file)}</a><br>${e(author)} · ${url?`<a target="_blank" rel="noopener noreferrer" href="${e(url)}">${e(license)}</a>`:e(license)}</p>`).join(''))
}

function copyParts(parts){
 return structuredClone(parts.map(({bundle,from,to,cover,sheet,when,...part})=>({...part,lock:false})))
}
function insertParts(parts,nudge=0){
 if(!parts?.length)return
 snapshot()
 const bundle=parts.length>1?crypto.randomUUID():undefined
 for(const part of copyParts(parts)){
  selected=draft.items.push({...part,x:num(part.x+nudge,3,97),y:num(part.y+nudge,3,97),bundle,from:day,to:day,cover:closed?yr():null,sheet:closed?0:sheet(day)})-1
 }
 pen='';repaint()
}
function groupPanel(){
 const rows=pile().reverse().filter(Boolean)
 panel('Combinar pegatinas',`<p>Marca las que quieras mover juntas. También puedes alinear las seleccionadas.</p>
 <div class="groupItems">${rows.map(o=>`<label class="groupChoice"><input type="checkbox" value="${items().indexOf(o)}" ${members(item()).includes(o)?'checked':''} ${o.lock?'disabled':''}><span></span>${e(layerName(o))}${o.lock?' · Bloqueada':''}</label>`).join('')}</div>
 <div class="looks">${btn('combine','Agrupar')+btn('split','Desagrupar')+btn('arrange:x','Centrar en columna')+btn('arrange:y','Centrar en fila')+btn('spread:x','Repartir en horizontal')+btn('spread:y','Repartir en vertical')}</div>`)
 for(const l of modal.querySelectorAll('.groupChoice')){
  l.querySelector('span').append(piece({...items()[l.firstChild.value],x:50,y:50,w:84,h:84},-4))
 }
}
function arrange(op,v){
 const rows=[...modal.querySelectorAll('.groupItems input:checked:not(:disabled)')].map(t=>items()[t.value])
 if(rows.length<(op==='split'?1:2))throw Error('Selecciona los elementos que quieres modificar.')
 snapshot()
 if(op==='combine'||op==='split'){
  const id=op==='combine'?crypto.randomUUID():null
  for(const part of rows)part.bundle=id
 }else{
  rows.sort((a,b)=>a[v]-b[v])
  const lo=rows[0][v],hi=rows.at(-1)[v]
  rows.forEach((part,i)=>part[v]=op==='spread'?lo+i*(hi-lo)/(rows.length-1):(lo+hi)/2)
 }
 selected=items().indexOf(rows[0]);repaint()
}
function reshape(others,initial,obj,r){
 const v=(obj.r-initial.r)*Math.PI/180,k=obj.w/initial.w
 for(const {part,base,element} of others){
  const dx=(base.x-initial.x)*r.width,dy=(base.y-initial.y)*r.height
  part.x=num(obj.x+k*(dx*Math.cos(v)-dy*Math.sin(v))/r.width,0,100)
  part.y=num(obj.y+k*(dx*Math.sin(v)+dy*Math.cos(v))/r.height,0,100)
  part.w=num(base.w*k,3,120);part.r=base.r+obj.r-initial.r
  if(part.path)part.h=base.h*k
  if(element)position(element,part)
 }
}
function partners(obj){
 return members(obj).filter(x=>x!==obj&&!x.lock).map(part=>({part,base:{...part},element:$('.editing .artwork .decal[data-i="'+items().indexOf(part)+'"]')}))
}
const templates=[
 ['Cine con papi','#fff1ce',2,'pop8','magic:lights0','magic:plane3'],
 ['Noche de estrellas','#e8e7ff',5,'orbit7','magic:rocket4','magic:disco5'],
 ['San Fermín','#fff8ee',0,'fiesta.panuelo','magic:fiesta.giant','magic:fiesta.cohete'],
 ['Aúpa Osasuna','#fff0e7',4,'rojillo.campo','magic:rojillo.bufanda','magic:rojillo.ball'],
 ['Día de cumple','#ffecf6',5,'candle0','magic:gift3','magic:balloon2'],
 ['Verano en Oropesa','#dff7f9',0,'plane1','stamp:iberia.oropesa-del-mar','magic:balloon3'],
 ['Italia','#fbf3de',1,'plane5','stamp:world.roma','stamp:world.venecia'],
 ['Parque Warner','#fff3c9',8,'wheel0','stamp:parks.parque-warner','magic:pop8'],
 ['Rosa pastel','#ffedf5',5,'heart6','magic:flower6','magic:butterfly6'],
 ['Primavera japonesa','#fff5f5',1,'iruna.yama','magic:flower0','magic:butterfly2'],
 ['Navidad','#edf8ed',4,'fairy8','magic:gift8','magic:lights5'],
 ['Halloween','#ffe3cc',3,'fun4','magic:fun7','magic:disco4'],
 ['Rock y música','#f0e2ff',8,'music7','magic:disco0','magic:lights7'],
 ['Vuelta al cole','#f9f6ec',2,'rain3','stamp:school.dominicas','stamp:school.apuntes'],
 ['Exámenes','#f9fbde',4,'flower5','stamp:school.examen','stamp:school.sobresaliente'],
 ['Vintage','#f0dfc0',1,'iruna.quiosco','postal:1','postal:51'],
 ['Tarde de cómic','#ffeccf',5,'fun1','magic:lights4','magic:rocket3'],
 ['Mis recuerdos','#fdf7e6',0,'heart0','postal:55','postal:58']
]
function templateMenu(){
 panel('Páginas decoradas',`<div class="templateGrid">${templates.map(([name,paper,,id],i)=>`<button data-art="tpl:${i}">${fiesta.svg(fiesta.byId.get(id))}${e(name)}</button>`).join('')}</div>`)
 ;[...modal.querySelectorAll('.templateGrid button')].forEach((el,i)=>el.style.background=templates[i][1])
}
function templateDetails(i){
 const [name,,,id]=templates[i]
 panel(name,`<div class="templateCover">${fiesta.svg(fiesta.byId.get(id))}</div>`+(closed?'La decoración se añadirá a la portada.':`<label>Aplicar a<select id="templatePeriod"><option>Esta hoja</option><option>Este mes</option><option>Todo el año</option><option>Entre fechas</option></select></label><div id="tplDates" hidden><label>Desde<input id="tplFrom" type="date" value="${day}"></label><label>Hasta<input id="tplTo" type="date" value="${day}"></label></div>`)+`<p>Se añaden tres adornos y se conserva lo que ya hay en la página.</p>${btn('useTemplate:'+i,'Aplicar plantilla')}`)
 if(!closed)$('#templatePeriod').onchange=()=>{$('#tplDates').hidden=$('#templatePeriod').selectedIndex!==3}
}
function applyTemplate(i){
 const [name,paper,rule,firstArt,...objects]=templates[i]
 const [from,to]=closed?[day,day]:[[day,day],[first(day),shift(next(day),-1)],[yr()+'-01-01',yr()+'-12-31'],[$('#tplFrom').value,$('#tplTo').value]][$('#templatePeriod').selectedIndex]
 if(!from||!to||from>to)throw Error('Revisa el periodo.')
 snapshot()
 if(!closed)(draft.themes??=[]).push({from,to,paper,rule,sheet:sheet(day)})
 const position=[[83,79,25],[16,85,19],[85,14,16]]
 ;['magic:'+firstArt,...objects].forEach((key,j)=>{
  const s=byRef.get(key)
  if(!s)return
  const [x,y,w]=position[j]
  draft.items.push({kind:s.postal?'postcard':'illustrated',magicId:s.magicId,magic:s.animated,postal:s.postal,stamp:s.art?.id,text:s.name,w,x,y,r:0,finish:name==='Vintage'?1:0,behind:true,alpha:closed?100:75,cover:closed?yr():null,sheet:closed?0:sheet(day),from,to})
 })
 selected=-1;repaint()
}
function activePage(){return closed?$('.cover .front'):[...document.querySelectorAll('.cover .leaf')].find(el=>el.dataset.date===day)}
function showPage(lens){
 panel(lens?'Lupa de precisión':'Mi página',`<div class="soloPage"></div>${lens?'<label>Ampliación<input id="lensSize" type="range" min="1" max="4" value="2" step=".1"></label>':''}`)
 modal.classList.add('present')
 const page=activePage(),view=$('.soloPage'),copy=page.cloneNode(true)
 copy.querySelectorAll('.bookbar,.artTools,.pageTurn,.chosen b').forEach(n=>n.remove())
 copy.querySelectorAll('.chosen').forEach(n=>n.classList.remove('chosen'))
 copy.inert=true
 copy.style.width=page.clientWidth+'px';copy.style.height=page.clientHeight+'px'
 const style=getComputedStyle(page)
 copy.style.background=style.background;copy.style.color=style.color;copy.style.padding=style.padding;copy.style.font=style.font
 view.append(copy)
 const resize=()=>{copy.style.zoom=lens?$('#lensSize').value:Math.min(view.clientWidth/page.clientWidth,view.clientHeight/page.clientHeight)}
 resize()
 if(lens)$('#lensSize').oninput=resize
 for(const el of copy.querySelectorAll('.decal[data-i]')){const obj=items()[el.dataset.i];if(obj)fiesta.bind(el,obj)}
}

let lastHit={}
function trashHot(ev){
 const tile=$('.quickTools [data-art=removeItem]')
 if(!tile||tile.disabled||!drag?.base||drag.resize)return false
 const rect=tile.getBoundingClientRect()
 const hot=ev.clientX>=rect.left&&ev.clientX<=rect.right&&ev.clientY>=rect.top&&ev.clientY<=rect.bottom
 tile.classList.toggle('dragTrash',hot)
 return hot
}
function endGesture(ev){
 const gone=ev.type==='pointerup'&&trashHot(ev),{base,others,resize,p,r,when}=drag
 if(!base)return false
 if(gone){
  const was=undo.pop();if(was)draft=was
  drag=null;points.clear();erase();return true
 }
 if(!resize&&ev.type==='pointerup'&&Math.hypot((ev.clientX-r.left)-p[0]*r.width/100,(ev.clientY-r.top)-p[1]*r.height/100)<7){
  const now=performance.now(),open=now-when>560||lastHit.index===selected&&now-lastHit.time<330
  lastHit={index:selected,time:now}
  if(open){drag=null;points.clear();render();props();return true}
 }
 return false
}
function recommendations(o){
 const ref=cardRef(o),s=byRef.get(ref)
 if(!s||s.emoji)return ''
 const siblings=catalogue.filter(t=>t.topic===s.topic&&t.ref!==ref)
 const from=Math.max(0,catalogue.filter(t=>t.topic===s.topic).indexOf(s)-2)
 const five=siblings.slice(from,from+5)
 if(!five.length)return ''
 return '<details><summary>Pegatinas parecidas</summary><div class="thumbPicks">'+five.map(renderCard).join('')+'</div></details>'
}
function folderEditor(o){
 const ref=cardRef(o)
 panel('Mis carpetas',`<p>${e(layerName(o))}</p><label>Nueva carpeta<input id="folderName" maxlength="32" placeholder="Mis favoritas de cine"></label>${btn('newFolder','Crear y añadir')}`+(draft.folders||[]).map((f,i)=>`<div class="looks">${btn('addFolder:'+i,(f.refs.includes(ref)?'✓ ':'＋ ')+e(f.name))}${btn('removeFolder:'+i,'Quitar carpeta')}</div>`).join(''))
}
const shadeCache=new Map()
function hasShade(s,filter){
 if(!filter)return true
 if(!shadeCache.has(s.ref)){
  const content=s.art?decodeURIComponent(s.art.src):s.magicId?fiesta.svg(fiesta.byId.get(s.magicId)):''
  const tags=new Set()
  for(const [,hex] of content.matchAll(/#([a-f0-9]{6})/gi)){
   const [r,g,b]=hex.match(/../g).map(x=>parseInt(x,16))
   const m=Math.max(r,g,b),delta=m-Math.min(r,g,b)
   if(delta<32||m<110)continue
   const h=((m===r?(g-b)/delta:m===g?2+(b-r)/delta:4+(r-g)/delta)*60+360)%360
   tags.add(h<16||h>=345?'rojo':h<62?'oro':h<170?'verde':h<252?'azul':h<300?'violeta':'rosa')
  }
  shadeCache.set(s.ref,tags)
 }
 return shadeCache.get(s.ref).has(filter)
}
function props(){
 const o=item()
 panel('Personalizar',`<section data-fields="item">
 ${o.inurri?btn('swapLocal','Cambiar pegatina'):''}
 ${!closed?`<h3>¿En qué hojas?</h3><div class="looks">${['Día','Semana','Mes','Año'].map((t,i)=>btn('span:'+i,t)).join('')}</div>${field('from','Desde',o.from,'date')+field('to','Hasta',o.to,'date')}<label>Repetir<select data-field="when">${opt({all:'Todos los días',weekdays:'De lunes a viernes',weekend:'Fines de semana',holiday:'Vacaciones escolares',birthday:'Cumpleaños',father:'Con papá',other:'Con mamá'},o.when)}</select></label>`:''}
 ${['memo','bubble','tape'].includes(o.kind)?field('text','Texto',o.text,'text','maxlength="400"')+select('font','Letra',fonts,o.font)+field('color','Tinta',o.color,'color'):''}
 ${o.kind==='bubble'?select('shape','Bocadillo',['Diálogo','Pensamiento','Grito','Susurro'],o.shape)+field('fill','Fondo',o.fill,'color'):''}
 ${range('w','Tamaño',o.w,3,120)+range('r','Giro',o.r,-180,180)}
 ${select('finish','Acabado',finishes,o.finish||0)}
 ${o.path?field('color','Color',o.color,'color'):''}
 </section><div class="looks">${cardRef(o)!=null?btn('fav',(draft.favs||[]).includes(cardRef(o))?'♥ Quitar de favoritas':'♡ Favorita'):''}
 ${o.stamp||o.postal?btn('caption',o.hideName?'Mostrar nombre':'Solo dibujo'):''}
 ${btn('motion','Movimiento')+btn('keep','Guardar creación')+btn('duplicateTo','Copiar')+btn('group','Agrupar')}
 ${btn('lock',o.lock?'Desbloquear':'Bloquear')+btn('mirror','Reflejar')+btn('clone','Duplicar')+btn('delete','Eliminar')}
 ${['owner','child'].includes(role())?btn('letter','✉ Compartir en un sobre'):''}${cardRef(o)!=null?btn('folder','Mis carpetas'):''}</div>${recommendations(o)}`)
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
   }else keepsake.cutout(src,panel,btn,add)
  }catch{alert('No se pudo leer esa foto. Prueba con un JPEG o PNG.')}
 }
 f.click()
}
const contacts=()=>['owner','child'].includes(role())

function exportPanel(){
 panel('Guardar una copia',`<p>Recuerdo de la hoja actual con el papel y tus adornos. Algunos acabados pueden simplificarse.</p><label><input id="includeNotes" type="checkbox">Incluir el texto visible de la agenda</label><p>Tus propias fotos, notas y bocadillos se incluyen siempre.</p><div class="looks">${btn('png','Preparar imagen PNG')+(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?btn('movie','Vídeo de 6 segundos'):'')}</div><div id="copyResult" role="status"></div>`)
}
async function exportPage(video){
 const target=$('#copyResult'),buttons=modal.querySelectorAll('button')
 target.textContent='Preparando el recuerdo…'
 for(const b of buttons)b.disabled=true
 try{
  const result=await keepsake.capture(activePage(),items(),day,video,$('#includeNotes').checked,n=>target.textContent='Grabando · '+Math.min(100,n)+' %')
  target.replaceChildren(result)
 }finally{for(const b of buttons)b.disabled=false}
}
function openLetter(v){
 const l=state.letters[v]
 const voice=/^data:audio\/(mp4|ogg|webm|mpeg)(;codecs=[a-z0-9.]+)?;base64,[A-Za-z0-9+/=]+$/i.test(l.letter.audio)
 panel('💌 '+l.date,`<div class="openedGift">${fiesta.svg(fiesta.byId.get('confetti1'))}<p>${e(l.letter.text)}</p></div>${voice?'<audio id="audioLetter" controls></audio>':''}${l.letter.part?`<div class="letterArt"></div>${btn('paste:'+v,'Añadir a mi hoja de '+day)}`:''}${btn('remove:'+v,'Eliminar sobre')}`)
 fiesta.bind($('.openedGift'),{magic:true,loops:2})
 if(voice)$('#audioLetter').src=l.letter.audio
 const parts=l.letter.parts||[l.letter.part]
 if(l.letter.part)for(const part of parts)$('.letterArt').append(piece({...part,...(parts.length===1?{x:50,y:50,w:45,h:60}:{}),chime:0},-5))
}
function mail(){
 if(!contacts()||previewing())return ''
 return `<article><h2>✉ Sobres sorpresa</h2>${btn('mail','Escribir a '+(user()?'Nerea':'papá'))}${(state.letters||[]).map((o,i)=>o.letter?btn('read:'+i,'💌 Abrir · '+e(o.date)):`<p>🔒 Se abre el ${e(o.date)}</p>`).join('')}</article>`
}
function compose(attachment){
 panel('Para '+(user()?'Nerea':'papá'),`<label>Dirección privada de destino<input id="dest" placeholder="Código de Ajustes → Mi álbum" value="${e(get('recipient'))}"></label>
 <label>Abrir a partir del<input type="date" id="opens" value="${day<today()?today():day}" min="${today()}"></label>
 <textarea id="message" maxlength="800" placeholder="Escribe algo bonito…"></textarea>${attachment?'<p>Adjunto · Pegatina o grupo seleccionado</p>':''}${btn(attachment?'send:yes':'send','Enviar sobre')}`)
 if(window.MediaRecorder&&navigator.mediaDevices?.getUserMedia){
  modal.querySelector('[data-art^=send]').insertAdjacentHTML('beforebegin','<div class="looks"><button type="button" id="recordVoice">Grabar mensaje · 6 s</button><audio controls id="voiceNote" hidden></audio></div>')
  keepsake.recordVoice($('#recordVoice'))
 }
}
function settingsCard(){
 return `<article><h2>Mi álbum · ${yr()}</h2><p>El papel y la tapa se pueden cambiar cada año. Solo tú ves tus notas y dibujos.</p>${btn('packs','Pegatinas · Ilustraciones y fotografías')+btn('page','✎ Diseñar hojas')+btn('cover','Diseñar tapa')+btn('bookmarks','★ Marcapáginas')+btn('album','Recuerdos y PDF')+btn('keys','Mi álbum y códigos')+btn('prefs','Movimiento y sonidos')}</article>`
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
 if(op==='exit'){replacing=null;return repaint()}
 if(op==='packs')return panel('Mis pegatinas', '<p>'+inurri.assets.size+' instaladas en este dispositivo.</p>'+importBox())
 if(op==='swapLocal'&&o?.inurri){replacing=o;return action('topic:'+(inurri.assets.get(o.inurri)?.style||'retro'))}
 if(op==='inurri'&&editing&&inurri.assets.has(v)){
  if(!replacing)return pick({kind:'illustrated',inurri:v,w:27,r:0})
  if(replacing!==o)return
  snapshot();o.inurri=v;replacing=null
  draft.recent=[a,...(draft.recent||[]).filter(n=>n!==a)].slice(0,48)
  return repaint()
 }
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
  const audio=$('#voiceNote')?.getAttribute('src')||''
  if(!/^[a-f0-9-]{36}$/.test(to)||!date||(!text&&!v&&!audio))throw Error('Revisa la dirección, la fecha y el mensaje')
  if(!state.address)await commit(db)
  const part=v?{...o,from:undefined,to:undefined,cover:undefined,when:undefined}:null
  const letter={text,part,audio}
  if(v&&members(o).length>1)letter.parts=copyParts(members(o))
  if(new Blob([JSON.stringify(letter)]).size>185000)throw Error('El sobre es demasiado grande. Prueba con una grabación más corta o una foto más pequeña.')
  receive(await remote('send',{to,date,letter}));save('recipient',to);repaint();return flash('Sobre enviado')
 }
 if(op==='read'){
  panel('¡Tienes una sorpresa!',btn('unwrap:'+v,fiesta.svg(fiesta.byId.get('gift0'))+'Toca el regalo para abrirlo'))
  fiesta.bind(modal.querySelector('[data-art^=unwrap]'),{magic:true})
  return
 }
 if(op==='unwrap')return openLetter(v)
 if(op==='paste'){tab='book';closed=false;initialize();const l=state.letters[v].letter;return insertParts(l.parts||[l.part])}
 if(op==='remove'){if(confirm('¿Eliminar este sobre?')){receive(await remote('remove',{id:state.letters[v].id}));repaint()}return}

 if(op==='prefs')return preferences()
 if(op==='credits')return credits()
 if(!editing)return

 if(op==='export')return exportPanel()
 if(op==='png'||op==='movie')return exportPage(op==='movie')
 if(op==='folder')return folderEditor(o)
 if(op==='newFolder'){
  const name=$('#folderName').value.trim()
  if(!name)throw Error('Escribe un nombre.')
  snapshot();(draft.folders??=[]).push({name,refs:[cardRef(o)]});return folderEditor(o)
 }
 if(op==='addFolder'){
  const f=draft.folders[v],ref=cardRef(o)
  snapshot();f.refs=f.refs.includes(ref)?f.refs.filter(r=>r!==ref):f.refs.concat(ref);return folderEditor(o)
 }
 if(op==='removeFolder'){snapshot();draft.folders.splice(+v,1);return folderEditor(o)}
 if(op==='group')return groupPanel()
 if(['arrange','combine','spread','split'].includes(op))return arrange(op,v)
 if(op==='keep'&&o)return panel('Guardar creación',`<label>Nombre<input maxlength="60" id="projectName" value="${e(layerName(o))}"></label><p>Se guardará en Mis creaciones, con el grupo completo si lo hay.</p>${btn('keepNow','Guardar creación')}`)
 if(op==='keepNow'&&o){
  const name=$('#projectName').value.trim()
  if(!name)throw Error('Escribe un nombre.')
  snapshot();(draft.projects??=[]).unshift({name,parts:copyParts(members(o))});repaint();return flash('Añadida a Mis creaciones')
 }
 if(op==='manage')return panel('Mis creaciones',(draft.projects||[]).map((obj,i)=>`<div class="looks">${btn('reuse:'+i,e(obj.name))+btn('forget:'+i,'Quitar de la colección')}</div>`).join('')||'Aún no has guardado ninguna composición.')
 if(op==='forget'){snapshot();draft.projects.splice(+v,1);return action('manage')}
 if(op==='reuse')return insertParts(draft.projects[v].parts)
 if(op==='duplicateTo'){clipboard=copyParts(members(o));repaint();return flash('Ve a otra hoja y pulsa Más → Pegar.')}
 if(op==='pasteCopy')return insertParts(clipboard,3)
 if(op==='clone')return insertParts(members(o),6)
 if(op==='templates')return templateMenu()
 if(op==='tpl')return templateDetails(v)
 if(op==='useTemplate')return applyTemplate(v)
 if(op==='magnify'||op==='present')return showPage(op==='magnify')
 if(op==='deselect'){selected=-1;return repaint()}
 if(op==='removeItem'||op==='delete')return erase()
 if(op==='rotate'&&o&&!o.lock){snapshot();const others=partners(o),initial={...o};o.r=(+o.r||0)+15;reshape(others,initial,o,activePage().getBoundingClientRect());o.r=(o.r+180)%360-180;return repaint()}
 if(op==='moreTools')return moreTools()
 if(op==='motion'&&o){snapshot();return motionPanel()}
 if(op==='trace'&&o)return trace()
 if(op==='stopTrace'){routeMode=false;return repaint()}
 if(op==='untrace'&&o){delete o.route;return motionPanel()}
 if(op==='redo'||op==='undo'){
  const [src,dest]=op==='undo'?[undo,redo]:[redo,undo]
  if(src.length){dest.push(draft);draft=src.pop()}
  routeMode=false;selected=-1;pen='';return repaint()
 }
 if(op==='magic'&&fiesta.byId.has(v))return pick({kind:'illustrated',magic:true,magicId:v,text:fiesta.byId.get(v).name,w:33,r:0})
 if(op==='dance'&&atelier.byId.has(v))return pick({kind:'illustrated',magic:true,stamp:v,text:atelier.byId.get(v).text,w:33,r:0})
 if(op==='postal'&&Object.hasOwn(postales,v))return pick({kind:'postcard',postal:v,w:39,text:postales[v][0]})
 if(op==='multi'){multi=!multi;modal.querySelector('[data-art=multi]').setAttribute('aria-pressed',String(multi));modal.querySelector('[data-art=multi]').textContent=multi?'Varias ✓':'Varias';return}
 if(op==='random'&&listed.length){
  const k=listed[Math.floor(Math.random()*listed.length)].ref
  return action(typeof k==='number'?'sticker:'+k:k)
 }
 if(op==='dense'){compact=(compact+1)%3;$('.tiles').dataset.size=compact;return}
 if(op==='save'||op==='cancel'){
  routeMode=false;multi=false
  if(op==='save'){
   if(items().some(t=>!t.cover&&(!t.from||!t.to||t.from>t.to)))throw Error('Revisa las fechas del adorno en Capas')
   saving=true;document.body.inert=true
   try{await commit(draft)}finally{saving=false;document.body.inert=false}
  }else if(undo.length&&!confirm('¿Descartar los cambios?'))return
  if(editRight&&landscape.matches)day=shift(day,-1)
  editRight=false;editing=false;draft=null;undo=[];selected=-1;pen='';repaint();if(op==='save')flash('Álbum guardado ✓');return
 }
 if(op==='gallery'||op==='topic'){
  if(op==='gallery'||(v!=='retro'&&v!=='real'))replacing=null
  if(v){artGroup='';facets={}}
  if(v){topic=v;q='';galleryPage=0;if(!['welcome','live',...fiesta.groups.map(g=>g[0]),...atelier.packs.map(p=>p.id)].includes(v)&&!v.startsWith('live-'))swatch=''}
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

 if(op==='mirror'||op==='lock')o[op]=!o[op]

 repaint()
}

let drag,points=new Map(),busy=false
const pt=(ev,r)=>[num((ev.clientX-r.left)*100/r.width,0,100),num((ev.clientY-r.top)*100/r.height,0,100)]
function polar(a,b,r){const dx=(a[0]-b[0])*r.width,dy=(a[1]-b[1])*r.height;return [Math.hypot(dx,dy)||1,Math.atan2(dy,dx)*180/Math.PI]}
document.addEventListener('pointerdown',ev=>{
 if(!editing||saving||routeMode)return
 const layer=ev.target.closest('.artwork')
 if(!layer)return
 const r=layer.getBoundingClientRect(),p=pt(ev,r),el=ev.target.closest('.decal'),i=Number(el?.dataset.i)
 if(!drag&&!pen&&(!el||i<0))return
 ev.preventDefault();layer.setPointerCapture(ev.pointerId)
 points.set(ev.pointerId,p)
 if(drag){
  if(points.size===2&&!pen&&!item().lock){drag.base={...item()};drag.others=partners(item());drag.polar=polar(...points.values(),r)}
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
 snapshot();drag={el,r,p,base:{...item()},others:partners(item()),when:performance.now(),resize:ev.target.tagName==='B'}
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
 trashHot(ev);reshape(drag.others,b,o,r)
 position(el,o)
})
function finish(ev){
 if(!points.has(ev.pointerId)||!drag)return
 if(endGesture(ev))return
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
 if(b.closest('.tiles'))restTop=$('.tiles').scrollTop
 try{await action(b.dataset.art)}catch(err){if(modal.open)alert(err.message);else flash(err.message)}finally{busy=false}
})
document.addEventListener('input',ev=>{
 const t=ev.target,k=t.dataset.field
 if(t.id==='colourFilter'){swatch=t.value;galleryPage=0;return results()}
 if(t.id==='finishGallery'){galleryStyle=+t.value;return results()}
 if(t.dataset.pref){fiesta.configure({[t.dataset.pref]:t.checked});render();return}
 if(t.id==='transparency'&&editing)return changeAlpha(t.value)
 if(t.id==='findArt'){q=t.value;if(q&&topic==='welcome'){topic='all';$('#collections').value=topic}galleryPage=0;results()}
 if(!k||!editing)return
 const o=t.closest('[data-fields=style]')?draft.years[yr()]:item()
 if(o.path&&k==='w')o.h*=+t.value/o.w
 o[k]=t.type==='checkbox'?t.checked:t.type==='range'||(t.tagName==='SELECT'&&k!=='when')?+t.value:t.value
 render();updateRanges();refreshDemo()
})
document.addEventListener('click',ev=>{
 if(editing&&ev.target.closest('[data-act]')){ev.stopImmediatePropagation();flash('Guarda o cancela para salir del editor.')}
},true)
window.addEventListener('beforeunload',ev=>{if(editing&&undo.length){ev.preventDefault();ev.returnValue=true}})
function start(){closed=get('start')==='cover';if(closed||location.search.includes('studio=1'))tab='book'
 if(tab==='book'&&!closed&&get('start')!=='last'){welcoming=closed=!matchMedia('(prefers-reduced-motion: reduce)').matches}
 if(get('start')==='last'&&/^\d{4}-\d\d-\d\d$/.test(get('lastDay')))day=get('lastDay')}
return {monthSticker,moving:()=>moving,sync,bookView,paintPages,sheet,sheetTools,enter,bindingColor:()=>style().hide,changeBinding:async v=>{if(available&&db.years?.[yr()])await commit({...db,years:{...db.years,[yr()]:{...style(),hide:v}}})},mount,decorate,settingsCard,mail,start,editing:()=>editing,closed:()=>closed,reset:()=>{closed=false;welcoming=false;clearTimeout(openingTimer)},
 tools,close:()=>previewing()?'':btn('close',icon('book')+'Cerrar libro')}

})()
