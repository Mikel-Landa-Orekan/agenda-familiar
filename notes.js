const journal=(()=>{
 let records=null,scope='month',needle='',pending=null,version=0
 const kinds={note:'Nota',notice:'Aviso',reminder:'Recordatorio'}
 const stamps={note:'✎',notice:'!',reminder:'◷'}
 const short=id=>id.slice(0,6).toUpperCase()
 const safe=()=>data&&!previewing()&&token
 const fold=s=>stickerIndex.clean(s)
 const local=t=>{const d=new Date(t);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
 async function request(op,p){
  if(!safe())throw Error('Abre tu propia agenda')
  const r=await fetch(base.replace('agenda_familiar_v1','agenda_notes_v1'),{method:'POST',headers:{apikey,'content-type':'application/json'},cache:'no-store',body:JSON.stringify({op,p,token}),signal:AbortSignal.timeout?.(16000)})
  if(!r.ok){const j=await r.json();throw Error(j.code==='P0001'?j.message:'No se pudo acceder a las notas')}
  return r.json()
 }
 function clear(){version++;records=null;pending=null;needle='';scope='month'}
 const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})
 function view(){
  if(!safe())return '<article>Las notas solo están disponibles en tu propia vista.</article>'
  return '<section class="memo"><div class="memoLine"><h1>Mis notas</h1>'+button('memo:new','＋ Crear','main')+'</div><div class="memoLine">'+button('memo:prev','‹')+'<input id="memoMonth" type="month" aria-label="Mes" value="'+day.slice(0,7)+'">'+button('memo:next','›')+'</div><input id="memoQuery" type="search" placeholder="Buscar en este mes…" aria-label="Buscar en las notas" value="'+e(needle)+'" autocomplete="off"><div class="memoTabs">'+Object.entries({month:'Todas',own:'Privadas',sent:'Compartidas',received:'Recibidas',reminder:'Recordatorios',notice:'Avisos',done:'Hechas'}).map(([v,t])=>button('memo:'+v,t,scope===v?'active':'')).join('')+'</div><div id="memoList" aria-live="polite">Cargando…</div></section>'
 }
 function list(){
  const target=$('#memoList')
  if(!target||!records||!safe())return
  const rows=records.items.filter(o=>{
   const match={month:true,own:o.mine&&!o.to?.length,sent:o.mine&&o.to?.length,received:!o.mine,done:o.done,reminder:o.kind==='reminder',notice:o.kind==='notice'}[scope]
   return match&&fold(needle).split(/\s+/).every(w=>fold(o.body+' '+o.author+' '+kinds[o.kind]).includes(w))
  })
  const peers=ids=>ids.map(id=>e(records.people.find(x=>x.id===id)?.name||'Acceso retirado')+' · '+short(id)).join(', ')
  target.innerHTML='<small>Tu acceso · '+short(records.me)+' · '+rows.length+' '+(rows.length===1?'anotación':'anotaciones')+'</small>'+
   (rows.map(o=>'<article class="memoCard '+o.kind+(o.done?' completed':'')+'"><div class="memoLine"><b>'+stamps[o.kind]+' '+kinds[o.kind]+'</b><small>'+dateLabel(o.day)+'</small></div><p dir="auto">'+e(o.body)+'</p>'+
   (o.due?'<strong>'+new Date(o.due).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})+'</strong>':'')+
   '<small>'+(o.mine?(o.to?.length?'Compartida con '+peers(o.to):'Solo tú'):'De '+e(o.author)+' · Solo lectura')+(o.done?' · Hecha':'')+'</small>'+
   (o.mine?'<div class="memoLine">'+button('memo:edit:'+o.id,'Editar')+button('memo:toggle:'+o.id,o.done?'Reabrir':'Hecha')+button('memo:delete:'+o.id,'Eliminar')+'</div>':'')+'</article>').join('')||'<article><h2>Sin anotaciones</h2>Las nuevas notas son privadas. Solo se comparten si eliges a alguien.</article>')+
   (!records.subscribed?'<article><small>Los recordatorios aparecen en Avisos. Para recibirlos también con la agenda cerrada, activa las notificaciones en este dispositivo.</small>'+button('push','Activar notificaciones')+'</article>':'')
 }
 async function refresh(){
  const id=++version, target=$('#memoList')
  records=null
  if(!target||!safe())return
  try{
   const obj=await request('list',{from:first(day),to:shift(next(day),-1)})
   if(id!==version||!target.isConnected||!safe())return
   records=obj;list()
  }catch(err){if(id===version&&target.isConnected)target.innerHTML='<article>'+e(err.message)+button('reload','Reintentar')+'</article>'}
 }
 function editingNote(o){
  pending=o||null
  const d=o?.day||day, time=o?.due?local(o.due):d>today()?d+'T09:00':local(Date.now()+3600000)
  modal.className='memoEditor'
  modal.innerHTML='<form id="personalMemo" autocomplete="off"><div class="memoLine"><h2>'+(o?'Editar':'Nueva anotación')+'</h2>'+button('cancel','Cerrar')+'</div>'+
   '<div class="memoLine"><label>Tipo<select name="kind">'+opt(kinds,o?.kind||'note')+'</select></label><label>Fecha<input type="date" name="day" required min="1900-01-01" max="2200-12-31" value="'+d+'"></label></div>'+
   '<textarea name="body" aria-label="Texto" placeholder="Escribe lo que quieras…" required maxlength="12000" rows="5">'+e(o?.body||'')+'</textarea>'+
   '<label id="memoDue">Cuándo avisar · hora local<input type="datetime-local" name="due" value="'+time+'"></label>'+
   '<small id="memoInfo"></small><details><summary id="memoShare"></summary>'+
   (records.people.map(x=>'<label class="check"><input type="checkbox" name="peer" value="'+x.id+'" '+(o?.to.includes(x.id)?'checked':'')+'>'+e(x.name)+' · '+short(x.id)+'</label>').join('')||'<small>No hay más accesos vinculados.</small>')+
   '<small>Selecciona solo accesos que reconozcas. Desmarca todos para volver a hacerla privada.</small></details><button class="main" type="submit">Guardar</button></form>'
  const form=$('#personalMemo')
  function caption(){
   const type=form.elements.kind.value,selected=form.querySelectorAll('[name=peer]:checked')
   $('#memoDue').hidden=type!=='reminder';form.elements.due.disabled=type!=='reminder';form.elements.due.required=type==='reminder'
   $('#memoInfo').textContent=type==='reminder'?'Aviso para ti y los destinatarios a la hora indicada. El móvil puede retrasarlo.':type==='notice'?'Aparecerá en Avisos. Si lo compartes, se avisará a los nuevos destinatarios.':'Solo tú puedes editarla. Los nuevos destinatarios recibirán un aviso sin el texto.'
   $('#memoShare').textContent=selected.length?'Compartir con '+selected.length+' · Revisar':'Solo yo · Elegir destinatarios'
   form.querySelector('[type=submit]').textContent=selected.length?'Guardar y compartir':'Guardar en privado'
  }
  form.elements.day.onchange=()=>{form.elements.due.value=form.elements.day.value+'T'+(form.elements.due.value.split('T')[1]||'09:00')}
  form.onchange=caption;caption();modal.addEventListener('close',()=>{if(modal.contains(form)){pending=null;modal.replaceChildren()}},{once:true});modal.showModal()
 }
 async function submit(form){
  if(!records||!safe())throw Error('Vuelve a abrir la nota con conexión')
  const f=new FormData(form),obj={kind:f.get('kind'),day:f.get('day'),body:f.get('body').trim(),to:f.getAll('peer')}
  if(!obj.body)throw Error('Escribe algo antes de guardar.')
  if(pending)Object.assign(obj,{id:pending.id,rev:pending.rev})
  if(obj.kind==='reminder'){
   obj.due=new Date(f.get('due')).toISOString()
   if(pending?.due&&local(pending.due)===f.get('due'))obj.due=pending.due
  }
  if(obj.to.length){
   const names=obj.to.map(id=>records.people.find(x=>x.id===id).name+' · '+short(id)).join('\n')
   if(!confirm('Podrán leer el texto completo estos accesos.\n\n'+names+'\n\n¿Guardar y compartir?'))return
  }
  await request('save',obj)
  modal.close();pending=null;scope='month';day=obj.day;needle='';render();flash(obj.to.length?'Compartida':'Guardada en privado')
 }
 async function action(v,id){
  if(!safe())return
  if(v==='prev'||v==='next'){day=next(day,v==='prev'?-1:1);return load()}
  if(!records)return flash('Espera a que se carguen tus notas')
  if(v==='new')return editingNote()
  if(!id){scope=v;document.querySelectorAll('.memoTabs button').forEach(el=>el.classList.toggle('active',el.dataset.act==='memo:'+v));return list()}
  const o=records.items.find(x=>x.id===id&&x.mine)
  if(!o)return
  if(v==='edit')return editingNote(o)
  if(v==='delete'&&!confirm('¿Eliminar esta anotación también para quienes la podían leer?'))return
  await request(v==='toggle'?'done':'delete',{id,rev:o.rev});await refresh()
 }
 async function summary(){
  const el=$('#memoSummary')
  if(!el||!safe())return
  try{
   const obj=await request('list',{from:day,to:day})
   if(!el.isConnected||!safe())return
   const rows=obj.items.filter(o=>!o.done&&(tab!=='inbox'||o.kind!=='note'))
   el.innerHTML=button('journal',tab==='inbox'?'Notas y recordatorios del día · '+rows.length:'Mis notas del día · '+rows.length+'  ›','main')+
    (tab==='inbox'?rows.slice(0,4):[]).map(o=>'<div class="memoPreview"><b>'+stamps[o.kind]+' '+kinds[o.kind]+'</b> '+e(o.body.slice(0,100))+(o.body.length>100?'…':'')+'</div>').join('')
  }catch{el.textContent='Notas no disponibles en este momento.'}
 }
 function mount(){
  if(tab==='journal')refresh()
  else{clear();summary()}
 }
 document.addEventListener('input',ev=>{if(ev.target.id==='memoQuery'){needle=ev.target.value;list()}})
 document.addEventListener('change',ev=>{if(ev.target.id==='memoMonth'&&/^\d{4}-\d{2}$/.test(ev.target.value))run(()=>{day=ev.target.value+'-01';return load()})})
 return {view,action,submit,mount,clear}
})()
