const own=location.pathname.includes('/personal/'),title=own?'Agenda Sarriguren':'Los días de Nerea',prefix='agenda.v1.'+(own?'p':'f')+'.'
const base='https://nplngpyxpodofgnzuwyr.supabase.co/rest/v1/rpc/agenda_familiar_v1',apikey='sb_publishable_bazAageiZJmcZYYTjpUuKg_s92s0GCd',vapid='BPjNkjUl7CUhT8FlVTlC-U40zRLDSzdfjFycxwxp5814-fUaSrqvclXsxvZBKuzKHfCD8-nd8Ic_YiJgfH1Ysmc'
const $=s=>document.querySelector(s), get=k=>localStorage.getItem(prefix+k),save=(k,v)=>localStorage.setItem(prefix+k,v)
const app=$('#app'),modal=$('dialog'),e=s=>String(s??'').replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';')
const labels={custody:'Custodia',work:'Trabajo',school:'Colegio',birthday:'Cumpleaños',extra:'Extraescolares'}
const glyph={custody:'♡',work:'▤',school:'✎',birthday:'☆',extra:'♫'}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())
const format=(d,opts={weekday:'long',day:'numeric',month:'long'})=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',opts)
function shift(d,n){let t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
const first=d=>d.slice(0,7)+'-01',next=(d,n=1)=>first(shift(first(d),n>0?32:-1))
const pad=n=>String(n).padStart(2,'0')
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('')
let day=today(),token=get('token'),inv=new URLSearchParams(location.hash.slice(1)).get('invite'),data,tab=get('start')||'home',seq=0,install,loading=false
if(inv&&/^[a-f0-9]{64}$/.test(inv)&&!/WhatsApp|; wv\)|FBAN|FBAV|Instagram|GSA\//i.test(navigator.userAgent)){if(!token){save('pending',inv);save('family',new URLSearchParams(location.search).get('family')==='other'?'other':'father')};history.replaceState(null,'',location.pathname+(location.search.includes('studio=1')?'?studio=1':''))}
if(tab==='last')tab=get('last')||'home'
modal.addEventListener('close',()=>{if(!modal.open)modal.classList.remove('artpanel','memoEditor')})
studio.start()
// The authenticated account never changes. Preview only changes presentation.
let preview='owner'
const modes={owner:'Mi vista',mother:'Miryam',paternal:'Familia de Mikel',maternal:'Familia de Miryam',child:'Nerea'}
const administrator=()=>own&&data?.role==='owner'
const previewing=()=>administrator()&&preview!=='owner'
const role=()=>previewing()?(['paternal','maternal'].includes(preview)?'reader':preview):data?.role
const user=()=>role()==='owner',family=()=>['mother','child'].includes(role())
const scopes=()=>data.scopes.filter(k=>(k!=='work'||user())&&(previewing()||!(get('hide')||'').split(',').includes(k)))
function viewMenu(){
 if(!administrator())return
 modal.innerHTML='<h2>Ver la agenda como…</h2><p>Comprueba el mismo día desde las cinco perspectivas.</p><div class="viewChoices">'+Object.entries(modes).map(([v,label])=>'<button data-act="view:'+v+'" aria-pressed="'+(preview===v)+'"><span class="viewDot '+v+'"></span>'+label+'<span>'+(preview===v?'✓':'')+'</span></button>').join('')+'</div><small>Las vistas familiares simulan los permisos iniciales, sin tu calendario laboral. Los ajustes privados y los avisos de cada dispositivo no se muestran.</small>'+button('cancel','Cerrar','main')
 modal.showModal()
}
function heading(){
 const brand=$('#brand')
 document.body.classList.toggle('family',!own||previewing())
 brand.textContent=previewing()?modes[preview]:title
 $('#views')?.remove()
 if(!administrator())return
 brand.insertAdjacentHTML('afterend','<button id="views" data-act="views" aria-haspopup="dialog" aria-label="Cambiar vista" title="Cambiar vista"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'+(previewing()?'Vista previa':'Vistas')+'</button>')
}
const button=(a,t,c='')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>'
const input=(name,label,value='',type='text')=>'<label>'+label+'<input type="'+type+'" name="'+name+'" value="'+e(value)+'" '+(type==='date'?'min="2020-01-01" max="2198-12-31"':'maxlength="900"')+'></label>'
const opt=(values,value)=>Object.entries(values).map(([v,n])=>'<option value="'+e(v)+'" '+(v===value?'selected':'')+'>'+e(n)+'</option>').join('')
function flash(t){$('#notice').textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>$('#notice').textContent='',4700)}
async function api(op,p={},auth=token){
 const r=await fetch(base,{method:'POST',headers:{apikey,'content-type':'application/json'},cache:'no-store',body:JSON.stringify({op,p,token:auth}),signal:AbortSignal.timeout?.(18000)})
 const j=await r.json();if(!r.ok)throw Object.assign(Error(j.code==='P0001'?j.message:'No se pudo completar la operación'),{denied:j.code==='P0001'})
 // Una edición puntual del móvil puede sustituir el objeto de custodia del día.
 if(op==='read'&&j.days){
  for(const [id,start,end] of [['summer','2027-07-01','2027-08-31'],['winter','2027-11-26','2027-12-31']]){
   const rows=Object.entries(j.days).filter(([date,v])=>date>=start&&date<=end&&v.custody)
   if(rows.some(([,v])=>v.custody.provisional===id))for(const [,v] of rows)v.custody.provisional=id
  }
 }
 return j
}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const android=/Android/i.test(navigator.userAgent)
const embedded=/WhatsApp|; wv\)|FBAN|FBAV|Instagram|GSA\//i.test(navigator.userAgent)
if(embedded&&inv&&/^[a-f0-9]{64}$/.test(inv)&&!token){
 save('pending',inv);save('family',new URLSearchParams(location.search).get('family')==='other'?'other':'father')
}
const bridge=own?'agendaPersonalOnce':'agendaFamilyOnce'
function bridgeCookie(value,seconds){
 document.cookie=bridge+'='+value+'; Max-Age='+seconds+'; Path='+location.pathname.replace(/index\.html$/,'')+'; Secure; SameSite=Strict'
}
if(ios&&standalone()&&!token&&!get('pending')){
 const copy=document.cookie.split('; ').find(s=>s.startsWith(bridge+'='))?.split('=')[1]
 if(copy&&/^[a-f0-9]{64}\.(father|other)$/.test(copy)){
  const [code,side]=copy.split('.')
  save('pending',code);save('family',side);bridgeCookie('',0)
 }
}
const valid=v=>/^[a-f0-9]{64}$/.test(v||'')
let installed=false,connecting=false,nowReady=false
function welcome(message='',controls=''){
 document.body.classList.remove('ready')
 $('nav').innerHTML=''
 app.innerHTML='<section class="welcome"><img src="icon.png" width="82" alt=""><h1>'+title+'</h1><p role="status">'+e(message)+'</p>'+controls+'</section>'
}
function installHelp(){
 const ua=navigator.userAgent
 if(ios)return 'En Safari pulsa <b>Compartir → Añadir a pantalla de inicio</b>. Si aparece, activa «Abrir como app web» y pulsa <b>Añadir</b>.'
 if(/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/(Chrome|Edg)/.test(ua))return 'En Safari pulsa <b>Archivo → Añadir al Dock</b> si aparece esa opción.'
 if(!android)return 'Busca la opción de instalar esta página en el menú de tu navegador.'
 if(/SamsungBrowser/i.test(ua))return 'Pulsa <b>☰ → Instalar y crear acceso directo</b> o <b>Añadir página a → Pantalla de inicio</b>.'
 if(/Firefox|Fennec/i.test(ua))return 'En Firefox abre el menú y pulsa <b>Instalar</b> o <b>Añadir a la pantalla de inicio</b>.'
 if(/EdgA?\//i.test(ua))return 'En Edge abre el menú y elige <b>Agregar al teléfono</b> o <b>Instalar aplicación</b>.'
 if(navigator.brave||/Brave/i.test(ua))return 'En Brave pulsa <b>⋮ → Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'
 if(/Chrome\//i.test(ua))return 'En el menú <b>⋮</b> pulsa <b>Añadir a pantalla de inicio → Instalar</b>.'
 return 'Busca <b>Instalar</b> o <b>Añadir a pantalla de inicio</b> en el menú del navegador.'
}
function installPanel(){
 if(standalone()||installed)return ''
 const how=installHelp()
 return '<section class="install">'+(nowReady?'<strong>✓ Agenda vinculada</strong>':'<strong>Tu agenda en el móvil</strong>')+(install?button('install','Instalar agenda','main'):'<p>'+how+'</p>')+'</section>'
}
function syncInstall(){
 const panel=$('.install')
 if(panel)panel.outerHTML=installPanel()
}
function help(){
 return '<details class="rescue"><summary>¿Ya tienes una invitación?</summary><form id="claim"><label>Enlace privado<input type="password" name="invite" autocomplete="off" required></label><button>Abrir agenda</button></form></details>'
}
function unpaired(){
 if(standalone()&&ios)return welcome('Si copiaste la invitación en Safari, pulsa aquí para abrir tu agenda.',button('paste','Pegar y abrir','main')+help())
 welcome(own?'Escanea el QR de tu ordenador con la cámara del móvil. Lo encontrarás en Calendarios → Acceso familiar → Mi Android → Generar QR y enlace.':'Abre el enlace privado que te ha enviado Mikel o escanea su QR con la cámara del móvil.',help())
}
async function connect(force=false){
 if(connecting)return
 if(token)return load()
 const code=get('pending')
 if(!valid(code))return unpaired()
 if(!force&&!standalone()&&!(location.search.includes('studio=1')&&navigator.userAgent.includes('Electron/'))){
  if(embedded)return welcome('En el menú de WhatsApp, pulsa «Abrir en '+(ios?'Safari':'el navegador')+'». Si no aparece, copia el enlace privado y ábrelo en '+(ios?'Safari':'tu navegador habitual')+'.',button('copyOriginal','Copiar enlace privado','main'))
  if(ios){
   bridgeCookie(code+'.'+(get('family')==='other'?'other':'father'),600)
   return welcome('En Safari, pulsa Compartir → Añadir a pantalla de inicio → Añadir. Abre el nuevo icono en los próximos diez minutos.',button('openHere','Abrir solo en este navegador')+'<details class="rescue"><summary>Si el icono te pide una invitación</summary>'+button('copyInvite','Copiar invitación')+'</details>')
  }
  if(!android)return welcome('Para instalarla en tu teléfono abre el enlace en el móvil. Si continúas aquí, la invitación se usará en este navegador.',button('openHere','Abrir en este navegador','main'))
 }
 connecting=true
 welcome('Abriendo tu agenda…')
 try{
  const k=get('attempt')||hex(crypto.getRandomValues(new Uint8Array(32)))
  save('attempt',k)
  const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)))
  try{await api('claim',{hash,personal:own},code)}
  catch(err){
   if(!err.denied)throw err
   // The server may have linked this device before an interrupted response.
   await api('read',{from:today(),to:today()},k)
  }
  save('token',k);token=k;inv=null;if(ios)bridgeCookie('',0);if(android||ios)save('offerWidget','1')
  for(const key of ['pending','attempt'])localStorage.removeItem(prefix+key)
  nowReady=true
  await load()
 }catch(err){
  if(err.denied){
   localStorage.removeItem(prefix+'pending');localStorage.removeItem(prefix+'attempt')
   welcome('La invitación ya se utilizó o caducó. Abre la agenda en el dispositivo vinculado o solicita un QR nuevo.',help())
  }else welcome('No hemos podido abrir la agenda. Comprueba tu conexión y vuelve a intentarlo.',button('openHere','Reintentar','main'))
 }finally{connecting=false}
}
function acceptLink(value){
 if(value.includes('#invite='))save('family',value.includes('?family=other#')?'other':'father')
 const code=value.trim().split('#invite=').pop()
 if(!valid(code))throw Error('El enlace está incompleto. Abre el original o escanea el QR.')
 save('pending',code)
 return connect(true)
}

