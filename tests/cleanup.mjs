import assert from 'node:assert/strict'
import {Group,Vector3} from '../public/three.mjs'
import {cleanup} from '../public/cleanup.mjs'
const world=new Group(),pos=new Vector3(3,0,0),pup=new Vector3()
let count=0
const game=cleanup({world,oval:()=>new Group(),nav:{clear:()=>true},say(){},reward:{correct(){count++}}})
function tick(seconds,free=true){
 for(let i=0;i<seconds*60;i++)game.update(1/60,pos,pup,0,free)
 return world.children.filter(o=>o.visible)
}
assert.equal(tick(44).length,0)
const [first]=tick(3)
assert(first)
assert.equal(tick(46).length,2)
assert.equal(tick(44,false).length,1)
assert(!first.visible)
pos.copy(tick(0)[0].position)
assert.equal(tick(1,false).length,0)
assert.equal(count,1)
console.log('cleanup OK')
