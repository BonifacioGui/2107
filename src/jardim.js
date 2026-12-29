import { rooftops } from './telhados.js'
const $ = selector => document.querySelector('#garden '+selector)
const canvas = $('canvas'), ctx = canvas.getContext('2d')
const header = $('header'), footer = $('footer'), panel = $('article')
const notes = [
  [520, 'A luz na janela', 'Livinha, no ano passado eu te dei uma cidade inteira para atravessar. Este ano eu quis começar pelo lugar onde você pode tirar os sapatos e descansar.'],
  [1080, 'Um pedido do Percy', 'Ele pediu que eu escrevesse uma coisa muito importante neste bilhete. Depois de uma longa conversa, concluí que era “mais carninha”.'],
  [1650, 'A minha parte favorita', 'Se eu pudesse guardar um pedacinho deste ano, escolheria um daqueles momentos em que você começa a rir e eu esqueço o que estava contando.']
]
const key = '2107-jardim-v1'
let count = 0
try { count = Number(localStorage.getItem(key)) } catch { /* sessão privada */ }
if(!Number.isInteger(count)||count<0||count>3) count=0
function save(){
  try { localStorage.setItem(key,String(count)) } catch { /* continua sem armazenamento */ }
}
function sprite(path,n){
  const img = new Image()
  img.src = import.meta.env.BASE_URL+'assets/cat/'+path+String(n).padStart(2,'0')+'.png'
  return img
}
const livia=[1,2,3,4].map(n=>sprite('livia-recut/livia_sprite_',n))
const percy=[1,7,8,9,10,11].map(n=>sprite('percy-recut/movimentos/movimento_',n))
let w,h,ground,scale,cam,x,cat,target,heading=1,mode='menu',near=false
const held = new Set()
function resize(){
  const ratio=Math.min(2,devicePixelRatio)
  scale=innerHeight/640
  w=innerWidth/scale
  h=640
  ground=492
  canvas.width=innerWidth*ratio
  canvas.height=innerHeight*ratio
  ctx.setTransform(scale*ratio,0,0,scale*ratio,0,0)
}
resize()
window.addEventListener('resize',resize)
let city=false
const start=$('#start')
const chapter=rooftops({ctx,oval,glow,rand,livia,percy,header,footer,dialog,letter:finish,home})
function home(){
  city=false
  mode='menu'
  panel.hidden=footer.hidden=true
  header.hidden=$('section').hidden=false
  footer.className=''
  header.innerHTML='<small>21 · 07 · 2027</small>'+archive
  start.textContent=count===3?'Rever o jardim':count?'Continuar no jardim':'Entrar no jardim'
}
const archive=$('header a')?.outerHTML||''
function enterCity(){
  city=true
  $('section').hidden=true
  held.clear()
  chapter.intro()
}
$('#chapter').onclick=enterCity
if(count) start.textContent=count===3?'Rever o jardim':'Continuar a aventura'
function play(){
  mode='play'
  panel.hidden=true
  footer.hidden=false
  header.innerHTML='<small>✦ '+count+' / 3</small><button id="pause">Pausar</button>'
  $('#pause').onclick=pause
  near=null
  target=x
  held.clear()
  updateHint()
}
function begin(){
  $('section').hidden=true
  x=count?notes[count-1][0]:180
  cat=x-72
  heading=1
  play()

}
start.onclick=()=>{
  if(count===3)count=0
  begin()
}
function dialog(label,title,body,action,next){
  mode='dialog'
  footer.hidden=header.hidden=true
  panel.hidden=false
  panel.innerHTML='<small>'+label+'</small><h2>'+title+'</h2><p>'+body+'</p><button class="gold">'+action+'</button>'
  const button=$('article button')
  button.onclick=()=>{header.hidden=false;next()}
  button.focus({preventScroll:true})
}
function pause(){
  dialog('2107','Uma pausa','Percy guarda seu lugar.','Continuar',play)
}
function finish(){
  dialog('21 DE JULHO DE 2027','Feliz aniversário, Livinha!','Ainda quero passar muitos aniversários inventando um mundo novo só pra ver você sorrir quando ele se abre.<br><br>Com amor, Gui','Voltar ao menu',home)
}
function read(){
  if(mode!=='play'||!near)return
  const [,title,body]=notes[count]
  dialog('BILHETE 0'+(count+1),title,body,count===2?'Seguir para a cidade':'Guardar bilhete',()=>{
    count++
    save()
    if(count===3)enterCity()
    else play()
  })
}
function updateHint(){
  const close=Math.abs(notes[count]?.[0]-x)<65
  if(close===near)return
  near=close
  if(close){
    footer.innerHTML='<button class="gold">Ler bilhete</button>'
    $('footer button').onclick=read
  }else{
    const dir=x<notes[count]?.[0]?' →':' ←'
    footer.innerHTML='<span class="hint">'+(matchMedia('(pointer:coarse)').matches?'Toque no caminho para andar':'Clique para andar ou use ← → · E para ler')+dir+'</span>'
  }
}
canvas.onpointerdown=e=>{
  if(mode!=='play')return
  target=cam+e.clientX/scale
  const stop=notes[count][0]
  if(!near && (x-stop)*(target-stop)<=0)target=stop
}
window.onkeydown=e=>{
  if(mode!=='play')return
  const k=e.key.toLowerCase()
  if(k==='escape')pause()
  else if(k==='e'&&!e.repeat)read()
  else held.add(k)
}
window.onkeyup=e=>held.delete(e.key.toLowerCase())
window.onblur=()=>{if(mode==='play')pause()}
function oval(a,b,r,s,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.ellipse(a,b,r,s,0,0,Math.PI*2)
  ctx.fill()
}
function glow(a,b,r,c){
  const g=ctx.createRadialGradient(a,b,0,a,b,r)
  g.addColorStop(0,c)
  g.addColorStop(1,'transparent')
  oval(a,b,r,r,g)
}
function rand(i){return Math.abs(Math.sin(i*324.53+72.9)*1347)%1}
function background(t){
  const sky=ctx.createLinearGradient(0,0,0,ground)
  ;['#101133','#302861','#83578b','#f48b86','#ffcc93'].forEach((c,i)=>sky.addColorStop(i/4,c))
  ctx.fillStyle=sky
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<w/4;i++){
    const a=rand(i)*w,b=rand(i+80)*310
    oval(a,b,1,1,'#ffecd3')
    if(i%9===0)oval(a,b,0.7,3+Math.sin(t+i),'#fff2df')
  }
  const portrait=w<h, mx=w*(portrait ? .81 : .73),my=portrait?83:155, radius=portrait?27:55
  glow(mx,my,190,'#ffbb7f80')
  oval(mx,my,radius,radius,'#ffefc4')
  for(let layer=0;layer<3;layer++){
    const shift=cam*(.08+layer*.1)
    for(let i=Math.floor(shift/110)-2;i<(w+shift)/110+3;i++){
      oval(i*110-shift,465,192,70+rand(i+layer*51)*86-layer*19,['#694579','#433661','#28244d'][layer])
    }
  }
  for(let i=-5;i<40;i++){
    const a=i*89-cam*.42,b=367+rand(i)*57
    ctx.fillStyle='#211d42'
    ctx.fillRect(a,b,60,93)
    ctx.beginPath();ctx.moveTo(a-7,b);ctx.lineTo(a+30,b-31);ctx.lineTo(a+67,b);ctx.fill()
    for(let j=0;j<3;j++)if(rand(i*3+j)>.36){
      ctx.fillStyle='#ffbd7b';ctx.fillRect(a+8+j*17,b+9,7,12)
      glow(a+11+j*17,b+14,19,'#ffa76a66')
    }
  }
  for(let i=0;i<w/15+2;i++)oval(i*15,465,27,15+rand(i)*32,'#161d38')
  ctx.fillStyle='#14172f';ctx.fillRect(0,462,w,180)
  ctx.fillStyle='#61405a';ctx.fillRect(0,485,w,39)
  for(let i=Math.floor(cam/46)-1;i<(w+cam)/46+1;i++)
    oval(i*46-cam,497+rand(i)*15,21,6,'#926077')
  for(let i=0;i<w/4;i++){
    const a=((i*37-cam*1.12)%(w+10)+w+10)%(w+10),b=521+rand(i)*110
    oval(a,b,7,14,i%2?'#22314a':'#18213c')
    if(i%3===0)oval(a,b-14,3,4,i%2?'#d482aa':'#9c83ce')
  }
  for(let i=0;i<w/11;i++){
    const a=w*rand(i)+9*Math.sin(t+i),b=455+rand(i+50)*120+10*Math.cos(t+i)
    glow(a,b,13,'#ffc44966');oval(a,b,1.6,1.6,'#ffe694')
  }
}
function actor(img,a,size,flip){
  if(!img.naturalWidth)return
  const width=size*img.naturalWidth/img.naturalHeight
  oval(a,ground,width*.53,6,'#21133388')
  ctx.save()
  ctx.translate(a,ground)
  ctx.scale(flip,1)
  ctx.drawImage(img,-width/2,-size,width,size)
  ctx.restore()
}
let last=0
function frame(ms){
  const dt=Math.min(.05,(ms-last)/1000),t=ms/1000
  last=ms
  if(city){chapter.draw(dt,w);requestAnimationFrame(frame);return}
  let walking=false,running=false
  if(mode==='menu'){
    cam=0;x=w*.7;cat=x-79
  }else if(mode==='play'){
    const dir=Number(held.has('arrowright')||held.has('d'))-Number(held.has('arrowleft')||held.has('a'))
    const step=dt*245
    if(dir)target=x+dir*step
    target=Math.max(45,Math.min(1890,target))
    const dx=Math.max(-step,Math.min(step,target-x))
    walking=Math.abs(dx)>.01
    if(walking)heading=Math.sign(dx)
    x+=dx
    const diff=x-72*heading-cat
    running=Math.abs(diff)>2
    cat+=Math.max(-step*1.3,Math.min(step*1.3,diff))
    updateHint()
  }
  if(mode!=='menu')cam=x-w*.4
  background(t)
  if(mode!=='menu')notes.forEach(([pos],i)=>{
    const a=pos-cam,b=397+6*Math.sin(t*2+i)
    if(i<count){glow(a,470,80,'#ffb84a88');return}
    if(i!==count)return
    glow(a,b,79,'#ffce51bb')
    ctx.fillStyle='#ffe4ad';ctx.fillRect(a-19,b-12,38,25)
    ctx.strokeStyle='#a96953';ctx.beginPath();ctx.moveTo(a-19,b-12);ctx.lineTo(a,b+2);ctx.lineTo(a+19,b-12);ctx.stroke()
    oval(a,b,4,4,'#b64c4a')
  })
  actor(livia[walking?Math.floor(t*8)%4:0],x-cam,128,heading)
  actor(percy[running?1+Math.floor(t*10)%5:0],cat-cam,55,x>=cat?1:-1)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
