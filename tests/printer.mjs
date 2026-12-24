// Trash from the beach becomes material, and the 3D printer turns it into a toy.
import assert from 'node:assert/strict'
import {Group,Vector3,Mesh,MeshStandardMaterial,BoxGeometry} from '../public/three.mjs'
const noop=()=>{},data=new Map()
function el(){
  const handlers={}
  return {handlers,open:false,children:[],style:{},hidden:false,textContent:'',classList:{add:noop,remove:noop},
    showModal(){this.open=true},close(){this.open=false},click(){this.onclick?.()},focus:noop,setAttribute:noop,
    append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
    addEventListener(name,f){(handlers[name]??=[]).push(f)},
    getContext:()=>new Proxy({},{get:()=>noop})}
}
const cache={},events={}
Object.assign(globalThis,{
  localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
  matchMedia:()=>({matches:false}),
  document:{createElement:el,querySelector:q=>cache[q]??=el(),addEventListener:(name,f)=>(events[name]??=[]).push(f)}
})
const toys=await import('../public/toys.mjs')
const {printer,toyModel,shop}=await import('../public/printer.mjs')
const {beach,strand}=await import('../public/beach.mjs')
const {shore,navigation}=await import('../public/paths.mjs')
const key='wanwan-park-toys-v1'

// Material and toys: spending, owning and what survives a reload.
assert.equal(toys.scrap(),0)
assert.equal(toys.nextCost(),5)
assert(!toys.make('frisbee'),'no material, no toy')
assert(!toys.use('frisbee'),'a toy that is not made cannot be used')
assert.equal(toys.gather(5),5)
for(const bad of [0,-3,1.5,NaN])assert.equal(toys.gather(bad),5)
assert(!toys.make('dino'),'not enough for a dinosaur')
assert(!toys.make('nothing'))
assert(toys.make('frisbee'))
assert.equal(toys.scrap(),0)
toys.gather(5)
assert(!toys.make('frisbee'),'the same toy is not made twice')
assert.equal(toys.scrap(),5)
assert(toys.use('frisbee'))
assert.deepEqual(JSON.parse(data.get(key)),{scrap:5,owned:['frisbee'],using:'frisbee'})
const again=await import('../public/toys.mjs?again')
assert.deepEqual([again.scrap(),again.using(),again.has('frisbee')],[5,'frisbee',true])
for(const [i,bad] of ['abc','null','[]','{"scrap":-1,"owned":"x","using":"dino"}','{"scrap":2.5,"owned":["nope","ball"],"using":7}'].entries()){
  data.set(key,bad)
  const fresh=await import('../public/toys.mjs?bad='+i)
  assert.deepEqual([fresh.scrap(),fresh.using(),fresh.has('dino'),fresh.nextCost()],[0,'ball',false,5])
}
assert.equal(new Set(toys.TOYS.map(toy=>toy.id)).size,toys.TOYS.length)

const material=new MeshStandardMaterial()
function mesh(p,geo,color,x,y,z){const o=new Mesh(geo,material);o.position.set(x,y,z);p.add(o);return o}
const box=(p,c,x,y,z,w,h,d)=>{const o=mesh(p,new BoxGeometry(),c,x,y,z);o.scale.set(w,h,d);return o},oval=box
for(const toy of toys.TOYS)assert(toyModel(toy,{oval,mesh}).children.length>1,toy.id+' has a shape')

// The workshop on the sand: walls with one door, reachable from the beach and the park, never in the way of the trash.
const world=new Group(),obstacles=[],said=[],stickers=[]
let finished=0,opened=0,given=0
const shared={world,box,oval,mesh,shade:()=>new Group(),obstacles,say:t=>said.push(t),collect:id=>stickers.push(id),
  reward:{correct:noop,happy:noop,finish(){finished++}}}
const sea=beach({...shared,gather:toys.gather})
const maker=printer({...shared,open(){opened++},done(){given++}})
const nav=navigation(obstacles)
const arrival=new Vector3(shore.x,0,shore.z-3)
assert(nav.clear(maker.spot.x,maker.spot.z),'the ring can be stood on')
assert(nav.route(arrival,maker.spot).length,'there is a way to the ring')
const fromPark=nav.route(new Vector3(0,0,3),maker.spot)
assert(fromPark.length,'the park, the beach and the workshop are one walkable place')
assert(nav.clear(0,22.5),'the path goes through the gap in the fence')
assert(!nav.clear(10,22.5),'the rest of the fence still closes the park')
assert(nav.clear(shop.x-shop.width/2,shop.z),'the doorway is open')
for(const [x,z] of [[shop.x-shop.width/2,shop.z-2.2],[shop.x,shop.z-shop.depth/2],[shop.x,shop.z+shop.depth/2],[shop.x+shop.width/2,shop.z]])
  assert(!nav.clear(x,z),'the walls are solid at '+x+','+z)
