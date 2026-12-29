// Posição inicial, largura e altura da superfície de cada telhado.
const roofs = [
  [0,350,470],[420,280,424],[785,260,380],[1140,360,453],
  [1590,230,394],[1915,310,342],[2330,380,416],[2805,235,371],
  [3140,245,328],[3490,320,394],[3910,390,350]
]
const lamps=[2,5,8]
const checkpoints=[0,...lamps]
const messages=['','Respira. A primeira luz é sua.','Olha quantas janelas se acenderam!','Percy já viu a torre. Só mais dois saltos!']
const storageKey='2107-telhados-v1'

export function rooftops({ctx,oval,glow,rand,livia,percy,header,footer,dialog,letter,home}){
  let step=0
  try {step=Number(localStorage.getItem(storageKey))} catch { /* sessão privada */ }
  if(!Number.isInteger(step)||step<0||step>4)step=0
  let active=false,x,y,vy,face,standing,coyote,queue,trail,clock=0,tip='',timer=0
  const dismissed=new Set()
  const keys=new Set()
  const pointers=new Map()
  const clear=()=>{keys.clear();pointers.clear();queue=0}
  function save(){
    try {localStorage.setItem(storageKey,String(step))} catch { /* sessão privada */ }
  }
  function say(text){
    tip=text
    timer=2.7
  }
  function reset(){
    const [left,len,top]=roofs[checkpoints[step]]
    x=left+len/2
    y=top
    vy=0
    face=1
    standing=true
    coyote=.11
    trail=[]
    dismissed.clear()
    clear()
  }
  function extra(label,callback){
    const btn=document.createElement('button')
    btn.textContent=label
    btn.onclick=callback
    document.querySelector('#garden article').append(btn)
  }
  function show(label,title,body,button,action){
    active=false
    clear()
    dialog(label,title,body,button,action)
    extra('Menu',home)
  }
  function pause(){
    if(active)show('CAPÍTULO I','Uma pausa','A cidade pode esperar um pouquinho.','Continuar',resume)
  }
  function intro(){
    if(step===4)return ending()
    const touch=matchMedia('(pointer: coarse)').matches
    show('CAPÍTULO I','A Cidade Adormecida',
      'As luzes se apagaram às 21h07. Acenda as três lanternas e leve Percy à torre. Pule por cima das sombras.<br><br>'+
      (touch?'Segure uma seta e toque em Pular.':'Use ← → ou A e D para correr e Espaço para pular.'),
      step?'Retomar da lanterna':'Subir aos telhados',()=>{reset();resume()})
  }
  function ending(){
    show('CAPÍTULO I · CONCLUÍDO','21h07','Lá de cima, Livinha viu as luzes que tinha acendido. Percy, muito satisfeito com a própria contribuição, deitou nos pés dela.','Abrir a carta',letter)
    extra('Repetir capítulo',()=>{step=0;save();intro()})
  }
  function resume(){
    clear()
    active=true
    document.querySelector('#garden article').hidden=true
    header.hidden=footer.hidden=false
    header.innerHTML='<small></small><button>Pausar</button>'
    header.querySelector('button').onclick=pause
    footer.className='roofs'
    footer.innerHTML='<button aria-label="Esquerda">←</button><button aria-label="Direita">→</button><button class="gold">Pular</button><span class="hint">← → &nbsp; Correr　·　Espaço &nbsp; Pular</span>'
    footer.querySelectorAll('button').forEach((btn,i)=>{
      btn.onpointerdown=e=>{
        e.preventDefault()
        btn.setPointerCapture(e.pointerId)
        pointers.set(e.pointerId,i)
        if(i===2)queue=.16
      }
      btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=e=>pointers.delete(e.pointerId)
    })
    updateHud()
  }
  function updateHud(){
    header.querySelector('small').textContent=step===3?'TORRE →':'✦ '+step+' / 3'
  }
  window.addEventListener('keydown',e=>{
    if(!active)return
    if(e.code==='Escape')return pause()
    if(['Space','ArrowUp','KeyW'].includes(e.code)){
      e.preventDefault()
      if(!e.repeat)queue=.16
    }
    keys.add(e.code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',pause)
  function move(dt){
    clock+=dt
    timer-=dt
    const fingers=[...pointers.values()]
    const dir=Number(keys.has('KeyD')||keys.has('ArrowRight')||fingers.includes(1))-
      Number(keys.has('KeyA')||keys.has('ArrowLeft')||fingers.includes(0))
    if(dir)face=dir
    if(standing)coyote=.11
    if(queue>0&&coyote>0){vy=-565;queue=0;coyote=0}
    queue-=dt
    coyote-=dt
    x=Math.max(28,Math.min(4250,x+dir*294*dt))
    const prev=y
    vy+=1330*dt
    y+=vy*dt
    standing=false
    for(const [i,[left,len,top]] of roofs.entries()){
      if(x<left-10||x>left+len+10||vy<0||prev>top||y<top)continue
      y=top
      vy=0
      standing=true
      if(i===lamps[step]&&x>=left+len/2-20){
        step++
        save()
        updateHud()
        say(messages[step])
      }
      if(step===3&&x>=4110){
        step=4
        save()
        ending()
        return
      }
    }
    let hit=false
    for(const i of [3,6,9]){
      if(dismissed.has(i)||Math.abs(x-shadowX(i))>=30)continue
      const top=roofs[i][2]
      if(y<=top-43||y>top+10)continue
      if(prev<=top-43 && vy>0){
        dismissed.add(i)
        say('Você desfez a sombra!')
      }else hit=true
    }
    if(hit||y>625){
      reset()
      say(hit?'Pule por cima da sombra.':'Tente pular na beirinha.')
    }
    trail.push({x,y,face,dir,standing,time:clock})
    while(trail.length>1&&trail[1].time<clock-.24)trail.shift()
  }
  function shadowX(i){
    const [left,len]=roofs[i]
    return left+len/2+35*Math.sin(clock*2+i)
  }
  function rect(a,b,l,h,color){
    ctx.fillStyle=color
    ctx.fillRect(a,b,l,h)
  }
  function skyline(w,cam){
    const sky=ctx.createLinearGradient(0,0,0,540)
    sky.addColorStop(0,'#080f2d')
    sky.addColorStop(.53,'#314d80')
    sky.addColorStop(1,['#926392','#ca7794','#f0958a','#ffbc82'][Math.min(3,step)])
    rect(0,-1600,w,3900,sky)
    for(let i=0;i<w/6;i++)oval(rand(i)*w,rand(i+12)*620-320,1,1,'#fff4d9')
    const moon=w*.73
    glow(moon,137,154,'#cffaff85')
    oval(moon,137,54,54,'#fff4d8')
    oval(moon-18,119,49,49,'#223861')
    for(let z=0;z<2;z++){
      const shift=cam*(.12+z*.21)
      const color=z?'#182445':'#303e69'
      for(let k=Math.floor(shift/76)-1;k<(w+shift)/76+1;k++){
        const a=k*76-shift,b=210+rand(k+20*z)*175+z*72
        rect(a,b,77,620,color)
        rect(a+13,b-17,48,18,color)
        rect(a+35,b-53,2,55,color)
        for(let j=0;j<30;j++){
          const q=rand(83*k+j)
          if(q<.33+step*.13)rect(a+9+j%5*13,b+14+Math.floor(j/5)*21,5,10,q<.19?'#556288':'#fac383')
        }
      }
    }
    const tower=4130-cam
    rect(tower-68,133,136,240,'#18203b')
    ctx.fillStyle='#131831'
    ctx.beginPath();ctx.moveTo(tower-90,138);ctx.lineTo(tower,15);ctx.lineTo(tower+90,138);ctx.fill()
    glow(tower,212,95,'#ffc46e99')
    oval(tower,212,49,49,'#ffe5ad')
    ctx.strokeStyle='#5a3751';ctx.lineWidth=4
    ctx.beginPath();ctx.moveTo(tower-28,209);ctx.lineTo(tower,212);ctx.lineTo(tower+24,185);ctx.stroke()
    rect(tower-22,298,44,52,'#ffda8b')
    oval(tower,298,22,21,'#ffda8b')
  }
  function drawRoof(i,cam){
    const [left,len,b]=roofs[i],a=left-cam
    rect(a,b,len,1600,'#10142e')
    rect(a-6,b,len+12,16,'#483962')
    rect(a-6,b,len+12,4,'#f4af91')
    for(let j=22;j<len-29;j+=52){
      const lit=rand(j+i)<.15+step*.21
      rect(a+j,b+48,25,45,lit?'#ffbb76':'#242843')
      rect(a+j+11,b+48,3,45,'#151834')
      rect(a+j,b+64,25,3,'#151834')
      if(lit)glow(a+j+12,b+69,51,'#ffad5b35')
    }
    const lamp=lamps.indexOf(i)
    if(lamp>=0){
      const p=a+len/2
      rect(p-3,b-97,6,97,'#11182d')
      rect(p-18,b-131,36,45,'#151834')
      rect(p-22,b-135,44,6,'#ffd790')
      const on=lamp<step
      rect(p-12,b-126,24,34,on?'#fff2af':'#7893c4')
      glow(p,b-109,on?144:62,on?'#ffb433b0':'#8ff6ff80')
      if(!on)oval(p,b-157+Math.sin(clock*4)*6,6,6,'#fff4bb')
    }
    if([3,6,9].includes(i)&&!dismissed.has(i)){
      const p=shadowX(i)-cam
      glow(p,b-27,73,'#ff365f95')
      oval(p,b-20,28,24,'#110e24')
      for(const side of [-1,1]){
        oval(p+side*18,b-36,7,17,'#110e24')
        oval(p+side*9,b-23,4,5,'#ff6883')
      }
    }
  }
  function draw(dt,width){
    // Mantém a próxima plataforma visível mesmo em modo retrato.
    if(active){
      const n=Math.ceil(dt*120)
      for(let j=0;j<n&&active;j++)move(dt/n)
    }
    if(!Number.isFinite(x)){x=175;y=470;face=1;trail=[]}
    const zoom=Math.min(1,width/500),w=width/zoom,cam=x-w*.32
    ctx.save()
    ctx.translate(0,320*(1-zoom))
    ctx.scale(zoom,zoom)
    skyline(w,cam)
    roofs.forEach(([left,len],i)=>{
      if(left+len>cam-80&&left<cam+w+80)drawRoof(i,cam)
    })
    const old=trail[0]
    function paint(img,a,b,size,dir){
      if(!img.naturalWidth)return
      ctx.save();ctx.translate(a-cam,b);ctx.scale(dir,1)
      const l=size*img.naturalWidth/img.naturalHeight
      ctx.drawImage(img,-l/2,-size,l,size)
      ctx.restore()
    }
    const walking=old&&Math.abs(old.x-x)>3
    const f=Math.floor(clock*9)
    let catX=old?.x??x-55
    if(standing&&Math.abs(catX-x)<53){
      const roof=roofs.find(([a,len,b])=>b===y&&x>=a-10&&x<=a+len+10)
      if(roof){
        const [left,len]=roof
        catX=x-55*face
        if(catX<left+8||catX>left+len-8)catX=x+55*face
      }
    }
    paint(percy[walking?1+f%5:0],catX,old?.y??y,41,catX<x?1:-1)
    paint(livia[standing?(walking?f%4:0):2],x,y,87,face)
    ctx.restore()
    if(timer>0&&active){
      ctx.save()
      ctx.font='bold '+Math.min(19,width/26)+'px system-ui'
      ctx.textAlign='center';ctx.fillStyle='#fff1be'
      ctx.fillText(tip,width/2,107,width*.93)
      ctx.restore()
    }
  }
  return {intro,draw}
}
