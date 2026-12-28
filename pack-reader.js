document.querySelector('button').onclick=()=>location.reload()
inurri.ready.then(()=>{
 const query=document.querySelector('input'),grid=document.querySelector('main'),state={}
 const rows=Array.from(inurri.assets.values(),s=>({...s,...stickerIndex.local(s)}))
 function show(clear){
  if(clear===true)query.value=''
  const words=stickerIndex.wordsOf(query.value)
  grid.replaceChildren()
  for(const s of stickerIndex.find(rows,state,words)){
   const tile=document.createElement('figure'),img=new Image()
   img.loading='lazy';img.alt=s.name;img.src=s.thumb
   tile.append(img,(s.animated?'▷ ':'')+s.name);grid.append(tile)
  }
  document.querySelector('output').textContent=new Intl.NumberFormat('es-ES',{useGrouping:'always'}).format(grid.childElementCount)+' pegatinas'
  if(!grid.childElementCount)grid.textContent=rows.length?'Sin coincidencias':'Todavía no hay una colección instalada en este dispositivo.'
 }
 stickerIndex.controls(document.querySelector('.artFacets'),rows,state,show)
 query.oninput=show;show()
})