assert(Math.abs(maker.spot.x-shop.x)<shop.width/2&&Math.abs(maker.spot.z-shop.z)<shop.depth/2,'the ring is inside')
for(const [x,z] of strand){
  assert(nav.clear(shore.x+x,shore.z+z),'trash is not under the printer')
  assert(Math.hypot(shore.x+x-maker.spot.x,shore.z+z-maker.spot.z)>1.5,'picking trash does not open the printer')
}

// Five pieces of trash are five pieces of material.
const pos=arrival.clone()
let t=0
const run=(seconds,free=true)=>{for(let i=0;i<seconds*60;i++){t+=1/60;sea.update(t,1/60,pos,free);maker.update(t,1/60,pos,free)}}
assert.equal(toys.scrap(),5)
assert(toys.make('donut'))
run(.1)
pos.copy(maker.spot);run(.1)
assert.equal(opened,0,'nothing to choose without material')
assert.match(said.at(-1),/♻️0 \/ 5/)
for(let i=0;i<5;i++){pos.copy(sea.trash[0]);run(.05)}
assert.equal(toys.scrap(),5)
pos.copy(arrival)
said.length=0
run(3)
assert(said.some(text=>/つくれるよ/.test(text)),'the child is told that the printer is ready')

// Standing on the ring opens the panel once per visit.
pos.copy(maker.spot)
run(.5,false)
assert.equal(opened,0,'not while the child is busy with something else')
run(1)
assert.equal(opened,1)
assert(maker.near(pos))
pos.copy(arrival);run(.1);pos.copy(maker.spot);run(.1)
assert.equal(opened,2)

// Printing: layers grow, then the toy is ready to throw.
assert(toys.make('fish'))
maker.start(toys.TOYS.find(toy=>toy.id==='fish'))
assert(maker.printing&&!maker.near(pos))
let before=0
for(let i=0;i<6;i++){run(1);assert(maker.progress>=before);before=maker.progress}
assert(before>.8&&before<1)
assert.equal(toys.using(),'frisbee','the new toy is handed over only when it is done')
run(1)
assert.equal(maker.progress,1)
assert.equal(toys.using(),'fish')
assert.deepEqual([finished,given],[2,1])
assert(stickers.includes('toy'))
run(2)
assert(!maker.printing)

// Leaving the beach in the middle still hands over the toy.
toys.gather(15)
assert(toys.make('dino'))
maker.start(toys.TOYS.find(toy=>toy.id==='dino'))
run(2)
pos.set(0,0,0);run(.1)
assert(!maker.printing)
assert.equal(toys.using(),'dino')

// The panel: choosing at the printer asks first; elsewhere it only picks a toy.
let station=true,made=[]
const panel=toys.toybox({atPrinter:()=>station,onOpen:noop,onMake:toy=>made.push(toy.id)})
const press=code=>{
  const e={code,stopped:false,preventDefault:noop,stopImmediatePropagation(){this.stopped=true}}
  for(const f of events.keydown)f(e)
  return e
}
assert(!press('Enter').stopped,'keys pass through while the panel is closed')
toys.gather(10)
panel.open()
press('Enter')
assert.equal(toys.scrap(),10,'nothing is spent before the answer')
press('Escape')
assert(panel.isOpen,'Escape first answers やめる')
press('Enter');press('Enter')
assert.deepEqual(made,['duck'])
assert.equal(toys.scrap(),0)
assert(!panel.isOpen)
station=false
toys.gather(10)
panel.open()
const names=toys.TOYS.map(toy=>toy.id)
for(let i=names.indexOf('dino');names[i]!=='rocket';i--)press('ArrowLeft')
press('Enter');press('Enter')
assert(!toys.has('rocket'),'away from the printer nothing can be made')
press('ArrowLeft');press('Enter')
assert.equal(toys.using(),'duck')
press('KeyO')
assert(!panel.isOpen)
station=true
panel.open();press('Enter');press('Enter')
assert.equal(toys.nextCost(),null)
pos.copy(arrival);run(.1);pos.copy(maker.spot);run(.1)
assert.match(said.at(-1),/ぜんぶ つくった/)
console.log('printer OK')
