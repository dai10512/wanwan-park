import {readFileSync} from 'node:fs'
import {navigation} from '../public/paths.mjs'
import {Vector3} from '../public/three.mjs'
import assert from 'node:assert/strict'
const track=navigation([{x:0,z:0,r:1}])
const vehicle=new Vector3(20,0,1)
assert(track.drive(vehicle,.2,.2))
assert.deepEqual(vehicle,new Vector3(20,0,1.2))
assert.equal(track.drive(vehicle,.2,0),false)
assert(track.drive(vehicle,-.2,0))
vehicle.set(0,0,1)
assert.equal(track.drive(vehicle,0,-.2),false)
assert(track.drive(vehicle,.2,-.2))
assert.deepEqual(vehicle,new Vector3(.2,0,1))

// A failed randomized park can be replayed with PARK_SEED=<number>.
const seed=Number(process.env.PARK_SEED??Date.now())>>>0
let randomState=seed
Math.random=()=>{
  randomState=(Math.imul(randomState,1664525)+1013904223)>>>0
  return randomState/4294967296
}
process.on('uncaughtExceptionMonitor',()=>console.error('PARK_SEED='+seed))
const events={},noop=()=>{},cache={}
function el(){
 const classes=new Set()
 const classList={
   add(...names){names.forEach(name=>classes.add(name))},
   remove(...names){names.forEach(name=>classes.delete(name))},
   contains(name){return classes.has(name)},
   toggle(name,on=!classes.has(name)){if(on)classes.add(name);else classes.delete(name)}
 }
 const obj={showModal(){this.open=true},close(){this.open=false},click(){this.onclick?.()},replaceWith:noop,addEventListener(name,f){(this.listeners??={})[name]=f},dataset:{},children:[],replaceChildren(){this.children=[]},offsetHeight:240,classList,style:{},append(a){this.children.push(a)},setAttribute:noop,removeAttribute:noop,before:noop,prepend:noop,getContext:()=>new Proxy({},{get:()=>noop})}
 return obj
}
const select=q=>cache[q]??=el()
const pads=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].map(code=>{
 const pad=select('[data-move="'+code+'"]')
 pad.dataset.move=code
 pad.setPointerCapture=noop
 return pad
})
const modes=Array.from({length:4},el),markers=Array.from({length:3},el)
Object.assign(globalThis,{innerWidth:1280,innerHeight:800,devicePixelRatio:1,window:globalThis,location:{search:''},history:{replaceState:noop},matchMedia:()=>({matches:false}),document:{body:el(),querySelector:select,querySelectorAll:q=>q==='i'?markers:q==='#modes a'?modes:q==='[data-move]'?pads:[],createElement:el,addEventListener:(name,f,capture)=>{if(capture)(events.capture??=[]).push(f)}},addEventListener:(name,f)=>(events[name]??=[]).push(f),fake:{domElement:el(),setPixelRatio:noop,setSize:noop,render(world,cam){world.updateMatrixWorld();cam.updateMatrixWorld()},setAnimationLoop(f){this.draw=f}}})
// 'nap' is a sticker from an older version. It must not count any more.
const saved=new Map([['wanwan-park-stickers-v1','["nap"]']])
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}})
const root='file://'+process.cwd()+'/public/'
const src=readFileSync('public/pool.mjs','utf8').replaceAll("from './","from '"+root).replaceAll('new T.WebGLRenderer({antialias:true})','fake')+'\nexport {walking,nextKey,state,park,world,stroll}'
const m=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
let now=performance.now()
const run=n=>{for(let i=0;i<n;i++)fake.draw(now+=1000/60)}
const key=(code,type='keydown')=>{let stopped=false;const e={code,key:code,preventDefault:noop,stopImmediatePropagation(){stopped=true}};if(type==='keydown')events.capture?.forEach(f=>f(e));if(!stopped)events[type].forEach(f=>f(e))}
run(20)
if(process.argv.includes('--slow')){
  // Exercise a low frame rate and one long pause between animation frames.
  const seconds=n=>{for(let i=0;i<n*20;i++)fake.draw(now+=50)}
  modes[0].onclick({preventDefault:noop});seconds(10)
  assert(!m.walking&&!m.park)
  key('KeyK')
  fake.draw(now+=30000)
  assert.equal(m.state,'swimming')
  seconds(20)
  assert.equal(m.state,'finished')
  key('Escape');seconds(2)
  assert(m.walking)
  console.log('20 Hz race and resume OK')
  process.exit(0)
}
if(process.argv.includes('--tap')){
  const start=m.stroll.camera.position.x
  const direction=select('[data-move="ArrowRight"]')
  direction.onpointerdown({pointerId:1})
  direction.onlostpointercapture()
  direction.onclick({detail:1})
  run(60)
  const dist=m.stroll.camera.position.x-start
  assert(dist>2&&dist<3)
  run(30)
  assert.equal(m.stroll.camera.position.x,start+dist)
  console.log('tap distance',dist)
  process.exit(0)
}
if(process.argv.includes('--guide')){
  for(let i=0;i<5;i++){
    select('#guide').onclick()
    run(140)
    key('ArrowUp')
    for(let j=0;j<900&&m.stroll.hunt.target;j++)run(1)
    key('ArrowUp','keyup')
    run(60)
    console.log('guided',i+1,select('#book').textContent,m.stroll.hunt.target)
    assert.equal(JSON.parse(saved.get('wanwan-park-stickers-v1')||'[]').length,i+1)
  }
  process.exit(0)
}
select('#guide').onclick()
run(90)
assert(m.stroll.hunt.target)
select('#guide').onclick()
assert.equal(m.stroll.hunt.target,null)
run(120)
const c=fake.domElement
c.setPointerCapture=noop
c.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:800})
const tap=(x,y)=>({pointerId:1,button:0,clientX:x,clientY:y})
for(const x of [350,890]){
 c.onpointerdown(tap(x,365))
 c.onpointerup(tap(x,365))
 assert(!m.safeToRefresh(),'no update while fetching')
 assert(document.body.classList.contains('fetching'),'the dog is fetching')
 run(300)
 assert(!document.body.classList.contains('fetching'),'the fetch is over')
}
c.onpointerdown(tap(350,365));c.onpointermove(tap(400,365));c.onpointerup(tap(400,365))
assert(!document.body.classList.contains('fetching'),'the fetch is over')
c.onpointerdown(tap(400,365));c.onpointermove(tap(350,365));c.onpointerup(tap(350,365))
c.onpointerdown(tap(350,365));c.onpointerup(tap(350,365));key('ArrowRight');run(60);key('ArrowRight','keyup');run(220)
assert(!document.body.classList.contains('fetching'),'the fetch is over')
{
 // The wheel and a two-finger pinch move the camera closer or farther, within limits.
 const away=()=>m.stroll.camera.position.distanceTo(m.stroll.spots.owner)
 const wheel=deltaY=>{c.onwheel({deltaY,ctrlKey:false,preventDefault:noop});run(60)}
 const base=away()
 wheel(-300);const near=away()
 assert(near<base*.8,'scrolling up zooms in')
 for(let i=0;i<20;i++)wheel(-300)
 assert(away()>base*.5,'zoom in stops at a limit')
 for(let i=0;i<20;i++)wheel(300)
 assert(away()<base*1.9&&away()>base*1.5,'zoom out stops at a limit')
 const finger=(pointerId,clientX)=>({pointerId,pointerType:'touch',button:0,clientX,clientY:400})
 c.onpointerdown(finger(1,500));c.onpointerdown(finger(2,700))
 c.onpointermove(finger(2,900));run(60)
 assert(away()<base*1.2,'spreading two fingers zooms in')
 c.onpointerup(finger(2,900));c.onpointerup(finger(1,500))
 assert(!document.body.classList.contains('fetching'),'a pinch does not throw the ball')
 wheel(0)
}
for(const index of [0,1,0]){
 modes[index].onclick({preventDefault:noop})
 run(320)
 assert(!m.walking,'arrival '+index)
 if(index===0){key('KeyK');run(1200)}
 else for(let n=0;n<5;n++){key('KeyK');assert.equal(m.state,'ready');select('#feed').onclick();run(180)}
 assert.equal(m.state,'finished')
 key('Escape');run(10)
 assert(m.walking)
 console.log(index,'OK')
}
key('ArrowDown');run(100);key('ArrowDown','keyup')
key('ArrowUp');run(120);key('ArrowUp','keyup')
assert(!m.walking&&!m.park)
key('Escape');run(10)
for(const dir of ['ArrowDown','ArrowLeft','ArrowRight','ArrowDown','ArrowRight','ArrowLeft']){
 c.onpointerdown(tap(350,365));c.onpointerup(tap(350,365))
 key(dir);run(100);key(dir,'keyup')
 key('KeyQ');run(30);key('KeyQ','keyup')
 run(260)
 assert(!document.body.classList.contains('fetching'),'the fetch is over')
}
console.log('walk-in and moving fetch OK')

