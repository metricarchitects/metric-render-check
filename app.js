'use strict'
const $ = id => document.getElementById(id)
const v = $('view'), ctx = v.getContext('2d')
const words = {
 export:'Скачать сравнение · HTML|Download comparison · HTML|Taqqoslashni yuklash · HTML',
 note:'Файл содержит оба изображения целиком.|Includes both full images.|Faylda ikkala rasm ham to‘liq saqlanadi.',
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
 if(!heat){
  ctx.drawImage(pair[0].img,0,0)
  $('pct').textContent='—';$('stats').textContent=''
  $('hint').textContent=t('Загрузите два изображения одинакового размера.|Load two images of equal dimensions.|Bir xil o‘lchamdagi ikki rasmni yuklang.')
  return
 }
 const g=heat.getContext('2d'), data=g.createImageData(w,h)
 const [l,u,r,d]=box||[0,0,0,0]
 let n=0
 for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){
  if(deltas[j]<=limit||(x>=l&&x<r&&y>=u&&y<d))continue
  n++;data.data[j*4]=255;data.data[j*4+3]=210
 }
 g.putImageData(data,0,0)
 const total=w*h-(r-l)*(d-u)
 $('pct').textContent=total?(n&&n/total<.00005?'<100':(100-100*n/total).toFixed(2))+'%':'—'
 $('stats').textContent=t('Изменено|Changed|O‘zgargan')+' · '+n+' / '+total+' px'
 if(box)$('region').textContent='X '+l+' / Y '+u+' · '+(r-l)+' × '+(d-u)
 draw()
}
function draw(){
 if(!heat)return
 for(const id of ['split','diff','zone'])$(id).classList.toggle('on',mode===id)
 v.style.cursor=mode==='zone'?'crosshair':mode==='split'?'ew-resize':'default'
 $('hint').textContent=t({
 split:'Перетащите линию. Слева оригинал A, справа версия B.|Drag the divider. Original A on the left, revision B on the right.|Chiziqni suring. Chapda asl A, o‘ngda yangi B.',
 diff:'Красным отмечены изменения за пределами разрешённой зоны.|Red marks changes outside the allowed area.|Qizil rang ruxsat etilgan hududdan tashqaridagi farqlarni ko‘rsatadi.',
 zone:'Обведите разрешённую правку прямоугольником.|Drag a rectangle around the permitted edit.|Ruxsat etilgan joyni to‘rtburchak bilan belgilang.'
 }[mode])
 paint()
}
function drawDemoLabels(split){
 if(!pair.every(p=>p.img instanceof HTMLCanvasElement))return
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
 if(box){
  const [x,y,r,d]=box
  ctx.strokeStyle='#00eecc';ctx.lineWidth=line*2;ctx.strokeRect(x,y,r-x,d-y)
 }
}
function move(e){
 const rect=v.getBoundingClientRect(), scale=Math.min(rect.width/w,rect.height/h)
 const x=Math.max(0,Math.min(w,Math.round((e.clientX-rect.left-rect.width/2)/scale+w/2)))
 const y=Math.max(0,Math.min(h,Math.round((e.clientY-rect.top-rect.height/2)/scale+h/2)))
 if(mode==='split')ratio=x/w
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
  start=null;mode='diff';render()
 }
}
for(const id of ['split','zone','diff'])$(id).onclick=()=>{mode=id;draw()}
$('clear').onclick=()=>{box=null;render()}
$('lang').onchange=$('tol').oninput=render
$('demo').onclick=reset
$('pdf').onclick=()=>{mode='diff';draw();window.print()}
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
section:focus-within{outline:2px solid #dc986d}
footer{text-align:center;color:#ccc;padding:16px;font-size:14px}small{display:block;letter-spacing:2px;color:#dda681;margin-top:12px}
</style><main><header><b>${before}</b><b>${after}</b></header>
<section><img alt="${after}" src="${images[1]}"><img id="left" alt="${before}" src="${images[0]}"><i></i>
<input aria-label="${hint}" type="range" min="0" max="100" value="50"></section>
<footer>${hint}<small>METRIC RENDER CHECK</small></footer></main>
<script>
const slider=document.querySelector('input')
function update(){slider.parentElement.style.setProperty('--cut',slider.value+'%')}
function move(e){
 const rect=slider.getBoundingClientRect()
 slider.value=Math.round(100*(e.clientX-rect.left)/rect.width)
 update()
}
slider.oninput=update
slider.onpointerdown=e=>{e.preventDefault();slider.focus();slider.setPointerCapture(e.pointerId);move(e)}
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


