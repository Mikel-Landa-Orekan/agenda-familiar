// Private sticker packs stay in this browser. Only stable references enter the album.
const inurri=(()=>{
 const assets=new Map()
 const open=()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('agenda-local-art',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('art',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 const validImage=x=>typeof x==='string'&&x.length<280000&&/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(x)
 function valid(o){
  return o&&/^[a-z][a-z0-9_-]{1,39}$/.test(o.id)&&typeof o.id==='string'&&['retro','real'].includes(o.style)&&
    [o.group,o.name,o.tags].every(x=>typeof x==='string'&&x.length<=240)&&validImage(o.image)&&validImage(o.thumb)
 }
 async function transaction(rows){
  const db=await open()
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction('art',rows?'readwrite':'readonly'),store=tx.objectStore('art')
   const read=rows?null:store.getAll()
   if(rows)for(const o of rows)store.put(o)
   tx.oncomplete=()=>resolve(rows||read.result)
   tx.onabort=()=>reject(tx.error)
  })}finally{db.close()}
 }
 function index(rows){for(const o of rows)if(valid(o))assets.set(o.id,o)}
 const ready=transaction().then(index).catch(()=>{})
 async function install(file){
  await ready
  if(file.size>48000000)throw Error('Archivo demasiado grande')
  const {format,items}=JSON.parse(await file.text())
  if(format!=='inurri-1'||!Array.isArray(items)||!items.length||items.length>2000||!items.every(valid)||new Set(items.map(o=>o.id)).size!==items.length)throw Error('Formato de colección incorrecto')
  const rows=items.map(({id,name,group,tags,style,image,thumb})=>({id,name,group,tags,style,image,thumb}))
  index(await transaction(rows))
 }
 return {assets,ready,install}
})()