// Keys in the games: Space plays, Esc comes back. Number keys no longer change the place.
modes[1].onclick({preventDefault:noop});run(400)
assert(!m.walking&&m.park,'food by key')
for(let n=0;n<5;n++){key('Space');assert.equal(m.state,'busy');run(180)}
assert.equal(m.state,'finished')
key('Space');assert.equal(m.state,'ready')
key('Escape');run(10)
assert(m.walking)
key('Digit1');run(10)
assert(m.walking,'number keys do not leave the walk')
modes[0].onclick({preventDefault:noop});run(400)
assert(!m.walking&&!m.park,'pool by key')
key('KeyK')
const requestedKey=m.nextKey
key('Digit0');key('Digit2')
assert.equal(m.nextKey,requestedKey)
assert(select('#keyboard').children[0].children[9].classList.contains('miss'))
assert.equal(m.state,'swimming','number mistakes must not leave the pool mid-race')
run(1200)
assert.equal(m.state,'finished')
key('Enter');assert.equal(m.state,'ready')
key('Digit3');run(10)
assert(!m.walking,'3 does not leave the pool')
select('#back').onclick();run(10)
assert(m.walking,'もどる goes back to the walk')
console.log('keyboard only OK')

// On a phone there is no keyboard: the race is played by tapping the keys on the screen.
const screenKey=letter=>select('#keyboard').children.flatMap(row=>row.children).find(k=>k.textContent===letter)
const touchKey=letter=>screenKey(letter).listeners.pointerdown({button:0,preventDefault:noop})
touchKey('K')
assert.equal(m.state,'ready','keys do nothing on the walk')
modes[0].onclick({preventDefault:noop});run(400)
touchKey('Q')
assert(screenKey('Q').classList.contains('miss'))
assert.equal(m.state,'ready','a wrong tap does not start the race')
for(let i=0;i<10;i++){const wanted=m.nextKey;touchKey(wanted);assert.equal(m.state,'swimming');assert.notEqual(m.nextKey,wanted);run(20)}
run(1200)
assert.equal(m.state,'finished','taps alone finish the race')
key('Escape');run(10)
console.log('tap keyboard OK')

