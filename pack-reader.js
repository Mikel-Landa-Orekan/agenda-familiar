document.querySelector('button').onclick=()=>location.reload()
inurri.ready.then(()=>{
 const query=document.querySelector('input'),style=document.querySelector('select'),grid=document.querySelector('main')
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 function show(){
  grid.replaceChildren()
  for(const s of inurri.assets.values()){
   if(style.value&&s.style!==style.value)continue
   if(!clean([s.name,s.group,s.tags].join(' ')).includes(clean(query.value.trim())))continue
   const tile=document.createElement('figure'),img=new Image()
   img.loading='lazy';img.alt=s.name;img.src=s.thumb
   tile.append(img,s.name);grid.append(tile)
  }
  if(!grid.childElementCount)grid.textContent=inurri.assets.size?'Sin coincidencias':'Todavía no hay una colección instalada en este dispositivo.'
 }
 query.oninput=style.onchange=show;show()
})
