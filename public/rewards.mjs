import {barkSamples} from './bark.mjs'
import {Vector3} from './three.mjs'

export function rewards(){
  const sound=document.querySelector('#sound')
  const layer=document.createElement('canvas')
  layer.setAttribute('aria-hidden','true')
  document.querySelector('header').before(layer)
  const ctx=layer.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const colors=['#ffda32','#ff7077','#50eec4','#fff4a9','#b99aff']
  let audio,master,enabled=true,particles=[],previous=0,queued=false,dirty=false
  try{enabled=localStorage.getItem('dog-sound')!=='off'}catch{}
  function label(){
    const cap=document.createElement('kbd')
    cap.textContent='0'
    sound.replaceChildren(cap,enabled?'🔊 おと':'🔇 おと')
    sound.setAttribute('aria-pressed',String(enabled))
  }
  label()
  let bark
  function play(notes,spacing=.09,delay=0){
    if(!enabled||!window.AudioContext) return
    try{
      if(!audio){
        audio=new AudioContext()
        master=audio.createGain()
        master.gain.value=.16
        master.connect(audio.destination)
      }
      if(audio.state==='suspended') audio.resume().catch(()=>{})
      const now=audio.currentTime
      if(now<previous) return
      previous=now+.08
      if(!notes){
        if(!bark){
          const samples=barkSamples(audio.sampleRate)
          bark=audio.createBuffer(1,samples.length,audio.sampleRate)
          bark.copyToChannel(samples,0)
        }
        const voice=audio.createBufferSource()
        voice.buffer=bark
        voice.playbackRate.value=.95+Math.random()*.12
        const volume=audio.createGain()
        volume.gain.value=.45
        voice.connect(volume)
        volume.connect(master)
        voice.start()
        previous=now+.14
        return
      }
      notes.forEach((hz,i)=>{
        const start=now+delay+i*spacing
        const osc=audio.createOscillator(),env=audio.createGain()
        osc.frequency.value=hz
        env.gain.setValueAtTime(0,start)
        env.gain.linearRampToValueAtTime(.48,start+.012)
        env.gain.exponentialRampToValueAtTime(.0001,start+.38)
        osc.connect(env).connect(master)
        osc.start(start)
        osc.stop(start+.4)
      })
    }catch{ /* Keep visual rewards available without Web Audio. */ }
  }
  sound.onclick=()=>{
    enabled=!enabled
    if(master) master.gain.value=enabled?.16:0
    if(enabled) play([660,880])
    try{localStorage.setItem('dog-sound',enabled?'on':'off')}catch{}
    label()
  }
  function resize(){
    const scale=Math.min(devicePixelRatio,2)
    layer.width=innerWidth*scale
    layer.height=innerHeight*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    particles=[]
  }
  resize()
  addEventListener('resize',resize)
  let lastBark=-Infinity
  function correct(){
    queued=true
  }
  function happy(){
    correct()
    const now=performance.now()
    if(!enabled||now-lastBark<3000)return
    lastBark=now
    play(null)
  }
  function finish(){
    const delay=previous>audio?.currentTime ? .25 : 0
    previous=0
    play([523,659,784,1047,1319,1568],.13,delay)
    if(reduced.matches) return
    for(let i=0;i<96;i++){
      const side=i%2
      particles.push({x:side*innerWidth,y:innerHeight*.48,
        vx:(side?-1:1)*innerWidth*(.15+Math.random()*.55),
        vy:-innerHeight*(.45+Math.random()*.64),g:innerHeight*1.52,
        life:1.65,age:0,size:6+Math.random()*6,color:colors[i%5],confetti:true})
    }
  }
  const point=new Vector3()
  function draw(camera,head,dt){
    if(queued){
      queued=false
      head.getWorldPosition(point).project(camera)
      const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
      const r=Math.max(32,innerHeight*.075)
      const count=reduced.matches?3:10
      for(let i=0;i<count;i++){
        const a=(i+.5)*Math.PI*2/count
        const speed=reduced.matches?0:r*(1.7+Math.random()*1.5)
        particles.push({x:x+r*Math.cos(a),y:y+r*Math.sin(a),
          vx:speed*Math.cos(a),vy:speed*Math.sin(a)-speed*.5,g:speed*2,
          life:.64,age:0,size:Math.min(17,r*.24),color:i%2?'#ffbe19':'#fff27a'})
      }
    }
    // Nothing to draw: leave the transparent layer alone instead of clearing it every frame.
    if(!particles.length&&!dirty) return
    dirty=particles.length>0
    ctx.clearRect(0,0,innerWidth,innerHeight)
    particles=particles.filter(p=>{
      p.age+=dt
      if(p.age>=p.life) return false
      p.x+=p.vx*dt
      p.y+=p.vy*dt
      p.vy+=p.g*dt
      ctx.save()
      ctx.translate(p.x,p.y)
      ctx.rotate(reduced.matches?0:p.age*(p.confetti?10:3))
      ctx.globalAlpha=Math.min(1,(p.life-p.age)*5)
      ctx.fillStyle=p.color
      if(p.confetti) ctx.fillRect(-p.size/2,-p.size,p.size,p.size*1.6)
      else{
        ctx.beginPath()
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5,r=p.size*(j%2?.46:1)
          ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
        }
        ctx.closePath()
        ctx.lineJoin='round'
        ctx.strokeStyle='white'
        ctx.lineWidth=3
        ctx.stroke()
        ctx.fill()
      }
      ctx.restore()
      return true
    })
  }
  return {correct,happy,finish,draw,reset(){queued=false;particles=[]}}
}