// R starts the RC car: the owner stays put, the car drives off and the dog runs after it.
const rc=select('#rc'),before=m.stroll.spots
key('KeyR');run(30)
assert.equal(rc.textContent,'しまう')
assert(m.stroll.spots.car,'the car appears beside the owner')
const carStart=m.stroll.spots.car
key('ArrowDown');run(150);key('ArrowDown','keyup');run(120)
const driving=m.stroll.spots
assert(driving.owner.distanceTo(before.owner)<.01,'the owner does not walk while driving')
assert(driving.car.distanceTo(carStart)>2,'the car drives')
assert(driving.dog.distanceTo(driving.car)<2.2,'the dog chases the car')
assert(driving.dog.distanceTo(driving.owner)>1.5,'the dog leaves the owner')
let rightPad=select('[data-move="ArrowRight"]')
rightPad.onpointerdown({pointerId:7})
run(50)
// The car may have stopped against a tree on that side; then a held touch the other way drives it.
if(m.stroll.spots.car.distanceTo(driving.car)<=.5){
  rightPad.onlostpointercapture()
  rightPad=select('[data-move="ArrowLeft"]')
  rightPad.onpointerdown({pointerId:7})
  run(80)
}
assert(m.stroll.spots.car.distanceTo(driving.car)>.5,'a held touch drives the car')
rc.click()
run(60)
rightPad.onlostpointercapture()
run(240)
assert(m.stroll.spots.owner.distanceTo(before.owner)<.01,'held touch does not move owner after parking')
assert.equal(rc.textContent,'ラジコン')
const back=m.stroll.spots
assert.equal(back.car,null)
assert(back.dog.distanceTo(back.owner)<3.2,'the dog comes back when the car is put away')
console.log('rc car OK')

// Colour and name stick between visits; a race time is kept as the best.
key('KeyC');key('KeyM')
assert(!saved.has('wanwan-park-dog-v1'))
assert(Number(saved.get('wanwan-park-best-v1'))>0)
console.log('pet and best OK')

const hunt=m.stroll.hunt
assert.equal(JSON.parse(saved.get('wanwan-park-stickers-v1')).length>=3,true)
const Vec=m.world.position.constructor
for(const [x,z] of [[-2.7,-3.6],[7.7,5.5],[-14,-3],[-5,16],[15,16]]){
  hunt.update(1,new Vec(x,0,z),0,true)
}
assert.deepEqual(new Set(JSON.parse(saved.get('wanwan-park-stickers-v1'))),new Set(['fetch','pool','food','flower','acorn','bow','mushroom','star']))
assert.equal(select('#guide').hidden,true)
console.log('collection OK')

