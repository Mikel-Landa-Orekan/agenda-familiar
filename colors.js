// Shared with domain/calendar-colors.mjs
const childPalette=(()=>{
const palettes=[
 ['Mar y arcilla','#28758a','#f0b37f','#aed6df','#fae2cf'],
 ['Bosque y lavanda','#256450','#c7b1ea','#aed5c4','#e7ddf6'],
 ['Índigo y miel','#394e91','#f1c259','#b3c2eb','#ffedbd'],
 ['Granate y menta','#893f58','#86d3bf','#e3b4c3','#d5f3e7'],
 ['Pizarra y rosa','#354b60','#eb9d9b','#b0c5d6','#fbe0df']
]
const defaultColors=palettes[0].slice(1)
function validColors(a){
 return Array.isArray(a)&&a.length===4&&a.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))
}
function readColors(raw){
 try{const p=JSON.parse(raw);if(validColors(p?.custom)&&Number.isInteger(p.index)&&p.index>=0&&p.index<=palettes.length)return p}catch{}
 return {index:0,custom:defaultColors}
}
const colorsOf=p=>palettes[p.index]?.slice(1)||p.custom
function light(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
function numberInk(backgrounds,red=false){
 const bg=backgrounds.map(light)
 const choices=red?['#a31726','#ffb8af','#70000a','#ffe2df','#000000','#ffffff']:['#16232b','#ffffff','#000000']
 const score=c=>Math.min(...bg.map(v=>(Math.max(v,light(c))+.05)/(Math.min(v,light(c))+.05)))
 const color=choices.find(c=>score(c)>=4.5)||choices.reduce((a,b)=>score(a)>=score(b)?a:b)
 const halo=score(color)<4.5?(light(color)>.179?'#000000':'#ffffff'):''
 return {color,halo,shadow:halo?['1px 0','-1px 0','0 1px','0 -1px'].map(v=>v+' '+halo).join(','):'none'}
}
function childStyle(colors,draft,owners,red){
 const [a,b]=colors.slice(draft?2:0)
 const ink=numberInk(owners.map(o=>o==='father'?a:o==='other'?b:'#ffffff'),red)
 return {'--mikel-color':a,'--miryam-color':b,'--calendar-custody-color':a,'--day-ink':ink.color,'--day-shadow':ink.shadow}
}

return {palettes,readColors,colorsOf,numberInk}
})()