/* Shared by the editor and the local, read-only album. */
const stickerIndex=(()=>{
 const clean=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 const rules=[
 ['San Fermín',/san ?fermin|pamplonica|chupinazo|comparsa|pobre de mi/],['Adolescencia',/adolesc|instituto|selfi|videojuego|concierto|redes sociales/],
 ['Emociones y gestos',/emocion|gestos|alegr|enfad|sorpres|triste|carino|miedo|dudas|senas|llor|beso|corazon|risa|sonri|aplauso|guino|bostezo|pulgar|hola|sospecha|victoria/],
 ['Amistad y familia',/familia|amistad|amig|quedamos|juntas|amor|pareja|abrazo|promesa/],
 ['Estudio',/estudi|colegio|clase|deberes|examen|instituto|laboratorio|lectura|libro|leyendo|apuntes|calculadora/],
 ['Tecnología',/tecnolog|digital|movil|selfi|chat|gamer|consola|portatil|ordenador|mensaje|videojuego|bateria|wifi|auriculares|domotica/],
 ['Deporte',/deport|balon|tenis|futbol|basket|raqueta|patin|bici|esqui|nadando|corriendo|saltando|voleibol|surf|running|skate|yoga|gimnasia|zapatillas/],
 ['Música y baile',/music|cantando|karaoke|bail|ballet|danza|guitarra|disco|concierto|tocando|vinilo|auriculares|microfono|breakdance/],
 ['Cine y ocio',/cine|palomit|pelicula|serie|warner|ocio|parque|aficion|pintando|foto|videojuego/],
 ['Comida y bebida',/comida|cocina|postre|bebida|fruta|mercado|desayuno|chulet|palomit|helado|tortita|pizza|ramen|burbujas|agua|restaurante/],
 ['Salud y descanso',/salud|cuidado|bienestar|dorm|cansan|descanso|estornudo|pijama|sueno|yoga|bostezo|hospital/],
 ['Moda y compras',/moda|compra|manicura|ropa|zapatilla|pelo|labial|sudadera|bolsa|coletero/],
 ['Fiestas',/fiesta|cumple|celebra|regalo|navidad|reyes|tradicion|fermin|comparsa|confeti|vela/],
 ['Navarra',/navarra|anc[ií]n|castejon|pamplona|iruna|senda ?viva|fermin|osasuna|rojillo|comparsa|villavesa/],
 ['Viajes y lugares',/viaje|ruta|lugar|transporte|madrid|ciudad|excursion|coche|postal|verano|playa|turismo|avion|tren/],
 ['Animales',/mascota|animales|perro|gato|fauna|granja|aves|mariposa|cachorro|gatito|canino/],
 ['Naturaleza y tiempo',/naturaleza|bosque|tiempo|nieve|lluvia|charco|flor|planta|sol |nube|tormenta|senderismo|primavera/],
 ['Casa y tareas',/casa|tarea|limpieza|gestione|pago|recordatorio|reparacion|hogar/]]
 const options={theme:'Tema',category:'Categoría',technique:'Estilo',motion:'Movimiento'}
 function describe(s){
  const id=s.id||'',g=s.group||s.category||'Otros',a=clean(g)
  const technique=s.technique||(/trazo basico/.test(a)?'Trazo básico':/lapiz|tinta detallada/.test(a)?'Lápiz detallado':a.includes('retrato')?'Retrato en color':a.includes('arcilla')?'Arcilla 3D':a.includes('bordado')?'Bordado':s.style==='real'?'Fotografía':s.animated?'Dibujo animado':'Ilustración retro')
  const family=/^(?:nsf|ng|nce|nj|nm)\d/.test(id)?g.split(/\s+/)[0]:''
  const section=/^nsf/.test(id)?'San Fermín':/^ng/.test(id)?'Gestos':/^nce/.test(id)?'Cuerpo entero':/^nj/.test(id)?'Adolescencia':'En movimiento'
  const category=family?family+' · '+section:g.replace(/^(Arcilla 3D|Bordado) · /,'')
  const motion=s.animated?'Animadas':'Estáticas'
  let search=clean([s.name,s.search,s.tags,category,technique,motion,s.animated?'movimiento animacion gif animado':'fija estatico quieta'].join(' '))
  if(/san ?fermin|pamplonica/.test(search))search+=' sanfermines san fermines'
  const theme=rules.filter(([,re])=>re.test(search)).map(([k])=>k)
  if(family)theme.unshift(family)
  if(!theme.length)theme.push('Otros')
  return {...tagsOf(s),family,category,technique,motion,theme,hay:search+' '+clean(theme.join(' '))}
 }
 function local(o){
  const start=o.image.indexOf(',')+1
  const header=o.image.length>=start+32?atob(o.image.slice(start,start+32)):''
  const animated=header.slice(12,16)==='VP8X'&&(header.charCodeAt(20)&2)!==0
  return {animated,...describe({...o,animated})}
 }
 function controls(host,rows,state,update){
  host.replaceChildren()
  for(const [key,title] of Object.entries(options)){
   const select=document.createElement('select')
   select.setAttribute('aria-label',title);select.dataset.facet=key
   select.add(new Option(title,''))
   const values=[...new Set(rows.flatMap(o=>o[key]))].sort((a,b)=>a.localeCompare(b,'es'))
   for(const v of values)select.add(new Option(v,v))
   select.value=state[key]||''
   select.onchange=()=>{state[key]=select.value;update()}
   host.append(select)
  }

  for(const [key,choices] of [['mode',[['','Relacionadas'],['direct','Solo directas']]],['sort',[['','Relevancia'],['name','Nombre A–Z'],['category','Por categoría'],['technique','Por estilo']]]]){
   const select=document.createElement('select')
   select.setAttribute('aria-label',key==='mode'?'Alcance de búsqueda':'Ordenar por')
   select.dataset.facet=key
   for(const [v,t] of choices)select.add(new Option(t,v))
   select.value=state[key]||''
   select.onchange=()=>{state[key]=select.value;update()}
   host.append(select)
  }
  const reset=document.createElement('button');reset.type='button';reset.textContent='Limpiar'
  reset.onclick=()=>{for(const k of Object.keys(state))state[k]='';for(const el of host.querySelectorAll('select'))el.value='';update(true)}
  host.append(reset)
 }
 const concepts=[
  [/\b(bes[oa]\w*|besit\w*|besu\w*|bes[ae]r|piquito\w*|kiss\w*|muac\w*|morreo\w*|labios)\b|😘|💋|😚|😗|😙|💏/,'beso besos besito besitos besar besando besazo kiss besuqueo muak piquito','amor afecto carino abrazo enamorado'],
  [/\b(abraz\w+|achuch\w+|mimos?|hug\w*)|🫂|🤗/,'abrazo abrazos abrazar abrazando achuchon mimo mimos hug','beso besos carino amor amistad'],
  [/\b(corazon\w*|enamorad\w*|romantic\w*|san valentin|carta de amor|pareja feliz)|[💕💗💓💖💞😍🥰💌❤]/u,'amor corazones corazon enamorada enamorado romantico romance carino','beso besos afecto abrazo'],
  [/risa|sonri|carcajada|riendo|alegr|feliz|😂|🤣/,'feliz contento contenta reir sonrisa sonriendo risa alegria jaja carcajada','divertido humor'],
  [/llor|lagrima|triste|pena|😢/,'triste llorar llanto tristeza llorando pena','abrazo consuelo'],
  [/enfad|rabia|furios|molest|cabreo/,'enfado enfadado enfadada rabia ira cabreo','frustracion'],
  [/aplaud|aplauso|celebra|victoria|campeon/,'bravo victoria celebrar exito aplauso aplausos','fiesta alegria'],
  [/saludando|saludo|\bhola\b|adios|👋/,'hola adios saludar despedida saludo','amistad'],
  [/dorm|suen[o]|bostez|cama\b|pijama/,'cansancio cansada dormir sueno siesta descanso buenas noches','noche luna'],
  [/fiesta|cumple|regalo|tarta|pastel|confeti/,'fiesta celebracion celebrar','cumple cumpleanos sorpresa'],
  [/cumple|tarta|soplando las velas/,'cumple cumpleanos felicidades aniversario','regalo'],
  [/colegio|clase|deber|instituto|estudi|examen|mochila|apuntes|escuela/,'cole colegio instituto clase escuela estudiar estudio','examen deberes'],
  [/amig|amistad|quedada|siempre juntas/,'amistad amiga amigo amigos amigas quedar','planes'],
  [/futbol|balonpie|gol\b|osasuna/,'futbol gol futbolista partido','deporte balon'],
  [/baloncesto|basket/,'baloncesto basket basquet','deporte balon'],
  [/natacion|nadando|piscina/,'piscina nadar nadando natacion','verano deporte'],
  [/bici|ciclis/,'bicicleta bici ciclismo','deporte'],
  [/gato|gatito|felino/,'gato gata gatos gatito michi','mascota'],
  [/perr|cachorro|canino/,'perro perros perra perrito cachorro','mascota'],
  [/bail|ballet|danza|breakdance/,'bailar baile danza bailando','musica'],
  [/guitarra|disco|cantar|concierto|karaoke|cantando|auriculares/,'musica escuchar cancion','concierto'],
  [/cine|palomit|pelicula/,'cine peli pelicula peliculas palomitas','ocio'],
  [/viaj|avion|maleta|playa/,'viaje viajar vacaciones','verano'],
  [/lluvia|llovi|paraguas|charco/,'llueve lluvia llover paraguas','tiempo'],
  [/selfi|camara|fotografian/,'selfie selfi foto fotos fotografia','movil'],
  [/videojuego|consola|gamer/,'gaming videojuegos jugar gamer','ocio'],
  [/medic|doctor|hospital|enferm|resfriado/,'medico salud doctor consulta','cita'],
  [/san ?fermin|chupinazo|pamplonic|comparsa|pobre de mi/,'sanfermin sanfermines san fermin fiestas iruna pamplona','navarra']
 ]
 function tagsOf(s){
  const key=clean([s.name,s.emoji,s.art?.name,s.art?.text].join(' '))
  const aliases=[],near=[]
  for(const [re,a,b] of concepts)if(re.test(key)&&!/(corazon anatomico|organo cardiaco)/.test(key)){
    aliases.push(...a.split(' '));near.push(...b.split(' '))
  }
  return {key,aliases,near}
 }
 const wordsOf=q=>clean(q).trim().split(/\s+/).filter(w=>w&&!['la','de','el','una','un','con','del','los','las','en'].includes(w))
 function score(s,words,mode){
  if(!words.length)return 0
  let sum=0
  for(const w of words){
    const simple=w.length>4&&w.endsWith('s')?w.slice(0,-1):w
    const concept=['besos','besito','besitos','besar','besando','kiss','besazo','piquito','muak'].includes(w)?'beso':simple
    if(s.key.split(/\s+/).includes(w))continue
    if(s.key.includes(w)||s.key.includes(simple)){sum+=1;continue}
    if(s.aliases.includes(w)||s.aliases.includes(simple)){sum+=2;continue}
    if(s.hay.includes(w)||s.hay.includes(simple)){sum+=3;continue}
    if(mode!=='direct'&&(s.near.includes(w)||s.near.includes(concept))){sum+=50;continue}
    return Infinity
  }
  return sum
 }
 function matches(s,state,words){
  return Object.keys(options).every(k=>!state[k]||(k==='theme'?s.theme.includes(state[k]):s[k]===state[k]))&&Number.isFinite(score(s,words,state.mode))
 }
 function find(rows,state,words){
  const filtered=rows.filter(s=>matches(s,state,words))
  if(words.length||state.sort){
   const weights=new Map(filtered.map(s=>[s,score(s,words,state.mode)]))
   filtered.sort((a,b)=>{const d=weights.get(a)-weights.get(b)
    if(state.sort==='name')return a.name.localeCompare(b.name,'es')||d
    if(state.sort==='category')return a.category.localeCompare(b.category,'es')||d
    if(state.sort==='technique')return a.technique.localeCompare(b.technique,'es')||d
    return d})
  }
  return filtered
 }
 return {clean,describe,local,controls,matches,find,wordsOf,score}
})()
