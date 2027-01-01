'use strict'
const $ = id => document.getElementById(id)
const v = $('view'), ctx = v.getContext('2d')
let zones=[], pins=[], zoom=1, shift=[0,0], originalB
const words = {
 readNotes:'Загрузить отзывы|Import notes|Izohlarni yuklash',
 align:'Выровнять|Auto-align|Tekislash',undo:'Сброс сдвига|Reset shift|Siljishni tiklash',
 pin:'Метка|Pin note|Izoh',back:'Отменить зону|Undo area|Hududni bekor qilish',
 batch:'Пакетное сравнение|Batch comparison|Guruhli solishtirish',
 run:'Сравнить пары|Compare pairs|Juftlarni solishtirish',
 batchHint:'Одинаковые имена без расширения. Текущий порог, без зон и сдвига.|Match by filename stem. Current threshold, no masks or alignment.|Fayl nomlari bir xil bo‘lsin. Joriy chegara, hudud va siljishsiz.',
 export:'Скачать сравнение · HTML|Download comparison · HTML|Taqqoslashni yuklash · HTML',
 note:'Файл содержит оба изображения и комментарии.|Includes both full images and notes.|Faylda ikkala rasm ham va izohlar saqlanadi.',
 split:'Шторка|Slider|Slayder', diff:'Различия|Differences|Farqlar',
 zone:'Выделить зону|Allow area|Hudud tanlash', clear:'Сбросить зону|Clear area|Hududni tozalash',
 source:'01 / ИЗОБРАЖЕНИЯ|01 / IMAGES|01 / RASMLAR',
 threshold:'Порог RGB|RGB threshold|RGB chegarasi',score:'02 / СОВПАДЕНИЕ ВНЕ ЗОНЫ|02 / MATCH OUTSIDE AREA|02 / HUDUDDAN TASHQARI MOSLIK',
 pdf:'Печать / Сохранить PDF|Print / Save PDF|Chop etish / PDF',
 demo:'Вернуть пример|Reset demo|Namunaga qaytish',
 local:'ОБРАБОТКА НА УСТРОЙСТВЕ|ON-DEVICE PROCESSING|QURILMADA ISHLOV BERILADI'
}
const t = s => s.split('|')[$('lang').selectedIndex]
let pair, mode, box, start, ratio, slot, w, h, heat, deltas
const facade=new Image()
function awning(g,x){
 g.save()
 g.translate(x,541)
 function polygon(color,...p){
  g.fillStyle=color
  g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath();g.fill()
 }
 g.filter='blur(4px)'
 polygon('rgba(25,12,6,.45)',0,0,275,0,328,117,45,117)
 g.filter='none'
 g.fillStyle='#39291d';g.fillRect(-3,-4,281,8)
 for(let i=0;i<13;i++){
  const a=i*275/13,b=i*305/13-15
  const shade=g.createLinearGradient(0,0,0,67)
  const colors=i%2?['#b49a74','#fff0cb','#e3c59c']:['#672310','#c45633','#95361e']
  colors.forEach((color,j)=>shade.addColorStop([0,.12,1][j],color))
  polygon(shade,a,0,a+21.6,0,b+24,67,b,67)
  g.fillStyle=i%2?'#c5a57f':'#7c2b18'
  g.fillRect(b,67,24,15)
  g.beginPath();g.ellipse(b+11.75,82,11.9,6,0,0,Math.PI);g.fill()
 }
 g.fillStyle='#ffdea48c';g.fillRect(-15,66,305,1.5)
 g.restore()
}
function sample(after){
 const c=document.createElement('canvas')
 c.width=1536;c.height=1024
 const g=c.getContext('2d')
 g.drawImage(facade,0,0)
 if(after){
  awning(g,178);awning(g,1095)
  g.fillStyle='rgba(255,226,177,.93)'
  g.fillRect(572,521,398,80)
 }else{
  g.drawImage(facade,1180,187,8,290,1228,187,8,290)
 }
 g.fillStyle=after?'#402416':'#ffe4af';g.font='34px Georgia';g.textAlign='center'
 g.shadowColor=after?'#ffedcd':'#231505';g.shadowOffsetY=3;g.shadowBlur=4
 g.fillText('M E T R I C',771,573)
 return {img:c,name:'Demo '+(after?'B':'A')}
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let demoFrame
function stopDemo(){
 cancelAnimationFrame(demoFrame)
}
function playDemo(){
 stopDemo()
 if(reducedMotion.matches)return
 let elapsed=0,last
 function tick(now){
  if(mode!=='split'||!heat)return
  if(last!==undefined)elapsed+=Math.min(80,now-last)
  last=now
  ratio=.5-.36*Math.sin(elapsed*Math.PI/4000)
  paint()
  demoFrame=requestAnimationFrame(tick)
 }
 demoFrame=requestAnimationFrame(tick)
}
reducedMotion.addEventListener('change',stopDemo)
v.addEventListener('pointerdown',stopDemo)
for(const id of ['split','zone','diff','pdf','a','b'])
 $(id).addEventListener('click',stopDemo)
$('file').addEventListener('change',stopDemo)
function reset(){
 resetTools()
 pair=[sample(false),sample(true)]
 ratio=.5;mode='split';box=null;start=null;$('tol').value=24
 $('err').textContent='';prepare()
 playDemo()
}
function prepare(){
 w=v.width=pair[0].img.width;h=v.height=pair[0].img.height
 if(pair[1].img.width!==w||pair[1].img.height!==h){
  heat=null;render();return
 }
 const [a,b]=pair.map(({img})=>{
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,w,h).data
 })
 deltas=new Uint8Array(w*h)
 for(let j=0,i=0;j<deltas.length;j++,i+=4)
  deltas[j]=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
 heat=document.createElement('canvas');heat.width=w;heat.height=h
 render()
}
function render(){
 for(const [k,s] of Object.entries(words))$(k).textContent=t(s)
 ;['a','b'].forEach((id,i)=>$(id).textContent='＋ '+(i?'B · ':'A · ')+pair[i].name)
 $('size').textContent=pair.map(p=>p.img.width+' × '+p.img.height).join(' / ')
 const limit=+$('tol').value
 $('num').textContent=limit
 $('export').disabled=$('pdf').disabled=!heat
 $('region').textContent=''
 $('align').disabled=!heat||Math.min(w,h)<32
 $('undo').disabled=!originalB
 $('offset').textContent=originalB?'Δ X '+shift[0]+' / Y '+shift[1]+' px · '+t('Только пересечение|Overlap only|Faqat kesishma'):''
 listNotes()
 if(!heat){
  ctx.drawImage(pair[0].img,0,0)
  $('pct').textContent='—';$('stats').textContent=''
  $('hint').textContent=t('Загрузите два изображения одинакового размера.|Load two images of equal dimensions.|Bir xil o‘lchamdagi ikki rasmni yuklang.')
  return
 }
 const g=heat.getContext('2d'), data=g.createImageData(w,h)
 const areas=box?[...zones,box]:zones
 const mask=new Uint8Array(w*h)
 for(const [l,u,r,d] of areas)for(let y=u;y<d;y++)mask.fill(1,y*w+l,y*w+r)
 const [dx,dy]=shift
 let total=0
 let n=0
 for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){
  if(mask[j]||x<dx||y<dy||x>=w+dx||y>=h+dy)continue
  total++
  if(deltas[j]<=limit)continue
  n++;data.data[j*4]=255;data.data[j*4+3]=210
 }
 g.putImageData(data,0,0)

 $('pct').textContent=total?(n&&n/total<.00005?'<100':(100-100*n/total).toFixed(2))+'%':'—'
 $('stats').textContent=t('Изменено|Changed|O‘zgargan')+' · '+n+' / '+total+' px'
 $('region').textContent=areas.map(([l,u,r,d])=>'X '+l+' / Y '+u+' · '+(r-l)+' × '+(d-u)).join(' • ')
 draw()
}
function draw(){
 if(!heat)return
 for(const id of ['split','diff','zone','pin'])$(id).classList.toggle('on',mode===id)
 v.style.cursor=['zone','pin'].includes(mode)?'crosshair':mode==='split'?'ew-resize':'default'
 $('hint').textContent=t({
 split:'Перетащите линию. Слева оригинал A, справа версия B.|Drag the divider. Original A on the left, revision B on the right.|Chiziqni suring. Chapda asl A, o‘ngda yangi B.',
 diff:'Красным отмечены изменения за пределами разрешённой зоны.|Red marks changes outside the allowed area.|Qizil rang ruxsat etilgan hududdan tashqaridagi farqlarni ko‘rsatadi.',
 pin:'Нажмите на деталь для комментария.|Click a detail to add a note.|Izoh uchun nuqtani bosing.',
 zone:'Обведите разрешённую правку прямоугольником.|Drag a rectangle around the permitted edit.|Ruxsat etilgan joyni to‘rtburchak bilan belgilang.'
 }[mode])
 paint()
}
function drawDemoLabels(split){
 if(!pair.every(p=>p.name.startsWith("Demo ") && p.img instanceof HTMLCanvasElement))return
 ctx.save()
 ctx.font='600 38px Inter, Arial, sans-serif'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 function label(text,right){
  const width=Math.ceil(ctx.measureText(text).width)+44
  if((right?w-split:split)<width+36)return
  const x=right?w-width-26:26
  ctx.fillStyle='rgba(30,30,33,.84)'
  ctx.beginPath();ctx.roundRect(x,26,width,68,13);ctx.fill()
  ctx.fillStyle='#fff';ctx.fillText(text,x+width/2,62)
 }
 label(t('До|Before|Oldin'),false)
 label(t('После|After|Keyin'),true)
 ctx.restore()
}
function paint(){
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(pair[1].img,0,0)
 const line=Math.max(1,w/550)
 if(mode==='split'){
  const x=Math.round(w*ratio)
  ctx.save();ctx.beginPath();ctx.rect(0,0,x,h);ctx.clip()
  ctx.fillRect(0,0,w,h);ctx.drawImage(pair[0].img,0,0);ctx.restore()
  ctx.fillRect(x-line/2,0,line,h)
  ctx.beginPath();ctx.arc(x,h/2,line*10,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#292a2e';ctx.font=line*11+'px Arial';ctx.textAlign='center';ctx.fillText('‹ ›',x,h/2+line*3)
  drawDemoLabels(x)
 }else if(mode==='diff')ctx.drawImage(heat,0,0)
 for(const [x,y,r,d] of (box?[...zones,box]:zones)){
  ctx.strokeStyle='#00eecc';ctx.lineWidth=line*2;ctx.strokeRect(x,y,r-x,d-y)
 }
 pins.forEach(({x,y},i)=>{
  const radius=Math.max(1,w/62)
  ctx.fillStyle='#ffbc42';ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#202020';ctx.font='bold '+radius+'px Arial';ctx.textAlign='center';ctx.fillText(i+1,x,y+radius*.34)
 })
}
function move(e){
 const rect=v.getBoundingClientRect(), scale=Math.min(rect.width/w,rect.height/h)
 const x=Math.max(0,Math.min(w,Math.round((e.clientX-rect.left-rect.width/2)/scale+w/2)))
 const y=Math.max(0,Math.min(h,Math.round((e.clientY-rect.top-rect.height/2)/scale+h/2)))
 if(mode==='pin'&&e.type==='pointerdown'){
  const text=prompt(t('Комментарий|Comment|Izoh'))?.trim()
  if(text){pins.push({x,y,text});listNotes()}
 }else if(mode==='split')ratio=x/w
 else if(mode==='zone'){
  if(!start)start=[x,y]
  box=[Math.min(x,start[0]),Math.min(y,start[1]),Math.max(x,start[0]),Math.max(y,start[1])]
 }
 draw()
}
v.onpointerdown=e=>{if(heat){v.setPointerCapture(e.pointerId);move(e)}}
v.onpointermove=e=>{if(v.hasPointerCapture(e.pointerId))move(e)}
v.onlostpointercapture=()=>{
 if(start){
  if(box[0]===box[2]||box[1]===box[3])box=null
  if(box)zones.push(box)
  box=null;start=null;mode='diff';render()
 }
}
for(const id of ['split','zone','diff','pin'])$(id).onclick=()=>{stopDemo();mode=id;draw()}
$('clear').onclick=()=>{zones=[];box=null;render()}
$('lang').onchange=$('tol').oninput=render
$('demo').onclick=reset
$('pdf').onclick=()=>{setZoom(1);mode='diff';draw();window.print()}
$('a').onclick=()=>{slot=0;$('file').click()}
$('b').onclick=()=>{slot=1;$('file').click()}
$('file').onchange=async e=>{
 const f=e.target.files[0],i=slot
 if(!f)return
 e.target.value=''
 try{
  if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error()
  const img=await createImageBitmap(f)
  if(img.width*img.height>17000000||Math.max(img.width,img.height)>16384){img.close();throw Error()}
  resetTools()
  pair[i].img.close?.()
  pair[i]={img,name:f.name}
  box=null;mode='split';ratio=.5;$('err').textContent='';prepare()
 }catch{$('err').textContent=t('Проверьте файл|Check file|Faylni tekshiring')+' · JPEG, PNG, WebP ≤ 17 MP'}
}
$('demo').disabled=true
facade.onerror=()=>{$('err').textContent='Demo unavailable'}
resetPlaceholder()
function resetPlaceholder(){
 pair=[0,1].map(i=>({img:document.createElement('canvas'),name:'Demo '+(i?'B':'A')}))
 mode='split';ratio=.5;render()
}
const initialPair=pair
facade.onload=()=>{
 $('demo').disabled=false
 if(pair===initialPair && !pair.some(p=>p.img instanceof ImageBitmap))reset()
}




 // Standalone client review. Only encoded pixels and fixed localized strings
 // enter the document. Never include project paths, filenames or metadata.
function reviewDocument(){
 const lang=['ru','en','uz'][$('lang').selectedIndex]
 const before=t('До|Before|Oldin'),after=t('После|After|Keyin')
 const hint=t('Двигайте шторку мышью, пальцем или стрелками|Drag the slider or use the arrow keys|Chiziqni suring yoki strelka tugmalarini bosing')
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 const images=pair.map(({img})=>{
  g.fillStyle='white'
  g.fillRect(0,0,w,h)
  g.drawImage(img,0,0)
  const url=c.toDataURL('image/png')
  if(!url.startsWith('data:image/png;base64,'))throw Error()
  return url
 })
 return `<!doctype html><html lang="${lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Metric Render Check</title>
<style>
*{box-sizing:border-box}body{background:#191a1d;color:#efebe5;font:15px Arial,sans-serif;margin:0;min-height:100vh;display:grid;place-content:center}
main{width:min(94vw,${w/h*76}vh);margin:auto}
header{display:flex;justify-content:space-between;padding:14px 0;font-size:15px}
section{--cut:50%;position:relative;background:white;aspect-ratio:${w}/${h};overflow:hidden}
img,input{position:absolute;inset:0;width:100%;height:100%;margin:0}
#left{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
i{position:absolute;left:var(--cut);top:0;bottom:0;width:2px;background:white;box-shadow:0 0 5px #0007}
i:after{content:'‹  ›';white-space:pre;position:absolute;top:50%;transform:translate(-50%,-50%);background:white;color:#222;font:24px/42px Arial;text-align:center;width:42px;border-radius:50%}
input{opacity:0;cursor:ew-resize;touch-action:none}
button{margin:12px 6px 0 0;background:#ede9e3;color:#222;border:0;padding:10px;border-radius:5px;cursor:pointer}
section em{position:absolute;transform:translate(-50%,-50%);background:#ffbc42;color:#222;padding:5px 8px;border-radius:20px;pointer-events:none}
section:focus-within{outline:2px solid #dc986d}
footer{text-align:center;color:#ccc;padding:16px;font-size:14px}small{display:block;letter-spacing:2px;color:#dda681;margin-top:12px}
</style><main><header><b>${before}</b><b>${after}</b></header>
<section><img alt="${after}" src="${images[1]}"><img id="left" alt="${before}" src="${images[0]}"><i></i>
<input aria-label="${hint}" type="range" min="0" max="100" value="50"></section>
<button id="add">${t('Добавить метку|Add pin|Izoh qo‘shish')}</button>
<button id="save">${t('Скачать отзывы|Download notes|Izohlarni yuklash')}</button>
<ol style="overflow-wrap:anywhere"></ol><footer>${hint}<small>METRIC RENDER CHECK</small></footer></main>
<script>
const slider=document.querySelector('input')
function update(){slider.parentElement.style.setProperty('--cut',slider.value+'%')}
function move(e){
 const rect=slider.getBoundingClientRect()
 slider.value=Math.round(100*(e.clientX-rect.left)/rect.width)
 update()
}
slider.oninput=update
let adding=false
const notes=${JSON.stringify(pins).replaceAll('<','\\u003c')}
const add=document.getElementById('add')
function show(){
 document.querySelectorAll('em').forEach(el=>el.remove())
 const list=document.querySelector('ol')
 list.replaceChildren()
 notes.forEach(({x,y,text},i)=>{
  const mark=document.createElement('em')
  mark.textContent=i+1
  mark.style.left=100*x/${w}+'%'
  mark.style.top=100*y/${h}+'%'
  slider.parentElement.append(mark)
  const li=document.createElement('li')
  li.textContent=text+' '
  const remove=document.createElement('button')
  remove.textContent='×'
  remove.onclick=()=>{notes.splice(i,1);show()}
  li.append(remove);list.append(li)
 })
}
show()
add.onclick=()=>{adding=!adding;add.style.background=adding?'#ffbc42':'';slider.style.cursor=adding?'crosshair':''}
document.getElementById('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({width:${w},height:${h},notes},null,2)],{type:'application/json'}))
 a.download='review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
slider.onpointerdown=e=>{e.preventDefault();
 if(adding){
  const r=slider.getBoundingClientRect()
  const text=prompt(add.textContent)
  if(text){notes.push({x:Math.round((e.clientX-r.left)*${w}/r.width),y:Math.round((e.clientY-r.top)*${h}/r.height),text});show()}
  add.click();return
 }
 slider.focus();slider.setPointerCapture(e.pointerId);move(e)}
slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))move(e)}
</script></html>`
}
$('export').onclick=()=>{
 stopDemo()
 if(!heat)return
 try{
  const link=document.createElement('a')
  const url=URL.createObjectURL(new Blob([reviewDocument()],{type:'text/html;charset=utf-8'}))
  link.href=url
  link.download='metric-comparison.html'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }catch{
  $('err').textContent=t('Не удалось сохранить. Уменьшите размер рендеров.|Export failed. Try smaller renders.|Saqlab bo‘lmadi. Kichikroq rasmlarni tanlang.')
 }
}



function listNotes(){
 $('comments').replaceChildren()
 pins.forEach(({text,x,y},i)=>{
  const row=document.createElement('li'),remove=document.createElement('button')
  row.textContent=text+' ('+x+', '+y+') '
  remove.textContent='×'
  remove.onclick=()=>{pins.splice(i,1);render()}
  row.append(remove);$('comments').append(row)
 })
}
function setZoom(value,fx=.5,fy=.5){
 const stage=$('stage')
 const x=(stage.scrollLeft+stage.clientWidth*fx)/stage.scrollWidth
 const y=(stage.scrollTop+stage.clientHeight*fy)/stage.scrollHeight
 zoom=Math.min(8,Math.max(1,value))
 v.style.width=zoom*100+'%'
 v.style.maxHeight=(65*zoom)+'vh'
 $('fit').textContent=Math.round(zoom*100)+'%'
 stage.scrollLeft=x*stage.scrollWidth-stage.clientWidth*fx
 stage.scrollTop=y*stage.scrollHeight-stage.clientHeight*fy
}
function resetTools(){
 if(originalB)pair[1].img=originalB
 originalB=null;shift=[0,0];zones=[];pins=[];box=null;start=null
 setZoom(1)
}
$('plus').onclick=()=>setZoom(zoom*2)
$('minus').onclick=()=>setZoom(zoom/2)
$('fit').onclick=()=>setZoom(1)
$('stage').onwheel=e=>{
 if(!e.ctrlKey)return
 e.preventDefault()
 const r=$('stage').getBoundingClientRect()
 setZoom(zoom*(e.deltaY<0?2:.5),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
}
$('back').onclick=()=>{zones.pop();render()}
$('undo').onclick=()=>{
 if(!originalB)return
 pair[1].img=originalB;originalB=null;shift=[0,0];prepare()
}
function pixels(img){
 const c=document.createElement('canvas')
 c.width=img.width;c.height=img.height
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0)
 const data=g.getImageData(0,0,c.width,c.height).data
 c.width=0
 return data
}
// Search integer translations on a fixed interior grid. Cap outliers so
// local design changes have less influence on the estimated camera shift.
function estimate(a,b,width,height){
 const m=Math.min(64,Math.floor(Math.min(width,height)/5))
 const stride=Math.max(1,Math.floor(Math.sqrt(width*height/2600)))
 let best=Infinity,offset=[0,0]
 for(let dy=-m;dy<=m;dy++)for(let dx=-m;dx<=m;dx++){
  let cost=.01*(Math.abs(dx)+Math.abs(dy))
  const delta=4*(dy*width+dx)
  for(let y=m;y<height-m&&cost<best;y+=stride){
   for(let x=m;x<width-m;x+=stride){
    const i=4*(y*width+x),j=i-delta
    cost+=Math.min(120,Math.abs(a[i]-b[j])+Math.abs(a[i+1]-b[j+1])+Math.abs(a[i+2]-b[j+2]))
   }
  }
  if(cost<best){best=cost;offset=[dx,dy]}
 }
 return offset
}
$('align').onclick=()=>{
 stopDemo()
 originalB=originalB||pair[1].img
 shift=estimate(pixels(pair[0].img),pixels(originalB),w,h)
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 c.getContext('2d').drawImage(originalB,...shift)
 pair[1].img=c;prepare()
}
$('readNotes').onclick=()=>$('json').click()
$('json').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 try{
  if(!heat||file.size>2000000)throw Error()
  const data=JSON.parse(await file.text())
  if(data.width!==w||data.height!==h||!Array.isArray(data.notes)||data.notes.length>1000||
     !data.notes.every(n=>Number.isInteger(n.x)&&Number.isInteger(n.y)&&n.x>=0&&n.y>=0&&n.x<=w&&n.y<=h&&typeof n.text==='string'))throw Error()
  stopDemo()
  pins=data.notes.map(({x,y,text})=>({x,y,text}))
  $('err').textContent='';render()
 }catch{$('err').textContent=t('Проверьте файл отзывов и размеры|Check notes file and dimensions|Izohlar fayli va o‘lchamni tekshiring')}
}
function group(files){
 const map=new Map()
 for(const file of files){
  const key=file.name.replace(/\.[^.]+$/,'').toLowerCase()
  map.set(key,map.has(key)?null:file)
 }
 return map
}
let rows=[]
$('run').onclick=async()=>{
 const a=group($('originals').files),b=group($('revisions').files),limit=+$('tol').value
 rows=[['A','B','Status','Threshold','Changed','Total','Match %']]
 $('results').replaceChildren();$('run').disabled=true;$('csv').disabled=true
 const keys=new Set([...a.keys(),...b.keys()])
 if(!keys.size)$('results').textContent=t('Выберите файлы|Select files|Fayllarni tanlang')
 for(const key of keys){
  const files=[a.get(key),b.get(key)],imgs=[]
  const row=[files[0]?.name??key,files[1]?.name??key,'OK',limit]
  try{
   if(files.includes(null))throw Error('Duplicate')
   if(files.includes(undefined))throw Error('Missing')
   for(const file of files){
    if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Format')
    const img=await createImageBitmap(file)
    imgs.push(img)
    if(img.width*img.height>17000000||Math.max(img.width,img.height)>16384)throw Error('Size')
   }
   if(imgs[0].width!==imgs[1].width||imgs[0].height!==imgs[1].height)throw Error('Dimensions')
   const [p,q]=imgs.map(pixels)
   let count=0
   for(let i=0;i<p.length;i+=4)
    if(Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))>limit)count++
   row.push(count,p.length/4,(100-400*count/p.length).toFixed(3))
  }catch(err){row[2]=err.message;row.push('','','')}
  finally{imgs.forEach(img=>img.close())}
  rows.push(row)
  const item=document.createElement('div')
  item.textContent=key+' · '+(row[2]==='OK'?row[6]+'%':row[2])
  $('results').append(item)
 }
 $('run').disabled=false;$('csv').disabled=!keys.size
}
$('csv').onclick=()=>{
 const escape=value=>{
  let s=String(value)
  if(/^\s*[=+@-]/.test(s))s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',rows.map(row=>row.map(escape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='render-check.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}


