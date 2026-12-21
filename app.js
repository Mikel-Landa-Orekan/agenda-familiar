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
if(inv&&/^[a-f0-9]{64}$/.test(inv)){if(!token)save('pending',inv);history.replaceState(null,'',location.pathname)}
if(tab==='last')tab=get('last')||'home'
let user=()=>['desktop','owner'].includes(data?.role),family=()=>['mother','child'].includes(data?.role)
const scopes=()=>data.scopes.filter(k=>!(get('hide')||'').split(',').includes(k))
const button=(a,t,c='')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>'
const input=(name,label,value='',type='text')=>'<label>'+label+'<input type="'+type+'" name="'+name+'" value="'+e(value)+'" '+(type==='date'?'min="2020-01-01" max="2198-12-31"':'maxlength="900"')+'></label>'
const opt=(values,value)=>Object.entries(values).map(([v,n])=>'<option value="'+e(v)+'" '+(v===value?'selected':'')+'>'+e(n)+'</option>').join('')
function flash(t){$('#notice').textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>$('#notice').textContent='',4700)}
async function api(op,p={},auth=token){
 const r=await fetch(base,{method:'POST',headers:{apikey,'content-type':'application/json'},cache:'no-store',body:JSON.stringify({op,p,token:auth}),signal:AbortSignal.timeout?.(18000)})
 const j=await r.json();if(!r.ok)throw Object.assign(Error(j.code==='P0001'?j.message:'No se pudo completar la operación'),{denied:j.code==='P0001'});return j
}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const android=/Android/i.test(navigator.userAgent)
const embedded=/; wv\)|FBAN|FBAV|Instagram|GSA\//i.test(navigator.userAgent)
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
 if(/SamsungBrowser/i.test(ua))return 'En Samsung Internet pulsa <b>☰ → Añadir página a → Pantalla de inicio</b>.'
 if(/Firefox|Fennec/i.test(ua))return 'En Firefox abre el menú y pulsa <b>Instalar</b> o <b>Añadir a la pantalla de inicio</b>.'
 if(/EdgA?\//i.test(ua))return 'En Edge abre el menú y elige <b>Agregar al teléfono</b> o <b>Instalar aplicación</b>.'
 if(navigator.brave||/Brave/i.test(ua))return 'En Brave pulsa <b>⋮ → Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'
 if(/Chrome\//i.test(ua))return 'En el menú <b>⋮</b> pulsa <b>Añadir a pantalla de inicio → Instalar</b>.'
 return 'Busca <b>Instalar</b> o <b>Añadir a pantalla de inicio</b> en el menú del navegador.'
}
function installPanel(){
 if(standalone()||installed)return ''
 const how=installHelp()
 return '<section class="install">'+(nowReady?'<strong>✓ Agenda vinculada</strong>':'<strong>Tu agenda en el móvil</strong>')+(install?button('install','Instalar','main'):'<p>'+how+'</p>')+'</section>'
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
 if(!force&&!standalone()){
  if(embedded)return welcome('Abre el enlace original en '+(ios?'Safari':'tu navegador habitual')+' para vincular la agenda. Si lo necesitas, copia el enlace y ábrelo allí.',button('copyOriginal','Copiar enlace privado','main'))
  if(ios)return welcome('Para añadir el icono a tu iPhone o iPad, copia primero la invitación.',button('copyInvite','Copiar invitación','main')+button('openHere','Usar solo en Safari'))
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
  save('token',k);token=k;inv=null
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
 const result=await api('read',{from,to})
 if(id!==seq)return
 if((result.role==='owner')!==own)throw Error('Esta invitación corresponde a la otra aplicación')
 data=result;document.body.classList.add('ready');render()
 }catch(err){
 if(id!==seq)return
 data=null;modal.close();$('nav').innerHTML=''
 if(err.denied&&inv&&valid(inv)){localStorage.removeItem(prefix+'token');token=null;save('pending',inv);inv=null;connecting=false;return connect()}
 app.innerHTML='<article><h2>Agenda no disponible</h2><p>'+e(err.message)+'</p><p>Comprueba Internet o solicita una nueva invitación si el acceso ha caducado.</p>'+button('reload','Reintentar')+button('unlink','Cambiar vinculación')+'</article>'
 }
}
const person=v=>v==='father'?(user()?'Conmigo':'Con papá'):v==='other'?(data.role==='mother'?'Conmigo':'Con mamá'):'Por acordar'
function describe(k,o){
 if(k!=='custody')return o
 if(!o)return ''
 const meals={breakfast:'desayuno',lunch:'comida',snack:'merienda',dinner:'cena'}
 return [person(o.status),user()&&o.label&&!o.label.includes('progenitor')?o.label:'',(o.meals||[]).map(k=>meals[k]||k).join(', '),o.overnight?'Noche con papá':'',o.pickup?'Recogida '+o.pickup:'',o.delivery?'Entrega '+o.delivery:'',...(o.holiday||[])].filter(Boolean).join(' · ')
}
function notes(d){
 const info=data.days[d];if(!info)return '<p>Sin planificación disponible para esta fecha.</p>'
 return scopes().map(k=>{const s=describe(k,info[k]);return s?'<div class="note '+k+'"><i>'+glyph[k]+'</i><div><small>'+labels[k]+'</small><b>'+e(s)+'</b></div></div>':''}).join('')||'<p>Sin anotaciones visibles.</p>'
}
function picker(){return '<div class="picker">'+button('prev','‹')+'<input aria-label="Fecha" type="date" min="2020-01-01" max="2198-12-31" id="day" value="'+day+'">'+button('now','Hoy')+button('next','›')+'</div>'}
function controls(){return data.days[day]?(user()?button('edit','✎ Editar día','main'):family()?button('new','Informar o pedir un cambio','main'):''):''}
function home(){
 const days=Object.keys(data.days).sort().filter(d=>d>day),now=data.days[day]?.custody
 const change=scopes().includes('custody')&&now&&days.find(d=>data.days[d].custody?.status!==now.status)
 let events=days.filter(d=>['birthday','extra'].some(k=>scopes().includes(k)&&data.days[d][k])).slice(0,4)
 return '<section class="hero"><small>'+e(data.name)+' · '+format(day,{year:'numeric'})+'</small><h1>'+format(day)+'</h1><div class="sun">☀</div>'+button('calendar','Ver calendario →')+'</section><article>'+notes(day)+controls()+'</article>'+
 (change?'<article><small>Próximo cambio</small>'+button('day:'+change,format(change)+' · '+person(data.days[change].custody.status))+'</article>':'')+
 (events.length?'<article><h2>Próximos planes</h2>'+events.map(d=>button('day:'+d,'<small>'+format(d)+'</small>'+e(['birthday','extra'].map(k=>scopes().includes(k)&&data.days[d][k]).filter(Boolean).join(' · ')),'row')).join('')+'</article>':'')
}
function calendar(){
 let d=first(day),offset=(new Date(d+'T12:00:00').getDay()+6)%7
 let html='<article class="month"><h2>'+format(d,{month:'long',year:'numeric'})+'</h2>'+picker()+'<div class="grid">'+[...'LMXJVSD'].map(v=>'<b>'+v+'</b>').join('')+'<span></span>'.repeat(offset)
 for(;first(d)===first(day);d=shift(d,1)){
  const item=data.days[d],status=scopes().includes('custody')&&item?.custody?.status
  html+=button('pick:'+d,Number(d.slice(8))+'<small>'+scopes().filter(k=>k!=='custody'&&item?.[k]&&!(k==='school'&&item[k]==='Día lectivo')).map(k=>glyph[k]).join('')+'</small>',[status||'',d===today()?'today':'',d===day?'chosen':''].join(' '))
 }
 return html+'</div>'+(scopes().includes('custody')?'<p class="legend">🟢 Papá　🟠 Mamá　○ Por acordar</p>':'')+'</article><article><h2>'+format(day)+'</h2>'+notes(day)+controls()+'</article>'
}
function book(){
 return picker()+'<section class="cover"><div class="leaf"><h1>'+format(day)+'</h1>'+notes(day)+controls()+'</div><div class="leaf right"><h1>'+format(shift(day,1))+'</h1>'+notes(shift(day,1))+'</div></section><div class="ends">'+button('prev','‹ Anterior')+button('next','Siguiente ›')+'</div>'
}
function inbox(){
 return '<h1>Avisos</h1>'+(family()?button('new','Nuevo mensaje','main'):'')+data.messages.map(m=>'<article><small>'+e(m.name)+' · '+e(m.state)+'</small><h2>'+format(m.day)+(m.last_day!==m.day?' — '+format(m.last_day):'')+'</h2><p>'+e(m.body)+'</p>'+e(m.reply)+(user()&&m.state==='pendiente'?button('reply:'+m.id,'Responder'):'')+'</article>').join('')+
 data.alerts.map(x=>'<article><small>'+new Date(x.at).toLocaleString('es-ES')+'</small><p>'+e(x.body)+'</p></article>').join('')+(!data.messages.length&&!data.alerts.length?'<article>Sin avisos pendientes.</article>':'')
}
function settings(){return installPanel()+'<h1>Ajustes</h1><article><h2>'+e(data.name)+'</h2><label>Al abrir<select id="start">'+opt({home:'Resumen de hoy',calendar:'Calendario mensual',book:'Agenda manuscrita',last:'Última vista'},get('start')||'home')+'</select></label><h3>Mis calendarios</h3>'+data.scopes.map(k=>'<label class="check"><input type=checkbox data-scope="'+k+'" '+(scopes().includes(k)?'checked':'')+'>'+labels[k]+'</label>').join('')+'</article><article>'+button('push','Activar notificaciones')+button('unpush','Desactivar notificaciones')+(user()?button('widget','Vincular widget Android'):'')+button('unlink','Desvincular teléfono')+'</article><small>Los permisos se gestionan desde el ordenador. Esta agenda requiere Internet.</small>'}
function render(){
 const nav={home:['⌂','Hoy'],calendar:['▦','Mes'],book:['✎','Agenda'],inbox:['♡','Avisos'],settings:['⚙','Ajustes']}
 if(!nav[tab])tab='home'
 $('#brand').textContent=title
 $('nav').innerHTML=Object.entries(nav).map(([k,[i,t]])=>button(k,'<b>'+i+'</b>'+t+(k==='inbox'&&data.messages.some(m=>m.state==='pendiente')?' •':''),tab===k?'active':'')).join('')
 app.innerHTML=(nowReady&&tab!=='settings'?installPanel():'')+({calendar,book,home,inbox,settings})[tab]()
 save('last',tab)
}
function openForm(id,heading,content){
 modal.innerHTML='<form id="'+id+'"><h2>'+heading+'</h2>'+content+'<div class="ends">'+button('cancel','Cancelar')+'<button class="main">Confirmar</button></div></form>'
 modal.showModal()
}
const dates=(d=day)=>input('day','Desde',d,'date')+input('end','Hasta',d,'date')
function custodyFields(c={}){return '<label>Custodia<select name="status">'+opt({father:'Con papá',other:'Con mamá',pending:'Por acordar'},c.status||'pending')+'</select></label><label class="check"><input type=checkbox name=night '+(c.overnight?'checked':'')+'>Noche con papá</label>'+input('pickup','Recogida',c.pickup,'time')+input('delivery','Entrega',c.delivery,'time')+Object.entries({breakfast:'Desayuno',lunch:'Comida',snack:'Merienda',dinner:'Cena'}).map(([k,n])=>'<label class="check"><input type=checkbox name="'+k+'" '+(c.meals?.includes(k)?'checked':'')+'>'+n+' con papá</label>').join('')}
function editFields(k){
 const old=data.days[day][k]
 $('#fields').innerHTML=k==='custody'?custodyFields(old):'<label>'+labels[k]+'<textarea name=text maxlength=900>'+e(old||'')+'</textarea></label>'
}
function value(d){return d.scope==='custody'?{label:d.status==='father'?'Con papá':d.status==='other'?'Con mamá':'Por acordar',status:d.status,meals:['breakfast','lunch','snack','dinner'].filter(k=>d[k]),overnight:!!d.night,pickup:d.pickup,delivery:d.delivery}:d.text}
function reply(id){
 const m=data.messages.find(m=>m.id===id)
 openForm('decide','Responder a la solicitud','<p>'+e(m.body)+'</p><p>'+m.day+' — '+m.last_day+'</p><input type=hidden name=id value="'+m.id+'"><label>Decisión<select name=state>'+opt({rechazada:'Rechazar',alternativa:'Proponer alternativa',aceptada:'Aceptar y modificar custodia'},'alternativa')+'</select></label><label>Respuesta<textarea name=reply maxlength=900></textarea></label><fieldset hidden><legend>Nuevo reparto para todo el intervalo</legend>'+custodyFields()+'</fieldset>')
}
async function submit(form){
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
 if(['home','calendar','book','inbox','settings'].includes(op))nowReady=false
 if(op==='copyOriginal'){
  try{await navigator.clipboard.writeText(location.origin+location.pathname+'#invite='+get('pending'));flash('Enlace copiado. Ábrelo en tu navegador habitual.')}catch{flash('Abre el enlace original desde el mensaje o el QR.')}
  return
 }
 if(op==='openHere')return connect(true)
 if(op==='paste'){
  let v
  try{v=await navigator.clipboard.readText()}catch{if($('.rescue'))$('.rescue').open=true;flash('Pega la invitación en el campo.');return}
  return acceptLink(v)
 }
 if(op==='copyInvite'){
  try{await navigator.clipboard.writeText(get('pending'));welcome('Invitación copiada. En Safari pulsa Compartir → Añadir a pantalla de inicio. Si aparece «Abrir como app web», actívalo. Pulsa Añadir, abre el icono y pulsa «Pegar y abrir».')}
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
 if(op==='widget'){
  let key=await api('widget')
  modal.innerHTML='<h2>Widget Android</h2><p><a href="https://github.com/Mikel-Landa-Orekan/agenda-familiar/releases/download/widget-v1/Widget-Agenda.apk">Descargar Widget Agenda para Android (APK)</a></p><p>En la aplicación Widget Agenda pega este código de un solo uso. Caduca en diez minutos.</p><input readonly value="'+key+'">'+button('copy','Copiar código')+button('cancel','Cerrar')
  modal.showModal();return
 }
 if(op==='copy'){await navigator.clipboard.writeText(modal.querySelector('input').value);$('dialog button').textContent='Copiado';return}
 if(op==='edit'){
  openForm('change','Editar planificación',dates()+'<label>Calendario<select id="scope" name=scope>'+opt(labels,'custody')+'</select></label><div id="fields"></div><label class="check"><input type=checkbox name=reset>Recuperar el plan base de escritorio</label><small>La excepción sustituye este apartado para los días elegidos hasta que la retires.</small>');editFields('custody');return
 }
 if(op==='reply')return reply(v)
 if(op==='new')return openForm('message','Comunicar a Mikel','<label>Tipo<select name=kind>'+opt({'info':'Informar · sin aprobación',...(data.scopes.includes('custody')?{request:'Solicitar cambio de custodia'}:{})},'info')+'</select></label>'+dates()+'<label>Mensaje, horarios o propuesta<textarea required name=body maxlength=1000></textarea></label>')
 if(['calendar','book','home','inbox','settings'].includes(op)){tab=op;if(tab==='home')day=today();window.scrollTo(0,0)}
 if(op==='pick'||op==='day'){day=v;if(op==='day')tab='book'}
 if(op==='now')day=today()
 if(op==='next'||op==='prev'){
   const n=op==='next'?1:-1
   day=tab==='calendar'?next(day,n):shift(day,n*(matchMedia('(min-width:800px)').matches?2:1))
   if(day<'2020-01-01'||day>'2198-12-31')day=today()
   if(tab==='book'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const sheet=$('.leaf'+(n>0&&matchMedia('(min-width:800px)').matches?'.right':''))
    if(sheet){const frames=Array.from({length:25},(_,i)=>{const a=i/24;return {transform:'perspective(1100px) rotateY('+(-n*a*88)+'deg) skewY('+n*5*Math.sin(Math.PI*a)+'deg)',filter:'brightness('+(1-.23*a)+')',transformOrigin:n>0?'left':'right'}})
     await sheet.animate(frames,{duration:530,easing:'ease-in'}).finished}
   }
 }
 if(['pick','prev','next','day'].includes(op)&&data?.days[day]&&tab!=='calendar'){render();return}
 await load()
}
function run(fn){if(loading)return;loading=true;Promise.resolve().then(fn).catch(err=>{if(modal.open)alert(err.message);else flash(err.message)}).finally(()=>loading=false)}
document.addEventListener('submit',ev=>{ev.preventDefault();run(()=>submit(ev.target))})
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(b)run(()=>act(b.dataset.act))})
document.addEventListener('change',ev=>{
 const t=ev.target
 if(t.id==='scope')editFields(t.value)
 if(t.name==='state')modal.querySelector('fieldset').hidden=t.value!=='aceptada'
 if(t.id==='start'){save('start',t.value);flash('Pantalla inicial guardada')}
 if(t.id==='day'&&t.value&&t.validity.valid){day=t.value;run(load)}
 if(t.dataset.scope)save('hide',[...document.querySelectorAll('[data-scope]:not(:checked)')].map(x=>x.dataset.scope).join(','))
})
let x
app.ontouchstart=ev=>{x=ev.touches[0].clientX}
app.ontouchend=ev=>{const dx=ev.changedTouches[0].clientX-x;if(['book','calendar'].includes(tab)&&data&&Math.abs(dx)>85)run(()=>act(dx<0?'next':'prev'))}
addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();install=ev;syncInstall()})
addEventListener('appinstalled',()=>{installed=true;syncInstall()})
addEventListener('offline',()=>{if(token){seq++;data=null;modal.close();app.innerHTML='<article>Sin conexión. La agenda necesita Internet.</article>';$('nav').innerHTML=''}})
addEventListener('online',()=>{if(!connecting)load()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&!loading&&!connecting&&token)load()})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
if(document.prerendering)document.addEventListener('prerenderingchange',()=>load(),{once:true});else load()
