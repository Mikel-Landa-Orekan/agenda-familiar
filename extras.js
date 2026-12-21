const keepsake=(()=>{
// Private media stays in the browser until the user saves the notebook or sends a letter.
const $=q=>document.querySelector(q)
function cutout(src,panel,btn,done){
 panel('Mi foto',`<canvas id="cutout"></canvas><div class="looks">${btn('trim','Recortar')+btn('eraseBg','Quitar fondo')+btn('rubber','Borrar a mano')+btn('recover','Restaurar')}</div><small id="cutTip">Dibuja un rectángulo en la foto para recortarla. Para quitar un fondo uniforme, toca su color.</small><label>Marco<select id="photoKind"><option>Instantánea</option><option>Sin marco</option><option>Contorno blanco</option></select></label><label>Pie de foto<input id="photoText" maxlength="60" placeholder="Un día para recordar"></label><div class="looks">${btn('usePicture','Pegar en la hoja')}</div>`)
 const canvas=$('#cutout'),ctx=canvas.getContext('2d',{willReadFrequently:true}),img=new Image(),tip=$('#cutTip')
 let mode='trim',first,backup
 const restore=()=>{canvas.width=img.width;canvas.height=img.height;ctx.drawImage(img,0,0)}
 img.onload=restore;img.src=src
 function point(e){
  const r=canvas.getBoundingClientRect()
  return [Math.floor(Math.max(0,Math.min(canvas.width-1,(e.clientX-r.left)*canvas.width/r.width))),Math.floor(Math.max(0,Math.min(canvas.height-1,(e.clientY-r.top)*canvas.height/r.height)))]
 }
 function bounds(pt){return [Math.min(pt[0],first[0]),Math.min(pt[1],first[1]),Math.abs(pt[0]-first[0]),Math.abs(pt[1]-first[1])]}
 function flood(x,y){
  const w=canvas.width,h=canvas.height,p=ctx.getImageData(0,0,w,h),d=p.data,stack=[y*w+x],ref=stack[0]*4
  const r=d[ref],g=d[ref+1],b=d[ref+2]
  while(stack.length){
   const next=stack.pop(),k=next*4
   if(!d[k+3]||Math.hypot(d[k]-r,d[k+1]-g,d[k+2]-b)>59)continue
   d[k+3]=0
   if(next%w)stack.push(next-1)
   if(next%w<w-1)stack.push(next+1)
   if(next>=w)stack.push(next-w)
   if(next<(h-1)*w)stack.push(next+w)
  }
  ctx.putImageData(p,0,0)
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);first=point(e)
  if(mode==='eraseBg'){flood(...first);first=null;return}
  backup=ctx.getImageData(0,0,canvas.width,canvas.height)
  canvas.onpointermove(e)
 }
 canvas.onpointermove=e=>{
  if(!first)return
  const to=point(e)
  if(mode==='rubber'){
   ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineWidth=canvas.width/18;ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(...first);ctx.lineTo(...to);ctx.stroke();ctx.restore();first=to
  }else{
   ctx.putImageData(backup,0,0);ctx.lineWidth=3;ctx.strokeStyle='#ff365a';ctx.strokeRect(...bounds(to))
  }
 }
 canvas.onpointercancel=()=>{if(first)ctx.putImageData(backup,0,0);first=null}
 canvas.onpointerup=e=>{
  if(first&&mode==='trim'){
   const [x,y,w,h]=bounds(point(e));ctx.putImageData(backup,0,0)
   if(w>12&&h>12){const crop=ctx.getImageData(x,y,w,h);canvas.width=w;canvas.height=h;ctx.putImageData(crop,0,0)}
  }
  first=null
 }
 for(const [id,message] of Object.entries({trim:'Arrastra para recortar la imagen.',eraseBg:'Toca el fondo para borrar las zonas contiguas de color parecido.',rubber:'Pasa el dedo para borrar. Puedes restaurar la foto original.'})){
  $('[data-art="'+id+'"]').onclick=e=>{e.stopPropagation();mode=id;tip.textContent=message}
 }
 $('[data-art="recover"]').onclick=e=>{e.stopPropagation();restore()}
 $('[data-art="usePicture"]').onclick=e=>{
  e.stopPropagation()
  if(!img.complete)return
  const index=$('#photoKind').selectedIndex
  done({photo:canvas.toDataURL('image/webp',.81),text:$('#photoText').value.trim(),kind:index?'cutPhoto':'polaroid',finish:index===2?14:0,w:39})
 }
}
function recordVoice(el){
 let active=null,stream=null,stopTimer=null
 const dialog=el.closest('dialog')
 function stop(){
  clearTimeout(stopTimer)
  if(active?.state==='recording')active.stop()
  stream?.getTracks().forEach(x=>x.stop())
 }
 dialog.addEventListener('close',stop,{once:true})
 el.onclick=async ev=>{
  ev.stopPropagation()
  if(active?.state==='recording'){stop();return}
  el.disabled=true
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!el.isConnected||!dialog.open){stop();return}
   const chunks=[]
   active=new MediaRecorder(stream,{audioBitsPerSecond:32000})
   active.ondataavailable=ev=>chunks.push(ev.data)
   active.onstop=()=>{
    stop();const blob=new Blob(chunks,{type:active.mimeType})
    el.textContent='Volver a grabar'
    if(blob.size>122000){el.textContent='Audio grande · Prueba con menos segundos';return}
    const reader=new FileReader()
    reader.onload=()=>{if(el.isConnected&&dialog.open){const audio=$('#voiceNote');audio.src=reader.result;audio.hidden=false}}
    reader.readAsDataURL(blob)
   }
   active.start();el.textContent='Detener · máximo 6 s';stopTimer=setTimeout(stop,6000)
  }catch{stop();el.textContent='Micrófono no disponible'}finally{el.disabled=false}
 }
}
function picture(url){
 return new Promise((ok,fail)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>fail(Error('No se pudo preparar una de las imágenes.'));a.src=url})
}
async function capture(page,items,day,video,notes,report){
 const box=page.getBoundingClientRect(),width=page.clientWidth,height=page.clientHeight
 const scale=Math.min(3,1440/Math.max(width,height)),cs=getComputedStyle(page)
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=2*Math.ceil(width*scale/2);canvas.height=2*Math.ceil(height*scale/2)
 g.scale(scale,scale)
 const images=new Map()
 const cards=Array.from(page.querySelectorAll('.artwork>.decal')).map(el=>{
  const style=getComputedStyle(el),span=el.firstChild,inner=getComputedStyle(span),o=items[el.dataset.i]||{}
  return {el,o,w:el.offsetWidth,h:el.offsetHeight,style,inner,span,img:span.querySelector('img'),svg:span.querySelector('svg')}
 })
 const sources=[...new Set(cards.map(t=>t.o.postal).filter(id=>Object.hasOwn(postales,id)))]
 const ink=[]
 if(notes){
  for(const node of page.querySelectorAll('.writing,.folioHeading h1,.emboss')){
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const n=walker.currentNode,s=getComputedStyle(n.parentElement)
    for(const word of n.data.matchAll(/\S+/gu)){
     const range=document.createRange();range.setStart(n,word.index);range.setEnd(n,word.index+word[0].length)
     const r=range.getBoundingClientRect()
     if(!r.width||r.bottom>box.bottom-18||r.top<box.top)continue
     ink.push([word[0],r.x-box.x,r.y-box.y+r.height*.77,s.color,s.fontWeight+' '+s.fontSize+' '+s.fontFamily])
    }
   }
  }
 }
 const tracks=page.getAnimations({subtree:true}).filter(a=>a.effect.target.closest('.artwork'))
 const base=tracks.map(a=>a.currentTime)
 await document.fonts.ready
 async function renderCard(card,time){
  const {el,o,w,h,style,inner,span,img,svg}=card
  let x=parseFloat(style.left),y=parseFloat(style.top),art
  if(video&&o.route?.length>1&&o.play!==2&&!fiesta.prefs().stop&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const path=o.route,t=time/((o.travel||6)*1000)%1,u=(o.returnTrip?1-Math.abs(2*t-1):t)*(path.length-1)
   const i=Math.floor(u),j=Math.min(i+1,path.length-1)
   x=width*(path[i][0]+(path[j][0]-path[i][0])*(u-i))/100
   y=height*(path[i][1]+(path[j][1]-path[i][1])*(u-i))/100
  }
  if(img){if(!img.complete)await img.decode();art=img}
  if(svg){
   if(!video&&images.has(el)||images.has(el)&&!svg.querySelector('[data-fx]'))art=images.get(el)
   else{
    const clone=svg.cloneNode(true),list=clone.querySelectorAll('[data-fx]')
    svg.querySelectorAll('[data-fx]').forEach((n,i)=>{
     const s=getComputedStyle(n);list[i].style.transform=s.transform;list[i].style.opacity=s.opacity
    })
    clone.setAttribute('width',Math.ceil(w*scale));clone.setAttribute('height',Math.ceil(h*scale))
    art=await picture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone)))
    images.set(el,art)
   }
  }
  g.save();g.translate(x,y);g.rotate((o.r||0)*Math.PI/180)
  if(inner.transform!=='none')g.transform(...['a','b','c','d','e','f'].map(k=>new DOMMatrix(inner.transform)[k]))
  g.globalAlpha=Number(inner.opacity)
  if(inner.filter!=='none')g.filter=inner.filter
  if(inner.backgroundColor!=='rgba(0, 0, 0, 0)'){g.fillStyle=inner.backgroundColor;g.fillRect(-w/2,-h/2,w,h)}
  if(art){
   if(img)g.drawImage(art,-w/2+img.offsetLeft,-h/2+img.offsetTop,img.offsetWidth,img.offsetHeight)
   else g.drawImage(art,-w/2,-h/2,w,h)
   const caption=span.querySelector('small')
   if(caption){g.fillStyle='#372836';g.font=w*.11+'px Ink';g.textAlign='center';g.fillText(caption.textContent,0,h*.45,w*.9)}
  }else{
   g.fillStyle=inner.color;g.font=inner.fontSize+' '+inner.fontFamily;g.textAlign='center';g.textBaseline='middle'
   const lines=['']
   for(const word of span.textContent.split(/\s+/)){
    const last=lines.at(-1),v=last?last+' '+word:word
    if(last&&g.measureText(v).width>w-4)lines.push(word);else lines[lines.length-1]=v
   }
   lines.forEach((v,i)=>g.fillText(v,0,(i-(lines.length-1)/2)*parseFloat(inner.fontSize)*1.1,w))
  }
  g.restore()
 }
 async function frame(t){
  if(video&&!fiesta.prefs().stop&&!matchMedia('(prefers-reduced-motion: reduce)').matches)tracks.forEach((a,i)=>{if(items[a.effect.target.closest('.decal')?.dataset.i]?.play!==2)a.currentTime=(base[i]||0)+t})
  g.fillStyle=cs.getPropertyValue(page.classList.contains('front')?'--binding':'--paper').trim()||'#fffaf2'
  g.fillRect(0,0,width,height)
  if(!page.classList.contains('front')&&page.dataset.rule!=='0'){
   const gap=parseFloat(cs.getPropertyValue('--gap'))||28
   g.fillStyle='#6b98b835';for(let j=60;j<height;j+=gap)g.fillRect(11,j,width-22,.85)
  }
  for(const card of cards.filter(c=>c.o.behind))await renderCard(card,t)
  for(const [str,x,y,color,font] of ink){g.font=font;g.fillStyle=color;g.fillText(str,x,y)}
  for(const card of cards.filter(c=>!c.o.behind))await renderCard(card,t)
  if(sources.length){
   const lines=sources.slice(0,4).map(id=>postales[id][0]+' · '+postales[id][2]+' · '+postales[id][3])
   lines.push('Fotos · mikel-landa-orekan.github.io/agenda-familiar/iruna/creditos.html')
   g.save();g.fillStyle='#fffcf0ed';g.fillRect(0,height-11*lines.length-3,width,11*lines.length+3)
   g.font='9px system-ui';g.fillStyle='#443029'
   lines.forEach((v,i)=>g.fillText(v,6,height-4-(lines.length-1-i)*11,width-12))
   g.restore()
  }
 }
 let stream,recorder,result
 try{
  await frame(0)
  if(video){
   stream=canvas.captureStream(20)
   const type=['video/webm;codecs=vp8','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
   if(!type)throw Error('Este navegador no admite grabar vídeo.')
   const chunks=[]
   recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:2800000})
   const done=new Promise((ok,fail)=>{recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=()=>ok(new Blob(chunks,{type}));recorder.onerror=()=>fail(Error('Error al grabar el vídeo.'))})
   recorder.start()
   const start=performance.now()
   do{
    const time=performance.now()-start
    report(Math.floor(time/60));await frame(time)
    await new Promise(r=>setTimeout(r,40))
   }while(performance.now()-start<6000)
   recorder.stop();result=await done
  }else result=await new Promise(r=>canvas.toBlob(r,'image/png'))
  if(!result?.size)throw Error('No se pudo crear el archivo.')
  const link=document.createElement('a');link.href=URL.createObjectURL(result);link.download='Agenda-'+day+(video?result.type.startsWith('video/mp4')?'.mp4':'.webm':'.png')
  link.textContent='Descargar '+link.download;setTimeout(()=>URL.revokeObjectURL(link.href),300000);return link
 }finally{
  if(recorder?.state==='recording')recorder.stop()
  stream?.getTracks().forEach(track=>track.stop())
  tracks.forEach((a,i)=>{a.currentTime=base[i]})
 }
}
return {cutout,recordVoice,capture}
})()
