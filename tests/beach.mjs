// The beach on its own: trash along the water, a bonus for a clean beach, and the cafe.
import assert from 'node:assert/strict'
import {Group,Vector3} from '../public/three.mjs'
globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})}),querySelector:()=>null}
const {beach}=await import('../public/beach.mjs')
const {bones}=await import('../public/wallet.mjs')
const {shore,navigation}=await import('../public/paths.mjs')
const part=(p,x,y,z,w=1,h=1,d=1)=>{const o=new Group();o.position.set(x,y,z);o.scale.set(w,h,d);o.material={clone(){return {}}};p.add(o);return o}
const box=(p,c,...a)=>part(p,...a),oval=box,mesh=(p,geo,c,...a)=>part(p,...a)
const world=new Group(),obstacles=[],said=[],stickers=[]
let correct=0,finished=0
const sea=beach({world,box,oval,mesh,shade:()=>new Group(),obstacles,say:t=>said.push(t),reward:{correct(){correct++},finish(){finished++},happy(){}},collect:id=>stickers.push(id)})
const nav=navigation(obstacles)
const pos=new Vector3(shore.x,0,shore.z-3)
assert(nav.clear(pos.x,pos.z),'the arrival spot is on the sand')
assert(!nav.clear(shore.x,shore.z+8),'the sea is not walkable')
assert(!nav.clear(shore.x-8,shore.z-8),'the cafe is solid')
sea.update(0,1/60,pos,true)
assert.match(said.at(-1),/うみに ついた/)
const start=bones()
assert.equal(sea.left,5)
for(let i=0;i<5;i++){
  assert.equal(sea.trash.length,5-i)
  const [item]=sea.trash
  assert(nav.clear(item.x,item.z),'trash '+i+' can be reached')
  pos.copy(item)
  sea.update(1,1/60,pos,true)
}
assert.equal(sea.left,0)
assert.equal(correct,5)
assert.equal(finished,1)
assert.equal(bones()-start,5+3)
assert(stickers.includes('beach'))
pos.set(shore.x,0,shore.z-3)
for(let i=0;i<21*60;i++)sea.update(i/60,1/60,pos,true)
assert.equal(sea.left,5,'the waves bring more trash')
pos.copy(sea.spot)
sea.update(30,1/60,pos,true)
assert(stickers.includes('cafe'))
assert.match(said.at(-1),/カフェ/)
sea.update(30,1/60,pos,true)
assert.equal(stickers.filter(s=>s==='cafe').length,1,'one visit per stop')
console.log('beach OK')
