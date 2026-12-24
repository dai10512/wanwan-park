import {bedtime} from './bedtime.mjs'
import {cleanup} from './cleanup.mjs'
import {contact,parkLife} from './park-life.mjs'
import {treasure} from './treasure.mjs'
import {navigation,gates,shore,onShore,beachGate} from './paths.mjs'
import {beach} from './beach.mjs'
import {printer,toyModel,toyById} from './printer.mjs'
import {toybox,gather,using} from './toys.mjs'
import {landmarks} from './landmarks.mjs'
import {rcCar} from './rc-car.mjs'
import * as T from './three.mjs'

export function walk({box,oval,mesh,makeDog,canvas,reward,arrive,view}){
  const world=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.08,130)
  world.background=new T.Color(0x92ddff)
  world.fog=new T.FogExp2(0xc4eaff,.022)
  world.add(new T.HemisphereLight(0xfff9ec,0xcde5b3,1.65))
  const sun=new T.DirectionalLight(0xffefcf,1.85)
  sun.position.set(7,12,5)
  world.add(sun)
  const cream=0xfff5dc,grass=0x92d267,wood=0xa5613a,ink=0x29334b
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group()
    parent.add(g)
    g.position.set(x,y,z)
    return g
  }
  const shade=contact(world)
  const animateLife=parkLife(world,oval)
  box(world,grass,0,-.2,0,160,.4,160)
  const path=0xf2cf8a
  box(world,path,0,.006,0,4,.01,43)
  box(world,path,0,.009,0,43,.01,4)
  // The path runs on through the gap in the fence and onto the sand of the beach behind the park.
  box(world,path,0,.006,(21.5+beachGate.to+1)/2,4,.01,beachGate.to+1-21.5)
  const ring=mesh(world,new T.RingGeometry(10,13,72),path,0,.018,0)
  ring.rotation.x=-Math.PI/2
  const obstacles=[]
  function tree(x,z,hue){
    const g=group(world,x,0,z)
    const size=.88+.32*Math.random()
    g.scale.setScalar(size)
    mesh(g,new T.CylinderGeometry(.23,.36,2.9,8),wood,0,1.45,0)
    oval(g,hue,0,3.35,0,1.65,1.8,1.62)
    oval(g,hue,-.95,2.95,.34,1.1,1.15,1.1)
    oval(g,hue,.93,3.18,-.28,1.12,1.25,1.15)
    shade(x-.5,z-.3,1.95,1.65)
    obstacles.push({x,z,r:.93*size,g})
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    // No hills behind the park, where the beach and the sea open up.
    if(Math.sin(a)<=.3)oval(world,i%2?0x64b59e:0x76c4a5,45*Math.cos(a),-2,45*Math.sin(a),11,8+5*Math.sin(i*3),11)
    if(i%3===0) for(let k=-1;k<=1;k++)
      oval(world,0xffffff,33*Math.cos(a)+k*2,11-Math.abs(k),33*Math.sin(a),3,1.8,2)
  }
  for(let k=-20;k<=20;k+=4) for(const side of [-1,1]){
    for(const turn of [0,1]){
      if(!turn&&side>0&&Math.abs(k)<=beachGate.half)continue
      const rail=group(world,turn?side*21:k,0,turn?k:side*21)
      rail.rotation.y=turn?Math.PI/2:0
      box(rail,cream,0,.65,0,.19,1.3,.19)
      for(const y of [.43,.99]) box(rail,cream,0,y,0,4,.15,.12)
    }
    if(k%8===0){
      if(k||side<0)tree(k,side*23,0x389861)
      tree(side*23,k,0x59ae68)
    }
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    tree(sx*6,sz*5,sz===sx?0xffa8b9:0x4eb760)
    tree(sx*14,sz*9,0x43a877)
    if(sz<0)continue
    tree(sx*9,sz*16,0xffb4b8)
    tree(sx*18,sz*17,0x73b639)
    const x=4*sx,z=14*sz
    shade(x,z,1.25,.46)
    const bench=group(world,x,0,z)
    bench.rotation.y=sz>0?Math.PI:0
    for(const s of [-1,1]){
      box(bench,ink,s*.85,.3,0,.14,.6,.62)
      box(bench,wood,0,.64,s*.18,2.5,.14,.31)
      obstacles.push({x:x+s*.6,z,r:1,g:bench})
    }
    box(bench,wood,0,1,-.36,2.5,.52,.12)
  }
  // Flower beds and small tufts, batched to keep the park inexpensive to draw.
  const petals=[]
  for(let i=0;i<420;i++){
    const x=Math.random()*40-20,z=Math.random()*40-20
    if(Math.min(Math.abs(x),Math.abs(z))<2.3||Math.abs(Math.hypot(x,z)-11.5)<1.8)continue
    petals.push([x,.04,z,.24,.09,.16,0x75bf55])
    if(i%3)continue
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4
      petals.push([x+.115*Math.cos(a),.15,z+.115*Math.sin(a),.09,.07,.09,i%2?cream:0xff8296])
    }
    petals.push([x,.2,z,.07,.06,.07,0xffad22])
  }
  const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true}),petals.length)
  petals.forEach(([x,y,z,w,h,d,c],i)=>{
    flowers.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
    flowers.setColorAt(i,new T.Color(c))
  })
  world.add(flowers)
  const person=group(world),body=group(person),limbs=[]
  const skin=0xffc293,hair=0x6b392a,shirt=0x148da8
  oval(body,shirt,0,1,0,.415,.48,.31)
  oval(body,hair,0,1.72,-.055,.52,.54,.49)
  oval(body,skin,0,1.66,.13,.46,.43,.405)
  oval(body,0xffae19,0,2,0,.59,.32,.57)
  oval(body,0xffca38,0,1.98,.12,.68,.075,.72)
  box(body,0xf46446,0,1.09,-.3,.65,.72,.29)
  box(body,0xff9861,0,1.01,-.46,.47,.31,.1)
  for(const s of [-1,1]){
    oval(body,ink,s*.175,1.69,.496,.047,.066,.04)
    oval(body,0xfa847a,s*.25,1.59,.461,.072,.033,.02)
    const leg=group(body,s*.18,.69,0),arm=group(body,s*.396,1.23,0)
    oval(leg,ink,0,-.27,0,.145,.34,.15)
    oval(leg,cream,0,-.55,.07,.17,.13,.25)
    oval(arm,shirt,0,-.12,0,.14,.2,.15)
    oval(arm,skin,0,-.36,0,.116,.22,.12)
    limbs.push({s,leg,arm})
  }
  const dogPose=makeDog(0,0xe48a33,0x994320,0xff5042,world)
  const companion=dogPose(10,0,0,0).dog
  const hunt=treasure({world,oval,mesh,reward})
  const pos=person.position,pup=new T.Vector3(1.25,0,1),trail=[pup.clone(),pos.clone()]
  const personShade=shade(0,0,.51,.36),dogShade=shade(0,0,.71,.46)
  const heart=group(world)
  for(const s of [-1,1]) oval(heart,0xff4362,s*.11,0,0,.17,.275,.11).rotation.z=-s*.69
  const blanket=group(world)
  blanket.visible=false
  box(blanket,0x9990da,0,0,0,2.65,.035,1.72)
  for(const edge of [-1,1]){
    box(blanket,0xffe5ac,edge*1.14,.023,0,.09,.014,1.71)
    for(const z of [-.6,-.3,0,.3,.6])
      box(blanket,cream,edge*1.36,0,z,.1,.025,.09)
  }
  // Three stars above the blanket fill as the child strokes the dog.
  const dream=group(world)
  dream.visible=false
  const starShape=new T.Shape()
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5,radius=i%2?.083:.18
    starShape[i?'lineTo':'moveTo'](Math.sin(angle)*radius,Math.cos(angle)*radius)
  }
  starShape.closePath()
  const starGeometry=new T.ExtrudeGeometry(starShape,{depth:.04,bevelEnabled:false})
  const stars=[-1,0,1].map(i=>{
    const x=i*.46,y=i===0?.12:0
    const dim=mesh(dream,starGeometry,0x747b99,x,y,0)
    const bright=mesh(dream,starGeometry,0xffd458,x,y,0)
    return {dim,bright}
  })
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
  const signs=landmarks(world,box,oval,mesh)
  obstacles.push({x:7.6,z:-2,r:1.8,g:world},{x:12,z:-1,r:1.15,g:world})
  const seaside=beach({world,box,oval,mesh,shade,obstacles,say:text=>hunt.say(text),reward,collect:id=>hunt.collect(id),gather})
  const scrapLabel=document.querySelector('#scrap')
  const maker=printer({world,box,oval,mesh,shade,obstacles,say:text=>hunt.say(text),reward,collect:id=>hunt.collect(id),
    open:()=>toys.open(),
    done(){pet=.85;love=1.2;reward.bark()}})
  const toys=toybox({atPrinter:()=>maker.near(pos),onOpen:()=>release(),onMake:toy=>maker.start(toy)})
  const nav=navigation(obstacles)
  const mess=cleanup({world,oval,nav,say:hunt.say,reward})
  // What the child throws: the ball, or a toy printed at the beach.
  const ball=group(world),models=new Map()
  let thrown=toyById(using())
  function pickToy(){
    thrown=toyById(using())
    if(!models.has(thrown.id)){
      const model=toyModel(thrown,{oval,mesh})
      ball.add(model)
      models.set(thrown.id,model)
    }
    for(const [id,model] of models)model.visible=id===thrown.id
  }
  pickToy()
  ball.visible=false
  const ballShadow=shade(0,0,.24,.18)
  ballShadow.visible=false
  // Radio-controlled car: the child stays put and drives it, and the dog runs after it.
  const car=group(world),carBody=rcCar(),carShade=shade(0,0,.62,.9)
  carBody.scale.setScalar(7.5)
  car.add(carBody)
  car.visible=carShade.visible=false
  const rcButton=document.querySelector('#rc')
  const rcLabel=rcButton.querySelector?.('em')??rcButton
  // The car's top speed is a little faster than the dog's chase, so the dog has to keep running.
  const CAR_SPEED=7.15,CHASE_SPEED=6.4
  // How far the dog stays from the child, so the two do not overlap: while walking, and while standing.
  const FOLLOW=2.9,HEEL=2.6
  let rc=null,rcBlend=0
  const cameraFocus=new T.Vector3()
  function followTo(point){
    trail.splice(0,trail.length,...nav.route(pup,point))
    if(!trail.length)trail.push(point.clone())
  }
  function setRc(on){
    if(on===!!rc)return
    if(on){
      if(!active||hunt.paused||destination)return
      wake()
      hunt.cancel()
      clearBall()
      stopMotion()
      const a=person.rotation.y
      let spot=null
      for(const d of [1.7,1.2,-1.4]){
        const x=pos.x+d*Math.sin(a),z=pos.z+d*Math.cos(a)
        if(nav.clear(x,z)){spot=[x,z];break}
      }
      if(!spot)return
      rc={speed:0}
      car.position.set(spot[0],0,spot[1])
      car.rotation.y=a
      car.visible=carShade.visible=true
      followTo(car.position)
    }else{
      stopMotion()
      rc=null
      car.visible=carShade.visible=false
      followTo(pos)
    }
    rcLabel.textContent=rc?'しまう':'ラジコン'
    document.querySelector('#directionPad').setAttribute('aria-label',rc?'ラジコンを うごかす':'あるく')
    rcButton.setAttribute('aria-pressed',String(!!rc))
    document.body.classList.toggle('rc',!!rc)
  }
  rcButton.onclick=()=>setRc(!rc)
  let destination=null,route=[],toss=null,active=true,blocked=null
  const aim=mesh(world,new T.RingGeometry(.32,.42,32),0xffd537,0,.07,0)
  aim.rotation.x=-Math.PI/2
  aim.visible=false
  function throwBall(point){
    if(toss||!active||destination||rc)return
    const end=point??nav.throwTo(pos,yaw)
    if(end.distanceTo(pos)<1)return
    hunt.cancel()
    wake()
    const flight=.42+Math.sqrt(end.distanceTo(pos))*.18
    toss={age:0,start:pos.clone(),end,carried:false,flight}
    pickToy()
    ball.rotation.set(0,0,0)
    aim.visible=true
    aim.position.set(end.x,.07,end.z)
    person.rotation.y=Math.atan2(end.x-pos.x,end.z-pos.z)
    trail.splice(0,trail.length,...nav.route(pup,end))
    if(!trail.length)trail.push(pos.clone(),end.clone())
    ball.visible=ballShadow.visible=true
    document.body.classList.add('fetching')
    reward.correct()
  }
  function clearBall(){
    toss=null
    ball.visible=ballShadow.visible=false
    aim.visible=false
    document.body.classList.remove('fetching')
    trail.splice(0,trail.length,...nav.route(pup,pos))
    if(!trail.length)trail.push(pos.clone())
  }
  // Hop between the park and the beach: both the child and the dog move, and the camera snaps.
  function hop(x,z,facing){
    pos.set(x,0,z)
    pup.set(x+1.25,0,z+(facing?-1:1))
    trail.splice(0,trail.length,pup.clone(),pos.clone())
    yaw=facing
    person.rotation.y=facing+Math.PI
    blocked=null
  }
  function go(id){
    setRc(false)
    wake()
    hunt.cancel()
    stopMotion()
    active=true
    clearBall()
    let jumped=false
    if(id==='sea'){
      if(!onShore(pos.x,pos.z))hop(shore.x,shore.z-3,Math.PI)
      destination=null
      route=[]
      return true
    }
    if(onShore(pos.x,pos.z)){hop(0,3,0);jumped=true}
    destination=id==='walk'?null:id
    if(destination)blocked=null
    route=destination?nav.route(pos,gates[id]):[]
    if(!route.length)destination=null
    return jumped
  }
  let pet=0,guidePath=[]
  hunt.bind(pos,point=>{
    if(toss||!active||rc)return false
    const path=nav.route(pup,point)
    if(!path.length)return false
    wake()
    guidePath=nav.route(pos,point)
    destination=null
    trail.splice(0,trail.length,...path)
    stopMotion()
    return true
  },clearBall)
  const nap=document.querySelector('#nap')
  const napLabel=nap.querySelector?.('em')??nap
  const night=bedtime()
  const bedtimeHint=document.querySelector('#bedtimeHint')
  const strokeButton=document.querySelector('[data-move="KeyN"]')
  let lastHint=''
  let resting=false,sleep=0,stretchTime=0
  function petDog(){
    if(resting){
      if(night.stroke()){
        love=.75
        if(night.asleep)hunt.collect('nap')
      }
      return
    }
    pet=1
    love=1.2
    reward.happy()
  }
  function wake(){
    if(!resting)return
    blanket.visible=dream.visible=false
    resting=false
    stretchTime=night.asleep?1:0
    night.stop()
    bedtimeHint.hidden=true
    lastHint=''
    if(strokeButton.disabled)strokeButton.disabled=false
    document.body.classList.remove('bedtime')
    napLabel.textContent='おひるね'
    nap.setAttribute('aria-pressed','false')
  }
  nap.onclick=()=>{
    if(resting){wake();return}
    if(!active||hunt.paused||toss||destination||rc)return
    hunt.cancel()
    stopMotion()
    clearBall()
    pet=0
    resting=true
    stretchTime=0
    night.start()
    document.body.classList.add('bedtime')
    bedtimeHint.hidden=false
    napLabel.textContent='おこす'
    nap.setAttribute('aria-pressed','true')
  }
  const keys=new Set()
  const directions=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'])
  let strideTime=0
  const glide=new T.Vector3()
  // The touch stick: where the thumb is inside the ring, from -1 to 1 on each axis (y down the screen is z toward the camera).
  const stickPad=document.querySelector('#stick'),stickKnob=document.querySelector('#stickKnob')
  let stick=null
  function stickOff(){
    stick=null
    stickPad.classList.remove('held')
    stickKnob.style.transform=''
  }
  function stopMotion(){
    if(stick)stickOff()
    keys.clear()
    glide.set(0,0,0)
    strideTime=0
  }
  let yaw=0,pitch=.39,zoom=1,zoomGoal=1,pinch=null,drag=null,stride=0,still=0,love=.01,turn=-Math.PI/2
  const moves=['KeyN','KeyR','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyQ','KeyE']
  function down(code){
    if(!active||hunt.paused)return
    if(code==='KeyN'){petDog();return}
    if(code==='KeyR'){setRc(!rc);return}
    if(code!=='KeyQ'&&code!=='KeyE')wake()
    destination=null
    keys.add(code)
    if(directions.has(code)){
      strideTime=.48
      glide.set(held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),0,
        held('ArrowDown','KeyS')-held('ArrowUp','KeyW')).normalize()
    }
  }
  addEventListener('keydown',e=>{
    if(!active||hunt.paused||e.ctrlKey||e.metaKey||e.altKey||!moves.includes(e.code)) return
    e.preventDefault()
    if(!e.repeat) down(e.code)
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  function release(){stopMotion();drag=null}
  addEventListener('blur',release)
  for(const selector of ['#book','#dress','#toys'])document.querySelector(selector).addEventListener('click',release)
  canvas.style.cssText='pointer-events:auto;touch-action:none;cursor:grab'
  const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
  function pick(e){
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),view)
    if(ray.intersectObject(companion,true).length)return 'pet'
    const point=ray.ray.intersectPlane(ground,new T.Vector3())
    return point&&pos.distanceTo(point)>=1&&nav.clear(point.x,point.z)?point:null
  }
  // Zoom: the mouse wheel (or a trackpad pinch) and a two-finger pinch on touch screens.
  const ZOOM_MIN=.55,ZOOM_MAX=1.8,fingers=new Map()
  const setZoom=z=>zoomGoal=T.MathUtils.clamp(z,ZOOM_MIN,ZOOM_MAX)
  const spread=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1}
  canvas.onwheel=e=>{
    if(!active)return
    e.preventDefault()
    setZoom(zoomGoal*Math.exp(e.deltaY*(e.ctrlKey?.01:.0015)))
  }
  canvas.onpointerdown=e=>{
    if(!active)return
    if(e.pointerType==='touch'){
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(fingers.size===2){
        canvas.setPointerCapture(e.pointerId)
        drag=null
        aim.visible=false
        pinch={spread:spread(),zoom:zoomGoal}
        return
      }
    }
    if(e.button!==0||drag||pinch)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  }
  canvas.onpointermove=e=>{
    if(!active)return
    if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pinch){
      if(fingers.size===2)setZoom(pinch.zoom*pinch.spread/spread())
      return
    }
    if(!drag&&(toss||destination||rc))return
    if(!drag){
      const point=pick(e)
      canvas.style.cursor=point==='pet'?'pointer':'grab'
      aim.visible=!!point&&point!=='pet'
      if(aim.visible)aim.position.set(point.x,.07,point.z)
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<7)return
    drag.moved=true
    aim.visible=false
    yaw-=dx*.007
    pitch=T.MathUtils.clamp(pitch+dy*.005,.14,1.08)
    drag.x=e.clientX
    drag.y=e.clientY
  }
  function lift(e){
    fingers.delete(e.pointerId)
    if(pinch&&fingers.size<2)pinch=null
  }
  canvas.onpointercancel=lift
  canvas.onpointerup=e=>{
    const pinching=!!pinch
    lift(e)
    if(pinching||!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
      const point=pick(e)
      if(point==='pet'){
        petDog()
      }else if(point)throwBall(point)
    }
    drag=null
  }
  canvas.onpointerleave=()=>{if(!toss)aim.visible=false}
  canvas.onlostpointercapture=()=>drag=null
  const pads=document.querySelectorAll('[data-move]')
  for(const pad of pads){
    const code=pad.dataset.move
    if(directions.has(code)){
      pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);down(code)}
      pad.onlostpointercapture=()=>keys.delete(code)
      pad.onclick=e=>{if(e.detail===0){down(code);keys.delete(code)}}
    }else{
      pad.onclick=()=>{down(code);keys.delete(code)}
    }
  }
  function moveStick(e){
    let dx=(e.clientX-stick.cx)/stick.r,dz=(e.clientY-stick.cy)/stick.r
    const length=Math.hypot(dx,dz)
    if(length>1){dx/=length;dz/=length}
    stickKnob.style.transform=`translate(${dx*stick.r*.72}px,${dz*stick.r*.72}px)`
    // A small dead zone in the middle; a little past halfway is already full speed.
    const amount=Math.min(1,Math.max(0,Math.min(1,length)-.15)/.5)
    const scale=length>0?amount/Math.min(1,length):0
    stick.x=dx*scale
    stick.z=dz*scale
  }
  stickPad.onpointerdown=e=>{
    if(!active||hunt.paused)return
    e.preventDefault()
    stickPad.setPointerCapture?.(e.pointerId)
    const r=stickPad.getBoundingClientRect()
    stick={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2,r:r.width/2,x:0,z:0}
    stickPad.classList.add('held')
    wake()
    destination=null
    moveStick(e)
  }
  stickPad.onpointermove=e=>{if(stick&&e.pointerId===stick.id)moveStick(e)}
  stickPad.onpointerup=stickPad.onpointercancel=stickPad.onlostpointercapture=e=>{if(stick&&e.pointerId===stick.id)stickOff()}
  const held=(a,b)=>Number(keys.has(a)||keys.has(b))
  const step=new T.Vector3(),previousPup=new T.Vector3(),heading=new T.Vector3()
  const cameraTarget=new T.Vector3(),cameraArm=new T.Vector3()
  const entrances=Object.entries(gates)
  function draw(t,delta){
    const dt=Math.min(.06,delta)
    const napUnavailable=!!(toss||destination||rc)
    if(nap.disabled!==napUnavailable)nap.disabled=napUnavailable
    yaw+=(held('KeyQ')-held('KeyE'))*dt*2
    const inputX=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')
    const inputZ=held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
    if(inputX||inputZ)glide.set(inputX,0,inputZ).normalize()
    else if(stick&&(stick.x||stick.z))glide.set(stick.x,0,stick.z)
    else if(strideTime<=0)glide.multiplyScalar(Math.exp(-dt*14))
    if(glide.lengthSq()<.001)glide.set(0,0,0)
    strideTime=Math.max(0,strideTime-dt)
    const x=glide.x,z=glide.z
    step.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,z*Math.cos(yaw)-x*Math.sin(yaw)).normalize()
    // While following the dog, the up arrow follows the path around trees.
    if(hunt.target){
      if(Math.abs(x)>.38||z>0)guidePath=[]
      else if(z<0){
        if(!guidePath.length)guidePath=nav.route(pos,hunt.target)
        while(guidePath.length>1&&guidePath[0].distanceTo(pos)<.18)guidePath.shift()
        if(guidePath.length)step.subVectors(guidePath[0],pos).normalize()
      }
    }
    let speed=4.6*glide.length()
    if(rc){
      // The car turns toward the pressed direction (relative to the camera) and drives that way.
      const want=step.lengthSq()>0
      if(want){
        const diff=Math.atan2(step.x,step.z)-car.rotation.y
        car.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*7)
      }
      rc.speed=T.MathUtils.damp(rc.speed,want?CAR_SPEED*glide.length():0,want?3:5,dt)
      const distance=rc.speed*dt
      if(!nav.drive(car.position,Math.sin(car.rotation.y)*distance,Math.cos(car.rotation.y)*distance)){
        rc.speed=0
      }
      step.set(0,0,0)
      speed=0
    }
    if(destination){
      speed=8
      const next=route[0]
      step.subVectors(next,pos)
      if(step.length()<=speed*dt){
        pos.copy(next)
        route.shift()
        if(!route.length)destination=null
        step.set(0,0,0)
      }else step.normalize()
    }
    const walking=!!step.lengthSq()||!!destination
    if(walking) person.rotation.y=Math.atan2(step.x,step.z)
    if(rc){
      const face=Math.atan2(car.position.x-pos.x,car.position.z-pos.z)-person.rotation.y
      person.rotation.y+=Math.atan2(Math.sin(face),Math.cos(face))*Math.min(1,dt*6)
    }
    const leader=rc?car.position:pos
    const carMoving=!!rc&&Math.abs(rc.speed)>.3
    const tx=pos.x+step.x*dt*speed,tz=pos.z+step.z*dt*speed
    if(nav.clear(tx,tz))pos.set(tx,0,tz)
    else if(Math.abs(tx-pos.x)>.001&&nav.clear(tx,pos.z))pos.x=tx
    else if(Math.abs(tz-pos.z)>.001&&nav.clear(pos.x,tz))pos.z=tz
    else if(!destination){
      // Slide around a trunk even when a straight press hits it head-on.
      const hit=obstacles.find(o=>Math.hypot(tx-o.x,tz-o.z)<o.r)
      if(hit){
        const side=(pos.x-hit.x)*step.z-(pos.z-hit.z)*step.x<0?-1:1
        const sx=pos.x+side*step.z*speed*dt,sz=pos.z-side*step.x*speed*dt
        if(nav.clear(sx,sz))pos.set(sx,0,sz)
      }
    }
    if(hunt.update(t,pos,yaw,!toss&&!destination)){
      love=1.2
      pet=.85
      if(!hunt.target)clearBall()
    }
    seaside.update(t,delta,pos,active&&!rc&&!destination)
    maker.update(t,delta,pos,active&&!rc&&!destination&&!toss&&!hunt.target)
    scrapLabel.hidden=!onShore(pos.x,pos.z)
    if(hunt.target&&pup.distanceTo(pos)>5.2){
      hunt.cancel()
      clearBall()
    }
    if(!hunt.target&&(!toss||toss.carried)){
      if(leader.distanceTo(trail.at(-1))>.16)trail.push(leader.clone())
    }
    if(toss)toss.age+=dt
    if(blocked&&pos.distanceTo(gates[blocked])>1.8)blocked=null
    for(const [name,point] of entrances){
      if(!destination&&!toss&&blocked!==name&&pos.distanceTo(point)<1.05){
        blocked=name
        active=false
        stopMotion()
        arrive(name)
        break
      }
    }
    stride+=walking?dt*10:0
    const bounce=u=>Math.max(0,4*u*(1-u))
    body.position.y=(walking?.075*Math.abs(Math.sin(stride)):.012*Math.sin(3*t))
    for(const {s,leg,arm} of limbs){
      leg.rotation.x=walking?s*.63*Math.sin(stride):0
      arm.rotation.x=toss&&s===1&&toss.age<.42?-2.4*(1-toss.age/.42):-leg.rotation.x
    }
    still=walking?0:still+dt
    const gap=leader.distanceTo(pup)
    let pathLength=pup.distanceTo(trail[0])
    for(let i=1;i<trail.length;i++) pathLength+=trail[i-1].distanceTo(trail[i])
    const searching=!!hunt.target
    const remaining=searching?pathLength-.75:pathLength-(rc?(carMoving?.85:1.2):toss?(toss.carried?1.1:.89):(walking?FOLLOW:resting?1.14:HEEL))
    const squat=mess.update(Math.min(delta,.25),pos,pup,turn,active&&!rc&&!resting&&!destination&&!toss&&!searching&&pet===0)
    const chasing=!squat&&remaining>.001&&(!searching||gap<3.35)
    previousPup.copy(pup)
    if(chasing){
      let left=Math.min(remaining,dt*(searching?5.4:toss?8.2:Math.min(carMoving?CHASE_SPEED:11,3.6+pathLength)))
      while(left>0&&trail.length){
        const next=trail[0],dist=next.distanceTo(pup)
        if(dist<=left){pup.copy(next);left-=dist;trail.shift()}
        else{pup.lerp(next,left/dist);break}
      }
    }
    if(!squat&&!searching&&!toss&&!walking&&gap<(resting||rc?.95:HEEL-.3)){
      const away=heading.subVectors(pup,leader)
      if(away.lengthSq()<.001)away.set(1,0,0)
      pup.addScaledVector(away.normalize(),dt*2)
    }
    if(!chasing&&!nav.clear(pup.x,pup.z))pup.copy(previousPup)
    const moving=pup.distanceToSquared(previousPup)>.000001
    animateLife(t,searching,pup,pos)
    if(searching&&!drag&&gap>1.6&&!held('KeyQ','KeyE')){
      const angle=Math.atan2(pos.x-pup.x,pos.z-pup.z)
      yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*Math.min(1,dt*3.8)
    }
    const dir=heading.subVectors(moving?pup:toss&&!toss.carried?toss.end:leader,moving?previousPup:pup)
    const angle=Math.atan2(-dir.z,dir.x)
    if(!squat)turn+=Math.atan2(Math.sin(angle-turn),Math.cos(angle-turn))*Math.min(1,dt*12)
    const {dog,head,eyes,legs,tail,tongue}=dogPose(10,moving?1.65:0,t,dt)
    dog.scale.setScalar(.75)
    dog.position.copy(pup)
    dog.position.y=.46+(moving?.07*Math.abs(Math.sin(14*t)):0)
    dog.position.y-=.105*squat
    dog.scale.y-=.1*squat
    dog.rotation.z=.24*squat
    dog.rotation.y=turn
    head.rotation.y=.1*Math.sin(t*2)
    head.rotation.z=moving?0:.36+.08*Math.sin(t*4)
    pet=Math.max(0,pet-dt)
    if(pet>0){
      dog.position.y+=.32*Math.abs(Math.sin(pet*6.28))
      head.rotation.x=.24*Math.sin(pet*12)
    }else head.rotation.x=0
    if(searching&&!moving&&remaining<=.001){
      head.rotation.z=-.34+.16*Math.sin(t*10)
      dog.rotation.y=Math.atan2(pup.z-hunt.target.z,hunt.target.x-pup.x)
    }
    const settled=resting&&!moving&&gap<1.6
    night.tick(dt,settled)
    const targetCurl=settled?.15+night.count*.85/3:0
    sleep=T.MathUtils.damp(sleep,targetCurl,5,dt)
    if(resting){
      blanket.visible=dream.visible=settled
      if(settled){
        const facePup=Math.atan2(pup.x-pos.x,pup.z-pos.z)
        const turnToDog=facePup-person.rotation.y
        person.rotation.y+=Math.atan2(Math.sin(turnToDog),Math.cos(turnToDog))*Math.min(1,dt*8)
        const stroke=night.strokeMotion
        body.position.y-=.18*sleep
        for(const {arm,s} of limbs){
          arm.rotation.x-=s===1?.38*sleep+.68*stroke:.15*sleep
        }
        blanket.position.set(pup.x,.045,pup.z)
        blanket.rotation.y=dog.rotation.y
        dream.position.set(pup.x,1.95+(reducedMotion.matches?0:.05*Math.sin(t*2)),pup.z)
        dream.rotation.y=yaw
        stars.forEach(({dim,bright},i)=>{
          bright.visible=i<night.count
          dim.visible=!bright.visible
        })
      }
      const status=night.asleep?'すやすや… おやすみ！':!night.nearby?'わんちゃんが くるよ':night.ready?'ゆっくり なでてね':'もう すこし…'
      const hint=status+'　'+night.count+' / 3'
      if(hint!==lastHint){bedtimeHint.textContent=hint;lastHint=hint}
      if(strokeButton.disabled===night.ready)strokeButton.disabled=!night.ready
    }
    const curl=T.MathUtils.smoothstep(sleep,0,1)
    const breath=Math.sin(t*2.6)
    dog.position.y-=curl*(.14-.012*breath)
    dog.scale.y+=curl*(-.12+.024*breath)
    head.position.set(.52-.18*curl,.59-.47*curl,.51*curl)
    head.rotation.y+=curl*1.88
    head.rotation.z-=curl*.42
    tongue.visible=curl<.45
    for(const eye of eyes)eye.scale.y*=1-.94*curl
    legs.forEach((leg,i)=>leg.rotation.z=T.MathUtils.lerp(leg.rotation.z,i%2?-1.28:1.28,curl))
    tail.position.set(-1+.16*curl,.37-.34*curl,.43*curl)
    tail.rotation.z=.68+.86*curl
    tail.rotation.x*=1-curl
    // A short play bow after a full nap ends immediately if a new game starts.
    if(moving||walking||toss||destination||searching||squat)stretchTime=0
    stretchTime=Math.max(0,stretchTime-dt)
    if(stretchTime>0&&!reducedMotion.matches){
      const stretch=Math.sin(Math.PI*stretchTime)
      dog.rotation.z-=.16*stretch
      head.position.y-=.15*stretch
      for(const leg of legs)if(leg.position.x>0)leg.rotation.z+=.6*stretch
    }
    personShade.position.set(pos.x,.04,pos.z)
    if(rc){
      carShade.position.set(car.position.x,.04,car.position.z)
      carShade.rotation.y=car.rotation.y
      carBody.position.y=carMoving&&!reducedMotion.matches?.012*Math.abs(Math.sin(t*22)):0
      carBody.rotation.x=-.04*(rc.speed/CAR_SPEED)
    }
    dogShade.position.set(pup.x,.04,pup.z)
    dogShade.rotation.y=turn
    if(toss){
      const u=Math.min(1,toss.age/toss.flight)
      if(!toss.carried){
        ball.position.lerpVectors(toss.start,toss.end,u)
        ball.position.y=.27+1.1*(1-u)+2*toss.flight*bounce(u)+.35*bounce((toss.age-toss.flight)/.28)
        // A frisbee spins flat; everything else tumbles.
        if(thrown.flat)ball.rotation.y=16*u
        else ball.rotation.z=8*u
        if(toss.age>toss.flight+.14&&pup.distanceTo(toss.end)<1.04){
          head.rotation.z=-.62
          if(toss.age>toss.flight+.28){
            aim.visible=false
            toss.carried=true
            reward.bark()
            trail.splice(0,trail.length,...nav.route(pup,pos))
            if(!trail.length)trail.push(pos.clone())
          }
        }
      }
      if(toss.carried){
        head.localToWorld(ball.position.set(.9,-.19,0))
        ball.rotation.set(0,turn,0)
        if(pup.distanceTo(pos)<1.4){
          clearBall()
          hunt.collect('fetch')
          reward.happy()
          love=1.2
        }
      }
      ballShadow.position.set(ball.position.x,.042,ball.position.z)
    }
    if(!resting&&!searching&&!toss&&still>.4&&gap<HEEL+.25&&love===0)love=1.2
    if(walking&&love<=.01)love=0
    heart.visible=(!resting||night.count>0&&!night.asleep)&&love>.01
    if(love>0)love=Math.max(.01,love-dt)
    heart.position.set(pup.x,2.45-love*.68,pup.z)
    heart.rotation.y=yaw
    heart.scale.setScalar(Math.min(1,love*3))
    if(camera.aspect!==innerWidth/innerHeight){
      camera.aspect=innerWidth/innerHeight
      camera.updateProjectionMatrix()
    }
    zoom=T.MathUtils.damp(zoom,zoomGoal,10,dt)
    const radius=Math.max(6.8,5/camera.aspect)*zoom
    // While driving, the camera glides over to follow the car.
    rcBlend=T.MathUtils.damp(rcBlend,rc?1:0,4,dt)
    const focus=cameraFocus.lerpVectors(pos,car.position,rcBlend)
    camera.position.set(focus.x+radius*Math.sin(yaw)*Math.cos(pitch),1+radius*Math.sin(pitch),focus.z+radius*Math.cos(yaw)*Math.cos(pitch))
    camera.lookAt(focus.x,1,focus.z)
    if(toss){
      const mid=cameraTarget.lerpVectors(pos,pup,.37)
      const amount=Math.min(1,toss.age*2)
      const extra=Math.min(7,gap*.65)*amount
      camera.position.addScaledVector(cameraArm.subVectors(camera.position,pos).normalize(),extra)
      camera.lookAt(mid.x,1,mid.z)
    }
    // Hide what stands between the camera and the child; a group with several parts (a wall) hides if any part is in the way.
    for(const o of obstacles)if(o.g!==world)o.g.visible=true
    for(const o of obstacles){
      if(o.g===world||o.r>=1)continue
      const dx=o.x-focus.x,dz=o.z-focus.z
      const depth=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      if(depth>0&&depth<radius&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<2.3)o.g.visible=false
    }
    if(maker.printing&&!walking&&!toss&&!rc)maker.look(camera)
    for(const pad of pads)pad.classList.toggle('held',keys.has(pad.dataset.move))
    return {world,camera,head}
  }
  function show(visible){
    if(!visible)setRc(false)
    aim.visible=false
    hunt.show(visible)
    for(const sign of signs)sign.visible=visible
    person.visible=dogPose(10,0,0,0).dog.visible=visible
    dogShade.visible=personShade.visible=visible
    heart.visible=false
    if(!visible){
      dream.visible=blanket.visible=false
      animateLife(0,false,pup,pos)
      for(const o of obstacles)o.g.visible=true
    }
  }
  return {world,camera,draw,go,show,hunt,toybox:toys,maker,
    get destination(){return destination},
    // Read-only positions for the tests: the owner, the dog and (while driving) the RC car.
    get spots(){return {owner:pos.clone(),dog:pup.clone(),car:rc?car.position.clone():null}},
    get idle(){return active&&!rc&&!maker.printing&&!resting&&!toss&&!destination&&!drag&&!keys.size&&still>3&&!hunt.target&&!hunt.paused}
  }
}
