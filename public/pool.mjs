import {dress,closet} from './wardrobe.mjs'
import {earn,PAY,mealPaid,refreshBones} from './wallet.mjs'
import {crown} from './treasure.mjs'
import {walk} from './walk.mjs'
import {rewards} from './rewards.mjs'
import {garden} from './garden.mjs'
import {keyboard} from './keyboard.mjs'
import {photo} from './photo.mjs'
import {opponents,advance,place} from './race.mjs'
import * as T from './three.mjs'
import {UPRIGHT} from './turn.mjs'
const scene=new T.Group(),camera=new T.PerspectiveCamera(52,1,.08,160)
scene.position.set(0,.65,-15.1)
scene.scale.set(.8,.65,.68)
const renderer=new T.WebGLRenderer({antialias:true})
// 1.5 keeps edges crisp on Retina screens while drawing about half the pixels of 2.
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
// The 3D printer shows a toy only up to the layer it has reached.
renderer.localClippingEnabled=true
document.body.prepend(renderer.domElement)
const white=0xfff9ed, blue=0x126ca7, red=0xff5042, fur=0xe48a33, dark=0x352126
const materials=new Map()
function mesh(parent,geo,color,x,y,z){
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
  const obj=new T.Mesh(geo,materials.get(color))
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
// The child's own dog: one coat and ear material shared by every copy, so a new colour shows everywhere.
const coats=[['ちゃいろ',fur,0x994320],['しろ',0xfff3df,0xd8b38c],['くろ',0x3d3238,0x1d171b],['きいろ',0xf2c14e,0xb07a22],['はいいろ',0xa4a4b0,0x5f5f6c]]
const names=['ポチ','ハナ','コロ','モモ','ソラ']
const pet={coat:0,name:0}
try{Object.assign(pet,JSON.parse(localStorage.getItem('wanwan-park-dog-v1')||'{}'))}catch{}
const look={coat:new T.MeshStandardMaterial({flatShading:true}),ear:new T.MeshStandardMaterial({flatShading:true})}
function paint(){
  const [,coat,ear]=coats[pet.coat]??coats[0]
  look.coat.color.set(coat)
  look.ear.color.set(ear)
}
paint()
const petName=()=>names[pet.name]??names[0]
const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,12,9)
function box(p,c,x,y,z,w,h,d){
  const o=mesh(p,cube,c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
function oval(p,c,x,y,z,w,h,d){
  const o=mesh(p,sphere,c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
// Deck, lane ropes and finish tiles stay fixed, so they share one draw call.
const tiles=[]
function poolTile(color,x,y,z,width,height,depth){
  tiles.push({color,x,y,z,width,height,depth})
}
poolTile(0x8be5ed,0,-.98,0,24,.1,12)
for(let z of [-4,0,4]){
  poolTile(blue,0,-.92,z,22,.02,.19)
  for(let x of [-11,11]) poolTile(blue,x,-.92,z,.18,.02,1.6)
}
for(let side of [-1,1]){
  poolTile(white,0,-.35,side*7.5,28,1.2,3)
  poolTile(white,side*14,-.35,0,4,1.2,20)
  poolTile(blue,0,.16,side*6,24,.1,.12)
  for(let x=-12;x<=12;x++) poolTile(0xc0d7dd,x,.255,side*7.5,.025,.01,3)
  for(let i=0;i<80;i++){
    poolTile(i<8||i>=72||i%6<3?red:white,-11.85+i*.3,.025,side*2,.28,.15,.16)
  }
  for(let z of [-4,0,4]){
    poolTile(0xbacdd9,side*12.55,.5,z,.5,.55,.55)
    poolTile(blue,side*12.55,.82,z,.86,.14,.86)
  }
}
// Checkered finish painted on the pool floor.
for(let i=0;i<16;i++){
  for(let j=0;j<2;j++){
    poolTile((i+j)%2?blue:white,11.15+j*.25,-.88,-1.875+i*.25,.25,.02,.25)
  }
}
const poolTiles=new T.InstancedMesh(cube,new T.MeshStandardMaterial({flatShading:true}),tiles.length)
const tileMatrix=new T.Matrix4(),tileColor=new T.Color()
tiles.forEach(({color,x,y,z,width,height,depth},i)=>{
  poolTiles.setMatrixAt(i,tileMatrix.makeScale(width,height,depth).setPosition(x,y,z))
  poolTiles.setColorAt(i,tileColor.set(color))
})
scene.add(poolTiles)
tiles.length=0
// The tile grid and the moving highlights share pool coordinates.
const uniforms={clock:{value:0},swimmers:{value:new T.Vector3(-10,-10,-10)}}
const water=new T.Mesh(new T.PlaneGeometry(24,12),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
    varying vec2 p;
    void main(){
      p=vec2(position.x,-position.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 p;
    uniform float clock;
    uniform vec3 swimmers;
    void main(){
      float t=clock;
      float lane=clamp(floor((p.y+2.)/4.),-1.,1.);
      float x=lane<0.?swimmers.x:(lane>0.?swimmers.z:swimmers.y);
      vec2 d=p-vec2(x,lane*4.);
      vec2 q=p*3.6;
      q+=.48*sin(q.yx*1.3+t)+.25*cos(q*.9-t);
      float light=abs(sin(q.x+t*.5)+cos(q.y-t*.4)+.5*sin(q.x+q.y+t));
      float glint=1.-smoothstep(.0,.13,light);
      vec2 tile=abs(fract(p*2.+.02*sin(q.yx))-.5);
      float grid=smoothstep(.46,.5,max(tile.x,tile.y));
      float radius=length(d*vec2(.76,1.));
      float ripple=smoothstep(.88,1.,cos(radius*19.-t*5.))*(1.-smoothstep(.55,1.7,radius));
      float shade=exp(-dot(d,d*vec2(.95,2.)));
      vec3 c=mix(vec3(.002,.34,.71),vec3(.01,.76,.86),.48+.24*sin(q.y*.23+t*.3));
      c+=vec3(.25,.24,.18)*glint+.09*grid+.64*ripple;
      c*=1.-.63*shade;
      gl_FragColor=vec4(c,.57+.13*glint+.22*ripple);
      #include <colorspace_fragment>
    }`
}))
water.rotation.x=-Math.PI/2
scene.add(water)
function makeDog(lane,coat,ear,collar,world=scene){
  const dog=new T.Group(),head=new T.Group(),legs=[],eyes=[],ears=[]
  world.add(dog)
  dog.add(head)
  head.position.set(.52,.59,0)
  oval(dog,coat,-.16,.06,0,.94,.5,.52)
  oval(dog,collar,.36,.32,0,.49,.32,.61)
  oval(head,coat,0,.14,0,.68,.67,.74)
  oval(head,white,.45,-.05,0,.35,.36,.54)
  oval(head,white,.59,.27,0,.105,.31,.12)
  oval(head,dark,.78,.05,0,.13,.1,.15)
  oval(head,white,.88,.09,.035,.018,.018,.025)
  oval(head,dark,.743,-.17,0,.055,.115,.175)
  const tongue=oval(head,0xff7284,.79,-.235,0,.075,.14,.107)
  for(const s of [-1,1]){
    ears.push(oval(head,ear,-.22,.2,s*.65,.31,.48,.2))
    const eye=new T.Group()
    eye.position.set(.54,.26,s*.33)
    head.add(eye)
    eyes.push(eye)
    oval(eye,dark,0,0,0,.104,.14,.11)
    oval(eye,white,.08,.053,s*.035,.035,.035,.035)
    oval(head,0xff9979,.455,.033,s*.497,.045,.048,.082)
    for(const x of [-.68,.36]){
      const leg=new T.Group()
      leg.position.set(x,.03,s*.38)
      dog.add(leg)
      oval(leg,coat,0,-.22,0,.16,.32,.15)
      oval(leg,white,.08,-.48,0,.22,.14,.16)
      legs.push(leg)
    }
  }
  const tail=oval(dog,coat,-1,.37,0,.16,.52,.16)
  tail.rotation.z=.68
  const foam=world!==scene?[]:Array.from({length:24},(_,i)=>oval(dog,i%3?white:0x98efff,0,0,0,1,1,1))
  if(coat===fur)dog.traverse(o=>{
    if(o.material===materials.get(fur))o.material=look.coat
    else if(o.material===materials.get(ear))o.material=look.ear
  })
  if(coat===fur){
    const prizeCrown=crown(head,mesh,oval)
    dog.userData.outfit=dress({dog,head,prizeCrown},{mesh,oval})
  }
  const parts={dog,head,legs,eyes,tail,tongue}
  let phase=lane,oops=0
  const animate=(meters,speed,t,dt)=>{
    // A wrong key makes the dog shake its head, "not that one!".
    oops=Math.max(0,oops-dt)
    head.rotation.x=.35*Math.sin(oops*28)*oops/.6
    phase+=dt*(speed?3+speed*5:2)
    dog.position.set(meters-10,.055*Math.sin(phase),lane)
    head.rotation.z=.055*Math.sin(phase)
    head.rotation.y=speed?-.32:-.77
    tongue.scale.y=.14+.027*Math.sin(phase)
    eyes.forEach(e=>e.scale.y=(t+lane+5)%3.7<.12?.08:1)
    ears.forEach(e=>e.rotation.z=-.55-.16*Math.sin(phase))
    tail.rotation.x=.65*Math.sin(phase*1.6)
    legs.forEach((leg,i)=>leg.rotation.z=Math.sin(phase+(i===0||i===3?0:Math.PI))*(speed?1.23:.25))
    foam.forEach((o,i)=>{
      o.visible=!!speed
      if(!speed)return
      const u=(t*1.65+i/24)%1
      o.position.set(.5-u*2,.03+Math.sin(u*Math.PI)*(.12+i%4*.085),(i%2?1:-1)*(.47+u*.49))
      o.scale.setScalar(.105*(1-u))
    })
    return parts
  }
  animate.oops=()=>oops=.6
  return animate
}
const player=makeDog(0,fur,0x994320,red)
const pups=[makeDog(-4,0xffeed1,0xb67046,0x1d9eff),makeDog(4,0x61505a,0x382e3a,0xffca26)]
// The rivals slow down after a loss and speed up after a win.
let level=1
let rivals=opponents(level)
const reward=rewards()
refreshBones()
const button=document.querySelector('#prompt button'), hint=document.querySelector('#prompt span')
const time=document.querySelector('time'), bar=document.querySelector('aside div')
let state='ready',elapsed=0,distance=0,boost=0
const footer=document.querySelector('footer')
const result=document.querySelector('output')
const markers=document.querySelectorAll('i')
const {highlight,press}=keyboard(document.querySelector('#keyboard'),typeLetter)
const modes=[...document.querySelectorAll('#modes a')]
const stageNames=['pool','food','walk','sea']
let park=null,walking=true
const stroll=walk({box,oval,mesh,makeDog,canvas:renderer.domElement,reward,arrive,view:camera})
const world=stroll.world
const wardrobe=closet({render:()=>{
  const canvas=document.querySelector('#closetView')
  const previewRenderer=new T.WebGLRenderer({antialias:true})
  previewRenderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  previewRenderer.domElement.id=canvas.id
  canvas.replaceWith(previewRenderer.domElement)
  const previewScene=new T.Scene()
  previewScene.background=new T.Color(0xd9f5ff)
  previewScene.add(new T.HemisphereLight(0xffffff,0xa4bdd4,2))
  const previewCamera=new T.PerspectiveCamera(46,440/160,.1,30)
  const fitPreview=()=>{
    const {width,height}=previewRenderer.domElement.getBoundingClientRect()
    if(width<=0||height<=0)return
    previewRenderer.setSize(width,height,false)
    previewCamera.aspect=width/height
    previewCamera.updateProjectionMatrix()
  }
  fitPreview()
  if(globalThis.ResizeObserver)new ResizeObserver(fitPreview).observe(previewRenderer.domElement)
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
  previewCamera.position.set(0,1.8,5)
  previewCamera.lookAt(0,.5,0)
  const animate=makeDog(0,fur,0x994320,red,previewScene)
  const parts=animate(10,0,0,0)
  return Object.assign(parts.dog.userData.outfit,{draw(t,dt){animate(10,0,t,dt);parts.dog.position.set(0,0,0);parts.dog.rotation.y=reducedMotion.matches?-.6:t*.45;previewRenderer.render(previewScene,previewCamera)}})
},collect:id=>stroll.hunt.collect(id)})
world.add(scene)
const food=garden({box,oval,mesh,makeDog,world})
const feed=document.querySelector('#feed')
const raceDog=player(0,0,0,0).dog
raceDog.visible=false

const camGoal=new T.PerspectiveCamera(52,1,.08,160)
let initialized=false
function mark(id){
  modes.forEach((a,i)=>stageNames[i]===id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  history.replaceState(null,'','?stage='+id)
}
function layout(id){
  walking=id==='walk'
  park=id==='food'?food:null
  food.group.visible=!!park
  raceDog.visible=id==='pool'
  stroll.show(walking)
  document.body.classList.toggle('walking',walking)
  document.body.classList.toggle('food',!!park)

  document.querySelector('section b').textContent=park?'おやつを あげよう！':'15びょうでゴール！'
  reset()
}
function arrive(id){layout(id);mark(id)}
function travel(id){
  layout('walk')
  // Hopping to or from the beach moves far away, so the camera cuts instead of flying there.
  if(stroll.go(id))initialized=false
  mark(id)
}
modes.forEach((a,i)=>a.onclick=e=>{e.preventDefault();travel(stageNames[i])})

let nextKey='K'
highlight(nextKey)
let hits=0
button.onclick=()=>reset()
function reset(){
  distance=elapsed=boost=hits=0
  rivals=opponents(level)
  result.hidden=true
  state='ready'
  button.hidden=true
  reward.reset()
  park?.reset()
  nextKey='K'
  highlight(walking||park?null:nextKey)
  feed.hidden=!park
  feed.disabled=false
}
feed.onclick=()=>{
  if(!park||state!=='ready')return
  feed.disabled=true
  hits++
  state='busy'
  reward.correct()
  park.start()
}
// Keyboard-only play: every screen can be reached and left with a labelled key.
const album=document.querySelector('#album'),guide=document.querySelector('#guide')
// もどる (Esc) leaves the pool or the food corner for the walk.
document.querySelector('#back').onclick=()=>{if(!walking)travel('walk')}
addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey) return
  if(wardrobe.open||stroll.toybox.isOpen)return
  // A student is explaining the beach clean: Space or Enter goes on, the other keys wait.
  if(walking&&stroll.students.talk){
    if(event.code==='Space'||event.code==='Enter'||event.code==='NumpadEnter'){
      event.preventDefault()
      if(!event.repeat)stroll.students.next()
    }
    return
  }
  if((event.code==='Space'||event.code==='Enter')&&event.target?.matches?.('button:focus-visible,a:focus-visible'))return
  if(stroll.hunt.paused){
    if(event.code==='KeyZ'||event.code==='Space'||event.code==='Enter'){event.preventDefault();album.close()}
    else if(event.code==='ArrowDown'||event.code==='ArrowUp'){event.preventDefault();album.scrollBy?.(0,event.code==='ArrowDown'?120:-120)}
    return
  }
  if(!walking&&event.code==='Escape'){event.preventDefault();travel('walk');return}
  if(walking){
    if(event.repeat) return
    if(event.code==='KeyK'){event.preventDefault();document.querySelector('#dress').click()}
    else if(event.code==='KeyZ'){event.preventDefault();document.querySelector('#book').click()}
    else if(event.code==='KeyO'){event.preventDefault();document.querySelector('#toys').click()}
    else if(event.code==='KeyT'&&!guide.hidden){event.preventDefault();guide.click()}
    return
  }
  if(event.code==='Space'||event.code==='Enter'||event.code==='NumpadEnter'){
    event.preventDefault()
    if(event.repeat) return
    if(state==='finished')reset()
    else if(park)feed.onclick()
    return
  }
  if(park||state==='finished'||state==='busy') return
  const physical=/^(?:Key([A-Z])|(?:Digit|Numpad)([0-9]))$/.exec(event.code)
  const letter=physical?(physical[1]??physical[2]):event.key.toUpperCase()
  if(!/^[A-Z0-9]$/.test(letter))return
  event.preventDefault()
  if(!event.repeat) typeLetter(letter)
})
// One letter of the race, from the real keyboard or a tap on the one on the screen.
function typeLetter(letter){
  if(walking||park||state==='finished'||state==='busy') return
  if(!press(letter)){player.oops();return}
  if(state==='ready') last=performance.now()
  hits++
  reward.correct()
  boost=Math.min(4,boost+2)
  // Start on the home row, then open up the whole keyboard once the child warms up.
  const choices=(hits<8?'ASDFJKL':'ABCDEFGHIJKLMNOPQRSTUVWXYZ').replace(letter,'')
  nextKey=choices[Math.floor(Math.random()*choices.length)]
  state='swimming'
  highlight(nextKey)
}
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth,innerHeight,false)
}
resize()
addEventListener('resize',resize)
const selfie=photo(renderer,resize)
const initial=new URLSearchParams(location.search).get('stage')
travel(stageNames.includes(initial)?initial:'walk')
// Build every shader now so the first ball, heart or food stage does not freeze a frame.
renderer.compile?.(world,camera)
// Reading offsetHeight every frame forces a layout; keep the last size instead.
let footerHeight=footer.offsetHeight
if(globalThis.ResizeObserver)new ResizeObserver(()=>footerHeight=footer.offsetHeight).observe(footer)
let last=performance.now()
document.addEventListener('visibilitychange',()=>last=performance.now())
let offset=0
// A phone held upright shows 「よこに してね」 over the park (turn.mjs), so the game waits underneath.
const upright=matchMedia(UPRIGHT)
// Held sideways, a phone is so low that lifting the view by half the buttons would push the dog off the top.
const lift=()=>innerHeight<=500&&innerWidth>innerHeight?Math.min(footerHeight*.5,innerHeight*.08):footerHeight*.5
function renderStage(goal,head,dt){
  const blend=initialized?1-Math.exp(-Math.min(dt,.08)*6):1
  initialized=true
  camera.position.lerp(goal.position,blend)
  camera.quaternion.slerp(goal.quaternion,blend)
  offset+=(lift()-offset)*blend
  const pixels=Math.round(offset)
  const current=camera.view
  if(!current||current.fullWidth!==innerWidth||current.fullHeight!==innerHeight||current.offsetY!==pixels){
    camera.setViewOffset(innerWidth,innerHeight,0,pixels,innerWidth,innerHeight)
  }
  renderer.render(world,camera)
  reward.draw(camera,head,dt)
}
renderer.setAnimationLoop(now=>{
  // A long pause (busy tab, sleep) should not teleport dogs or skip the race.
  const dt=Math.min(.1,Math.max(0,(now-last)/1000)),t=now/1000
  last=now
  if(upright.matches)return
  uniforms.clock.value=t
  if(wardrobe.open){wardrobe.draw(t,dt);return}
  if(walking){
    for(const rival of pups)rival(0,0,t,dt)
    if(stroll.hunt.paused)return
    const frame=stroll.draw(t,dt)
    stroll.selfie(eye=>selfie.take(world,eye))
    renderStage(frame.camera,frame.head,dt)
    return
  }
  if(park){
    const {head}=park.draw(t,dt,camGoal)
    const score=hits-(park.elapsed<park.scoreAt?1:0)
    const counter=score+' / '+park.goal+' こ'
    if(time.textContent!==counter)time.textContent=counter
    bar.style.transform='scaleX('+score/park.goal+')'
    if(state==='busy'&&park.elapsed>=park.duration){
      if(hits===park.goal){
        stroll.hunt.collect('food')
        reward.finish()
        state='finished'
        result.textContent='まんぷく！'
        result.hidden=false
        hint.textContent=petName()+'　ごちそうさま！'
        if(mealPaid()){earn(PAY.meal);hint.textContent+='　🦴+'+PAY.meal}
        feed.hidden=true
        button.hidden=false
      }else{
        state='ready'
        feed.disabled=false
      }
    }
    camGoal.position.x+=park.group.position.x
    camGoal.position.z=7.5
    camGoal.position.y=3.8
    camGoal.lookAt(park.group.position.x,1.12,0)
    renderStage(camGoal,head,dt)
    return
  }
  if(state==='swimming'){
    const speed=1.12+boost*.68
    const step=Math.min(dt,(20-distance)/speed)
    distance+=step*speed
    advance(rivals,step)
    elapsed+=step
    boost=Math.max(0,boost-step)
    if(distance>=19.99999){
      stroll.hunt.collect('pool')
      reward.finish()
      state='finished'
      distance=20
      const rank=place(rivals)
      earn(PAY.race[rank-1])
      level=Math.max(0,Math.min(3,level+(rank===1?1:rank===3?-1:0)))
      result.textContent=rank+' い！'
      result.hidden=false
      hint.textContent=petName()+(elapsed<=15?'　やったね！ だいせいこう！':'　ゴール！ よくできたね！')
      hint.textContent+='　'+hits+'もん せいかい　🦴+'+PAY.race[rank-1]
      // Personal best time, kept between visits.
      let best=Infinity
      try{best=Number(localStorage.getItem('wanwan-park-best-v1'))||Infinity}catch{}
      if(elapsed<best){
        try{localStorage.setItem('wanwan-park-best-v1',String(elapsed))}catch{}
        if(best<Infinity){result.textContent+='　しんきろく！';earn(PAY.best);hint.textContent+='　🦴+'+PAY.best}
        best=elapsed
      }
      hint.textContent+='　いちばん '+best.toFixed(1)+'びょう'
      highlight(null)
      button.hidden=false
    }
  }
  const clock=(Math.ceil(elapsed*10)/10).toFixed(1)+' びょう'
  if(time.textContent!==clock)time.textContent=clock
  bar.style.transform='scaleX('+distance/20+')'
  const swim=state==='swimming'
  const {head}=player(distance,swim?1.12+boost*.68:0,t,dt)
  rivals.forEach((r,i)=>{
    pups[i](r.distance,swim&&r.distance<20?r.speed:0,t,dt)
    markers[i].style.left=r.distance*5+'%'
  })
  markers[2].style.left=distance*5+'%'
  const x=distance-10
  uniforms.swimmers.value.set(rivals[0].distance-10,x,rivals[1].distance-10)
  uniforms.clock.value=t
  const center=x*.8
  camGoal.position.set(center+2.3,5.4,-7.2)
  camGoal.lookAt(center,.85,-15.1)
  renderStage(camGoal,head,dt)
})

export function safeToRefresh(){
  return walking&&stroll.idle
}
