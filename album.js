
const scrapbook=(()=>{
const packs=[
 ['Música','🎧',['Mi canción','A todo volumen','En bucle','Concierto','A bailar','Rock & roll','Mi playlist','Karaoke','Modo fiesta','A ensayar','Pop','Temazo','Solo una más','Música en vena','Súbelo','Canta conmigo']],
 ['San Fermín','🔻',['San Fermín','¡Viva!','Gora!','7 de julio','Chupinazo','Encierro','Gigantes','La peña','Pobre de mí','Sanfermines','Riau riau','Comparsa','Pañuelico','Txupinazo','A la plaza','Fiestas']],
 ['Osasuna','⚽',['Osasuna','¡Aúpa!','El Sadar','Rojillos','Día de partido','¡Gol!','Gora Osasuna','En casa','A la grada','Partidazo','Navarra','Vamos equipo','La previa','Tres puntos','A por todas','Victoria']],
 ['Cine','🍿',['Cine con papi','Palomitas','¡Acción!','Sesión de tarde','Estreno','Itaroa','Fila favorita','De película','La Morea','Noche de cine','Rodando','Planazo','Otra sesión','Palomitero','Entradas','¡Corten!']],
 ['Pamplona · Iruña','🏡',['Pamplona','Paseo Anelier','Dominicas','Iruña','Plaza del Castillo','La Taconera','Colegio','Casco Viejo','Plaza Consistorial','Río Arga','Dominicas','Pamplona','Sarriguren','Paseo Anelier','Vuelta al cole','Iruña']],
 ['Mi día','✎',['Mis deberes','Con amigas','¡Cumpleaños!','Día de sol','Examen','Merendola','Un deseo','Vacaciones','Matemáticas','Plan con papi','Lo conseguí','Buen día','Mis planes','Para recordar','A celebrar','Fin de semana']]]
const paths=[
 // headphones, vinyl, notes, cassette
 ['M20 60V47a30 30 0 0160 0v13H72V47a22 22 0 00-44 0v13Z M14 48h16v24H14zM70 48h16v24H70z',
 'M50 12a32 32 0 100 64 32 32 0 000-64M50 34a10 10 0 110 20 10 10 0 010-20M29 40q1-12 15-16M71 48q-1 12-15 16',
 'M32 58V26l44-10v42a11 8 0 11-6-7V33l-32 7v24a11 8 0 11-6-6Z',
 'M13 21h74v48H13zM23 32h54v18H23zM33 36a5 5 0 100 10 5 5 0 000-10M67 36a5 5 0 100 10 5 5 0 000-10M27 68l5-11h36l5 11Z'],
 ['M12 19Q50 36 88 19L57 53l17 14-14 8-10-19-9 19-14-6 15-17ZM31 32l18 17 20-17M43 50l11-3 3 8-12 2Z',
 'M43 23l23 13-21 34-23-13Z M41 23l28-11-2 26Z M33 63L22 78 M13 30l11 6M81 43l9-4M61 58l9 11',
 'M29 30l-7-17 18 8 10-12 11 12 18-8-7 17ZM30 30h40v15q-20 23-40 0ZM24 76l8-21h36l8 21ZM41 38h1m16 0h1M45 45q5 5 10 0',
 'M28 34Q8 34 9 14q6 12 23 8H68Q85 26 91 14q1 20-19 20L65 67Q50 79 35 67ZM36 41l6 3M64 41l-6 3M35 58Q50 49 65 58M44 62v2m12-2v2'],
 ['M35 14L12 27l9 18 11-6v35h36V39l11 6 9-18-23-13q-15 15-30 0ZM42 35l8-4v24M43 55h14',
 'M50 12a31 31 0 100 62 31 31 0 000-62ZM50 30l13 10-5 15H42l-5-15ZM50 30V13M37 40l-17-5M63 40l17-5M42 55L32 68M58 55l10 13',
 'M12 23h76v26H12zM19 49v24h15V49M66 49v24h15V49M19 65h15M66 65h15M28 23v26m44-26v26M40 36h20',
 'M31 13h38v25Q67 55 50 56 33 55 31 38ZM31 20H15q0 26 19 24M69 20h16q0 26-19 24M50 56v10M36 72l5-6h18l5 6Z'],
 ['M15 34h70v39H15zM15 34l-4-15 69-10 3 14ZM28 17l-7 14m26-17-7 15m26-18-7 15M42 43l20 10-20 11Z',
 'M22 33Q12 21 29 20q4-14 17-6 10-11 20 3 16-2 13 16ZM20 33h60l-9 41H29ZM35 33l5 41M50 33v41M65 33l-5 41',
 'M16 33h47v34H16ZM63 45l21-11v32L63 55ZM28 10a11 11 0 100 22 11 11 0 000-22M52 10a11 11 0 100 22 11 11 0 000-22',
 'M10 24H90v14a9 9 0 000 18v12H10V56a9 9 0 000-18ZM64 24v44M26 46h24M38 34v24'],
 ['M18 72V29h64v43ZM34 29L50 11l16 18ZM44 72V56h12v16M28 38v8m14-8v8m16-8v8m14-8v8M10 72h80',
 'M25 67V37M13 41q-9-13 3-18 10-23 20 0 13 9 0 18ZM75 67V37M64 41q-9-13 3-18 10-23 21 0 10 9-2 18ZM37 76l10-31h6l10 31Z',
 'M50 32Q28 19 12 25v39q21-4 38 8 17-12 38-8V25Q72 19 50 32ZM50 32v40M22 38l16 3m-16 9 16 3M78 38l-16 3m16 9-16 3',
 'M29 13h42v58H29ZM18 71h64M25 22h50M38 32v10m12-10v10m12-10v10M38 53v10m12-10v10m12-10v10M24 46h52'],
 ['M23 16h52v57H23ZM33 12v13m16-13v13m16-13v13M34 40h29M34 52h24',
 'M50 70Q-5 34 23 20q15-9 27 9 12-18 27-9 28 14-27 50Z',
 'M17 40h66v14H17zm5 14h56v20H22zM50 40v34M50 39Q14 31 31 17 46 12 50 39 54 12 69 17 86 31 50 39Z',
 'M50 21a22 22 0 100 44 22 22 0 000-44ZM50 8v6m0 58v6M15 43h6m58 0h6M24 17l6 6m40 40 6 6M24 69l6-6m40-40 6-6M41 40v1m18-1v1M43 49q7 8 14 0']
]
const colors=[['#6a409f','#ffa1b4'],['#c62939','#fffdf4'],['#162b54','#e02b40'],['#772e55','#ffcb62'],['#18655f','#99d4ab'],['#b44372','#ffcb87']]
const entries=[]
packs.forEach(([name,,labels],g)=>labels.forEach((text,j)=>{
 const [ink,fill]=colors[g],i=j%4
 const bg=['#fff5dc','#f9efff','#e3f6fa','#fce0d4'][Math.floor(j/4)]
 const frame=[`<circle cx="50" cy="45" r="41"/>`,`<rect x="7" y="6" width="86" height="82" rx="18"/>`,`<path d="M50 2L96 26 86 75 50 95 14 75 4 26Z"/>`,`<path d="M6 80V43a44 40 0 0188 0V80Z"/>`][Math.floor(j/4)]
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -5 124 113"><g stroke-linejoin="round" stroke-linecap="round"><g fill="${bg}" stroke="white" stroke-width="7">${frame}</g><g fill="${bg}" stroke="${ink}" stroke-width="2">${frame}</g><g transform="translate(9 3) scale(.82)" stroke="${ink}" stroke-width="4" fill="${fill}" fill-rule="evenodd"><path d="${paths[g][i]}"/></g><path fill="${ink}" stroke="white" stroke-width="4" d="M-5 72Q50 65 105 72l-4 13 4 12Q50 103-5 97l4-12Z"/><text x="50" y="90" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="${Math.min(17,158/text.length)}" text-anchor="middle">${text.replaceAll('&','&amp;')}</text></g></svg>`
 entries.push({name,group:g,text,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})
}))
return {entries,packs}
})()