key('KeyK');assert(select('#closet').open);run(2)
key('ArrowRight');key('Enter');key('Escape')
assert(select('#closet').open)
key('Enter');key('Enter')
const outfit=()=>JSON.parse(saved.get('wanwan-park-wardrobe-v1'))
assert.equal(outfit().wearing.head,'redcap')
key('Enter');assert.equal(outfit().wearing.head,null)
key('Enter');assert.equal(outfit().wearing.head,'redcap')
key('KeyK');assert(!select('#closet').open)
console.log('wardrobe keys OK')
// The beach: the menu hops there, the sea stops the walk, and the menu hops back.
modes[3].onclick({preventDefault:noop});run(5)
assert(m.walking)
assert(m.stroll.spots.owner.z>40,'at the beach')
key('ArrowUp');run(240);key('ArrowUp','keyup');run(5)
assert(m.stroll.spots.owner.z<=55.01,'the sea stops the walk')
assert(m.stroll.spots.owner.z>52,'walked toward the sea')
assert(m.stroll.spots.dog.z>40,'the dog came too')
modes[2].onclick({preventDefault:noop});run(5)
assert(Math.abs(m.stroll.spots.owner.z)<21,'back in the park')
modes[3].onclick({preventDefault:noop});run(5)
modes[0].onclick({preventDefault:noop});run(400)
assert(!m.walking&&!m.park,'from the beach to the pool')
key('Escape');run(10)
console.log('beach OK')

