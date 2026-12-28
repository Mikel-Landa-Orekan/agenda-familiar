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