async function load(){
 const id=++seq
 if(!token)return connect()
 const from=first(day),to=shift(next(day),30)
 try{
 const [result]=await Promise.all([api('read',{from,to}),studio.sync()])
 if(id!==seq)return
 if((result.role==='owner')!==own)throw Error('Esta invitación corresponde a la otra aplicación')
 data=result;document.body.classList.add('ready');render()
 }catch(err){
 if(id!==seq)return
 data=null;journal.clear();modal.close();$('#views')?.remove();$('nav').innerHTML=''
 if(err.denied&&inv&&valid(inv)){localStorage.removeItem(prefix+'token');token=null;save('pending',inv);inv=null;connecting=false;return connect()}
 app.innerHTML='<article><h2>Agenda no disponible</h2><p>'+e(err.message)+'</p><p>Comprueba Internet o solicita una nueva invitación si el acceso ha caducado.</p>'+button('reload','Reintentar')+button('unlink','Cambiar vinculación')+'</article>'
 }
}
const palette=()=>({owner:'father',mother:'other',child:'both'})[role()]||(previewing()?preview==='maternal'?'other':'father':get('family')==='other'?'other':'father')
const person=v=>v==='father'?(user()?'Conmigo':'Con papá'):v==='other'?(role()==='mother'?'Conmigo':'Con mamá'):'Por acordar'
const words=new Intl.ListFormat('es',{type:'conjunction'})
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
const end=s=>/[.!?]$/.test(s)?s:s+'.'
function hour(t){
 const [h,m]=t.split(':').map(Number)
 if(![0,15,30,45].includes(m)||h>23)return (h===1?'la ':'las ')+t
 const names=['doce','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once']
 return (h%12===1?'la ':'las ')+names[h%12]+({0:'',15:' y cuarto',30:' y media',45:' y cuarenta y cinco'})[m]+(h<6?' de la madrugada':h<12?' de la mañana':h<13?' del mediodía':h<21?' de la tarde':' de la noche')
}
function custodyText(o,date){
 const child=role()==='child',mom=role()==='mother',parent=user()
 const who=parent?'contigo':'con papá',lines=[]
 if(o.status==='pending')return (o.holiday?.length?end(o.holiday.join(' · '))+' ':'')+'Todavía falta acordar con quién estará Nerea este día.'.replace('estará Nerea',child?'estarás':'estará Nerea')
 if(o.status==='other')lines.push(child?'Pasas el día con mamá.':mom?'Nerea estará contigo.':'Nerea estará con mamá.')
 else{
  if(o.dottedSchool&&splitMorning(o)&&o.label)lines.push(end(o.label))
  if(o.pickup&&!splitMorning(o))lines.push('A '+hour(o.pickup)+(parent?' recoges a Nerea':child?' te recoge papá':' papá recoge a Nerea')+(o.schoolPickup?' en el colegio':'')+'.')
  if(!o.pickup&&!o.meals?.length&&!o.overnight)lines.push(child?'Estarás con papá.':'Nerea estará '+who+'.')
  if(o.meals?.length&&!(o.dottedSchool&&splitMorning(o)&&o.label)){
   const verbs=child?['desayunarás','comerás','merendarás','cenarás']:['desayunará','comerá','merendará','cenará']
   const meals=['breakfast','lunch','snack','dinner'].flatMap((m,i)=>o.meals.includes(m)?[verbs[i]]:[])
   if(splitMorning(o))lines.push((child?'Desayunarás':'Nerea desayunará')+' '+who+'. '+(parent?'Vuelves a recogerla':child?'Papá te recoge de nuevo':'Papá vuelve a recogerla')+' a '+hour(o.pickup)+'. '+cap(words.format(meals.slice(1)))+' '+who+'.')
   else if(meals.length)lines.push(cap((child||lines.length?'':'Nerea ')+words.format(meals))+' '+who+'.')
  }
  if(o.delivery&&o.meals?.includes('breakfast')&&o.delivery<'11:00'&&data.days[date]?.school==='Día lectivo')lines.push((parent?'Llevas a Nerea':child?'Papá te lleva':'Papá lleva a Nerea')+' al colegio a '+hour(o.delivery)+'.')
  else if(o.delivery)lines.push((parent?'Llevas a Nerea':child?'Papá te lleva':'Papá lleva a Nerea')+' de vuelta a '+hour(o.delivery)+'.')
  if(o.overnight)lines.push('Esta noche '+(child?'duermes':lines.length?'duerme':'Nerea duerme')+' '+who+'.')
  if(o.confirmed===false)lines.push('El horario está pendiente de confirmar.')
 }
 if(o.holiday?.length)lines.push(end(o.holiday.join(' · ')))
 return lines.join(' ')
}
function describe(k,o,d){
 if(!o)return ''
 if(k==='custody')return (o.provisional?'Custodia provisional. ':'')+custodyText(o,d)
 const child=role()==='child'
 const when=(d===today()?'Hoy, '+format(d,{weekday:'long'})+', ':'El '+format(d,{weekday:'long'})+' ')
 if(k==='school'){
  const school={'Día lectivo':child?'tienes clase.':'Nerea tiene clase.','Sin clase':child?'no tienes clase.':'Nerea no tiene clase.','Vacaciones escolares':'hay vacaciones escolares.'}
  return school[o]?when+school[o]:end(o.trim())
 }
 if(k==='birthday')return o.split(' · ').filter(Boolean).map(s=>{
  const name=s.trim().replace(/^cumpleaños\s+(de(?:l)?\s+)?/i,'')
  return 'Recuerda que es el cumpleaños '+(/^cumpleaños del /i.test(s)?'del ':'de ')+end(name)
 }).join(' ')
 if(k==='extra')return o.split('\n').filter(Boolean).map(line=>{
  let [activity,...detail]=line.split(' · ')
  const match=detail.join(' ').match(/(?:de|desde)\s+(\d\d?:\d\d)\s+(?:a|hasta)\s+(\d\d?:\d\d)/i)
  const place=detail.join(' ').replace(match?.[0]||'','').replace(/\(\d+ horas?\)/,'').trim()
  activity=activity.trim().replace(/^matematicas$/i,'Matemáticas')
  const where=place.replace(/^(?:en )?casa de /i,'en casa de ').replace(/^en casa de Mikel$/i,user()?'en tu casa':'en casa de Mikel').replace(/^en casa de Miryam$/i,role()==='mother'?'en tu casa':'en casa de Miryam')
  return end((child?'Tienes ':'Nerea tiene ')+activity+(match?' desde '+hour(match[1])+' hasta '+hour(match[2]):'')+(where?(/^en /i.test(where)?' ':' · ')+where:''))
 }).join('\n')
 if(k==='work'){
  const text=[...new Set(o.split(' · '))].join(' · ')
  return end((user()?'Tu jornada':'Trabajo de Mikel')+' · '+text)
 }
 return o
}
function tone(status){
 if(!status)return 'missing'
 if(status==='pending')return 'pending'
 return palette()==='both'||palette()===status?status:'plain'
}
function keys(){
 const group=palette(),pairs=[]
 if(group!=='other')pairs.push(['father','Con papá'])
 if(group!=='father')pairs.push(['other','Con mamá'])
 if(group!=='both')pairs.push(['plain',group==='father'?'Con mamá':'Con papá'])
 return [...pairs,...(group!=='both'&&scopes().includes('school')?[['school','Colegio · mismo custodio']]:[]),['pending','Tenue · Por asignar'],['missing','Sin datos']]
}
function legend(){return scopes().includes('custody')?'<div class="keyline '+palette()+'">'+keys().map(([cls,label])=>'<span><i class="'+cls+'" data-key="'+cls+'"></i>'+label+'</span>').join('')+'</div>':''}