// The whole event at the beach: walk to the printer, choose, watch it grow and throw the new toy.
const {gather}=await import(root+'toys.mjs')
const kept=()=>JSON.parse(saved.get('wanwan-park-toys-v1'))
modes[3].onclick({preventDefault:noop});run(5)
gather(5)
// From the water, walk back toward the park to the workshop's door, then in through it to the ring.
key('ArrowDown');for(let i=0;i<400&&m.stroll.spots.owner.z>31.05;i++)run(1)
key('ArrowDown','keyup')
key('ArrowLeft');for(let i=0;i<400&&!select('#toybox').open;i++)run(1)
key('ArrowLeft','keyup')
assert(m.stroll.spots.owner.x>6.5,'walked in through the door')
assert(select('#toybox').open,'the ring opens the printer')
const stop=m.stroll.spots.owner
key('ArrowRight');key('ArrowLeft');run(30)
assert(m.stroll.spots.owner.distanceTo(stop)<.01,'keys choose a toy and do not walk')
key('Enter');key('Enter')
assert.deepEqual(kept(),{scrap:0,owned:['frisbee'],using:'ball'})
assert(m.stroll.maker.printing)
assert(!m.safeToRefresh(),'no update while printing')
run(420)
assert.equal(kept().using,'frisbee')
run(200)
assert(!m.stroll.maker.printing)
assert(JSON.parse(saved.get('wanwan-park-stickers-v1')).includes('toy'))
// Low on the screen is open sand, away from the printer and the sea.
c.onpointerdown(tap(400,620));c.onpointerup(tap(400,620))
assert(document.body.classList.contains('fetching'),'the dog fetches the printed toy')
run(400)
assert(!document.body.classList.contains('fetching'),'the dog brings it back')
modes[2].onclick({preventDefault:noop});run(10)
key('KeyO');assert(select('#toybox').open,'O opens the toy box in the park')
key('KeyO');assert(!select('#toybox').open)
console.log('printer event OK')
// The touch stick: the ring comes to where the thumb lands, the middle stands still, the thumb's direction walks any way (diagonals too), lifting stops.
const stickPad=select('#directionPad'),ring=select('#stick')
stickPad.getBoundingClientRect=()=>({left:0,top:560,width:400,height:200})
ring.getBoundingClientRect=()=>({left:132,top:600,width:136,height:136})
const at=()=>m.stroll.spots.owner
const walked=code=>{const a=at();key(code);run(20);key(code,'keyup');run(30);return at().sub(a)}
const upward=walked('ArrowUp'),rightward=walked('ArrowRight')
let start=at()
stickPad.onpointerdown({pointerId:7,clientX:80,clientY:690,preventDefault:noop});run(20)
assert(at().distanceTo(start)<.01,'the middle of the ring does not walk')
assert.equal(ring.style.transform,'translate(-120px,22px)','the ring moves under the thumb')
stickPad.onpointermove({pointerId:7,clientX:80+60,clientY:690-60});run(20)
const diagonal=at().sub(start)
assert(diagonal.length()>1,'holding the stick keeps walking')
const both=upward.clone().normalize().add(rightward.clone().normalize())
assert(diagonal.angleTo(both)<.25,'up and right together go diagonally')
stickPad.onpointerup({pointerId:7});run(30)
assert.equal(ring.style.transform,'','the ring goes back to its place')
start=at();run(30)
assert(at().distanceTo(start)<.01,'lifting the thumb stops')
console.log('stick OK')
// The selfie: the picture is drawn through the phone's camera, shown as a card, and put away by itself or by a tap.
{
  const {students}=m.stroll,develop=students.develop,card=select('#photo'),eye={updateMatrixWorld:noop}
  const snap=()=>{students.develop=draw=>draw(eye);run(1);students.develop=develop}
  assert(card.hidden!==false,'no photo before the selfie')
  snap()
  assert.equal(card.hidden,false,'the photo is shown')
  assert.equal(select('#photoPaper').width,900)
  assert(select('#photoDay').textContent)
  card.onclick()
  assert(card.hidden,'a tap closes the photo')
  console.log('photo OK')
  // In the ring the child stays put and only turns; for the photo the park is seen through the child's eyes.
  const {LONG,LINES}=await import(root+'crew.mjs')
  const {stroll}=m,where=()=>stroll.spots,sec=n=>{for(let i=0;i<n*20;i++)fake.draw(now+=50)}
  const walkTo=(axis,goal,up,down)=>{
    for(let i=0;i<400&&Math.abs(where().owner[axis]-goal)>.15&&!students.held;i++){
      const code=where().owner[axis]<goal?up:down
      key(code);fake.draw(now+=50);key(code,'keyup')
    }
  }
  const turns=name=>{
    const a=where()
    key('ArrowRight');sec(.5);key('ArrowRight','keyup');run(2)
    const b=where()
    assert(a.owner.distanceTo(b.owner)<.3,name+': stays in the ring')
    assert(b.facing<a.facing-.5,name+': turns to the right')
    key('ArrowLeft');sec(.5);key('ArrowLeft','keyup')
    assert(where().facing>b.facing+.5,name+': turns to the left')
  }
  modes[0].onclick({preventDefault:noop});sec(10)
  key('Escape')
  modes[3].onclick({preventDefault:noop});sec(1)
  // The camera looks at the sea here: up is +z and right is -x.
  const toRing=()=>{walkTo('z',students.spot.z,'ArrowUp','ArrowDown');walkTo('x',students.spot.x,'ArrowLeft','ArrowRight');sec(1)}
  toRing()
  assert.equal(students.state,'brief')
  assert.equal(select('#talk').hidden,false)
  turns('talk')
  assert(where().shown)
  const facing=where().facing,talk=select('#talk')
  talk.onpointerdown({clientX:100});talk.onpointermove({clientX:200});talk.click()
  assert(where().facing<facing-.5,'a swipe turns the child')
  assert.equal(students.talk,LINES[0],'a swipe is not a tap')
  for(const _ of LINES){sec(.7);key('Space')}
  sec(.2)
  assert.equal(students.state,'pick')
  assert(talk.hidden)
  const from=where().owner
  key('ArrowUp');sec(.5);key('ArrowUp','keyup')
  assert(where().owner.distanceTo(from)>.5,'free to walk again')
  sec(LONG.pick+LONG.sort+1)
  assert.equal(students.state,'call')
  // The camera has turned: an up press shows which way is up, then the stick leads straight to the ring.
  key('ArrowUp');sec(.2);key('ArrowUp','keyup')
  const up=where().facing-Math.PI
  sec(1)
  const box=ring.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2
  for(let i=0;i<200&&!students.held;i++){
    const d=students.spot.clone().sub(where().owner).normalize()
    const e={pointerId:9,clientX:cx+60*(d.x*Math.cos(up)-d.z*Math.sin(up)),clientY:cy+60*(d.x*Math.sin(up)+d.z*Math.cos(up)),preventDefault:noop}
    if(i===0)stickPad.onpointerdown({...e,clientX:cx,clientY:cy})
    stickPad.onpointermove(e)
    fake.draw(now+=50)
  }
  stickPad.onpointerup({pointerId:9})
  assert(students.held,'back in the ring')
  sec(.5)
  assert(!where().shown,'seen through the child\'s eyes')
  turns('photo')
  let inPicture=null
  const real=students.develop
  students.develop=draw=>real(camera=>{draw(camera);inPicture=true})
  sec(LONG.call+LONG.photo+1)
  students.develop=real
  assert(inPicture,'the picture is taken')
  assert.equal(students.state,'leave')
  sec(1)
  assert(where().shown,'the child is back on the screen')
  console.log('ring OK')
}
run(240)
assert(m.safeToRefresh(),'apply updates after play has settled')
