const atelier=(()=>{

 const packs=[],entries=[],byId=new Map()
 const palettes=[
  ['#e7584c','#ffc84b','#ffedd3','#872d3e'],['#277e88','#ffba69','#d2f3e8','#174769'],
  ['#9864c9','#facd67','#efe2ff','#593171'],['#ea698b','#ffb46f','#ffe8d9','#983b66'],
  ['#429b82','#ffb768','#f3f5cb','#185845'],['#5186de','#e9df7e','#dbecff','#343769'],
  ['#dd773c','#8ed8cc','#fff0bc','#7e322a'],['#247591','#f68788','#dbf8fe','#27455a']
 ]
 const ink='#30283c',milk='#fffcf2'
 const tidy=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const path=(d,c='none',edge=ink,w=3)=>`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
 const dot=(x,y,r,c=ink,h=r,edge='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`
 const flip=s=>`<g transform="translate(168 0) scale(-1 1)">${s}</g>`
 const pair=s=>s+flip(s)
 function label(name,tone){
  const words=name.split(' ')
  let a='',b=''
  for(const w of words){
   if(b||name.length>17&&a.length&&a.length+w.length>name.length/2+3)b+=(b?' ':'')+w
   else a+=(a?' ':'')+w
  }
  const line=(t,y,h)=>`<text x="84" y="${y}" text-anchor="middle" fill="#fffdf3" font-family="Arial,sans-serif" font-weight="800" font-size="${h}" ${t.length*h>204?`textLength="126" lengthAdjust="spacingAndGlyphs"`:''}>${xml(t)}</text>`
  return `<g transform="rotate(-3 84 120)">${path('M16 107Q84 98 152 107L148 124L152 139Q84 132 16 139L20 123Z',tone,'white',4)}${b?line(a,118,12)+line(b,131,12):line(a,126,Math.min(17,215/a.length))}</g>`
 }
 function badge(name,colors,art){
  const [a,b,c,tone]=colors
  const glint=path('M21 27l3 8 7 3-7 3-3 8-3-8-7-3 7-3Z',b,'white',2)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 168 148" width="336" height="296">${dot(84,69,63,c,60,'white',7)}${dot(84,69,57,'none',54,a,1)}${dot(135,25,5,b,5,'white')}${art}${glint}<g transform="translate(7 42)">${flip(glint)}</g>${name?label(name,tone):''}</svg>`
 }
 // Entries keep only a stable key in the notebook. Build pictures on demand for the current page.
 function pack(id,name,rows,paint){
  packs.push({id,name,count:rows.length})
  for(const [key,text,keywords,detail] of rows){
   const uid=id+'.'+key
   if(byId.has(uid))throw Error('Pegatina repetida '+uid)
   const seed=Array.from(uid).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7)
   const colors=palettes[seed%palettes.length]
   const entry={id:uid,group:id,text,search:tidy([text,keywords,name].join(' ')),get src(){return this.picture(false)},picture(hideName){
    const body=paint(detail,colors,seed)
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(badge(hideName?'':text,colors,body))
   }}
   byId.set(uid,entry);entries.push(entry)
  }
 }
 function portrait([id,group,name,cat],colors,seed){
  const has=re=>re.test(tidy(name))
  const bald=cat&&has(/sphynx|peterbald|donskoy/),fold=cat&&has(/scottish fold/)
  const wolf=!cat&&has(/husky|malamute|laika|eskimo|lobo|wolf|siberi/)
  const spot=has(/bengal|savannah|mau |ocicat|dalmata|braco|setter|pointer|australian mist/)
  const mask=cat?has(/siam|snowshoe|ragdoll|birman|himalayan|balines|tonkin/):has(/aleman|belga|boxer|mastin|bull|pug|carlino|akita|bernardo|rottweiler/)
  const upright=cat?!fold:wolf||group===5||[38,39,166,218,101,86,163].includes(id)||has(/podenco|frances|dobermann|pinscher|scottish|west highland|akita|belga|spitz|chow|samoyedo|malinois/)
  const fluffy=has(/persa|bosque|angora|siberian|longhair|coon|bobtail|ragdoll|chow|collie|spitz|pastor|yorkshire|schnauzer|bichon|caniche|shih|samoyedo|terranova/)
  const round=has(/persa|british|pug|bulldog|chow|bichon|carlino/)
  const tabby=cat&&!mask&&!bald&&(spot||has(/toyger|coon|forest|siberian|bobtail|domestico|gatito|tabby/)||seed%5===0&&!has(/russian|korat|bombay|angora/))
  let coat=cat?['#de9350','#a2aab9','#f6e3c9','#b9917d','#ddbb93','#69535a'][seed%6]:['#c48552','#f4bd6d','#f6edda','#7b5242','#dea070','#a17759'][seed%6]
  if(wolf||has(/russian blue|chartreux|korat|british|schnauzer|weimaraner|nebelung/))coat='#8996ad'
  if(has(/golden|cobrador dorado|labrador|corgi|shiba|pastor aleman|akita/))coat='#f0ae57'
  if(has(/bombay|terranova|rottweiler|dobermann|negro|schipperke|capitan/))coat='#504859'
  if(id===153||has(/bichon|samoyedo|west highland|maltes|blanco|angora|khaomanee/))coat=milk
  if(mask&&cat)coat='#ffe7c0'
  if(bald)coat='#edb3a5'
  const dark=mask||id===153?'#483842':wolf?'#536078':has(/russian|british|chartreux|korat/)?'#586072':coat===milk?'#e1cfc3':'#915536'
  const eyes=(wolf||mask&&cat||has(/ragdoll|siberian/))?'#79c9ed':cat?['#72be8f','#eab453','#99d4be'][seed%3]:'#a56338'
  const ear=cat?bald?'M39 64Q12 -24 72 35':'M42 60Q34 16 40 11Q46 8 73 35':id===218||id===39?'M43 69Q-2 -31 71 33':'M41 62Q37 33 51 9Q56 5 73 35'
  const flop=fold?'M39 50Q47 11 72 34Q48 60 39 50Z':group===6||group===4||has(/cocker|spaniel/)?'M51 34Q14 46 27 101Q40 114 54 84L60 42Z':'M64 35Q40 22 22 64Q21 77 44 77L58 53Z'
  const face=round?'M35 67C35 10 133 10 133 67C133 120 35 120 35 67Z':fluffy?'M46 51Q49 22 87 27L81 20L101 28Q123 29 125 55L134 71L125 69L135 88L124 87L126 95Q84 121 41 96L44 88L32 90L43 71L34 73Z':'M42 59C45 11 122 13 126 59Q141 105 85 108Q28 107 42 59Z'
  const blaze=wolf||has(/corgi|collie|beagle|bernardo|papillon|basset|border|jack russell/)
  return path('M53 93L52 114H116L115 92Z',colors[0])+path('M62 98l15 10 22-10','none',colors[1])+
    (upright?pair(path(ear,mask&&!cat?dark:coat)+path('M49 49L47 24 62 39Z','#ee918b','none')):'')+
    path(face,coat)+
    (!cat&&has(/caniche|bichon|poodle|agua espanol|lagotto/)?[41,57,75,93,111,125].map(x=>dot(x,31+(x-84)**2/110,12,coat,12,ink,1.8)).join(''):'')+
    (cat&&has(/american curl/)?pair(dot(44,17,10,coat,10,ink,2)+dot(44,18,6,'#ebadad')):'')+
    (cat&&has(/maine coon|lynx|pixiebob/)?pair(path('M39 22L37 5L49 17Z',coat,ink,2)):'')+
    (!cat&&has(/collie|beagle|bernardo|border|jack russell/)?pair(dot(58,54,13,dark,17)):'')+(!upright?pair(path(flop,id===153?ink:cat?coat:dark)):'')+
    (blaze?path('M84 33Q80 52 67 45Q45 40 44 77Q53 103 83 105Q121 104 125 77Q121 40 101 45Q87 52 84 33',milk,'none'):'')+
    (mask?pair(dot(65,65,17,dark,16))+dot(84,80,24,dark,17):'')+
    (tabby||wolf||bald?pair(path('M67 32l6 12 3-14M45 73l11 6-10 1M48 84l12 2-8 4',dark,'none'))+path('M79 29l5 17 5-17',dark,'none'):'')+
    (spot?(cat?'':dot(62,60,14,dark,17))+[...Array(8)].map((_,i)=>dot(58+(seed+i*17)%53,36+i*7%16,i%3+2,dark)).join('')+dot(115,81,5,dark):'')+
    pair(dot(64,64,cat?10:8,eyes,cat?10:9,ink,2)+dot(65,64,cat?4:6,ink,8)+dot(62,60,2.7,'white')+dot(55,78,6,'#fa9891',3))+
    (!cat?dot(84,85,21,mask?'#72504a':milk,15)+(seed%3?path('M76 90L92 90Q91 112 78 100Z','#fa7d88',ink,2):''):'')+
    path('M84 82V88Q78 96 73 88M84 88Q91 96 95 87','none',ink,2.5)+
    path(cat?'M78 77Q84 75 90 77L84 83Z':'M74 78Q84 72 94 78Q85 93 74 78Z',cat?'#ef8c94':ink,ink,2)+
    (cat?pair(path('M60 83L28 79M61 87L31 92M63 91L41 102','none',ink,2)):pair(dot(70,83,1.3)+dot(73,80,1)))+
    (seed%4===0?path('M97 33L99 19L110 26L123 20L123 37L110 31Z',colors[0],ink,2)+dot(110,29,4,colors[1]):'')
 }
 for(const [key,title] of [['dogs','Perros'],['cats','Gatos']]){
  pack(key,title,breedAlbum[key].map(([n,g,t,alias])=>[n,t,(g===0&&key==='cats'?'gato gatito felino ':'perro perrito cachorro ')+alias,[n,g,t+' '+alias,key==='cats']]),portrait)
 }

 // Each key comes from the subject, so sorting a collection never changes a saved sticker.
 function theme(id,name,groups,paint){
  const rows=[]
  for(const [style,list] of Object.entries(groups))for(const text of list.split('|')){
   rows.push([tidy(text).replace(/[^a-z0-9]+/g,'-'),text,'',[style,text]])
  }
  pack(id,name,rows,paint)
 }

 function speed(model,seed,b){
  const specials={
   'Ferrari F40':['M18 84L20 59L46 58L70 45L97 46L117 63L142 71L150 86H17Z','M52 59L71 49H94L109 62Z'],
   'Lamborghini Countach':['M17 86L24 63L68 46L95 48L149 78V87Z','M49 61L72 50L93 51L116 67Z'],
   'Bugatti Chiron':['M19 85Q16 62 54 60Q91 32 119 62Q138 62 148 83L146 87H22Z','M58 62Q86 40 112 62Z'],
   'Porsche 918 Spyder':['M18 84Q20 56 60 59L84 61L90 46L110 62Q145 55 149 85H21Z','M87 61L91 48L106 62Z'],
   'Ford GT':['M17 87L20 58H56Q88 34 113 61L142 68L149 87Z','M61 60Q90 39 107 61Z'],
   'McLaren P1':['M17 86Q17 65 48 62Q92 20 119 65L145 73L148 87Z','M60 60Q88 30 110 64Z']
  }
  const picked=specials[model]||[
   ['M18 85L24 69L56 61Q94 39 114 66Q141 67 149 81L145 88H22Z','M66 64Q88 46 106 64Z'],
   ['M21 87V63L52 58L71 41H88L112 62L145 66L149 87Z','M61 58L73 46H87L104 61Z'],
   ['M19 85Q15 54 57 62Q87 44 109 60Q138 57 147 84L143 87H21Z','M66 61Q88 48 100 61Z']
  ][seed%3]
  const wing=!/Bugatti|Porsche|McLaren|Audi|LaFerrari/.test(model)
  const detail=model==='Bugatti Chiron'?path('M93 48C56 37 41 82 92 82','none','#ffda7f',4):
   model==='Ferrari F40'?path('M19 73L141 75M59 66L73 67L63 76Z',ink,ink,2):
   model==='Ford GT'?path('M60 75L98 75M43 58L57 47','none',milk,5):
   path(seed%2?'M63 81L105 67L95 80Z':'M64 66L89 67L70 80Z',seed%3===0?b:ink,ink,2)
  return [picked[0],picked[1],(wing?path('M30 74V56H18V51H47V56H35V74Z',ink):''),detail]
 }
 function car([style,model],colors,seed){
  const [a,b]=colors,wheels=style==='suv'?15:13
  const lines={
   suv:'M25 81L26 48Q26 39 40 39H92L117 59L138 62L146 77V87H23Z',
   sport:'M19 86L24 64L49 61Q91 28 118 63L144 71L148 85L137 88H23Z',
   hatch:'M23 84L27 57L39 42H86L113 62L140 69L145 84L140 89H24Z',
   classic:'M18 86Q20 61 39 63Q63 9 111 62Q138 56 149 85L139 89H21Z',
   sedan:'M17 86L20 64L45 59L66 43H94L119 62L141 67L148 85L140 89H19Z',
   van:'M26 86V44Q26 33 37 33H109Q117 33 121 41L139 68V88Z'
  }
  const glass={suv:'M36 48H91L106 60H36Z',sport:'M60 62Q89 37 110 62Z',classic:'M52 62Q77 23 103 62Z',hatch:'M40 60L46 48H84L103 60Z',sedan:'M53 60L69 48H92L109 60Z',van:'M33 44H111L122 62H33Z'}
  const tint=/Ferrari|Alfa|SEAT|Mini/.test(model)?'#ee4e43':a
  const [chassis,window,wing,detail]=style==='racing'?speed(model,seed,b):[lines[style],glass[style],'',style==='classic'?path('M65 70H103M76 63V84',undefined,ink,2):'']
  return dot(84,94,63,'#7a534c44',7)+path('M19 53h18M11 68h21M26 40h8','none',colors[3])+
   wing+path(chassis,tint)+path('M26 80H141','none',b,4)+path(window,'#cdecf7',ink,2.6)+detail+
   (style!=='racing'?path('M75 48V61M77 68H84','none',ink,2.5):'')+
   (style==='suv'?path('M38 38V32H87V38'):style==='van'?path('M60 44V62M100 44V62M95 65V83'):seed%2?path('M88 51l-7 7M94 51l-7 7','none','white',2):'')+
   dot(style==='van'?134:138,74,6,'#ffe597',4,ink,1.8)+dot(29,72,4,'#fb6156',4,ink,2)+
   [47,119].map(x=>dot(x,86,wheels,ink)+dot(x,86,8,'#d7e5ef')+dot(x,86,4,colors[3])+path(`M${x-4} 81l4 -1`,'none','white',2)).join('')
 }
 theme('cars','Coches · modelos',{
  racing:'Ferrari F40|Lamborghini Countach|McLaren P1|Ford GT|Ferrari LaFerrari|Bugatti Chiron|Porsche 918 Spyder|Koenigsegg Jesko|Pagani Zonda|Audi R8|Lamborghini Aventador|Mercedes AMG ONE|Nissan GT-R|Toyota Supra|Honda NSX|Porsche 911 GT3',
  sport:'Porsche 911|Ferrari Roma|Aston Martin DB5|Ford Mustang|Mazda MX-5|Chevrolet Camaro|Dodge Challenger|BMW M4|Nissan 350Z|Honda S2000|Alpine A110|Lotus Elise|Subaru BRZ|BMW Z4|Chevrolet Corvette|Toyota GT86|Audi TT',
  classic:'SEAT 600|Citroën 2CV|VW Escarabajo|Fiat 500|Renault 4|Mini Cooper|Jaguar E-Type|Citroën DS|SEAT 850|Porsche 356|Renault 8|Volkswagen Beetle Cabrio',
  hatch:'Renault 5|Renault Clio|Peugeot 205 GTI|Ford Fiesta|SEAT Ibiza|SEAT León|Volkswagen Golf|Volkswagen Polo|Audi A3|BMW Serie 1|Opel Corsa|Toyota Yaris|Honda Civic|Citroën C3|Cupra Born|Suzuki Swift|Fiat Panda|Hyundai i20|Dacia Sandero|Nissan Micra',
  sedan:'BMW M3|Mercedes Clase C|Audi A4|Tesla Model 3|Tesla Model S|Toyota Corolla|Subaru Impreza|Mitsubishi Lancer Evo|Alfa Romeo Giulia|Škoda Octavia|Volvo S60|Audi RS6|Mazda 6|VW Passat|Kia EV6',
  suv:'Land Rover Defender|Jeep Wrangler|Mercedes Clase G|Dacia Duster|Toyota Land Cruiser|Nissan Qashqai|Ford Bronco|Suzuki Jimny|Range Rover|Volvo XC90|Toyota RAV4|Hyundai Tucson|Kia Sportage|SEAT Ateca|Cupra Formentor|Tesla Model Y|Porsche Cayenne|BMW X5|Audi Q5',
  van:'Volkswagen T1|VW California|Ford Transit|Mercedes Vito|Renault Trafic|Citroën Berlingo|Fiat Ducato|Volkswagen ID. Buzz'
 },car)
 const scenery={
  paris:'M48 99Q78 69 84 19Q90 69 120 99H104Q84 71 64 99ZM66 70H102M75 51H93',
  rome:'M34 99V49L76 32L133 56V98ZM35 68L76 54L133 69M77 33V98',
  london:'M61 100V42H67L84 13L101 42H107V100ZM59 74H108M65 45H102',
  arch:'M45 99V41H123V99H102V77A18 18 0 0 0 66 77V99ZM43 53H125M43 40H125M59 40V31H109V40',
  tower:'M41 101V68L60 66V46H72V32H80L85 10L90 32H99V54H112V73H129V101ZM48 87H119',
  east:'M51 99V86H36L64 68H48L73 50H57L84 27L111 50H95L120 68H104L132 86H117V99ZM84 29V17',
  coast:'M35 86L54 69L68 83L94 56L126 89ZM42 93Q52 88 64 94T89 94T113 94T137 94',
  alpine:'M25 96L61 43L74 60L96 26L142 96ZM79 55L96 26L112 53L96 45L90 55Z',
  castle:'M35 98V53L48 26L61 53V68H68V40L84 12L100 40V68H107V53L120 26L133 53V98ZM37 54H60M68 41H100M108 54H132',
  cathedral:'M33 101V49H39V32H48V49H55V69Q57 47 84 39Q108 44 112 69V50H120V31H129V50H136V101ZM55 69H112M84 39V24M76 30H92',
  bridge:'M23 95H146M25 80Q58 67 57 32V96M57 34Q82 91 112 34V96M111 32Q110 70 145 80M28 80H142M81 63V79M97 56V79M70 56V79',
  sydney:'M25 87H145L133 97H36ZM40 86L26 59Q57 60 79 86ZM79 86L49 30Q96 33 99 86ZM92 86Q105 41 140 50L120 86Z',
  wheel:'M59 101L84 60L109 101M44 60H124M84 20V60M54 31L113 88M54 88L113 31',
  ride:'M24 89Q50 -17 77 64Q96 120 115 56Q130 16 145 66M46 40V97M69 45V98M93 89V99M122 42V97',
  loop:'M22 94C161 94 118 19 83 24C39 23 41 95 141 95M29 79L48 83M130 80L143 68',
  drop:'M65 99L78 25H90L103 99ZM70 65H98M72 52H96M69 78H99M50 37H118V51H50Z',
  water:'M22 64Q32 17 61 57L87 90L142 95M29 74L44 92M110 82L127 61M121 83L139 77',
  ship:'M33 54Q84 90 135 54Q125 98 84 99Q43 95 33 54ZM66 68L84 21L103 68M84 21L102 25L84 32'
 }

 function skyline(name,seed,[a,b,c,tone]){
  // Towers with the local silhouette, a row of smaller buildings and illuminated windows.
  const spires={
   'Nueva York':'M66 98V57H71V42H79V30H85V12V30H91V42H98V57H103V98Z',
   'Chicago':'M65 98V35H69V14V35H86V14V35H91V46H98V71H105V98Z',
   'Dubái':'M59 98V78H64V61H70V46H76V30H81L85 9L90 40H93V66H99V84H109V98Z',
   'Shanghái':'M78 99L83 18H86L92 99ZM84 26V9M64 99L81 61H87L104 99Z',
   'Toronto':'M71 99L81 41L84 10L88 41L97 99ZM69 43Q84 29 99 43L97 49H71Z',
   'Seattle':'M66 99Q85 69 70 42L51 39Q84 16 117 39L98 42Q83 69 102 99ZM84 30V13M61 45H107',
   'Los Ángeles':'M41 99V76H56V63H64Q84 31 104 63H112V76H127V99ZM57 67H111M84 48V40',
   'Las Vegas':'M52 96L77 13H91L116 96ZM28 59L84 24L140 59L84 87Z',
   'San Francisco':'M32 98V28H46V98M122 98V28H136V98M17 76H150M16 58L39 35Q84 105 129 35L152 58',
   'Kuala Lumpur':'M53 99V48L64 15L75 48V99ZM93 99V48L104 15L115 48V99ZM75 64H93V73H75Z',
   'Singapur':'M44 98L49 55H61V98ZM75 98V55H91L92 98ZM105 98V55H118L124 98ZM31 44Q94 46 139 33Q133 54 111 54H48Z'
  }
  let out=''
  for(let i=0;i<7;i++){
   const h=21+(seed>>>i*4)%30,x=29+i*16
   out+=path(`M${x} 99v-${h}h16v${h}Z`,i%2?tone:a,ink,1.8)
   for(let j=0;j<h-10;j+=9)out+=path(`M${x+4} ${104-h+j}h2m4 0h2`,undefined,j%2?c:b,3)
  }
  const h=38+seed%25
  out+=path(spires[name]||`M64 98V${h}L84 ${h-15}L104 ${h}V98Z`,a,ink,2.4)
  if(name==='Shanghái')out+=dot(84,62,18,b,17,ink)+dot(84,32,8,b,8,ink)
  else if(name==='Las Vegas')out+=path('M84 36L90 50H105L93 59L98 73L84 65L70 73L75 59L63 50H78Z',b)
  else out+=path('M81 63V92M87 63V92',undefined,c,2)
  return out
 }
 function localScene(name,a,b,tone){
  if(/Pamplona|Iruña/.test(name))return path('M39 98V61H46V44H61L73 33Q84 11 95 33L107 44H122V61H129V98ZM40 62H128M41 79H127M84 24V14',a)+dot(84,39,9,milk,9,ink,2)+path('M84 33V39L89 41M79 97V87Q84 80 89 87V97',tone)+pair(path('M53 51v5M63 51v5M73 51v5M54 68v5M64 68v5M74 68v5M55 86v6M66 86v6','none',milk,4))
  if(name==='Bilbao')return path('M22 84Q53 81 53 42L72 52Q92 46 100 20Q130 40 122 67L138 80L121 98H38Z','#c6d6df')+path('M72 52Q69 78 87 95M22 84Q87 44 138 80M92 68Q113 57 100 20')
  if(name==='Barcelona')return path('M38 99L49 39L58 70L66 24L75 52L84 12L93 52L102 24L110 70L119 39L130 99Z',a)+pair(path('M65 77V50M51 83V67',undefined,b,4))+path('M74 98L76 85L84 70L92 85L94 98',tone)
  if(name==='Madrid')return path('M28 98V53H53L68 38H100L115 53H140V98ZM30 60H139',a)+[44,64,84,104,124].map((x,i)=>path(`M${x-6} 98V76Q${x} ${i===2?50:60} ${x+6} 76V98Z`,milk,ink,2)).join('')
  if(name==='Agra'||name==='Estambul')return path('M27 99V47L33 27L39 47V80H49V62H60Q42 36 84 19Q126 36 108 62H119V80H129V47L135 27L141 47V99Z',milk)+path('M84 19V11M59 62H109M74 98V81L84 71L94 81V98',a)
  if(name==='Atenas')return path('M31 98H137V88H130V53H140L84 24L28 53H38V88H31Z',milk)+path('M34 53H134M37 87H131M57 55V85M75 55V85M93 55V85M111 55V85','none',a,6)
  if(name==='Pisa')return `<g transform="rotate(10 84 100)">${path('M63 101V35H71V21H97V35H105V101Z',milk)}${[36,48,60,72,84,96].map(y=>path('M58 '+y+'h52','none',tone,3)+path(`M70 ${y+4}v4m10-4v4m10-4v4m10-4v4`,undefined,a,3)).join('')}</g>`
  if(name==='Bruselas')return path('M84 21L53 79L112 47L84 94L53 47L112 79L84 21V94M53 47V79H112V47Z','none',tone)+[[84,21],[84,94],[53,47],[53,79],[112,47],[112,79],[84,62]].map(([x,y])=>dot(x,y,10,a,10,ink,2)+dot(x-3,y-3,3,milk)).join('')
  if(name==='Venecia')return path('M21 88Q86 18 147 88L143 97Q86 45 26 97Z',milk)+path('M43 74V54L84 31L125 54V74M63 60V49M84 49V38M105 60V49',a)+path('M36 97Q84 90 132 97M55 89H117',undefined,tone,3)
  if(name==='El Cairo')return path('M20 97L74 21L127 97ZM88 97L115 52L149 97Z',b)+path('M74 21L57 97H21ZM115 52L106 97H88Z',a)
  if(name==='Oropesa del Mar'||name==='Marina d’Or')return path('M29 88V39H56V51H93V30H130V88Z',milk)+[49,61,73].map(y=>path(`M32 ${y}H52M96 ${y}H128`,undefined,a,5)).join('')+path('M29 91Q36 85 51 91T80 91T110 91T140 91','none','#2488aa',9)
  return ''
 }
 function coaster(style,seed,a,b){
  const n=seed%5
  const tracks=style==='loop'?[
   'M20 94C157 102 116 18 84 21C29 20 57 99 143 96',
   'M21 87C96 114 94 32 61 39C28 47 68 111 115 56Q127 33 143 44',
   'M23 90Q62 -4 79 72C93 121 148 41 110 35C61 30 88 104 147 91',
   'M20 88C86 84 88 20 53 34C31 51 84 115 133 45C153 13 67 21 86 65Q101 87 145 93',
   'M22 53C81 159 158 24 94 22C35 26 53 97 143 96'
  ]:[
   'M22 88Q52 -22 75 69Q92 116 114 54Q130 12 145 66',
   'M23 90L61 36Q82 7 87 50Q89 105 144 77',
   'M23 74Q44 35 64 73Q76 101 94 45Q108 -8 146 84',
   'M21 90Q40 40 64 69Q84 100 105 65L144 44',
   'M22 80Q49 70 61 39Q76 -1 99 48Q123 103 144 78'
  ]
  const train=[[84,21],[61,39],[110,35],[114,29],[94,22],[52,30],[76,23],[106,19],[58,57],[77,19]][n+(style==='ride'?5:0)]
  const track=tracks[n]
  return path('M34 98H136M44 98V62L65 98V68L90 98V61L111 98V58L131 98V73','none','#737d90',2)+
   path(track,'none',ink,8)+path(track,'none',a,5)+`<g transform="translate(${train[0]} ${train[1]}) rotate(${n*8-17})"><g transform="translate(0 -14)">${path('M-16 0H15L12 10H-12Z',b,ink,2)}${pairWheel()}</g></g>`
 }
 function city([style,name],colors,seed){
  const [a,b,c,tone]=colors
  let details=''
  if(style==='wheel')details=dot(84,60,40,'none',40,ink)+Array.from({length:10},(_,i)=>dot(84+40*Math.cos(i*.628),60+40*Math.sin(i*.628),7,i%2?b:a,7,ink,2)).join('')
  if(style==='coast')details=path('M59 94Q64 48 53 39','none',ink,5)+path('M55 42Q22 52 28 62Q27 34 52 37Q22 28 32 21Q59 18 56 38Q68 16 84 30L60 40Q91 36 83 58Z','#48ae80',ink,2)
  if(style==='london')details=dot(84,59,12,milk,12,ink,2)+path('M84 51V59L90 61',undefined,ink,2)
  if(style==='rome')details=[46,63,89,106,122].map(x=>path(`M${x-4} 95v-12q4-11 8 0v12Z`,tone,ink,1)).join('')
  if(['cathedral','tower','castle','arch','east'].includes(style))details=path('M75 99V87Q84 71 93 87V99Z',tone,ink,2)+pair(dot(47,76,3,tone,6))
  if(style==='water')details=path('M59 71l31 12 13-5-7 15H76Z',b)
  const open=['wheel','bridge','ride','loop','water'].includes(style)
  const custom=localScene(name,a,b,tone)||(style==='tower'?skyline(name,seed,colors):['loop','ride'].includes(style)?coaster(style,seed,a,b):'')
  return dot(95+seed%25,39+seed%12,19,b)+path('M27 89H141L131 109H38Z',c,'none')+
   path('M39 54Q23 50 42 43Q53 23 64 46Q80 48 68 55Z',milk,'none')+
   (custom||path(scenery[style],open?'none':a,ink,open?4:3)+details)+path('M30 99H138','none',tone,4)
 }
 function pairWheel(){return dot(-7,13,3)+dot(7,13,3)}
 theme('navarra','Pamplona y Navarra',{
  castle:'Pamplona|Iruña|La Ciudadela|Olite|Javier|Amaiur|Puente la Reina|Artajona|Ujué|Sangüesa',
  bridge:'Paseo Anelier|Puente de la Magdalena|Estella|Lizarra|Río Arga|Burlada|Villava|Tudela|Huarte',
  cathedral:'Dominicas|Casco Viejo|Santo Domingo|San Lorenzo|Roncesvalles|Elizondo|Torres del Río|Leyre|Tafalla',
  arch:'Plaza del Castillo|Estafeta|Sarriguren|Mendillorri|Zizur Mayor|Barañáin|Noáin|Itaroa|La Morea',
  alpine:'Monte Ezkaba|Bardenas Reales|Irati|Valle de Roncal|Isaba|Baztan|Urbasa|Urederra|Bertiz|Belagua|Ochagavía|Aralar|Foz de Lumbier|Selva de Irati'
 },city)
 theme('iberia','España y Portugal',{
  arch:'Madrid|Alcalá de Henares|Mérida|Zaragoza|Salamanca|Logroño|Vitoria|Gasteiz|Oviedo|Badajoz',
  cathedral:'Barcelona|Sevilla|Córdoba|Granada|León|Santiago de Compostela|Murcia|Burgos|Valladolid|Zamora|Lugo|Girona|Jaén|Palencia|Ourense|Lleida|Batalha|Braga|Toledo',
  coast:'San Sebastián|Donostia|Valencia|Oropesa del Mar|Marina d’Or|Alicante|Málaga|Santander|Gijón|Cádiz|A Coruña|Almería|Ibiza|Tenerife|Palma|Benidorm|Salou|Vigo|Tarragona|Huelva|Lanzarote|Las Palmas|Castellón|Faro|Funchal',
  bridge:'Bilbao|Zarautz|Oporto|Lisboa|Pontevedra|Cuenca|Ronda|Coímbra|Soria|Tortosa',
  castle:'Segovia|Cáceres|Ávila|Huesca|Teruel|Albacete|Guadalajara|Ciudad Real|Jaca|Sintra|Peñíscola|Hondarribia|Laguardia'
 },city)
 theme('world','Ciudades del mundo',{
  paris:'París',rome:'Roma',london:'Londres',sydney:'Sídney',
  tower:'Nueva York|Chicago|Dubái|Shanghái|Toronto|Las Vegas|Los Ángeles|Seattle|Miami|Hong Kong|Singapur|Boston|Dallas|Ciudad de México|Kuala Lumpur|Fráncfort|São Paulo|Yakarta|Johannesburgo|Doha|Buenos Aires|Panamá|Houston|Manila|Melbourne|Chongqing',
  east:'Tokio|Kioto|Bangkok|Osaka|Pekín|Seúl|Hanói|Taipéi|Nara|Katmandú|Sapporo|Busan|Hiroshima|Shenzhen|Shangri-La',
  bridge:'San Francisco|Brooklyn|Venecia|Ámsterdam|Budapest|Praga|Florencia|Dublín|Liverpool|Oporto de noche|Estocolmo|Copenhague|Hamburgo|Burdeos|Lyon|Bruselas|Vancouver',
  cathedral:'Viena|Milán|Moscú|Estambul|Múnich|Reikiavik|Helsinki|Cracovia|Marrakech|Sofía|Riga|San Petersburgo|Bucarest|Nueva Delhi|El Cairo|Agra|La Habana|Quito|Bogotá|Turín|Toulouse|Estrasburgo',
  arch:'Berlín|Atenas|Varsovia|Washington D. C.|Manchester|Nápoles|Lima|Túnez|Casablanca|Bolonia|Verona|Pisa|Salzburgo|Marsella|Montreal|Bratislava',
  castle:'Edimburgo|Carcasona|Luxemburgo|Brujas|Tallin|Cardiff|Gante|Liubliana|York|Vilna|Dubrovnik',
  coast:'Río de Janeiro|Niza|Cannes|Mónaco|Honolulu|Cancún|Phuket|Cartagena de Indias|Rabat|Nassau|Malé|Valeta|Venecia Lido|Split|Biarritz|Punta Cana|Auckland|Perth|Ciudad del Cabo|Bali',
  alpine:'Zúrich|Ginebra|Oslo|Innsbruck|Cusco|La Paz|Santiago de Chile|Calgary|Bergen|Lucerna|Quito andino|Chamonix|Andorra la Vella'
 },city)
 theme('parks','Parques de atracciones',{
  castle:'Disneyland París|Magic Kingdom|Disneyland California|Disneyland Tokio|Hong Kong Disneyland|Shanghai Disneyland|Efteling|Puy du Fou|Legoland|Disney World',
  ride:'PortAventura|Parque Warner|Europa-Park|Universal Studios|Universal Orlando|Tibidabo|Isla Mágica|Terra Mítica|Alton Towers|Gardaland|Parque de Atracciones de Madrid|Parc Astérix|Parque de Atracciones de Zaragoza|Thorpe Park|Phantasialand|Six Flags|Cedar Point|Liseberg|Dollywood|Ferrari Land|Universal Studios Japan',
  water:'Siam Park|Sendaviva|Caribe Aquatic Park|Aqualandia|Aquópolis|Warner Beach|Bioparc|Loro Parque|Tokyo DisneySea|Volcano Bay',
  wheel:'Tivoli Gardens|Prater|Futuroscope|Blackpool Pleasure Beach|Parque de la Costa|Knoebels|Coney Island|Tivoli Friheden'
 },city)
 theme('rides','Atracciones y feria',{
  loop:'Dragon Khan|Batman Gotham City Escape|Superman · Atracción de Acero|Shambhala|Furius Baco|Uncharted|Red Force|Space Mountain|Indiana Jones|Avengers Assemble|Toutatis|Blue Fire|Voltron Nevera|VelociCoaster|The Smiler|Nemesis|Kraken|Hulk|Tornado',
  ride:'Stampida|Tren de la Mina|Big Thunder Mountain|Tomahawk|El Diablo|Stunt Fall|Coaster-Express|Tren Bravo|Silver Star|Wodan|Taron|Steel Vengeance|Expedition Everest|Rock ’n’ Roller Coaster|Abismo|El Tren del Parque|Autos de choque',
  drop:'Hurakan Condor|La Venganza del Enigma|Tower of Terror|Lanzadera|Star Flyer|Caída libre|Sillas voladoras',
  water:'Tutuki Splash|Silver River Flume|Los Rápidos|Río Bravo|Cataratas Salvajes|Grand Canyon Rapids|Misión Bermudas|Splash Mountain|Jurassic Park River Adventure|Troncos|Tobogán gigante',
  ship:'Barco pirata|Kontiki|Piratas del Caribe|Vikingo|Balanza|El Galeón',
  wheel:'Noria gigante|Tazas locas|Carrusel|Tiovivo|Feria de Pamplona|Caballitos|Globo cautivo'
 },city)

 function face([style,name],colors,seed){
  const [a,b,,tone]=colors
  const is=re=>re.test(tidy(name))
  const glasses=is(/lennon|elton|gandhi|jobs|harry|bill gates|ros[a] parks|ada lovelace|benjamin|stephen|spielberg|woody|king|bad bunny|ed sheeran|kylie|harry potter/)
  const black=is(/jordan|pele|serena|biles|williams|ali$|king|obama|mandela|rosa parks|beyonce|rihanna|hamilton|zendaya|mbappe|whitney|bolt|bob marley|snoop|stevie|simone|michael jackson|james|vinicius/)
  const blond=is(/taylor|marilyn|diana|shakira|beethoven|mozart|cecilia|einstein|haaland|adele|miley|newton|darwin|aristoteles|leonardo da|curie|tesla|gaga|chaplin|picasso|warhol|williams|pablo|hitchcock/)
  const hair=is(/van gogh|ed sheeran|isabel i de inglaterra|vivaldi/)?'#bd532c':is(/einstein|newton|mozart|darwin|aristoteles|leonardo da|pasteur|gutenberg|victor hugo|bach|beethoven|picasso|warhol|mandela/)?'#ece5da':blond?'#efbd61':black?'#302636':['#402c38','#51302c','#302638'][seed%3]
  const skin=black?'#b97450':is(/gandhi|cleopatra|freddie|frida|kahlo|messi|neymar|pel[eé]|salma|shakira|bad bunny|malala/)?'#de935c':'#ffc898'
  const long=['long','queen','pop','flower','diva'].includes(style)
  const beard=style==='beard'||is(/messi|darwin|lincoln|van gogh|magallanes|marco polo|leo da vinci|leonardo da|johannes|galileo|ed sheeran|lebron|benzema|norris|cervantes|barba|neymar|james/)
  const stache=style==='moustache'||is(/einstein|freddie|tesla|chaplin|salvador dali|gandhi|martin luther/)
  const bald=is(/gandhi|jordan|picasso|darwin|jason statham|dwayne|zidane/)
  let head=''
  if(style==='queen'||style==='king')head=path('M54 46L45 16L66 28L84 9L102 28L123 16L114 46Z','#ffd653')+dot(84,30,6,a,6,ink,2)
  if(style==='flower')head=[52,67,84,101,116].map((x,i)=>dot(x,31+Math.abs(2-i)*4,10,i%2?b:a,10,ink,2)+dot(x,31+Math.abs(2-i)*4,4,milk)).join('')
  if(style==='hat')head=path('M58 44V16Q84 7 110 16V44L127 47L42 47Z',tone)+path('M60 35H108','none',b,7)
  if(style==='cap')head=path('M47 48Q52 10 92 20Q120 21 121 46L147 54Z',a)+dot(85,31,6,milk)
  if(style==='curls'||style==='diva')head=Array.from({length:8},(_,i)=>dot(43+i*11,21+Math.pow(i-3.5,2)*2,13,hair)).join('')
  if(is(/napoleon/))head=path('M26 45Q64 41 68 18Q84 10 100 18Q109 40 142 45Z',tone)+dot(86,28,5,b)

  if(is(/cleopatra|tutankamon|nefertiti/)){
   head=path('M39 101L40 52Q40 15 84 13Q128 15 128 52L129 101L105 97L115 54L84 42L53 54L63 97Z','#283b59')+
    pair(path('M46 63L56 61M46 73L58 71M46 83L59 81M46 93L61 91','none','#ffcb59',4))+
    path('M42 43Q84 36 126 43','none','#ffc74d',6)+dot(84,39,7,'#3ac9c2',7,ink,2)
   if(is(/nefertiti/))head+=path('M45 37L38 8L128 11L121 37Z','#2e799e')+path('M42 25H125','none','#ffca4e',5)
  }
  if(is(/julio cesar|alejandro magno|aristoteles|socrates|pitagoras/)){
   head=pair(path('M43 57Q31 25 68 18Q41 35 43 57','#63aa70',ink,2)+[0,1,2,3].map(i=>dot(41+2*i*i,48-i*10,6,'#a4cc5d',4,ink,1)).join(''))
  }
  if(is(/juan[a] de arco|sancho el mayor|ricardo corazon/))head=path('M40 77V39Q81 -10 128 39V77L113 69V51L84 44L54 51V69Z','#a0afc4')+path('M83 19V49M43 42Q84 31 126 42','none',milk)
  if(is(/elton john|lady gaga|david bowie|rosalia/))head+=pair(path('M52 60L62 60L68 50L73 60H85L76 69L78 78L68 73L58 78L60 68Z','#ee426f',tone,2))
  if(is(/chaplin|freddie/))head+=path('M78 77H90V82H78Z',ink)
  if(is(/frida/))head+=pair(dot(44,81,5,'#ffb242',8,tone,2))
  if(is(/ameli[a] earhart|valentina tereshkova|neil armstrong|yuri gagarin/))head+=path('M41 78Q12 10 84 9Q156 10 127 78L120 79Q132 31 84 30Q36 31 48 79Z',milk)+pair(dot(41,63,8,a,16,ink,2))
  if(is(/marie curie|pasteur|emmy noether|rosalind|galileo|alan turing|nikola tesla|marie tharp|alexander fleming|ramon y cajal/))head+=path('M116 71H130L127 74V83L139 101H108L120 83V74Z',milk,ink,2)+path('M119 88H128L135 99H112Z',a,'none')+dot(128,65,4,a)+dot(119,59,3,b)
  if(is(/einstein/))head+=pair(path('M53 39L25 48L36 34L22 23L47 24L44 9L62 24Z',milk,ink,2))
  if(is(/van gogh|monet|picasso|da vinci|goya|dal[ií]|velazquez|miro/))head+=dot(120,91,17,b,12,ink,2)+dot(111,88,4,'#d6566c')+dot(121,85,4,'#44a796')+dot(129,91,4,'#5d6398')+path('M119 98L137 65','none',tone,4)
  if(is(/shakespeare|cervantes|jane austen|rowling|virginia|agatha|dickens|neruda|marquez|lorca|saramago|hugo|gloria fuertes|verne|poe/))head+=path('M104 101Q110 69 143 64Q142 91 113 91Z',milk,ink,2)+path('M104 101L133 72',undefined,ink,2)
  if(is(/taylor swift|olivia rodrigo|ed sheeran|elvis|john lennon|melendi/))head+=dot(47,97,13,a,12,ink,2)+path('M45 97L29 69',undefined,tone,5)+dot(47,96,5,ink)
  if(is(/messi|maradona/))head+=path('M55 92V105M64 96V105M102 96V105M111 92V105',undefined,'#70ccff',5)
  if(style==='pop'||style==='diva')head+=pair(dot(45,82,5,b,5,tone,1))+path('M77 84Q85 92 91 84',undefined,'#dc2f64',4)
  return (long?path('M35 105L40 52C40 -2 125 0 128 55L134 105Z',hair):'')+
   path('M39 110Q45 84 85 85Q128 88 130 110Z',a)+path('M65 93L84 106L104 93',milk)+
   pair(dot(46,66,8,skin,10,ink,2))+dot(84,61,38,skin,38,ink)+
   (beard?path('M48 70Q60 89 84 82Q108 89 120 70Q114 104 84 104Q56 99 48 70',hair,'none'):'')+
   (!bald?path(long?'M44 76Q30 16 84 19Q136 19 124 79L112 57L99 37Q83 53 53 57Z':'M46 63Q31 39 52 26L44 19L68 20Q83 9 99 19Q129 20 123 61L111 45Q100 36 83 42Q63 48 55 42Z',hair):'')+
   pair(dot(68,65,4,ink,5)+dot(69,63,1.3,'white')+path('M61 56Q69 53 74 56','none',ink,2)+dot(61,74,6,'#eb695b88',3))+
   (glasses?pair(dot(67,66,12,'#ceeaff55',10,ink,2.7))+path('M79 65H89'):'')+
   (is(/frida/)?path('M60 55Q76 51 84 57Q93 51 108 55'):'')+
   path('M76 84Q84 90 92 84','none',beard?milk:ink,2)+
   (stache?pair(path('M84 78Q80 73 74 78Q65 82 62 76Q67 89 84 81Z',hair,ink,1.5)):'')+
   (style==='pop'||style==='diva'?path('M112 103L122 86','none',ink,8)+dot(126,81,10,'#bac3e7',10,ink)+path('M121 84L129 78','none',milk,2):'')+
   head+(style==='sport'?dot(116,96,13,'white',13,ink,2)+path('M112 91l7-1 4 7-6 4-7-4Z',ink):'')
 }
 theme('history','Historia y ciencia',{
  queen:'Cleopatra|Isabel la Católica|Isabel I de Inglaterra|Catalina la Grande|Nefertiti|Leonor de Aquitania|Isabel II',
  king:'Alejandro Magno|Julio César|Carlomagno|Tutankamón|Felipe II|Carlos III|Sancho el Mayor|Ricardo Corazón de León',
  long:'Marie Curie|Ada Lovelace|Amelia Earhart|Rosa Parks|Jane Goodall|Hipatia|Marie Tharp|Emmy Noether|Rosalind Franklin|Florence Nightingale|Juana de Arco|Malala Yousafzai|Valentina Tereshkova|Clara Campoamor|María Montessori|Hedy Lamarr',
  curls:'Albert Einstein|Isaac Newton|Charles Darwin|Aristóteles|Platón|Johann Sebastian Bach|Alexander Fleming',
  moustache:'Nikola Tesla|Mahatma Gandhi|Martin Luther King|Louis Pasteur|Albert Schweitzer|Pablo Sarasate',
  beard:'Galileo Galilei|Pitágoras|Leonardo da Vinci|Miguel Ángel|Johannes Gutenberg|Sócrates|Arquímedes|Marco Polo|Magallanes|Kepler',
  hat:'Abraham Lincoln|Benjamin Franklin|Charles Dickens|Thomas Edison',
  short:'Napoleón|Nelson Mandela|Stephen Hawking|Alan Turing|Neil Armstrong|Yuri Gagarin|Blas de Lezo|Ramón y Cajal|Severo Ochoa|Copérnico|Michael Faraday|Alexander Hamilton|George Washington|Barack Obama'
 },face)
 theme('arts','Arte y literatura',{
  flower:'Frida Kahlo|Georgia O’Keeffe|Rosalía de Castro|Gloria Fuertes',
  moustache:'Salvador Dalí|Gabriel García Márquez|Mark Twain|Antonio Machado|Edgar Allan Poe',
  beard:'Vincent van Gogh|Claude Monet|Victor Hugo|Miguel de Cervantes|William Shakespeare|Diego Velázquez|Auguste Rodin|Ernest Hemingway',
  long:'Jane Austen|Virginia Woolf|Agatha Christie|Mary Shelley|Emily Dickinson|Isabel Allende|María Zambrano|Beatrix Potter|Louisa May Alcott|Audrey Hepburn',
  short:'Pablo Picasso|Andy Warhol|Francisco de Goya|Federico García Lorca|Pablo Neruda|Joan Miró|Edvard Munch|Antoni Gaudí|Roald Dahl|J. R. R. Tolkien|Julio Verne|Hergé',
  curls:'Mozart|Beethoven|Vivaldi|Chopin|Händel|Brahms'
 },face)
 theme('famous','Famosos del cine y la música',{
  pop:'Taylor Swift|Aitana|Rosalía|Dua Lipa|Ariana Grande|Sabrina Carpenter|Olivia Rodrigo|Lola Índigo|Billie Eilish|Lady Gaga|Katy Perry|Miley Cyrus|Selena Gomez|Karol G|Amaia Romero|Madonna|La Oreja de Van Gogh|Lana del Rey',
  diva:'Beyoncé|Shakira|Rihanna|Whitney Houston|Adele|Tina Turner|Marilyn Monroe|Zendaya|Céline Dion|Chappell Roan',
  short:'Elvis Presley|Harry Styles|Ed Sheeran|Bruno Mars|John Lennon|Elton John|David Bowie|Pablo Alborán|Quevedo|Manuel Carrasco|Melendi|Justin Bieber|Jungkook|Leonardo DiCaprio|Tom Holland|Will Smith|Ryan Gosling|Antonio Banderas|Javier Bardem|Pedro Pascal|Dwayne Johnson|Steven Spielberg|Tom Cruise',
  long:'Penélope Cruz|Emma Watson|Jenna Ortega|Margot Robbie|Millie Bobby Brown|Emma Stone|Anne Hathaway|Angelina Jolie|Jennifer Lawrence|Meryl Streep|Blanca Suárez',
  cap:'Bad Bunny|Feid|Eminem|Rauw Alejandro|Snoop Dogg|Bizarrap',
  hat:'Michael Jackson|Charlie Chaplin|Johnny Depp',moustache:'Freddie Mercury|Mario Moreno'
 },face)
 theme('champions','Estrellas del deporte',{
  sport:'Lionel Messi|Cristiano Ronaldo|Kylian Mbappé|Neymar|Lamine Yamal|Pelé|Diego Maradona|Haaland|Jude Bellingham|Vinícius Jr.|Luka Modrić|Zidane|Benzema|Pedri|Nico Williams|Iñaki Williams|Sergio Ramos|Andrés Iniesta|Iker Casillas|Ronaldo Nazário|Rodri|Sergio Herrera|Lucas Torró|Aimar Oroz|Ante Budimir|César Azpilicueta|Mikel Merino|Raúl García|Roberto Torres|Patxi Puñal|David García',
  long:'Alexia Putellas|Aitana Bonmatí|Salma Paralluelo|Mariona Caldentey|Irene Paredes|Serena Williams|Simone Biles|Carolina Marín|Paula Badosa|Garbiñe Muguruza|Mireia Belmonte|Nadia Comăneci',
  short:'Michael Jordan|Kobe Bryant|LeBron James|Pau Gasol|Rafa Nadal|Carlos Alcaraz|Roger Federer|Usain Bolt|Muhammad Ali|Miguel Induráin|Luka Dončić|Marc Gasol',
  cap:'Fernando Alonso|Carlos Sainz|Lewis Hamilton|Max Verstappen|Marc Márquez|Valentino Rossi|Lando Norris|Charles Leclerc|Ayrton Senna|Michael Schumacher|Pedro Acosta'
 },face)

 function motif([key,series],[a,b,c,tone],seed){
  const symbol=motifs[key]
  const angle=(seed%13)-6
  if(series)return `<g transform="rotate(${angle} 84 60)">`+
    path('M82 34L64 15M90 34L105 15','none',ink,4)+dot(64,15,4,a)+dot(105,15,4,a)+
    path('M35 44Q35 33 46 33H122Q133 33 133 44V95Q133 105 121 105H47Q35 105 35 94Z',a)+
    path('M42 47Q42 40 51 40H101Q110 40 110 48V89Q110 96 101 96H52Q42 96 42 88Z',c)+
    dot(121,49,6,b,6,ink,2)+dot(121,65,6,milk,6,ink,2)+path('M117 80h8M117 86h8M117 92h8','none',ink,2)+
    `<g transform="translate(49 41) scale(2.2)" fill="${b}" color="${tone}" stroke="${tone}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbol}</g></g>`
  const confetti=dot(41,82,6,b,6,'white',2)+path('M107 23l8-8M118 33l12-3M119 44l8 3','none',a,4)
  return confetti+`<g transform="rotate(${angle} 84 64) translate(41 20) scale(3.55)" stroke-linecap="round" stroke-linejoin="round" color="${ink}">
     <g stroke="white" fill="white" stroke-width="3">${symbol}</g>
     <g stroke="${ink}" fill="${seed%2?a:b}" stroke-width="1.45">${symbol.replace(/<(path|circle|rect|ellipse) (?![^>]*\bfill=)/g,(m,tag,i)=>m+(i&&!(i%3)?`fill="${i%2?milk:seed%2?b:a}" `:''))}</g>
   </g>`
 }
 const collections={
  tv:["Series de televisión","Bike Stranger Things|MoonStar Miércoles|Umbrella The Umbrella Academy|Castle Juego de tronos|Flame La casa del dragón|Landmark La casa de papel|Coffee Friends|PawPrint Bluey|Donut Los Simpson|Pizza Las Tortugas Ninja|Music Violetta|Mic Soy Luna|Heart Heartstopper|Bird Miraculous Ladybug|Ghost Fantasmas|Brain The Big Bang Theory|Clapperboard Hollywood|Drama Glee|Music2 Hannah Montana|Swords The Witcher|Trophy Cobra Kai|Volleyball Haikyuu!!|ScrollText Death Note|Crown The Crown|Tv Los Serrano|Footprints Aquí no hay quien viva|Building La que se avecina|Siren Los hombres de Paco|Ship One Piece|Skull Merlina|BookOpen Gilmore Girls|Tent Gravity Falls|Clock Doctor Who|Rocket The Mandalorian|Compass Perdidos|Briefcase The Office|Microscope CSI|Search Sherlock|Sailboat Outer Banks|Flower Bridgerton|Gem Gossip Girl|NotebookPen Anne with an E|ChefHat The Bear|Fingerprint Detective Conan|HeartPulse Anatomía de Grey|TreePine The Last of Us|Gamepad2 El juego del calamar|CarFront El coche fantástico|Atom Breaking Bad|Camera Modern Family|Glasses Betty la fea|RadioTower Dark|PhoneCall Las chicas del cable|Piano La reina del flow|Telescope The Expanse|Clover Heidi|Bus Física o química|School Élite|Sofa Cómo conocí a vuestra madre|CloudMoon Sailor Moon|Zap Pokémon|Star Dragon Ball|WandSparkles Winx Club|Trees El internado|Fish SpongeBob · Bob Esponja|CakeSlice Doraemon|Dumbbell Campeones|Cookie Barrio Sésamo|Panda We Bare Bears"],
  cinemaArt:["Películas y palomiteros","WandSparkles Harry Potter|Glasses Cine 3D|Swords El señor de los anillos|Rocket Star Wars|Castle La bella y la bestia|Car Cars|Anchor Vaiana|Fish Buscando a Nemo|Snail Turbo|Music Coco|PawPrint El rey león|Candy Wonka|ToyBrick Toy Story|Ghost Cazafantasmas|Flower Encanto|Snowflake Frozen|Rabbit Zootrópolis|Bot WALL·E|Turtle Mario Bros|Mountain El Hobbit|Volleyball Del revés|Ship Titanic|Film Tarde en Yelmo|Ticket Entrada para dos|Popcorn ¡Palomitas!|Camera Foto en Itaroa|Pizza Cena y peli|Armchair Fila favorita|CupSoda Refresco grande|Sparkles Gran estreno|Crown Princesas|Waves Aquaman|Egg Yoshi|House Casa de los Pitufos|Bug Spider-Man|Earth Avatar|Plane Top Gun|Map Indiana Jones|FerrisWheel Parque Jurásico"],
  music:["Música y conciertos","Guitar Guitarra eléctrica|Drum Batería|MicVocal Karaoke|Piano Piano|Headphones Mis cascos|Radio Radio|CassetteTape Mixtape|Disc3 Vinilo|AudioLines Mi canción|Music Festival|Music2 A bailar|Music3 Solfeo|Music4 Ensayo|Speaker Subidón|Cable Amplificador|TicketCheck De concierto|Star Fan número uno|Heart K-pop|Sparkles Pop|Flame Rock|Rainbow Indie|Zap Electrónica|PartyPopper Fiesta|Trophy Eurovisión|ListMusic Playlist|Podcast Pódcast|AudioWaveform DJ|BoomBox Hip hop|BellRing Campanas|HandMetal ¡Temazo!"],
  food:["Dulces y sabores","Candy Caramelos|Cookie Galletas|Croissant Cruasán|Donut Dónut|Cake Cumpleaños|CakeSlice Pastel|IceCreamCone Helado|IceCreamBowl Sundae|Coffee Chocolate caliente|CupSoda Batido|CandyCane Bastón de caramelo|Lollipop Piruleta|Dessert Postre|Milk Leche|Bean Cacao|Apple Manzana|Cherry Cerezas|Banana Plátano|Grape Uvas|Citrus Limón|Clover Menta|Nut Avellana|Carrot Zanahoria|Beef Chuletón|Drumstick Pollo|Ham Bocadillo de jamón|Pizza Pizza|Sandwich Sándwich|Soup Sopa|Salad Ensalada|Hamburger Hamburguesa|EggFried Huevo frito|Fish Sushi|Shell Marisco|CookingPot En la cocina|Utensils Cena fuera|ChefHat Minichef|Wheat Pan recién hecho|GlassWater Agua fresca|Martini Cóctel sin alcohol"],
  wild:["Animales del mundo","Cat Michi|Dog Perrito|Rabbit Conejo|Fish Pez payaso|Bird Pajarito|Squirrel Ardilla|Panda Panda|Turtle Tortuga|Snail Caracol|Bug Mariquita|Rat Ratoncito|Worm Gusano|FishSymbol Pececito|Shell Caracola|Feather Pluma|PawPrint Huellas|Bone Mi hueso|Bird Paloma de la paz|Rabbit Conejita de Pascua|Bug Escarabajo|Bird Aves de primavera|Fish Trucha del río|Panda Oso de bambú|Turtle Tortuga marina|Squirrel Ardilla del bosque"],
  gardens:["Naturaleza y flores","Flower Margarita|Flower2 Tulipán|Rose Rosa|Leaf Hoja de otoño|LeafyGreen Huerta|Clover Buena suerte|Sprout Brote|Shrub Jardín|TreePine Pino|TreeDeciduous Roble|Trees Bosque|TreePalm Palmera|Mountain Montaña|MountainSnow Pirineos|TentTree Acampada|Backpack Excursión|Sunrise Amanecer|Sunset Puesta de sol|Waves Mar|Sailboat Velero|Rainbow Arcoíris|Flower Girasol|CloudSun Primavera|Snowflake Invierno|Sun Verano|Wind Otoño|Droplets Rocío|Flame Hogueras|Binoculars Exploradores|Footprints Senderismo"],
  school:["Cole y apuntes","School Dominicas|Backpack Mochila|Calculator Mates|BookOpen Lengua|Globe Inglés|Dna Biología|FlaskConical Química|Orbit Física|Palette Plástica|Languages Idiomas|Map Geografía|Landmark Historia|Monitor Tecnología|Dumbbell Educación física|Music Música|PenLine Deberes|BookMarked Lectura|Highlighter Repasar|NotebookPen Apuntes|Bell Timbre|CalendarCheck Examen|Clock Hora de clase|GraduationCap Fin de curso|Trophy Sobresaliente|Ruler Geometría|PencilRuler Dibujo técnico|Scissors Manualidades|Paperclip Recordatorio|ClipboardList Pendientes|Bus Excursión escolar|Brain Descanso|BadgeCheck ¡Conseguido!|StickyNote Importante|AlarmClock Madrugar|Mic Exposición|Library Biblioteca|Printer Imprimir|Laptop Trabajo en grupo|Paintbrush Arte|Pencil Agenda"],
  sports:["Deporte y juegos","Volleyball Voleibol|Medal Medalla|Trophy Campeones|Goal Gol|Flag Osasuna|Shirt Rojillos|Ticket El Sadar|Bike Bicicleta|Dumbbell Gimnasio|Footprints Carrera|Timer Récord|Waves Natación|Tent Escalada|MountainSnow Esquí|Snowflake Patinaje|Swords Esgrima|Target Tiro al blanco|Activity Atletismo|Gamepad2 Videoconsola|Joystick Recreativos|Dices Dados|Puzzle Puzle|Spade Cartas|Club Tréboles|Diamond Diamantes|Heart Corazones|Crown Ajedrez|ToyBrick Construcciones|Rocket Cohetes|Sword Aventura|Skull Piratas|Castle Fortaleza|Drum Banda|BowArrow Tiro con arco|BicepsFlexed Fuerza|Flame En racha"],
  stars:["Espacio y tiempo","Orbit Órbita|Moon Luna|Sun Sol|Earth La Tierra|Rocket Despegue|Telescope Telescopio|Satellite Satélite|SatelliteDish Contacto|Sparkle Supernova|Star Mi estrella|MoonStar Noche mágica|Rainbow Arcoíris doble|Eclipse Eclipse|SunMoon Día y noche|CloudMoon Buenas noches|Sunrise Buenos días|Cloud Nubes|CloudRain Lluvia|CloudLightning Tormenta|CloudSnow Nevada|Wind Viento|CloudFog Niebla|Thermometer Calor|ThermometerSnowflake Frío|Umbrella Paraguas|CloudDrizzle Chirimiri|Zap Relámpago|CloudHail Granizo|Snowflake Nieve|Clock3 Cuenta atrás"],
  travel:["Viajes y vehículos","Plane Avión|TrainFront Tren|TramFront Tranvía|TrainFrontTunnel Metro|Bus Villavesa|Bike Bici|Car Taxi|Caravan Caravana|Van Furgoneta|Truck Camión|Tractor Tractor|Ship Crucero|Sailboat Barco|CableCar Teleférico|PlaneTakeoff Ida|PlaneLanding Vuelta|Luggage Maleta|TicketsPlane Billete|Hotel Hotel|Camera Selfie|Map Ruta|MapPin Destino|Compass Norte|Binoculars Mirador|Navigation De camino|Palmtree Vacaciones|Tent Camping|House Volvemos a casa|Fuel Repostar|FerrisWheel Feria|Route Road trip|Backpack Mochileros"],
  moments:["Familia y celebraciones","Heart Con papi|HeartHandshake Con mamá|UsersRound Con los abuelos|HandHeart Hermanas|Dog Paseo|Cake Mi cumple|Gift Regalo|PartyPopper Fiesta sorpresa|TreePine Navidad|Crown Reyes Magos|Star Estrella de Oriente|CandyCane Nochebuena|Snowflake Muñeco de nieve|Ghost Halloween|Rabbit Pascua|Flower2 Día de la madre|Trophy Día del padre|Rainbow Día en familia|Flame San Juan|Flag San Fermín|Music4 Pobre de mí|PartyPopper Chupinazo|Shirt Pañuelo rojo|Drum Comparsa|TentTree Día de campo|ShoppingBag De compras|Popcorn Cine con papi|Tv Peli y manta|Bed Pijama|Sun Domingo juntos|Smile Mis amigas|Camera Recuerdo|HeartPlus Te quiero|Mail Carta|PictureInPicture Álbum familiar"],
  mood:["Estados de ánimo","Smile Feliz|Laugh ¡Qué risa!|SmilePlus Me encanta|Frown Triste|Angry Enfadada|Annoyed Qué rollo|Meh Sin más|Plane De vacaciones|HeartCrack Corazón roto|HeartPulse Nervios|HeartHandshake Gracias|ThumbsUp ¡Sí!|ThumbsDown Hoy paso|BicepsFlexed ¡Yo puedo!|Lightbulb Idea genial|Crown Reina por un día|Sparkles Ilusión|Flame A tope|CloudRain Día gris|Zap Energía|BatteryLow Sin pilas|BatteryFull A tope de energía|BedDouble Necesito dormir|ClockAlert Voy tarde|CircleHelp Dudas|PartyPopper ¡Bien!|Headphones A mi aire|Sun Brillando|Gem Un tesoro|Star Lo mejor del día"],
  style:["Moda y creatividad","Glasses Gafas|Glasses Gafas de sol|Shirt Camiseta|Watch Reloj|Gem Joyas|Diamond Diamante|Crown Corona|ShoppingBag Bolso|Backpack Mochila|Ribbon Lazo|Flower2 Perfume|Scissors Peluquería|Sparkles Purpurina|Heart Collar|Palette Pintura|Brush Pincel|PaintRoller Decorar|Pencil Boceto|PenTool Caligrafía|Origami Papiroflexia|Eraser Borrador|Highlighter Rotulador|Notebook Diario|Camera Fotografía|Images Collage|Sticker Mi pegatina|Feather Pluma|SwatchBook Colores|PaintBucket Bote de pintura|WandSparkles Magia"]
 }
 for(const [id,[title,list]] of Object.entries(collections)){
  const rows=list.split('|').map(s=>{
   const [key,...words]=s.split(' '),text=words.join(' ')
   const slug=tidy(text).replace(/[^a-z0-9]+/g,'-')
   return [slug,text,id==='tv'?'series televisión tv':'',[key,id==='tv']]
  })
  pack(id,title,rows,motif)
 }
 return {packs,entries,byId}

})()