function notes(d){
 const info=data.days[d];if(!info)return '<p>Sin planificación disponible para esta fecha.</p>'
 return scopes().map(k=>{const s=describe(k,info[k],d)
 if(k==='school'&&/^Vacaciones de (Navidad|Semana Santa|verano)$/.test(info[k]))return '<div class="note break"><i>☀</i><div><small>Colegio</small><b>'+e(info[k])+'</b></div></div>'
 return s?'<div class="note '+k+'"><i>'+glyph[k]+'</i><div><small>'+labels[k]+'</small><b>'+e(s)+'</b></div></div>':''}).join('')||'<p>Sin anotaciones visibles.</p>'
}
function picker(){return '<div class="picker">'+button('prev','‹')+'<input aria-label="Fecha" type="date" min="2020-01-01" max="2198-12-31" id="day" value="'+day+'">'+button('now','Hoy')+button('next','›')+'</div>'}
function controls(compact=false){return data.days[day]?(user()?button('edit',(compact?icon('pen'):'✎ ')+'Editar día','main'):family()?button('new',compact?'Comunicar':'Informar o pedir un cambio','main'):''):''}
function home(){
 const days=Object.keys(data.days).sort().filter(d=>d>day),now=data.days[day]?.custody
 const change=scopes().includes('custody')&&now&&days.find(d=>data.days[d].custody?.status!==now.status)
 let events=days.filter(d=>['birthday','extra'].some(k=>scopes().includes(k)&&data.days[d][k])).slice(0,4)
 return '<section class="hero"><small>'+e(previewing()?modes[preview]:data.name)+' · '+format(day,{year:'numeric'})+'</small><h1>'+format(day)+'</h1><div class="sun">☀</div>'+button('calendar','Ver calendario →')+'</section><article>'+notes(day)+controls()+'</article>'+(!previewing()?'<section id="memoSummary"></section>':'')+
 (change?'<article><small>Próximo cambio</small>'+button('day:'+change,format(change)+' · '+person(data.days[change].custody.status)+(data.days[change].custody.provisional?' · Provisional':''))+'</article>':'')+
 (events.length?'<article><h2>Próximos planes</h2>'+events.map(d=>button('day:'+d,'<small>'+format(d)+'</small>'+e(['birthday','extra'].map(k=>scopes().includes(k)&&data.days[d][k]).filter(Boolean).join(' · ')),'row')).join('')+'</article>':'')
}
// Same meal and overnight bands as familyDayView in Sarriguren Center.
// Values describe visual presence, not elapsed clock time.
function share(c){
 if(!c||c.status==='pending')return null
 if(c.status==='other')return [0,0,100]
 const slots=['breakfast','lunch','snack','dinner','night']
 const edge=[0,15,45,60,85,100]
 const ids=slots.flatMap((name,i)=>(i===4?c.overnight===true:c.meals?.includes(name))?[i]:[])
 if(!ids.length)return null
 return [edge[ids[0]],edge[ids.at(-1)+1],c.overnight==null?85:100]
}
// Minutes of a civil day. The school interval replaces custody only on confirmed class days.
function schoolPortions(c){
 const meals=c.meals||[],father=c.status==='father'
 const has=m=>father&&meals.includes(m)
 const minutes=(value,fallback)=>{
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value||''))return fallback
  const [h,m]=value.split(':').map(Number)
  return 60*h+m
 }
 const arrival=minutes(c.transfer?.delivery||c.delivery,495)
 const start=has('breakfast')&&arrival>=360&&arrival<=600?arrival:495
 const pickup=minutes(c.transfer?.pickup||c.pickup,870)
 const end=has('lunch')&&pickup>=720&&pickup<=960?pickup:870
 const handoff=arrival>=end&&arrival<1440?arrival:0
 const segments=[]
 function add(from,to,key){
  if(to<=from)return
  const part=segments.at(-1)
  if(part&&part[2]===key)part[1]=to/14.4
  else segments.push([from/14.4,to/14.4,key])
 }
 const owner=m=>c.status==='pending'?'pending':has(m)?'father':'other'
 add(0,start,owner('breakfast'))
 add(start,end,'school')
 if(handoff&&father&&c.overnight===false&&meals.some(m=>m!=='breakfast')){
  const begin=has('lunch')?end:has('snack')?1080:1260
  add(end,Math.min(begin,handoff),'other')
  add(begin,handoff,'father')
  add(handoff,1440,'other')
 }else{
  add(end,1080,owner('lunch'))
  add(1080,1260,owner('snack'))
  add(1260,1320,owner('dinner'))
  add(1320,1440,c.status==='pending'||father&&c.overnight==null?'pending':father&&c.overnight?'father':'other')
 }
 return segments
}
function splitMorning(c){
 if(c?.status!=='father'||!c.overnight||!c.meals?.includes('breakfast')||c.meals.includes('lunch')||!c.meals.some(m=>m==='snack'||m==='dinner'))return null
 const {delivery,pickup}=c.transfer||c
 const percent=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t||'')?(Number(t.slice(0,2))*60+Number(t.slice(3)))/14.4:null
 const start=percent(pickup),end=percent(delivery)??(c.schoolStatus==='class'?100/3:15)
 return start&&start>end?[[0,end,'father'],...(c.schoolStatus==='class'&&start>870/14.4?[[end,870/14.4,'school'],[870/14.4,start,'other']]:[[end,start,'other']]),[start,100,'father']]:null
}
// Only for drawing. Keep actual school hours in the day details.
function splitSchoolColors(parts){
 const result=[]
 function add(a,b,owner){
  const last=result.at(-1)
  if(last&&last[2]===owner&&last[1]===a)last[1]=b
  else result.push([a,b,owner])
 }
 parts.forEach(([a,b,owner],i)=>{
  if(owner!=='school')return add(a,b,owner)
  const left=parts[i-1]?.[2],right=parts[i+1]?.[2]
  const mid=(a+b)/2
  add(a,mid,left??right??'pending')
  add(mid,b,right??left??'pending')
 })
 return result
}
function portions(c,school){
 const parts=realParts(c,school)
 return palette()==='both'&&c?.status!=='pending'?splitSchoolColors(parts):parts
}
function realParts(c,school){
 const split=splitMorning({...c,schoolStatus:school==='Día lectivo'?'class':null})
 if(split)return split
 if(c&&school==='Día lectivo')return schoolPortions(c)
 if(c?.delivery==='08:00'&&c.meals?.length===1&&c.meals[0]==='breakfast'&&c.overnight===false)return [[0,100/3,'father'],[100/3,100,'other']]
 const span=share(c)
 if(!span)return [[0,100,c?'pending':'missing']]
 const [a,b,last]=span
 return [[0,a,'other'],[a,b,'father'],[b,last,'other'],[last,100,'pending']].filter(([lo,hi])=>hi>lo)
}
function shareText(c,school){
 const list=portions(c,school),labels={school:'Colegio',father:'Papá',other:'Mamá',pending:'Por acordar',missing:'Sin datos'}
 return ['father','other','school','pending','missing'].flatMap(k=>{
  const n=list.reduce((sum,[a,b,key])=>sum+(key===k?b-a:0),0)
  return n?[labels[k]+' '+Number(n.toFixed(1)).toLocaleString('es-ES')+' %']:[]
 }).join(' · ')
}
// Clip a unit square by x+y so the painted area equals the percentage.
function diagonal(lo,hi){
 const cut=p=>p<=50?Math.sqrt(p/50):2-Math.sqrt((100-p)/50)
 let shape=[[0,0],[1,0],[1,1],[0,1]]
 for(const [edge,dir] of [[cut(lo),1],[cut(hi),-1]]){
  const next=[]
  shape.forEach((v,i)=>{
   const w=shape[(i+1)%shape.length],d=p=>dir*(p[0]+p[1]-edge),a=d(v),b=d(w)
   if(a>=0)next.push(v)
   if((a>=0)!==(b>=0))next.push(v.map((x,j)=>x+(w[j]-x)*a/(a-b)))
  })
  shape=next
 }
 return shape
}
function schoolOwner(c){
 if(!c||!['father','other'].includes(c.status))return null
 const has=m=>c.status==='father'&&c.meals?.includes(m)
 if(!!has('breakfast')!==!!has('lunch')&&!(c.dottedSchool&&splitMorning(c)))return null
 const owner=has('breakfast')?'father':'other'
 return tone(owner)==='plain'?null:owner
}
let picked=childPalette.readColors(get('childColors'))
function familyFills(draft){
 if(palette()!=='both')return fills
 const [father,other]=childPalette.colorsOf(picked).slice(draft?2:0)
 return {...fills,father,other}
}
function colorControl(){
 if(palette()!=='both'||!scopes().includes('custody'))return ''
 return '<details id="childColors"><summary>Colores de custodia</summary><select aria-label="Combinación de colores" id="childScheme">'+[...childPalette.palettes,['Personalizada']].map(([name],i)=>'<option value="'+i+'" '+(picked.index===i?'selected':'')+'>'+name+'</option>').join('')+'</select><div><span></span><b>Papá</b><b>Mamá</b>'+['Definitiva','Provisional'].map((state,i)=>'<span>'+state+'</span>'+['Papá','Mamá'].map((name,j)=>'<input aria-label="'+name+' · '+state+'" type="color" data-child-index="'+(2*i+j)+'" value="'+childPalette.colorsOf(picked)[2*i+j]+'">').join('')).join('')+'</div></details>'
}
function dateInk(c,school,red){
 const colors=familyFills(c.provisional)
 return childPalette.numberInk(portions(c,school).map(([, ,k])=>colors[k]||'#ffffff'),red)
}
function paintDay(c,school,date){
 const fills=familyFills(c.provisional)
 if(!c||c.status==='pending'||(!share(c)&&school!=='Día lectivo'))return ''
 const owner=schoolOwner(c),one=fills[owner],two=one,id='dots-'+date
 const pattern=owner&&school==='Día lectivo'?'<defs><pattern id="'+id+'" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="white"/><circle cx="3" cy="3" r="2.35" fill="'+one+'"/><circle cx="9" cy="9" r="2.35" fill="'+two+'"/></pattern></defs>':''

 const parts=portions(c,school)

 return '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+pattern+parts.map(([a,b,key])=>'<polygon fill="'+(key==='school'?(pattern?'url(#'+id+')':'white'):fills[tone(key)])+'" points="'+diagonal(a,b).map(([x,y])=>[100*x,100*y].join(',')).join(' ')+'"/>').join('')+'</svg>'
}
const nightsOnly=()=>scopes().includes('custody')&&get('monthView.'+role())==='night'
function monthNav(date){
 const provisional=scopes().includes('custody')&&Object.entries(data.days).some(([k,v])=>first(k)===date&&v.custody?.provisional)
 const months=Array.from({length:12},(_,i)=>'<option value="'+pad(i+1)+'" '+(date.slice(5,7)===pad(i+1)?'selected':'')+'>'+format('2024-'+pad(i+1)+'-01',{month:'long'})+'</option>').join('')
 const years=Array.from({length:179},(_,i)=>'<option '+(+date.slice(0,4)===2020+i?'selected':'')+'>'+(2020+i)+'</option>').join('')
 const entries=Object.entries(data.days).filter(([k])=>first(k)===date).map(([,v])=>v)
 const known=entries.filter(v=>v.custody?.status!=='pending'&&typeof v.custody?.overnight==='boolean')
 const m=known.filter(v=>v.custody.overnight).length
 const stats=scopes().includes('custody')&&known.length?'<span>☾ Pernoctas · <b>Mikel '+m+'</b> · <b>Miryam '+(known.length-m)+'</b></span>':''
 return '<div class="moBar"><div class="moStepper"><button aria-label="Mes anterior" data-act="prev">‹</button><select aria-label="Mes" id="moMonth">'+months+'</select><select id="moYear" aria-label="Año">'+years+'</select><button aria-label="Mes siguiente" data-act="next">›</button></div>'+button('now','Hoy')+'</div><div class="moStats">'+(provisional?'<em>Provisional</em>':'')+stats+button('annual','PDF · '+date.slice(0,4))+'</div>'
}
function moMarks(item,status){
 const paths={holiday:'M5 22V3q4-3 8 0t8 0v11q-4 3-8 0t-8 0',school:'M2 9l10-6 10 6-10 5zM6 12v5q6 5 12 0v-5M22 9v8',off:'M4 20V9l8-6 8 6v11H4M9 11l6 6m0-6-6 6',work:'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-9 0v3',birthday:'M3 20h18v-9H3zM7 11V6m5 5V4m5 7V6M3 15q3 3 6 0t6 0 6 0',extra:'M3 3v18h18ZM8 14v3h3Z',plan:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z'}
 const items=[]
 if(status&&item.custody.holiday?.length)items.push(['holiday','Festivo'])
 for(const k of ['birthday','extra','work','school']){
  if(!scopes().includes(k)||!item?.[k])continue
  const mark=k==='extra'&&!/matem|mates/i.test(item[k])?'plan':k==='school'&&item[k]!=='Día lectivo'?'off':k
  items.push([mark,mark==='off'?'Sin clase':labels[k]])
 }
 return (status==='pending'?'?':'')+items.slice(0,2).map(([m,label])=>'<svg role="img" aria-label="'+label+'" viewBox="0 0 24 24"><path d="'+paths[m]+'"/></svg>').join('')+(items.length>2?'+':'')
}
const widgetApk='https://github.com/Mikel-Landa-Orekan/agenda-familiar/releases/download/widget-v2.2/Agenda-Hoy-2.2.apk'
async function widgetApi(op){
 const response=await fetch(base.replace('agenda_familiar_v1','agenda_widget_v2'),{method:'POST',headers:{apikey,'content-type':'application/json'},cache:'no-store',body:JSON.stringify({op,token})})
 if(!response.ok)throw Error('No se pudo conectar el widget. Revisa tu acceso e inténtalo de nuevo.')
 return response.json()
}
async function iphoneWidget(){
 const ctl=modal.querySelector('[data-act=iosCopy]')
 if(!ctl||ctl.disabled)return
 ctl.disabled=true
 const status=modal.querySelector('[role=status]')
 status.textContent='Preparando el widget…'
 try{
  const source=(async()=>{
   const r=await fetch('../Agenda-Hoy.txt?v=1',{cache:'no-store'})
   if(!r.ok)throw Error()
   const text=await r.text()
   if(!text.startsWith('// Agenda · Hoy')||!text.includes('__PAIR__'))throw Error()
   const key=await widgetApi('issue')
   if(!valid(key)||!ctl.isConnected||!modal.open)throw Error()
   return text.replace('__PAIR__',key)
  })()
  let copied=false
  try{
   if(window.ClipboardItem){
    await navigator.clipboard.write([new ClipboardItem({'text/plain':source.then(s=>new Blob([s],{type:'text/plain'}))})])
    copied=true
   }
  }catch{}
  const script=await source
  if(!ctl.isConnected||!modal.open)return
  if(!copied){
   const box=modal.querySelector('textarea')
   box.value=script
   const retry=modal.querySelector('[data-act=iosRetry]')
   retry.hidden=false
   retry.onclick=async()=>{
    try{await navigator.clipboard.writeText(box.value);retry.hidden=true;box.hidden=true;status.textContent='Copiado. Pégalo en Scriptable y pulsa ▶.'}
    catch{box.hidden=false;box.focus();box.select();status.textContent='Selecciona todo el texto y pulsa Copiar.'}
   }
   status.textContent='Listo. Pulsa Copiar para continuar.'
  }else status.textContent='Copiado. Pégalo en Scriptable y pulsa ▶.'
  ctl.hidden=true
  save('offerWidget','0')
 }catch{status.textContent='No se pudo preparar. Revisa la conexión y vuelve a intentarlo.';ctl.disabled=false}
}
function widgetPanel(){
 if(ios){
  modal.innerHTML='<h2>Agenda · Hoy para iPhone</h2><p>Tu día en la pantalla de inicio. Quien vea la pantalla podrá leerlo. iOS decide cuándo actualizarlo, con un intervalo solicitado de 30 minutos.</p><p><b>1.</b> Instala Scriptable (gratis, 16+) y vuelve aquí.</p><a class="apkLink" href="https://apps.apple.com/es/app/scriptable/id1405459188" target="_blank" rel="noopener">Ver en App Store</a><p><b>2.</b> Copia el widget privado. Tienes 10 minutos para activarlo. No lo compartas.</p>'+button('iosCopy','Copiar mi widget','main')+'<p role="status"></p><button hidden data-act="iosRetry">Copiar</button><textarea hidden readonly aria-label="Widget privado"></textarea><p><b>3.</b> En Scriptable toca <b>+</b>, pega el contenido y pulsa <b>▶</b>. Guarda con <b>Done</b>.</p><p><b>4.</b> Mantén pulsado el fondo de Inicio. En Editar → Añadir widget elige <b>Scriptable</b> mediano. Mantén pulsado el widget → Editar widget → Script y elige el que acabas de guardar.</p>'+button('cancel','Cerrar')
  modal.showModal()
  return
 }
 modal.innerHTML='<h2>Agenda · Hoy</h2><p>El widget muestra el día de hoy en tu pantalla de inicio. Quien vea la pantalla podrá leerlo.</p><p>Si has recibido el instalador privado por correo, ábrelo en el móvil y pulsa <b>Actualizar</b> sin desinstalar. Si ya está vinculado, puedes cerrar esta ventana.</p><details><summary>Solo necesito el widget básico</summary><p>La versión básica 2.2 se actualiza aproximadamente cada 30 minutos. Omite esta descarga si tienes una versión posterior.</p><a class="apkLink" download href="'+widgetApk+'">Descargar widget básico 2.2</a></details><p>Si es la primera vez que instalas Agenda · Hoy, vincúlalo con tu agenda.</p>'+button('pairWidget','Vincular widget','main')+button('cancel','Cerrar')
 modal.showModal()
}
async function linkWidget(){
 const key=await widgetApi('issue');save('offerWidget','0')
 if(!valid(key))throw Error('Vuelve a iniciar la vinculación')
 if(!modal.open)return
 const url='intent://widget#Intent;scheme=sarrigurenagenda;package=es.sarriguren.agenda.familia;S.pair='+key+';end'
 modal.innerHTML='<h2>Añadir a inicio</h2><p>Abre Agenda · Hoy y acepta añadir el widget.</p><a class="apkLink" href="'+url+'">Abrir Agenda · Hoy</a><details><summary>Si no se abre</summary><p>Copia el código y pégalo en Agenda · Hoy antes de diez minutos.</p><input type="password" aria-label="Código temporal" readonly value="'+key+'">'+button('copy','Copiar código')+'</details>'+button('cancel','Cerrar')
 modal.querySelector('.apkLink').click()
}
function calendar(){
 let d=first(day),offset=(new Date(d+'T12:00:00').getDay()+6)%7
 let html='<article class="month">'+monthNav(d)+(scopes().includes('custody')?'<div class="moModes"><button data-act="monthDetail" aria-pressed="'+!nightsOnly()+'">Día detallado</button><button data-act="monthNight" aria-pressed="'+nightsOnly()+'">☾ Pernoctas</button></div>':'')+(!nightsOnly()&&scopes().includes('custody')&&data.days[day]?.custody?'<p class="shareText" aria-live="polite">'+shareText(data.days[day].custody,scopes().includes('school')&&data.days[day].school)+'</p>':'')+'<div class="grid">'+[...'LMXJVSD'].map(v=>'<b>'+v+'</b>').join('')+'<span></span>'.repeat(offset)
 for(;first(d)===first(day);d=shift(d,1)){
  const source=data.days[d],c=source?.custody
  const item=nightsOnly()&&c?{...source,custody:{provisional:c.provisional,holiday:c.holiday,overnight:c.overnight,status:c.status==='pending'||typeof c.overnight!=='boolean'?'pending':c.overnight?'father':'other',meals:c.overnight?['breakfast','lunch','snack','dinner']:[],delivery:null,transfer:null}}:source
  const status=scopes().includes('custody')&&item?.custody?.status
  const ink=status&&palette()==='both'&&status!=='pending'?dateInk(item.custody,!nightsOnly()&&scopes().includes('school')&&item.school,item.custody.holiday?.length||[0,6].includes(new Date(d+'T12:00:00').getDay())):null
  const attr=ink?' data-ink="'+e(ink.color)+'" data-shadow="'+e(ink.shadow)+'"':''
  html+=button('pick:'+d,(status?paintDay(item.custody,!nightsOnly()&&scopes().includes('school')&&item.school,d):'')+'<span'+attr+'>'+Number(d.slice(8))+'</span><small'+attr+'>'+moMarks(item,status)+'</small>'+studio.monthSticker(d),[status&&item.custody.provisional&&palette()!=='both'?'provisional':'',scopes().includes('custody')?tone(status&&!share(item.custody)?'pending':status):'',[0,6].includes(new Date(d+'T12:00:00').getDay())||status&&item.custody.holiday?.length?'moRed':'',d===today()?'today':'',d===day?'chosen':''].join(' '))
 }
 return html+'</div>'+legend()+colorControl()+(scopes().includes('custody')&&Object.entries(data.days).some(([d,v])=>first(d)===first(day)&&v.custody?.provisional)?'<small class="draft-key">Fechas provisionales</small>':'')+'</article><article><h2>'+format(day)+'</h2>'+notes(day)+controls()+'</article>'
}
const landscape=matchMedia('(orientation: landscape)')
function twoPages(d=day){return landscape.matches&&d<'2198-12-31'}
function pages(d){
 return leaf(d)+(twoPages(d)?leaf(shift(d,1),true):'')
}
landscape.addEventListener('change',()=>{
 if(data&&tab==='book'&&!studio.moving()&&!studio.closed()&&!$('.turning'))render()
})
function icon(name){
 const paths={
  date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
  pen:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4M4 16l4 4',
  pages:'M6 3h10l4 4v11H6ZM16 3v5h4M3 7v14h13M10 12h6m-3-3v6',
  mark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
  paint:'M13 3C6 3 2 8 2 13s5 9 10 8c4-1-2-5 3-6 9 1 9-11-2-12ZM7 12h.2M10 8h.2m4.8 0h.2M18 11h.2',
  book:'M4 18V6q0-3 3-3h12v15H7a2 2 0 0 0 0 4h12M8 3v15m4-15v8l2-2 2 2V3',
  prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',menu:'M4 6h16M4 12h16M4 18h16'
 }
 return '<svg class="inkIcon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
function leaf(d,right=false){
 const date='<label>'+icon('date')+'Elegir fecha<input aria-label="Elegir fecha" type="date" min="2020-01-01" max="2198-12-31" id="day" value="'+d+'"></label>'
 const bar=right?'<button class="bookMenu" data-act="bookmenu" aria-label="Menú">'+icon('menu')+'</button><span class="folioYear">'+d.slice(0,4)+'</span>'+button('day:'+d,'Abrir día'+icon('next')):date+button('now','Hoy')+controls(true)
 const prev=button('prev',icon('prev')+'Anterior'),next=button('next','Siguiente'+icon('next'))
 const foot=right?next:prev+studio.close()+(twoPages(d)?'':next)
 return '<div data-date="'+d+'" class="leaf'+(right?' right':'')+'"><div class="watermark"></div><div class="artwork"></div><div class="bookbar">'+bar+'</div><div class="folioHeading"><h1>'+format(d)+'</h1>'+studio.tools(d,right)+'</div><div class="writing">'+(studio.sheet(d)?'':notes(d))+'</div><div class="pageTurn">'+foot+'</div></div>'
}
function book(){
 return studio.bookView()
}
// Move the crease from the lower outer corner. The back is reflected
// across it, revealing the next page continuously, including on reverse.
const turnDuration=1850
let paperAudio
function preparePaper(){
 if(get('paperSound')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 try{
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  paperAudio??=new Context()
  if(paperAudio.state!=='running')paperAudio.resume().catch(()=>{})
 }catch{/* Turning a page must also work without audio. */}
}
// Short fibres at the edge, a broader swish and a soft landing.
function playPaper(duration=turnDuration,board=false){
 if(get('haptics')==='on'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(12)
 const ctx=paperAudio
 if(!ctx||ctx.state!=='running'||get('paperSound')==='off')return
 try{
  const sr=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(sr*duration/1000),sr)
  const samples=buffer.getChannelData(0)
  const pitch=.94+.12*Math.random()
  const pulse=(t,center,width)=>Math.exp(-((t-center)**2)/(width**2))
  let low=0,mid=0,high=0,grain=0
  for(let i=0;i<samples.length;i++){
   const t=i/samples.length,noise=2*Math.random()-1
   const soft=pulse(t,.47,.205),edge=pulse(t,.115,.044),fall=pulse(t,.844,.062)
   if(i%Math.round(sr*.008)===0)grain=.6+.4*Math.random()
   low+=(noise-low)*.024*pitch
   mid+=(noise-mid)*(.105+.12*soft)*pitch
   high+=(noise-high)*.48*pitch
   const signal=board
    ? .095*low*pulse(t,.36,.19)+.05*(mid-low)*grain*pulse(t,.13,.09)+.56*low*pulse(t,.90,.027)
    : .21*(mid-low)*soft*grain+.13*(high-mid)*(edge+fall+.37*soft)*grain+.48*low*fall
   samples[i]=signal*Math.min(1,t*45,(1-t)*45)
  }
  const src=ctx.createBufferSource()
  src.buffer=buffer;src.connect(ctx.destination)
  src.onended=()=>src.disconnect()
  src.start()
 }catch{/* Sound is optional. */}
}
const bindings={Avellana:'#864522',Burdeos:'#79233a',Bosque:'#205c49',Marino:'#214269',Lavanda:'#67518a',Grafito:'#414148'}
const binding=()=>/^#[0-9a-f]{6}$/i.test(get('binding')||'')?get('binding'):bindings.Avellana
function paperSettings(){
 return '<article class="paperSettings"><h2>Mi agenda de papel</h2><label class="check"><input id="paperSound" type="checkbox" '+(get('paperSound')==='off'?'':'checked')+'>Sonido al pasar la hoja</label><label class="check"><input id="haptics" type="checkbox" '+(get('haptics')==='on'?'checked':'')+'>Vibración suave si el móvil la admite</label><div class="bindingLabel"><label for="binding">Color del lomo</label><input id="binding" type="color" value="'+binding()+'"></div><div class="swatches">'+Object.entries(bindings).map(([name,value])=>'<button type="button" aria-label="'+name+'" title="'+name+'" data-act="leather:'+value+'"></button>').join('')+'</div><div class="bindingSample" aria-hidden="true"><span>Mi agenda</span></div></article>'
}
function styleBinding(value){
 document.body.style.setProperty('--binding',value)
 const input=$('#binding')
 if(!input)return
 input.value=value
 for(const el of document.querySelectorAll('.swatches button')){
  const hex=el.dataset.act.split(':')[1]
  el.style.backgroundColor=hex
  el.setAttribute('aria-pressed',String(hex===value))
 }
}

async function flip(n){
 const stage=$('.spread')
 if(!stage||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const wide=twoPages()&&stage.querySelectorAll(".leaf").length===2
 if(!wide&&landscape.matches)return
 const w=stage.clientWidth/(wide?2:1),h=stage.clientHeight
 if(!w||!h)return
 const left=wide?w:0,backwards=n<0
 const target=document.createElement('div')
 target.className='turn-target'
 target.innerHTML=pages(day);studio.paintPages(target)
 target.inert=true;target.querySelector('[id]')?.removeAttribute('id')
 const original=stage.querySelectorAll('.leaf')
 const top=backwards?target.children[wide?1:0]:original[wide?1:0]
 const under=backwards?original[0]:target.children[0]
 const back=document.createElement('div')
 back.className='turn-back'
 back.inert=true
 if(wide){back.append(under.cloneNode(true));back.querySelector('[id]')?.removeAttribute('id')}
 const shade=document.createElement('div')
 shade.className='turn-shade'
 const floating=document.createElement('div')
 floating.className='floating-page'
 floating.append(back)
 stage.classList.add('turning')
 stage.append(target,floating,shade)
 const fixed=wide?(backwards?target.children[0]:original[0]):null
 if(fixed)fixed.style.zIndex='2'
 top.style.zIndex='3'
 back.style.left=left+'px'
 back.style.width=w+'px'
 const duration=turnDuration,exitDistance=stage.getBoundingClientRect().left+12
 playPaper()
 await new Promise(resolve=>{
  let start
  function frame(t){
   start??=t
   const raw=Math.min(1,(t-start)/duration)
   const f=backwards?1-raw:raw
   const p=f*f*(3-2*f),bend=Math.sin(p*Math.PI)
   const x=w*(1-p),slope=Math.min(.22*w/h,.21,34/w)*bend
   // On a single page the free edge travels beyond the spine before release.
   const release=wide?0:Math.max(0,(p-.86)/.14)**2*exitDistance
   const x1=x+slope*h*.55,x2=x-slope*h*.45
   const den=1+slope*slope,a=(1-slope*slope)/den,b=2*slope/den
   top.style.clipPath='polygon(0 0,'+x1+'px 0,'+x2+'px 100%,0 100%)'
   back.style.clipPath='polygon('+x1+'px 0,100% 0,100% 100%,'+x2+'px 100%)'
   back.style.transform='matrix('+[-a,-b,-b,a,2*x1/den-release,2*slope*x1/den].join(',')+')'
   const angle=90+Math.atan(slope)*180/Math.PI
   const pos=w/2+(x1-slope*h/2-w/2)/Math.sqrt(den)
   back.style.background='linear-gradient('+angle+'deg,#947956 '+pos+'px,#f8ebcc '+(pos+9)+'px,#fffef7 '+(pos+25)+'px,#f9f0d7 '+(pos+69)+'px,#e9dbc0 '+(pos+160)+'px)'
   shade.style.opacity=String(bend)
   shade.style.background='linear-gradient('+angle+'deg,transparent '+(left+pos-10)+'px,#55351742 '+(left+pos)+'px,transparent '+(left+pos+55)+'px)'
   if(raw<1&&stage.isConnected&&landscape.matches===wide)requestAnimationFrame(frame)
   else resolve()
  }
  requestAnimationFrame(frame)
 })
}
// The same A4 artwork is used for preview, printing and download.
function schoolPattern(ctx,owner){
 const tile=document.createElement('canvas')
 tile.width=tile.height=10
 const brush=tile.getContext('2d')
 brush.fillStyle='#fff';brush.fillRect(0,0,10,10)
 ;[fills[owner],fills[owner]].forEach((color,i)=>{brush.fillStyle=color;brush.beginPath();brush.arc(2.5+i*5,2.5+i*5,1.8,0,Math.PI*2);brush.fill()})
 return ctx.createPattern(tile,'repeat')
}
const fills={father:'#c9ebda',other:'#ffe0c2',pending:'#ffffff',plain:'#ffffff',missing:'#f6f5f2'}
async function annual(){
 const year=day.slice(0,4)
 const r=await api('read',{from:year+'-01-01',to:year+'-12-31'})
 if(!Object.keys(r.days).length)throw Error('No hay días disponibles para este año.')
 const visible=scopes().filter(k=>r.scopes.includes(k))
 if(!visible.length)throw Error('Elige al menos un calendario en Ajustes.')
 const canvas=document.createElement('canvas')
 canvas.width=2970;canvas.height=2100
 const c=canvas.getContext('2d')
 const dots={father:schoolPattern(c,'father'),other:schoolPattern(c,'other')}
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
 const write=(s,x,y,sz,colour='#173b40',align='center',weight=600)=>{
  c.fillStyle=colour;c.font=weight+' '+sz+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
 }
 const show=visible.includes('custody'),brand=own&&!previewing()?'#145752':'#733858'
 box(0,0,2970,2100,'#ffffff')
 write(previewing()?'Los días de Nerea':title,70,72,61,brand,'left',700)
 write((show&&Object.values(r.days).some(d=>d.custody?.provisional)?'Fechas provisionales     ':'')+'Calendario familiar  /  '+year,2900,72,49,brand,'right')
 const events={school:['C','Día escolar especial o sin clase','#22559b'],work:['T','Anotación laboral','#674494'],birthday:['★','Cumpleaños','#9c5412'],extra:['E','Extraescolar','#a33956']}
 for(let m=0;m<12;m++){
  const x=70+(m%4)*712,y=150+Math.floor(m/4)*589
  const d=year+'-'+pad(m+1)+'-01'
  const offset=(new Date(d+'T12:00:00').getDay()+6)%7
  box(x,y,693,64,brand)
  const provisional=show&&Object.entries(r.days).some(([date,v])=>first(date)===d&&v.custody?.provisional)
  const monthName=cap(format(d,{month:'long'}))
  if(provisional){
   c.font='600 38px Arial, sans-serif'
   const left=c.measureText(monthName).width
   c.font='italic 700 38px Arial, sans-serif'
   const right=c.measureText(' (provisional)').width
   write(monthName,x+346-right/2,y+33,38,'white')
   write(' (provisional)',x+346+left/2,y+33,38,'white','center','italic 700')
  }else write(monthName,x+346,y+33,38,'white')
  box(x,y+64,693,47,'#f1ede5')
  ;[...'LMXJVSD'].forEach((a,i)=>write(a,x+49+i*99,y+88,27,i>4?'#974123':brand))
  box(x,y+111,693,444,'#cad3d3')
  for(let i=0;i<42;i++){
   const px=x+i%7*99,py=y+111+Math.floor(i/7)*74,s=shift(d,i-offset)
   if(first(s)!==d){box(px+1,py+1,97,72,'#fafaf9');continue}
   const item=r.days[s],kind=show?tone(item?.custody?.status):item?'plain':'missing'
   const draft=show&&item?.custody?.provisional&&kind!=='pending'&&palette()!=='both'
   const fills=familyFills(item?.custody?.provisional)
   if(draft){c.save();c.filter='grayscale(100%)'}
   box(px+1,py+1,97,72,fills[kind])
   if(show&&item?.custody&&kind!=='pending'){
    for(const [a,b,k] of portions(item.custody,visible.includes('school')&&item.school)){
     c.beginPath()
     for(const [u,v] of diagonal(a,b))c.lineTo(px+1+97*u,py+1+72*v)
     c.closePath();c.fillStyle=k==='school'?(dots[schoolOwner(item.custody)]||'white'):fills[tone(k)];c.fill()

    }
   }
   if(draft)c.restore()
   if(!item){write('–',px+49,py+35,25,'#929da0');continue}
   const badges=Object.keys(events).filter(k=>visible.includes(k)&&item[k]&&!(k==='school'&&item[k]==='Día lectivo')&&!(k==='work'&&item[k]==='Fin de semana habitual'))
   const ink=show&&item.custody&&palette()==='both'&&kind!=='pending'?dateInk(item.custody,visible.includes('school')&&item.school,item.custody.holiday?.length||[0,6].includes(new Date(s+'T12:00:00').getDay())):null
   if(ink?.halo){c.save();c.lineWidth=5;c.strokeStyle=ink.halo;c.font='600 34px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeText(Number(s.slice(-2)),px+49,py+(badges.length?24:37));c.restore()}
   write(Number(s.slice(-2))+(kind==='pending'?' ?':''),px+49,py+(badges.length?24:37),34,ink?ink.color:kind==='pending'?'#c9c9c9':kind==='missing'?'#879294':show&&item.custody?.holiday?.length?'#aa3434':'#19393e')
   badges.forEach((k,j)=>write(events[k][0],px+49+(j-(badges.length-1)/2)*22,py+56,21,ink?ink.color:kind==='pending'?'#cecece':events[k][2]))
  }
 }
 if(show)keys().forEach(([k,label],i)=>{const x=70+i*500;box(x,1935,42,38,'#a5b3b0');box(x+2,1937,38,34,k==='school'?dots[palette()==='other'?'other':'father']:familyFills(false)[k]);write(label,x+60,1955,30,brand,'left')})
 let pos=70
 for(const [k,[mark,label,color]] of Object.entries(events))if(visible.includes(k)){
  write(mark+'  '+label,pos,2027,28,color,'left');pos+=c.measureText(mark+'  '+label).width+70
 }
 write('–  Sin datos o fuera del periodo compartido',2900,2027,27,'#495f63','right')
 const jpg=canvas.toDataURL('image/jpeg',.97)
 if(!jpg.startsWith('data:image/jpeg'))throw Error('No se pudo preparar la hoja.')
 const url=URL.createObjectURL(pdfSheet(jpg))
 modal.classList.add('annual')
 modal.innerHTML='<h2>Calendario de '+year+'</h2><p>Una hoja A4 horizontal con tus calendarios visibles.</p><div id="preview"></div><div class="paperActions"><a download="Agenda-'+year+'.pdf">Guardar PDF</a>'+button('print','Imprimir')+button('cancel','Cerrar')+'</div>'
 canvas.setAttribute('aria-label','Vista previa del año '+year);modal.querySelector('#preview').replaceWith(canvas)
 modal.querySelector('a').href=url
 modal.addEventListener('close',()=>{URL.revokeObjectURL(url);modal.classList.remove('annual');modal.replaceChildren()},{once:true})
 modal.showModal()
}
function pdfSheet(jpeg){
 const image=Uint8Array.from(atob(jpeg.split(',')[1]),ch=>ch.charCodeAt(0))
 const encoder=new TextEncoder(),chunks=[],offsets=[0]
 let n=0
 function put(s){const bytes=typeof s==='string'?encoder.encode(s):s;chunks.push(bytes);n+=bytes.length}
 function obj(i,s){offsets[i]=n;put(i+' 0 obj\n'+s+'\n')}
 put('%PDF-1.4\n')
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj')
 obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj')
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Year 4 0 R >> >> /Contents 5 0 R >>\nendobj')
 obj(4,'<< /Type /XObject /Subtype /Image /Width 2970 /Height 2100 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream')
 put(image);put('\nendstream\nendobj\n')
 const draw='q 841.89 0 0 595.28 0 0 cm /Year Do Q\n'
 obj(5,'<< /Length '+draw.length+' >>\nstream');put(draw+'endstream\nendobj\n')
 const start=n
 put('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 return new Blob(chunks,{type:'application/pdf'})
}

function inbox(){
 if(previewing())return '<h1>Avisos</h1><article>Los mensajes privados no se incluyen en la vista previa.</article>'+button('views','Cambiar vista','main')
 return '<h1>Avisos</h1><section id="memoSummary"></section>'+studio.mail()+(family()?button('new','Nuevo mensaje','main'):'')+data.messages.map(m=>'<article><small>'+e(m.name)+' · '+e(m.state)+'</small><h2>'+format(m.day)+(m.last_day!==m.day?' — '+format(m.last_day):'')+'</h2><p>'+e(m.body)+'</p>'+e(m.reply)+(user()&&m.state==='pendiente'?button('reply:'+m.id,'Responder'):'')+'</article>').join('')+
 data.alerts.map(x=>'<article><small>'+new Date(x.at).toLocaleString('es-ES')+'</small><p>'+e(x.body)+'</p></article>').join('')+(!data.messages.length&&!data.alerts.length?'<article>Sin avisos pendientes.</article>':'')
}
function privateInvite(){return location.origin+location.pathname+(get('family')==='other'?'?family=other':'')+'#invite='+get('pending')}
function settings(){
 if(previewing())return '<h1>Vista previa</h1><article><h2>'+modes[preview]+'</h2><p>Solo lectura · Calendarios predeterminados</p>'+scopes().map(k=>'<p>'+glyph[k]+' '+labels[k]+'</p>').join('')+button('views','Cambiar vista')+button('view:owner','Volver a mi agenda','main')+'</article>'
 return installPanel()+'<h1>Ajustes</h1>'+studio.settingsCard()+paperSettings()+'<article><h2>'+e(data.name)+'</h2><label>Al abrir<select id="start">'+opt({home:'Resumen de hoy',calendar:'Calendario mensual',cover:'Portada',book:'Agenda manuscrita',last:'Última vista'},get('start')||'home')+'</select></label>'+(data.role==='reader'&&data.scopes.includes('custody')?'<label>Colores de custodia<select id="family">'+opt({father:'Familia de Mikel',other:'Familia de Miryam'},palette())+'</select></label>':'')+'<h3>Mis calendarios</h3>'+data.scopes.map(k=>'<label class="check"><input type=checkbox data-scope="'+k+'" '+(scopes().includes(k)?'checked':'')+'>'+labels[k]+'</label>').join('')+'</article><article>'+button('push','Activar notificaciones')+button('unpush','Desactivar notificaciones')+(android||ios?button('widget',ios?'Añadir widget al iPhone':'Instalar o vincular widget')+button('removeWidget','Desvincular Agenda · Hoy'):'')+button('unlink','Desvincular teléfono')+'</article><small>Los permisos se gestionan desde el ordenador. Esta agenda requiere Internet.</small>'}
function render(){
 const nav={home:['⌂','Hoy'],calendar:['▦','Mes'],book:['✎','Agenda'],...(!previewing()?{journal:['✐','Notas']}:{}),inbox:['♡','Avisos'],settings:['⚙','Ajustes']}
 if(!nav[tab])tab='home'
 heading()
 $('nav').innerHTML=Object.entries(nav).map(([k,[i,t]])=>button(k,'<b>'+i+'</b>'+t+(k==='inbox'&&!previewing()&&data.messages.some(m=>m.state==='pendiente')?' •':''),tab===k?'active':'')).join('')
 app.innerHTML=(nowReady&&!previewing()&&tab!=='settings'||android&&!standalone()&&!installed&&get('offerWidget')==='1'&&tab==='home'&&!previewing()?installPanel():'')+((android||ios)&&get('offerWidget')==='1'&&!previewing()&&tab==='home'?'<section class="offerWidget">'+button('widget','Añadir widget a inicio')+button('skipWidget','Ahora no')+'</section>':'')+({calendar,book,home,inbox,settings,journal:journal.view})[tab]()
 for(const node of app.querySelectorAll('.month [data-ink]')){node.style.color=node.dataset.ink;node.style.textShadow=node.dataset.shadow}
 for(const node of app.querySelectorAll('.month [data-key]'))node.style.background=familyFills(false)[node.dataset.key]||''
 styleBinding(studio.bindingColor());studio.mount();journal.mount()
 if(!previewing()&&!studio.editing()){save('last',tab);save('lastDay',day)}
}
function openForm(id,heading,content){
 modal.innerHTML='<form id="'+id+'"><h2>'+heading+'</h2>'+content+'<div class="ends">'+button('cancel','Cancelar')+'<button class="main">Confirmar</button></div></form>'
 modal.showModal()
}
const dates=(d=day)=>input('day','Desde',d,'date')+input('end','Hasta',d,'date')
function custodyFields(c={}){return '<label>Custodia<select name="status">'+opt({father:'Con papá',other:'Con mamá',pending:'Por acordar'},c.status||'pending')+'</select></label><label class="check"><input type=checkbox name=night '+(c.overnight?'checked':'')+'>Noche con papá</label>'+input('pickup','Recogida',c.pickup,'time')+'<label class="check"><input type=checkbox name=schoolPickup '+(c.schoolPickup?'checked':'')+'>Recogida en el colegio</label>'+input('delivery','Entrega',c.delivery,'time')+Object.entries({breakfast:'Desayuno',lunch:'Comida',snack:'Merienda',dinner:'Cena'}).map(([k,n])=>'<label class="check"><input type=checkbox name="'+k+'" '+(c.meals?.includes(k)?'checked':'')+'>'+n+' con papá</label>').join('')}
function editFields(k){
 const old=data.days[day][k]
 $('#fields').innerHTML=k==='custody'?custodyFields(old):'<label>'+labels[k]+'<textarea name=text maxlength=900>'+e(old||'')+'</textarea></label>'
}
function value(d){return d.scope==='custody'?{label:d.status==='father'?'Con papá':d.status==='other'?'Con mamá':'Por acordar',status:d.status,meals:['breakfast','lunch','snack','dinner'].filter(k=>d[k]),overnight:!!d.night,schoolPickup:!!d.schoolPickup,pickup:d.pickup,delivery:d.delivery}:d.text}
function reply(id){
 const m=data.messages.find(m=>m.id===id)
 openForm('decide','Responder a la solicitud','<p>'+e(m.body)+'</p><p>'+m.day+' — '+m.last_day+'</p><input type=hidden name=id value="'+m.id+'"><label>Decisión<select name=state>'+opt({rechazada:'Rechazar',alternativa:'Proponer alternativa',aceptada:'Aceptar y modificar custodia'},'alternativa')+'</select></label><label>Respuesta<textarea name=reply maxlength=900></textarea></label><fieldset hidden><legend>Nuevo reparto para todo el intervalo</legend>'+custodyFields()+'</fieldset>')
}
async function submit(form){
 if(form.id==='personalMemo')return journal.submit(form)
 if(previewing())return
 let d=Object.fromEntries(new FormData(form)),op=form.id
 if(op==='claim')return acceptLink(d.invite)
 {
  if(op==='change'||op==='decide'){
   if(op==='decide')d.scope='custody'
   d.revision=data.revision;d.value=d.reset?null:value(d)
   if((op==='change'||d.state==='aceptada')&&!confirm('¿Confirmas la modificación de la planificación?'))return
  }
  await api(op,d);modal.close();flash(op==='message'?'Mensaje enviado':'Guardado')
 }
 await load()
}
async function notify(on){
 if(!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('Instala la agenda en la pantalla de inicio y ábrela desde el icono.')
 if(on&&(await Notification.requestPermission())!=='granted')throw Error('Permiso de notificación no concedido')
 const sw=await navigator.serviceWorker.ready
 let sub=await sw.pushManager.getSubscription()
 if(!on){await api('unpush');if(sub)await sub.unsubscribe();flash('Notificaciones desactivadas');return}
 if(!sub)sub=await sw.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(vapid.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))})
 await api('push',sub.toJSON());flash('Notificaciones activadas')
}
async function act(a){
 const [op,v]=a.split(':')
 if(op==='leather'&&!previewing()&&Object.values(bindings).includes(v)){await studio.changeBinding(v);save('binding',v);styleBinding(v);return}
 if(op==='bookmenu'){
  modal.innerHTML='<h2>Mi agenda</h2><div class="bookChoices">'+$('nav').innerHTML+(administrator()?button('views','Cambiar vista'):'')+button('reload','Actualizar')+button('cancel','Volver al libro')+'</div>'
  modal.showModal();return
 }
 if(modal.open&&modal.querySelector('.bookChoices'))modal.close()
 if(op==='views')return viewMenu()
 if(op==='view'){
  if(!administrator()||!Object.hasOwn(modes,v))return
  preview=v;studio.reset();modal.close();render();return
 }
 if(previewing()&&!['cancel','calendar','home','inbox','settings','book','prev','next','now','pick','day','annual','print','reload','monthNight','monthDetail'].includes(op)){
  flash('Vista previa de solo lectura. Vuelve a «Mi vista» para hacer cambios.');return
 }
 if(op==='memo')return journal.action(v,a.split(':')[2])
 if(['home','calendar','book','inbox','settings','journal'].includes(op)){if(op==='book')preparePaper();nowReady=false;$('#notice').textContent=''}
 if(op==='copyOriginal'){
  try{await navigator.clipboard.writeText(privateInvite());flash('Enlace copiado. Ábrelo en tu navegador habitual.')}catch{flash('Abre el enlace original desde el mensaje o el QR.')}
  return
 }
 if(op==='monthNight'||op==='monthDetail'){save('monthView.'+role(),op==='monthNight'?'night':'detail');render();return}
 if(op==='annual')return annual()
 if(op==='print'){if(typeof window.print==='function')window.print();else flash('Guarda el PDF e imprime desde el visor.');return}
 if(op==='openHere')return connect(true)
 if(op==='paste'){
  let v
  try{v=await navigator.clipboard.readText()}catch{if($('.rescue'))$('.rescue').open=true;flash('Pega la invitación en el campo.');return}
  return acceptLink(v)
 }
 if(op==='copyInvite'){
  try{await navigator.clipboard.writeText(privateInvite());welcome('Invitación copiada. En Safari pulsa Compartir → Añadir a pantalla de inicio. Si aparece «Abrir como app web», actívalo. Pulsa Añadir, abre el icono y pulsa «Pegar y abrir».')}
  catch{welcome('Copia el enlace original desde el mensaje. En Safari pulsa Compartir → Añadir a pantalla de inicio. Abre el icono y pulsa «Pegar y abrir».')}
  return
 }
 if(op==='install'&&install){
  const ev=install;install=null
  try{
   await ev.prompt()
   if((await ev.userChoice)?.outcome==='accepted'){installed=true;flash('Abre tu agenda desde el nuevo icono.')}
  }catch{flash('Puedes añadir el icono desde el menú del navegador.')}
  syncInstall();return
 }
 if(op==='cancel')return modal.close()
 if(op==='unlink'){
  if(confirm('Necesitarás una nueva invitación. ¿Desvincular?')){
   try{await api('logout')}catch{if(!confirm('Sin conexión. Revoca también este teléfono en el ordenador. ¿Borrar el acceso local?'))return}
   Object.keys(localStorage).filter(k=>k.startsWith(prefix)).forEach(k=>localStorage.removeItem(k));location.reload()
  }return
 }
 if(op==='push'||op==='unpush')return notify(op==='push')
 if(op==='iosCopy')return iphoneWidget()
 if(op==='widget')return widgetPanel()
 if(op==='pairWidget')return linkWidget()
 if(op==='removeWidget'){if(confirm('¿Desvincular el widget de este teléfono?')){await widgetApi('remove');flash('Widget desvinculado.')}return}
 if(op==='skipWidget'){save('offerWidget','0');render();return}
 if(op==='copy'){const box=modal.querySelector('input');try{await navigator.clipboard.writeText(box.value);modal.querySelector('[data-act=copy]').textContent='Copiado'}catch{box.type='text';box.focus();box.select()}return}
 if(op==='edit'){
  openForm('change','Editar planificación',dates()+'<label>Calendario<select id="scope" name=scope>'+opt(labels,'custody')+'</select></label><div id="fields"></div><label class="check"><input type=checkbox name=reset>Recuperar el plan base de escritorio</label><small>La excepción sustituye este apartado para los días elegidos hasta que la retires.</small>');editFields('custody');return
 }
 if(op==='reply')return reply(v)
 if(op==='new')return openForm('message','Comunicar a Mikel','<label>Tipo<select name=kind>'+opt({'info':'Informar · sin aprobación',...(data.scopes.includes('custody')?{request:'Solicitar cambio de custodia'}:{})},'info')+'</select></label>'+dates()+'<label>Mensaje, horarios o propuesta<textarea required name=body maxlength=1000></textarea></label>')
 if(['calendar','book','home','inbox','settings','journal'].includes(op)){const entering=tab!=='book'&&op==='book';tab=op;studio.reset();if(entering)studio.enter();if(tab==='home')day=today();window.scrollTo(0,0)}
 if(op==='pick'&&tab==='calendar'&&first(day)===first(v)&&data){day=v;render();return}
 if(op==='pick'||op==='day'){studio.reset();day=v;if(op==='day')tab='book'}
 if(op==='now')day=today()
 if(op==='next'||op==='prev'){
   const n=op==='next'?1:-1
   const step=tab==='book'&&landscape.matches?2:1
   let target=tab==='calendar'?next(day,n):shift(day,n*step)
   if(step===2&&target<'2020-01-01'&&day>'2020-01-01')target='2020-01-01'
   if(target<'2020-01-01'||target>'2198-12-31')return
   if(tab==='book'){
    preparePaper()
    if(!data.days[target]||!data.days[shift(target,1)]){
     const result=await api('read',{from:first(target),to:shift(next(target),30)})
     if(!data)return
     data=result
    }
    day=target
    try{await flip(n)}finally{if(data)render()}
    return
   }
   day=target
 }
 if(tab==='book'&&['prev','next','day'].includes(op))window.scrollTo(0,0)
 if(['pick','prev','next','day'].includes(op)&&data?.days[day]&&data.days[shift(day,1)]&&tab!=='calendar'){render();return}
 await load()
}
function run(fn){if(loading)return;loading=true;Promise.resolve().then(fn).catch(err=>{if(modal.open)alert(err.message);else flash(err.message)}).finally(()=>loading=false)}
document.addEventListener('submit',ev=>{ev.preventDefault();run(()=>submit(ev.target))})
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(b)run(()=>act(b.dataset.act))})
document.addEventListener('input',ev=>{
 if(ev.target.id==='binding'&&!previewing())styleBinding(ev.target.value)
})
document.addEventListener('change',ev=>{
 const t=ev.target
 if((t.id==='moMonth'||t.id==='moYear')&&!loading){
  const target=$('#moYear').value+'-'+$('#moMonth').value+'-01'
  if(/^\d{4}-\d{2}-01$/.test(target)){day=target;run(load)}
  return
 }
 if(t.id==='childScheme'||t.hasAttribute('data-child-index')){
  if(t.id==='childScheme')picked.index=Number(t.value)
  else{
   picked.custom=childPalette.colorsOf(picked).slice()
   picked.custom[Number(t.dataset.childIndex)]=t.value
   picked.index=childPalette.palettes.length
  }
  save('childColors',JSON.stringify(picked));render()
  if($('#childColors'))$('#childColors').open=true
  return
 }
 if(t.id==='binding'&&!previewing()){const v=t.value;run(async()=>{await studio.changeBinding(v);save('binding',v);styleBinding(v)})}
 if(t.id==='haptics'&&!previewing())save('haptics',t.checked?'on':'off')
 if(t.id==='paperSound'&&!previewing()){
  save('paperSound',t.checked?'on':'off')
  if(t.checked)preparePaper()
 }
 if(t.id==='scope')editFields(t.value)
 if(t.name==='state')modal.querySelector('fieldset').hidden=t.value!=='aceptada'
 if(t.id==='family'){save('family',t.value);flash('Colores guardados')}
 if(t.id==='start'){save('start',t.value);flash('Pantalla inicial guardada')}
 if(t.id==='day'&&t.value&&t.validity.valid){day=t.value;run(load)}
 if(t.dataset.scope)save('hide',[...document.querySelectorAll('[data-scope]:not(:checked)')].map(x=>x.dataset.scope).join(','))
})
let x,y
app.ontouchstart=ev=>{x=ev.touches[0].clientX;y=ev.touches[0].clientY}
app.ontouchmove=ev=>{
 const el=$('.spread:not(.turning)'),dx=ev.touches[0].clientX-x
 if(!el||studio.editing()||loading||ev.touches.length!==1||Math.abs(dx)<15||Math.abs(dx)<Math.abs(ev.touches[0].clientY-y)*1.4||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 el.style.setProperty('--lift',Math.min(42,Math.abs(dx)*.45)+'px')
 el.classList.toggle('liftLeft',dx>0);el.classList.toggle('liftRight',dx<0)
}
function releaseLift(){$('.spread')?.classList.remove('liftRight','liftLeft')}
app.ontouchcancel=releaseLift
app.ontouchend=ev=>{releaseLift();if(studio.editing()||studio.closed())return;const dx=ev.changedTouches[0].clientX-x;if(['book','calendar'].includes(tab)&&data&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(ev.changedTouches[0].clientY-y)*1.4)run(()=>act(dx<0?'next':'prev'))}
addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();install=ev;syncInstall()})
addEventListener('appinstalled',()=>{installed=true;syncInstall()})
addEventListener('offline',()=>{if(token){seq++;data=null;journal.clear();modal.close();$('#views')?.remove();app.innerHTML='<article>Sin conexión. La agenda necesita Internet.</article>';$('nav').innerHTML=''}})
addEventListener('online',()=>{if(!connecting)load()})
document.addEventListener('visibilitychange',()=>{if(!studio.moving()&&!studio.editing()&&!document.hidden&&!modal.open&&!loading&&!connecting&&token)load()})
addEventListener('hashchange',()=>{if(location.hash==='#notes'&&token&&!modal.open&&!studio.editing()){history.replaceState(null,'',location.pathname);day=today();run(()=>act('journal'))}})
if(location.hash==='#notes'&&token){tab='journal';day=today();history.replaceState(null,'',location.pathname)}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
if(document.prerendering)document.addEventListener('prerenderingchange',()=>load(),{once:true});else load()
