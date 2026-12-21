const fiesta=(()=>{

// Original artwork. Only generated SVG from this bundle is inserted into the page.
const ink='#36263c',white='#fffcf5',gold='#ffd158',red='#eb394e'
const palettes=[
 ['Coral','#fb526c','#ffc443','#a82e65'],['Turquesa','#16bdb6','#e6fb9c','#126592'],
 ['Lavanda','#ab78ed','#ffbdcd','#583694'],['Cielo','#36aaff','#ffe278','#26439a'],
 ['Mandarina','#ff813d','#fbef81','#bb3542'],['Menta','#63cf86','#ffdf7b','#208269'],
 ['Rosa','#ff76b5','#fae987','#a63669'],['Noche','#594ec6','#6bf2ec','#262050'],
 ['Rojo y blanco',red,white,'#8a1232'],['Sol','#ffcd46','#ff8467','#ae573d']
]
const entries=[],groups=[],byId=new Map()
const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wrap=(body,name)=>`<svg xmlns="http://www.w3.org/2000/svg" width="336" height="296" viewBox="0 0 168 148" role="img" aria-label="${esc(name)}" class="magicSvg" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
const path=(d,c='none',s=ink,w=3)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const oval=(x,y,r,c,h=r,s=ink,w=2.8)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const dot=(x,y,r,c,h=r)=>oval(x,y,r,c,h,'none')
const rect=(x,y,w,h,r,c,s=ink,l=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${l}"/>`
const txt=(x,y,text,size,fill=ink)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" fill="${fill}">${esc(text)}</text>`
const group=(transform,s)=>`<g transform="${transform}">${s}</g>`
const move=(x,y,content,k=1,angle=0)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`,content)
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const star=(x,y,r,c=gold)=>move(x,y,path('M0 -12L3 -3L11 0L3 3L0 12L-3 3L-11 0L-3 -3Z',c,white,1.3),r/12)
const heart=(x,y,k,c)=>move(x,y,path('M0 10C-28 -7 -8 -19 0 -7C8 -19 28 -7 0 10Z',c,ink,1.6),k)
const ico=(name,x,y,w,c,s=ink)=>move(x,y,`<g fill="${c}" stroke="${s}" stroke-width="1.6" color="${s}">${motifs[name]}</g>`,w/24)
const run=(key,body,offset=0,ms=0,origin='center')=>`<g data-fx="${key}" data-lag="${offset}" data-ms="${ms}" data-origin="${origin}">${body}</g>`
const shine=(x,y,c=gold,k=1)=>run('shine',star(x,y,10*k,c),-(x%4)*300)
const twinkle=(a,b)=>shine(21,38,a)+shine(141,28,b)+shine(132,111,a,.65)
const eyes=(x,y,r=5)=>run('blink',[-1,1].map(z=>dot(x+z*r*3,y,r,ink,r*1.23)+dot(x+z*r*3+1,y-2,r*.33,white)).join(''))+dot(x-5*r,y+7,5,'#ff7789',3)+dot(x+5*r,y+7,5,'#ff7789',3)+path(`M${x-6} ${y+7}q6 9 12 0`,'none',ink,2.4)
const colors=[red,gold,'#54dfd1','#f999de','#7b94ff','#fa8b40']
function scene(id,name,topic,make,keywords=''){
 const art={id,name,topic,make,search:clean(name+' '+keywords)}
 if(byId.has(id))throw Error('Diseño repetido '+id)
 byId.set(id,art);entries.push(art)
}
function collection(id,title,list,make){
 groups.push([id,title])
 for(const [code,label] of Object.entries(list))scene(id+'.'+code,label,id,()=>make(code,label),title)
}
function burst(x,y,n,k,shade,wait=0){
 return move(x,y,many(n,i=>{
  const angle=i*360/n
  return group(`rotate(${angle})`,run('burst',path(`M0 -2v-${i%2?10:7}`,'none',shade||colors[i%6],3)+dot(0,-16,1.9,white),wait,2600))
 })+run('spark',star(0,0,9),wait,2600),k)
}
function confetti(n=14){
 return many(n,i=>run('fall',move(14+i*37%139,18,rect(0,0,5,10,1,colors[i%6],'none'),.7+(i%4)/8,i*41),-i*263,2200+(i%4)*250))
}
function lightArt(code,[,a,b,c],i){
 const globe=(x,y,size,color,offset)=>run('float',move(x,y,path('M0 28C-25 43 23 58 -3 77','none',ink,2)+path('M0 20L-5 31H6Z',color)+oval(0,0,24,color,29)+path('M-15 -9Q-14 -17 -7 -19','none',white,5),size),offset)
 if(code==='balloon')return globe(54,58,.92,b,-1600)+globe(112,53,.86,c,-900)+globe(85,45,1.06,a,0)+shine(127,19,b)
 if(code==='fireworks')return oval(84,74,63,'#181940',63,white,5)+many(18,j=>dot(36+(j*39)%93,37+(j*61)%80,1,white))+burst(64,48,13,.83,a,-800)+burst(112,69,12,.73,b,-1650)+burst(65,99,15,.81,i%2?null:b,-350)
 if(code==='gift')return confetti()+rect(38,69,92,59,6,a)+rect(73,70,21,58,1,b)+run('lid',rect(31,53,106,22,4,a)+rect(72,53,23,22,0,b)+path('M84 52C40 53 40 14 67 26Q83 31 84 52C87 14 131 15 118 39Q109 52 84 52Z',b))+run('surprise',heart(84,62,1.2,red))
 if(code==='fairy')return path('M7 39Q85 129 162 39','none',ink,4)+many(7,j=>{
  let x=18+22*j,y=50+34*Math.sin(j*Math.PI/6)
  return rect(x-5,y-2,10,13,3,ink)+run('pulse',dot(x,y+21,19,[a,b,c][j%3]+'48')+oval(x,y+21,9,[a,b,c][j%3],12)+dot(x-3,y+17,3,white),-j*320)
 })
 if(code==='heart')return twinkle(a,b)+run('beat',heart(84,76,4.6,a)+path('M44 60Q47 43 61 47','none',white,6)+eyes(84,71,6))
 if(code==='disco')return path('M84 3V23','none',ink,4)+oval(84,76,54,c)+many(7,y=>many(7,x=>{
  if(Math.hypot(x-3,y-3)>3.5)return ''
  return run('pulse',rect(36+x*14,28+y*14,12,12,2,[a,b,white][(x+y)%3],'none'),-(x+2*y)*206)
 }))+twinkle(b,a)+shine(103,46,white,2)
 if(code==='orbit')return twinkle(a,b)+run('float',oval(84,74,42,a)+path('M48 54Q82 68 123 61M45 87Q82 100 118 93','none',b,7)+group('rotate(-20 84 75)',oval(84,75,73,'none',14,c,8))+eyes(84,62,4))+run('spin',dot(84,74,.1,'transparent')+dot(84,14,9,b)+dot(84,134,6,white),0,4400)
 if(code==='rocket')return run('fly',group('rotate(28 84 72)',run('pulse',path('M69 94L83 137L98 94Z',b))+path('M65 68Q39 77 48 110L77 91H91L121 110Q127 81 104 68Z',a)+path('M84 8Q46 41 68 97H100Q123 40 84 8Z',white)+path('M66 33Q75 17 84 8Q94 18 102 33Z',a)+oval(84,54,13,b)))+twinkle(b,a)
 if(code==='music')return run('beat',rect(27,50,114,71,12,a)+path('M52 50V32H116V50','none',ink,8)+[55,113].map(x=>oval(x,85,21,c)+oval(x,85,12,ink)+dot(x,85,7,b)).join(''))+many(3,j=>run('rise',ico('Music',31+j*42,24,24,b),-j*490))
 if(code==='rain')return many(6,j=>run('drip',path('M'+(35+j*18)+' 81l-6 15','none',a,6),-j*230))+run('drift',path('M45 84C3 85 11 42 39 44C40 9 94 0 106 39C152 23 167 84 121 84Z',b)+eyes(81,55))
 if(code==='butterfly')return run('drift',[-1,1].map(z=>group(`translate(84 75) scale(${z} 1)`,run('flap',path('M0 0C48 -93 91 -27 43 0C78 26 38 68 0 14Z',a)+dot(35,-15,13,b)+dot(32,18,9,c)+dot(46,-26,4,white),0,840,'left'))).join('')+oval(84,79,6,c,26)+path('M84 55Q75 37 66 44M84 55Q97 37 102 44'))+twinkle(b,a)
 if(code==='flower')return path('M84 70Q74 103 85 133','none','#318970',6)+path('M80 119Q40 116 38 92Q72 93 80 119M81 125Q120 129 123 97Q90 98 81 125','#82db86')+run('sway',move(84,58,many(8,j=>group('rotate('+45*j+')',oval(0,-30,14,a,22)))+oval(0,0,25,b)+eyes(0,-2,3.8)))
 if(code==='candle')return rect(34,74,100,54,11,a)+path('M34 91V79Q37 66 50 68H119Q139 70 134 92Q129 105 110 89Q100 113 86 91Q69 109 52 91Q38 105 34 91Z',white)+many(3,j=>rect(54+j*25,39,9,29,2,b)+run('pulse',path(`M${58+j*25} 12q-15 20 0 25q15 -5 0 -25`,gold,red,2),-400*j))+eyes(84,107,4)
 if(code==='plane')return many(4,j=>run('cloud',dot(44+j*25,37+(j%3)*37,14,'#aacfea',6),-j*490))+run('fly',group('rotate(-14 84 74)',path('M24 71L15 40H29L50 64H127Q156 69 151 81Q144 92 44 87L19 79Z',white)+path('M67 64L45 27H65L103 64M64 83L46 120H70L106 83M24 70L15 41H30L49 64Z',a)+many(5,j=>dot(57+j*14,73,3,c))+path('M121 67l8 9h15',b)+run('pulse',dot(67,117,4,red))))
 if(code==='pop')return run('beat',path('M38 52H130L119 128H50Z',white)+many(4,j=>path(`M${43+j*22} 55h12l${6-j*4} 70h-11Z`,a,'none'))+oval(84,91,26,b,19)+eyes(84,87,4))+many(7,j=>run('popcorn',move(38+j*15,50,oval(0,0,12,'#fff5b8')+dot(2,-4,7,white)),-340*j,1400+j*90))
 if(code==='fun')return run('bounce',path('M33 112Q19 37 58 31Q68 13 83 32Q109 15 121 44Q148 56 136 115Q127 102 113 119Q98 99 84 120Q67 100 56 119Q43 101 33 112Z',a)+oval(64,66,17,white,20)+oval(104,66,17,white,20)+run('look',dot(63,68,9,c)+dot(103,68,9,c))+path('M68 90Q84 118 100 90Z',ink)+run('tongue',oval(85,99,9,b,8)))+twinkle(a,b)
 if(code==='wheel')return path('M51 130L84 64L117 130M25 131H143','none',c,7)+move(84,65,run('spin',oval(0,0,49,'none',49,ink,5)+many(10,j=>group('rotate('+36*j+')',path('M0 0V-49','none',a,3)+oval(0,-49,10,j%2?a:b)+dot(0,-50,5,white)))+oval(0,0,10,a),0,8500))
 if(code==='lights')return rect(20,29,128,88,20,c,white,6)+run('pulse',path('M82 95Q30 56 63 48Q74 45 83 58Q101 33 116 57Q128 69 82 95Z','none',a,11)+path('M82 95Q30 56 63 48Q74 45 83 58Q101 33 116 57Q128 69 82 95Z','none',white,3))+twinkle(b,a)
 return confetti(25)
}
const lightNames={fireworks:'Fuegos artificiales',balloon:'Globos',plane:'Avión',fun:'Monstruito glotón',fairy:'Guirnalda de luces',gift:'Regalo sorpresa',wheel:'Noria',pop:'Palomitas saltarinas',butterfly:'Mariposa',heart:'Corazón',lights:'Neón',music:'Altavoces',candle:'Cumpleaños',disco:'Bola de discoteca',rocket:'Cohete',rain:'Chirimiri',flower:'Flor sonriente',orbit:'Planeta',confetti:'Confeti'}
groups.push(['magic','Luces, vuelos y sorpresas'])
palettes.forEach((pal,i)=>{for(const [code,name] of Object.entries(lightNames))scene(code+i,name+' · '+pal[0],'magic',()=>lightArt(code,pal,i),'fiesta '+(code==='fun'?'gracioso monstruo':code==='plane'?'aviones':code==='fireworks'?'cohetes luces':code==='balloon'?'globo cumpleaños':'') )})

const landmarks={ayto:'Casa Consistorial',quiosco:'Quiosco de la Plaza del Castillo',catedral:'Catedral de Santa María',fort:'La Ciudadela',fountain:'Fuente de la Navarrería',gayarre:'Teatro Gayarre',portal:'Portal de Francia',baluarte:'Baluarte',bridge:'Puente de la Magdalena',estrella:'Planetario',taconera:'La Taconera',yama:'Yamaguchi',saturnino:'San Saturnino',nic:'San Nicolás',singular:'Edificio Singular',estafeta:'Estafeta',castle:'Palacio Real',navarra:'Palacio de Navarra',toros:'Plaza de Toros',fueros:'Monumento a los Fueros',sadar:'El Sadar'}
function city(code){
 const stone='#ffdcaa',blue='#366383',night='#292d58',clay='#df7755',green='#4e9673'
 const arch=(x,y,w,h,fill=night)=>path(`M${x} ${y}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y}Z`,fill,ink,2)
 const windows=(x,y,count,dx,rows=1)=>many(rows,j=>many(count,i=>rect(x+i*dx,y+j*17,8,11,1,blue,ink,1.5)+run('pulse',rect(x+i*dx+1,y+j*17+2,6,8,0,gold,'none'),-(600*i+700*j),4400)))
 const clock=(x,y)=>oval(x,y,10,white,10,ink,2)+run('spin',path(`M${x} ${y-7}v7l5 2`,undefined,ink,1.8)+dot(x,y,7,'transparent'),0,14500)
 const turret=(x,h,high)=>rect(x,116-h,26,h,0,stone)+path(`M${x-4} ${116-h}l17 -${high} 17 ${high}Z`,blue)+arch(x+8,137-h,10,17)+run('sway',move(x+13,128-h,ico('Bell',-6,-7,12,gold)),0,1900,'top')
 const flag=(x,y)=>path(`M${x} ${y}v24`)+run('flap',path(`M${x} ${y}q11 -4 23 0v12q-10 -4 -23 0Z`,red,ink,1.6),0,2100,'left')
 const dome=oval(84,74,67,'#b3e4ed',65,white,6)+run('drift',dot(54,44,21,white,6)+dot(49,39,9,white))+dot(122,40,13,gold)
 let body=''
 if(code==='ayto')body=rect(32,58,104,57,1,stone)+path('M29 57H139M42 56V41H57L72 32Q84 7 96 32L111 41H126V56Z',stone)+clock(84,36)+windows(43,65,5,18)+many(6,j=>path(`M${37+j*18} 62v47`,undefined,clay,3))+path('M27 81H141M34 87H134','none',ink,3)+many(3,j=>arch(52+j*25,115,14,22))+flag(38,25)+run('sway',path('M63 81L83 101L105 81Z',red),0,2600,'top')
 if(code==='quiosco')body=path('M29 60L59 42L74 36L84 15L94 36L109 42L139 60Z',green)+path('M40 104V60H128V104M59 60V104M109 60V104M27 65H141','none',blue)+rect(29,100,110,15,2,stone)+many(9,j=>path(`M${36+j*12} 84v16l11-16v16`,undefined,ink,2))+run('rise',ico('Music',65,60,28,red))
 if(['catedral','nic','saturnino'].includes(code))body=turret(29,62,29)+(code==='catedral'?turret(113,62,29):rect(114,65,20,50,1,stone))+rect(55,69,58,47,0,stone)+path('M51 71L84 42L117 71Z',code==='nic'?clay:stone)+clock(84,57)+arch(76,116,16,30)+many(4,i=>path(`M${60+16*i} 76v36`,undefined,blue,3))
 if(code==='fort')body=move(84,76,run('spin',path('M0 -63L15 -38L31 -45L33 -24L62 -19L46 -4L47 20L30 21L37 53L8 43L-8 43L-37 53L-30 21L-47 20L-46 -4L-62 -19L-33 -24L-31 -45L-15 -38Z',green)+path('M0 -33L34 -10L19 28H-19L-34 -10Z',stone)+rect(-15,-5,30,11,1,clay),0,45000))
 if(code==='bridge'||code==='portal'||code==='castle')body=(code==='bridge'?rect(15,76,138,39,2,stone)+arch(23,115,27,22,'#60bfc4')+arch(57,115,54,34,'#60bfc4')+arch(119,115,26,22,'#60bfc4')+run('drift',path('M25 105h36m9-7h27m-9 12h38',undefined,white)):rect(28,57,112,59,1,stone)+rect(58,38,52,77,2,stone)+arch(69,116,30,45)+flag(80,15)+windows(37,71,1,0,2)+windows(121,71,1,0,2)+windows(69,47,2,20))
 if(code==='fountain'||code==='fueros')body=path('M31 115H137L132 100H110V90H99L93 44H75L69 90H58V100H36Z',stone)+rect(67,38,34,11,2,clay)+(code==='fountain'?many(4,i=>run('drip',path(`M84 55Q${i%2?122:45} 23 ${i%2?128:38} 70`,undefined,'#339cc5'),-320*i)):move(84,27,ico('Crown',-15,-15,30,gold)))+shine(65,40)
 if(code==='estrella'||code==='toros')body=(code==='estrella'?oval(76,83,44,blue)+rect(22,79,123,37,2,stone)+rect(99,64,33,52,1,clay)+windows(29,87,5,14)+run('fly',star(65,29,13)) :oval(84,95,67,stone,28)+rect(17,69,134,30,0,stone)+many(9,j=>arch(22+14*j,105,10,23))+oval(84,69,67,stone,22)+oval(84,69,53,clay,14)+flag(79,24))
 if(code==='baluarte')body=path('M19 54L109 29L145 58V115H19Z',blue)+path('M19 54L111 57V114H19Z',night)+windows(29,68,6,13,2)+run('pulse',txt(66,109,'BALUARTE',10,white))
 if(code==='taconera'||code==='yama')body=dot(85,104,67,green,21)+many(3,j=>move(39+j*43,60+j%2*14,path('M0 0V46',undefined,'#856048',7)+run('sway',oval(0,0,23,j===1?'#ffa5b7':green,30),-400*j)))+oval(83,111,51,'#4eafce',11)+run('drift',path('M67 111h28m-37 5h18',undefined,white,2))+ (code==='yama'?path('M49 73L84 51L119 73H108V101H101V73H67V101H60V73Z',red):ico('Bird',71,77,38,white))
 if(code==='singular')body=path('M54 114V26H97L115 38V115Z',stone)+windows(61,32,3,12,5)+path('M98 27V115M105 44V115',undefined,clay)
 if(code==='estafeta')body=many(4,j=>move(16+j*34,38+12*(j%3),rect(0,0,34,79,0,[stone,clay,green,white][j])+windows(6,7,2,14,3)+path('M0 22H34M0 39H34M0 56H34',undefined,ink,2)))+flag(64,77)
 if(code==='gayarre'||code==='navarra')body=rect(28,55,112,60,1,stone)+path('M23 56L84 27L145 56Z',stone)+many(6,j=>path(`M${36+19*j} 68v45`,undefined,clay,5))+many(5,j=>arch(41+j*19,115,10,25))+clock(84,44)+run('pulse',txt(84,78,code==='gayarre'?'GAYARRE':'NAVARRA',12,ink))
 if(code==='sadar')body=path('M12 69L32 46L135 41L156 72L146 115H22Z',night)+many(15,j=>path(`M${20+9*j} 70l7 42`,undefined,j%2?red:blue,5))+rect(38,60,92,27,2,night)+txt(84,79,'EL SADAR',16,white)+many(6,j=>run('pulse',dot(36+j*19,50,5,white),-j*300))+flag(54,20)
 return dome+body+path('M22 116H146',undefined,ink,4)+shine(137,48,white)
}
collection('iruna','Iruña · Monumentos',landmarks,city)
const parties={panuelo:'Pañuelico',cohete:'Chupinazo',cera:'Pobre de mí',bom:'Tambor de la peña',trumpet:'Charanga',fiesta:'¡Viva San Fermín!',fire:'Torico de fuego',bull:'Encierro',band:'Peña de Pamplona',cz:'Día de la Unión',night:'Fuegos en la Ciudadela',july:'7 de julio',giant:'Gigantes bailando',kiliki:'Kilikis',zaldiko:'Zaldikos',barraca:'Barracas',txupin:'6 de julio',flor:'Ofrenda floral'}
function fete(code){
 if(code==='night'||code==='cohete'||code==='txupin')return city(code==='night'?'fort':'ayto')+burst(40,41,12,.76,null,-400)+burst(121,36,14,.7,null,-1420)
 if(code==='barraca')return lightArt('wheel',palettes[8],0)
 if(code==='cera')return dot(84,76,65,'#352545')+rect(67,59,34,68,6,white)+path('M84 65V47')+run('sway',path('M84 14Q118 55 84 54Q61 49 84 14',gold,red)+dot(84,45,7,white))+twinkle(red,gold)
 if(code==='bull'||code==='fire')return (code==='fire'?burst(100,50,17,1.05,gold,-560):'')+run('bounce',path('M48 53Q7 60 15 13Q23 39 61 32M120 53Q161 60 153 13Q145 39 107 32',white)+oval(84,74,47,'#794137')+oval(84,100,32,'#e99e7f',21)+dot(74,101,4,ink)+dot(94,101,4,ink)+run('blink',dot(62,65,7,ink)+dot(107,65,7,ink))+path('M49 110L84 138L120 110Z',red))
 if(['giant','kiliki','zaldiko'].includes(code))return run('sway',path('M45 121L64 57H105L122 121Z',code==='giant'?red:'#3bb8a1')+oval(84,53,29,'#ffc397',31)+eyes(84,52,4)+(code==='giant'?ico('Crown',56,0,55,gold):path('M49 34Q82 -5 120 34Z',red))+path('M51 81L27 66M118 81L142 66',undefined,ink,6)+(code==='zaldiko'?oval(46,102,18,'#c87949',21)+dot(45,99,4,ink):''))
 if(code==='panuelo')return run('sway',path('M15 33Q84 58 153 33L88 107L119 122L107 130L83 112L63 131L52 117L78 105Z',red)+path('M25 40L80 96L142 40',undefined,white,2))
 if(code==='july'||code==='fiesta'||code==='cz')return confetti()+run('bounce',rect(31,28,106,94,14,white)+rect(31,28,106,28,6,red)+txt(84,48,code==='cz'?'SEPTIEMBRE':'JULIO',13,white)+txt(84,98,code==='cz'?'8':code==='fiesta'?'¡VIVA!':'7',35,red))
 return twinkle(gold,red)+run('beat',ico(({bom:'Drum',trumpet:'Music',band:'Shirt',flor:'Flower'})[code],34,22,100,red))
}
collection('fiesta','San Fermín · Fiestas',parties,fete)
collection('rojillo','Osasuna · Rojillos',{campo:'El Sadar de noche',gol:'¡Goooool!',bufanda:'Bufanda rojilla',shirt:'Camiseta rojilla',ball:'Balón al aire',entrada:'Entrada de partido',scarf:'Aúpa Osasuna',flag:'Gora Osasuna',trofeo:'Campeones',tablero:'Marcador de El Sadar',casa:'Partido en casa',away:'Partido fuera',heart:'Corazón rojillo',bb:'Bandera rojilla',winner:'¡Victoria!',boots:'Entrenamiento en Tajonar'},(code,name)=>{
 const navy='#183578'
 if(['campo','casa','winner'].includes(code))return city('sadar')+(code==='winner'?confetti():burst(118,32,10,.62,white,-300))
 if(['gol','tablero'].includes(code))return confetti()+rect(12,35,144,75,8,navy)+txt(84,59,'OSASUNA',16,white)+run('pulse',txt(84,94,code==='gol'?'¡GOL!':'  2 – 0  ',30,gold))
 if(code==='shirt'||code==='away')return run('sway',ico('Shirt',22,9,125,code==='shirt'?red:white,navy)+txt(84,88,'12',31,navy))
 if(code==='heart')return lightArt('heart',palettes[8],8)
 if(code==='ball')return run('bounce',run('spin',oval(84,74,48,white)+ico('Volleyball',30,20,108,'none'),0,3400))
 if(code==='bb')return path('M39 21V132',undefined,ink,6)+run('flap',path('M40 24Q65 8 88 27Q112 39 143 26V99Q117 112 85 94Q63 80 40 95Z',red)+txt(90,67,'1920',25,white),0,1900,'left')
 if(code==='entrada')return run('tilt',rect(14,35,140,79,8,white,navy)+rect(14,35,140,24,7,red,navy)+txt(84,52,'OSASUNA',15,white)+txt(84,78,'EL SADAR',16,navy)+many(26,j=>path('M'+(34+4*j)+' 86v18',undefined,ink,j%3===0?3:1)))+twinkle(red,navy)
 if(['trofeo','boots'].includes(code))return run('bounce',ico(code==='trofeo'?'Trophy':code==='boots'?'Footprints':'Ticket',29,18,110,code==='trofeo'?gold:red,navy))+twinkle(red,navy)
 return run('sway',group('rotate(-10 84 75)',rect(10,52,148,42,6,red,navy,5)+txt(84,78,code==='bufanda'?'OSASUNA':name.toUpperCase(),15,white)+many(4,j=>path(`M12 ${58+j*10}h-9M156 ${58+j*10}h9`,undefined,navy,4))))+twinkle(red,navy)
})


// A different lighting model for small metallic and translucent decorations.
let serial=0
function luminous(code){
 const uid='lux'+(++serial),gradient=(type,n,stops)=>`<${type}Gradient id="${uid+n}" ${type==='radial'?'cx=".32" cy=".2" r=".82"':'x2=".6" y2="1"'}>${stops.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</${type}Gradient>`
 const metal=[['0','#fffbec'],['.2','#f4be5c'],['.37','#fff9de'],['.6','#a85a10'],['.86','#ffe09c'],['1','#8c4705']]
 const gems=[['#ffceb2','#ff5856','#ae112c','#f87164'],['#e1fbff','#6be5ed','#137cab','#52cdf2'],['#fff2e4','#f2d074','#a06418','#ffe4a3'],['#ffe9ff','#eb88fc','#7432ad','#ca8aef'],['#e7fff0','#7fedc2','#098370','#6dcec7']]
 const fill=i=>'url(#'+uid+i+')'
 const defs='<defs>'+gradient('linear','gold',metal)+gems.map((set,i)=>gradient('radial',i,set.map((v,j)=>[['0','.36','.85','1'][j],v]))).join('')+'</defs>'
 const glass=(x,y,k,col,delay)=>move(x,y,run('float',path('M0 29Q-10 45 4 57T0 91',undefined,'#9b7955',1.2)+path('M0 30l-4 6h8z',fill(col),'none')+oval(0,0,26,fill(col),32,'#ffffffaa',1.1)+group('rotate(35)',dot(-12,-16,3,'#ffffffaa',7)+dot(-6,-19,1.3,white,3))+path('M17 19Q25 6 22 -6',undefined,'#fffffe55',1.8),delay,4100),k)
 let body=''
 if(code.startsWith('helium')){
  const n=+code.at(-1)
  body=glass(58,40,.91,n,-1800)+glass(109,42,.86,(n+2)%5,-3100)+glass(83,53,.96,(n+1)%5,-100)+shine(130,38,white)+shine(47,64,gold)
 }else if(code==='luna'){
  body=oval(84,74,67,'#161639',67,'#f1bc64',2)+many(40,j=>dot(37+j*39%94,30+j*59%88,.7+j%2*.5,white))+
   run('float',path('M104 21C48 17 21 86 69 114Q115 138 139 78Q82 117 70 61Q71 34 104 21Z',fill('gold'),'none'))+shine(110,40)+shine(81,63,white)
 }else if(code==='guirnalda'){
  body=rect(9,24,150,99,16,'#151c38','#fff',4)+path('M10 35Q84 82 158 35','none','#ac8965',1.6)+many(6,j=>{
   const x=24+j*24,y=45+18*Math.sin(Math.PI*j/5)
   return run('sway',rect(x-5,y,10,9,2,fill('gold'))+run('pulse',dot(x,y+18,18,'#ffec923a')+dot(x,y+18,12,'#ffdd9b66')+oval(x,y+18,8,fill(2),11,'#ffedb9',1)+dot(x,y+18,4,white,6),-j*520,2650),-j*230,4800,'top')
  })
 }else if(code==='fire'){
  body=oval(84,73,68,'#111329',67,'#ffeadd',3)+many(4,j=>burst([53,102,64,101][j],[46,38,83,90][j],23,[.64,.8,.97,.79][j],[gold,'#febaec','#98ecff',white][j],-j*655))
 }else{
  body=twinkle(gold,'#e1aaff')+run('float',move(84,68,run('sway',path('M0 50C-108 -14 -31 -78 0 -32C41 -84 99 -5 0 50Z',fill(code==='love'?0:'gold'),'#fff2d6',2)+path('M-42 -12Q-39 -37 -20 -33','none','#ffffffaa',5))))+shine(94,35,white)
 }
 return defs+body
}
collection('luxe','Luz y volumen',{helium0:'Globos rubí',helium1:'Globos cristal',helium2:'Globos dorados',helium3:'Globos iris',helium4:'Globos esmeralda',luna:'Luna de oro',guirnalda:'Luces de verbena',fire:'Noche de fuegos',love:'Corazón de cristal',oro:'Corazón dorado'},luminous)
function pet(code){
 const dog=code.startsWith('dog'),color=dog?'#d7864c':code==='cat2'?'#777590':'#fdb054'
 const tail=run('sway',path('M113 106Q140 112 146 84Q140 78 146 74Q154 68 156 82Q161 120 111 119Z',color),0,dog?460:1730,'left')
 const h=path(dog?'M28 66Q19 27 80 41Q116 43 112 86Q100 112 50 105Q19 93 28 66Z':'M33 59L31 21L59 41Q72 37 84 41L105 21L104 61Q122 113 65 108Q17 104 33 59Z',color)
 const face=h+(dog?path('M40 43Q13 24 11 67Q12 91 33 63ZM87 42Q117 25 123 67Q121 91 101 62Z','#854539'):path('M38 81l-25-4m24 10-24 4m86-10l26-4m-26 10 26 5','none',ink,2))+
   oval(67,89,20,white,15,'none')+(code.endsWith('2')?path('M41 73q8 6 14 0m24 0q8 6 14 0'):eyes(67,66,6))+
   (dog?run('tongue',oval(67,95,8,'#fb8583',9),0,900,'top'):'')+oval(67,83,6,ink,4)
 return tail+oval(94,96,39,color,29)+run(code.endsWith('2')?'float':'tilt',face)+oval(45,115,16,white,10)+oval(93,115,16,white,10)+(code.endsWith('2')?run('rise',txt(113,44,'z Z',19)):run('bounce',oval(126,120,14,'#5fd6cb')+path('M115 113l21 13',undefined,white)))
}
collection('pets','Amigos de cuatro patas',{dog1:'Perrito juguetón',cat1:'Gato y pelota',dog2:'Siesta de cachorro',cat2:'Gatito dormilón'},pet)

// Comparsa tradicional. Nombres de la guía municipal de la Comparsa de Pamplona.
const comparsa=[
 ['Gigante','Josemiguelerico','Josephamunda','Sidi abd El Mohame','Esther Arata','Toko-toko','Braulia','Selim-pia Elcalzao','Larancha-la'],
 ['Kiliki','Coletas','Barbas','Caravinagre','Napoleón','Verrugas','Patata'],
 ['Cabezudo','El Alcalde','El Japonés','La Japonesa','El Concejal','La Abuela'],
 ['Zaldiko','1','2','3','4','5','6']
]
groups.push(['comparsa','Comparsa de Pamplona'])
for(const [kind,...names] of comparsa)names.forEach((name,i)=>{
 const giant=kind==='Gigante',horse=kind==='Zaldiko',kiliki=kind==='Kiliki'
 scene('comparsa.'+kind+i,kind+' · '+name,'comparsa',()=>{
  const col=['#ba3349','#288776','#5272b3','#e59336','#843476','#e04639','#25728b','#27986f'][i]
  const skin=giant?['#ffcc90','#ffd4ae','#c38762','#cf9565','#915741','#88543d','#a66c49','#a3694b'][i]:'#f4b280'
  const head=oval(84,58,27,skin,26)+eyes(84,58,4.2)
  const crown=i<2?path('M59 40L55 16L69 25L84 10L99 25L113 16L108 40Z',gold)+dot(84,27,4,col):i<4?oval(84,31,31,white,16)+oval(84,30,7,col,10):i<6?many(7,j=>group('rotate('+(j*20-60)+' 84 54)',oval(84,23,6,j%2?red:gold,18)))+path('M60 38H108',undefined,col,9):path('M58 39L65 14H104L110 39Z',gold)+path('M64 24H104',undefined,col,6)
  const cap=kiliki?path('M46 23Q63 40 77 17Q84 7 91 17Q104 40 122 23L112 43H56Z',ink)+path('M52 30L80 26L114 30',undefined,gold,2):path('M51 40Q56 24 68 27Q85 5 102 26Q115 26 117 40Z',i===4?white:col)
  const extra=kiliki?[path('M58 50Q39 70 52 89M111 50Q132 70 118 89',undefined,'#82473e',9),path('M58 66Q84 90 110 66Q103 94 84 96Q64 94 58 66Z',ink),path('M68 45l11 6M100 45l-11 6'),path('M71 69Q90 58 97 69L83 67Z',ink),dot(88,65,3,ink),oval(84,63,8,'#e68c70',6)][i]:''
  const body=path(giant?'M50 132L61 80L84 67L107 80L119 132Z':'M56 126L65 76H103L112 126Z',col)+path('M58 115Q84 121 112 115M83 82V126',undefined,gold,4)+path('M63 84L40 100M103 84L129 100',undefined,col,12)+oval(39,102,6,skin)+oval(129,102,6,skin)
  const horseBody=oval(82,116,53,'#bf7852',17)+path('M42 114L36 89L22 95L14 85L37 70L47 76L59 107','#eaad78')+dot(36,83,3,ink)+path('M56 105L86 126L112 105Z',col)
  return twinkle(gold,col)+run(giant?'sway':'bounce',body+move(84,57,move(-84,-57,head+extra+(giant?crown:cap)),kind==='Cabezudo'?1.23:1)+(horse?horseBody:''),i*-235,giant?1850+i*70:1110+i*80,'bottom')
 },'pamplona iruña san fermín fiestas comparsa')
})
const adaptable=new Set(['dogs','cats','cars','world','iberia','navarra','parks','rides','gardens','music','food','stars','school','sports','moments','style','mood','wild','travel'])
function adapt(art,hide){
 const source=decodeURIComponent(art.picture(hide).split(',')[1])
 const body=source.slice(source.indexOf('>')+1,-6),type=art.group
 const mark=body.indexOf('<g transform="rotate(-3 84 120)')
 let decor=mark>0?body.slice(0,mark):body,caption=mark>0?body.slice(mark):''
 if(type==='dogs'||type==='cats'){
  decor=decor.replace(/<ellipse cx="6[245]" cy="6[04]"[^>]+\/>/g,x=>run('blink',x))
  decor=run('tilt',decor,0,4100)+(type==='dogs'?run('tongue',path('M78 91H90V96Q84 108 78 96Z','#fa7d88',ink,1.5),0,4100):run('rise',heart(124,48,.65,red)))
 }else if(type==='cars'){
  decor=run('drive',decor+[47,119].map(x=>move(x,86,run('spin',path('M-7 0H7M0 -7V7',undefined,white,2),0,740))).join('')+run('pulse',path('M138 72L164 62V86L138 77Z','#ffe17b99','none')))+run('puff',dot(19,81,6,'#a1aabc'))
 }else if(type==='parks'||type==='rides'){
  decor+=burst(110,40,9,.53,null,-1300)+burst(58,38,10,.5,gold,-250)
 }else if(['world','iberia','navarra'].includes(type)){
  decor+=run('drift',dot(58,34,14,white,4)+dot(58,31,7,white))+shine(126,46)+shine(33,81)
 }else{
  const mode=({music:'beat',sports:'bounce',wild:'tilt',food:'popcorn',travel:'drive',stars:'float',moments:'sway',mood:'beat',school:'tilt',style:'shine',gardens:'sway'})[type]
  decor=run(mode,decor)+twinkle(gold,'#e589e5')
 }
 return wrap(decor+caption,art.text)
}
const frames={
 spin:['rotate(0deg)','rotate(360deg)'],shine:['scale(.46) rotate(-15deg)','scale(1.12) rotate(25deg)','scale(.46) rotate(-15deg)'],
 beat:['scale(1)','scale(1.09)','scale(.99)','scale(1.05)','scale(1)','scale(1)'],
 bounce:['translateY(3px) scale(1.03,.96)','translateY(-9px)','translateY(-12px)','translateY(-9px)','translateY(3px) scale(1.03,.96)'],
 blink:{transform:['scaleY(1)','scaleY(1)','scaleY(.04)','scaleY(1)','scaleY(1)'],offset:[0,.65,.69,.73,1]},
 float:['translateY(6px) rotate(2deg)','translateY(-5px) rotate(-3deg)','translateY(6px) rotate(2deg)'],
 tilt:['rotate(0deg)','rotate(-6deg)','rotate(1deg)','rotate(5deg)','rotate(0deg)'],
 sway:['rotate(-6deg)','rotate(6deg)','rotate(-6deg)'],flap:['scaleX(1)','scaleX(.45)','scaleX(1)'],
 drift:['translateX(-10px)','translateX(10px)','translateX(-10px)'],fly:['translate(-7px,5px) rotate(-4deg)','translate(6px,-7px) rotate(3deg)','translate(-7px,5px) rotate(-4deg)'],
 drive:['translate(0px,0px)','translate(4px,-2px)','translate(6px,0px)','translate(-4px,1px)','translate(0px,0px)'],
 look:['translate(-6px,0)','translate(-6px,-2px)','translate(5px,0)','translate(4px,4px)','translate(-6px,0)'],
 popcorn:['translateY(0px)','translateY(-17px) rotate(30deg)','translateY(1px)','translateY(2px)','translateY(0px)'],
 pulse:{opacity:[.46,1,.46]},puff:{opacity:[0,.8,0],transform:['translate(0,0) scale(.5)','translate(-6px,-5px)','translate(-13px,-13px) scale(1.5)']},
 tongue:['scaleY(.1)','scaleY(1)','scaleY(.7)','scaleY(1)','scaleY(.1)'],
 burst:{opacity:[0,1,1,0,0],transform:['scale(.05)','translateY(-20px)','translateY(-31px) scale(.8)','translateY(-37px) scale(.35)','translateY(-39px) scale(.1)']},
 spark:{opacity:[0,1,0,0,0],transform:['scale(.3)','scale(1.2)','scale(.6)','scale(.4)','scale(.3)']},
 fall:{opacity:[0,1,1,0],transform:['rotate(0deg)','translate(-5px,33px) rotate(80deg)','translate(4px,65px) rotate(190deg)','translate(0,108px) rotate(320deg)']},
 rise:{opacity:[0,1,1,0],transform:['translateY(20px)','translateY(4px)','translateY(-6px)','translateY(-20px)']},
 drip:{opacity:[0,1,0],transform:['translateY(0)','translateY(20px)','translateY(34px)']},
 lid:['translateY(0)','translateY(0)','translate(-10px,-28px) rotate(-12deg)','translateY(0)','translateY(0)'],
 surprise:{opacity:[0,0,1,0,0],transform:['scale(.1)','scale(.1)','translateY(-34px)','scale(.1)','scale(.1)']},
 cloud:{opacity:[0,1,0],transform:['translateX(45px)','translateX(0)','translateX(-43px)']}
}
const durations={spin:5700,blink:3650,sway:2950,drift:3700,tilt:4300,beat:1750,bounce:1550,drip:1450,popcorn:1700,puff:1600}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const prefs=()=>{try{return JSON.parse(localStorage.getItem('agenda.studio.effects'))||{}}catch{return {}}}
let config=prefs()
function configure(data){config={...config,...data};localStorage.setItem('agenda.studio.effects',JSON.stringify(config))}
let ctx
function sound(type){
 if(!config.sound)return
 try{
  ctx??=new AudioContext();ctx.resume()
  const t=ctx.currentTime
  for(const [i,n] of (type===1?[430,760]:type===2?[520,655,780]:[180,125]).entries()){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),start=t+i*.09
   osc.frequency.setValueAtTime(n,start);osc.frequency.exponentialRampToValueAtTime(n*(type===1?1.8:1.04),start+.11)
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.045,start+.013);gain.gain.exponentialRampToValueAtTime(.0001,start+.18)
   osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.2)
  }
 }catch{}
}
const animations=new Map()
function clear(el){
 const row=animations.get(el)
 if(!row)return
 row.anim.forEach(a=>a.cancel());clearTimeout(row.timer)
 animations.delete(el);watch.unobserve(el)
}
function sweep(){for(const el of animations.keys())if(!el.isConnected||el.closest('dialog:not([open])'))clear(el)}
const limit=(n,min,max,f)=>Number.isFinite(+n)?Math.max(min,Math.min(+n,max)):f
function start(el,row,force=false){
 const {o,preview}=row
 if(!row.shown||document.hidden||el.closest('dialog:not([open])')||(!el.closest('dialog')&&document.querySelector('dialog[open]'))){row.anim.forEach(a=>a.pause());return}
 const still=config.stop||motion.matches||o.play===2||(!force&&!row.tapped&&o.play===1)
 if(row.anim.length&&!force){if(!still)for(const a of row.anim)if(a.playState==='paused')a.play();return}
 row.anim.forEach(a=>a.cancel());row.anim=[]
 const speed=limit(o.speed,25,250,100)/100*(config.eco ? .65 : 1)
 const loops=preview?Infinity:limit(o.loops,0,20,0)||(o.play===1?1:Infinity)
 const delay=preview?0:limit(o.delay,0,20,0)*1000
 function animate(target,keyframes,period,lag=0,ease='ease-in-out',reverse=false){
  const a=target.animate(keyframes,{duration:period/speed,delay:delay+lag/speed,iterations:loops,easing:ease,direction:reverse?'reverse':'normal',fill:'both'})
  row.anim.push(a)
  if(still){a.pause();a.currentTime=Math.max(0,delay+period*.29/speed)}
 }
 for(const target of el.querySelectorAll('[data-fx]')){
  const {fx,origin,lag,ms}=target.dataset
  target.style.transformBox='fill-box';target.style.transformOrigin=origin||'center'
  const f=frames[fx]
  animate(target,Array.isArray(f)?{transform:f}:f,+ms||durations[fx]||2700,+lag,fx==='spin'||fx==='burst'?'linear':'ease-in-out',!!o.reverse)
 }
 if(!still&&o.finish===5)animate(el,{filter:['hue-rotate(15deg) saturate(1.3)','hue-rotate(260deg) saturate(1.7)','hue-rotate(15deg) saturate(1.3)']},5500)
 if(!still&&o.finish===6)animate(el,{filter:['drop-shadow(0 1px 1px #ffcf52)','drop-shadow(0 0 5px #ffe996) brightness(1.12)','drop-shadow(0 1px 1px #ffcf52)']},2200)
 if(o.fx&&el.firstChild){
  const fx=['','float','sway','beat','bounce','spin','rise'][o.fx]
  if(fx)animate(el.firstChild,{transform:frames[fx].transform||frames[fx]},fx==='spin'?5000:2700,0,'ease-in-out',!!o.reverse)
 }
 if(o.writing&&el.matches('.memo,.bubble,.tape'))animate(el.firstChild,{clipPath:['inset(0 100% 0 0)','inset(0 0 0 0)','inset(0 0 0 0)']},4500,0,'linear')
 if(!preview&&!el.closest('.editing')&&Array.isArray(o.route)&&o.route.length>1&&!still){
  const pts=o.route.slice(0,200).map(p=>({left:limit(p?.[0],0,100,50)+'%',top:limit(p?.[1],0,100,50)+'%'}))
  if(o.returnTrip)pts.push(...pts.slice(0,-1).reverse())
  animate(el,pts,limit(o.travel,2,30,6)*1000,0,'linear',!!o.reverse)
 }
 if(!still&&!preview&&!el.closest('.editing')&&o.chime&&config.sound){
  clearTimeout(row.timer);row.timer=setTimeout(()=>{if(el.isConnected&&row.shown&&!document.hidden&&!document.querySelector('dialog[open]'))sound(o.chime)},delay)
 }
}
const watch=new IntersectionObserver(rows=>{
 for(const x of rows){
  const row=animations.get(x.target)
  if(!row)continue
  row.shown=x.isIntersecting;start(x.target,row)
 }
})
function bind(el,o,preview=false){
 if(!o.magic&&!o.fx&&!o.route&&!o.writing&&![5,6].includes(o.finish))return
 clear(el)
 const row={o,preview,anim:[],shown:false}
 animations.set(el,row);watch.observe(el)
 if(o.play===1&&!preview&&el.dataset.i>=0){
  el.classList.add('tapMagic')
  el.addEventListener('click',ev=>{
   if(el.closest('.editing'))return
   ev.stopPropagation();row.tapped=true;start(el,row,true)
  })
 }
}
function refresh(){sweep();for(const [el,row] of animations)start(el,row)}
document.addEventListener('visibilitychange',refresh)
motion.addEventListener?.('change',()=>{sweep();for(const [el,row] of animations)start(el,row,true)})
function setup(){
 new MutationObserver(refresh).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']})
 new MutationObserver(sweep).observe(document.querySelector('main'),{childList:true,subtree:true})
}
setup()
return {entries,groups,byId,adaptable,adapt,svg:a=>wrap(a.make(),a.name),bind,sweep,configure,prefs,refresh,frames,scene}

})()
